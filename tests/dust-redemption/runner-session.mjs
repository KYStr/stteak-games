import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import {
  mkdir,
  mkdtemp,
  open,
  readdir,
  readFile,
  writeFile,
} from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { currentPage, disconnectReplacementBrowsers, port, snapshot, url } from "./driver.mjs";

const publicRoot = fileURLToPath(new URL("../../public/", import.meta.url));
const runtime = new URL("../../public/games/dust-redemption/", import.meta.url);

export async function reserveEvidence(requested, reportName) {
  const directory = resolve(requested);
  await mkdir(directory, { recursive: true });
  if (!existsSync(`${directory}/${reportName}`)) {
    try {
      const reservation = await open(`${directory}/.dust-run`, "wx");
      await reservation.close();
      return directory;
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
    }
  }
  return mkdtemp(`${directory}-attempt-`);
}

export async function persistWalkTraces(evidence, error) {
  const files = {};
  for (const [key, file, campaignKey] of [
    ["pollTrace", "poll-trace.json", "campaignPollTrace"],
    ["pageTrace", "page-trace.json", "campaignPageTrace"],
  ]) {
    const rows = error[campaignKey] ?? error[key];
    if (!Array.isArray(rows)) continue;
    await writeFile(resolve(evidence, file), JSON.stringify(rows, null, 2));
    files[key] = file;
  }
  return Object.keys(files).length ? files : undefined;
}

export function runnerSession() {
  const endpoint = process.env.DUST_CDP_URL;
  let server, serverDone, browser, context, page;
  return {
    mode: endpoint ? "cdp" : "standalone",
    async open({ verifyStandalone = false } = {}) {
      const override = process.env.DUST_PLAYWRIGHT_MODULE;
      const { chromium } = await import(
        override
          ? pathToFileURL(resolve(override)).href
          : new URL(
              "../../games/dust-redemption/node_modules/playwright/index.mjs",
              import.meta.url,
            ).href
      );
      if (endpoint) {
        assert.ok(
          process.env.DUST_BASE_URL,
          "DUST_CDP_URL requires DUST_BASE_URL",
        );
        browser = await chromium.connectOverCDP(endpoint);
      } else {
        try {
          await fetch(url, { signal: AbortSignal.timeout(2000) });
        } catch {
          server = spawn(
            "python3",
            [
              "-m",
              "http.server",
              String(port),
              "--bind",
              "127.0.0.1",
              "--directory",
              publicRoot,
            ],
            { stdio: "ignore" },
          );
          serverDone = new Promise((resolve, reject) => {
            server.once("close", resolve);
            server.once("error", reject);
          });
          // Startup still gets checked by the HTTP readiness loop.
          serverDone.catch(() => {});
          for (let i = 0; i < 40; i++) {
            await new Promise((resolve) => setTimeout(resolve, 100));
            try {
              if ((await fetch(url, { signal: AbortSignal.timeout(2000) })).ok)
                break;
            } catch {}
          }
        }
        if (verifyStandalone) {
          const response = await fetch(new URL("game.js", url), {
            signal: AbortSignal.timeout(3000),
          });
          assert.ok(
            response.ok,
            `could not read runtime at ${response.url}: ${response.status}`,
          );
          assert.deepEqual(
            Buffer.from(await response.arrayBuffer()),
            await readFile(new URL("game.js", runtime)),
            `port ${port} must serve this working tree`,
          );
        }
        browser = await chromium.launch({
          executablePath: "/usr/bin/google-chrome",
          args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
        });
      }
      context = await browser.newContext({
        viewport: { width: 1280, height: 720 },
      });
      page = await context.newPage();
      page.setDefaultTimeout(120000);
      if (endpoint) await verifyRuntime(page);
      return page;
    },
    async captureFailure(evidence) {
      const current = page && currentPage(page);
      if (!current || current.isClosed()) return;
      await current
        .screenshot({ path: `${evidence}/failure.png`, timeout: 10000 })
        .catch(() => {});
      try {
        await writeFile(
          `${evidence}/failure-state.json`,
          JSON.stringify(await snapshot(current), null, 2),
        );
      } catch {}
    },
    async close() {
      const result = { ownedServer: Boolean(server), errors: [] };
      if (context) {
        result.ownedContextClosed = false;
        try {
          await context.close();
          result.ownedContextClosed = true;
        } catch (error) {
          result.errors.push(error.message);
        }
      }
      if (page) {
        try {
          await disconnectReplacementBrowsers(page);
        } catch (error) {
          result.errors.push(error.message);
        }
      }
      if (browser) {
        // Playwright closes the transport for a connected browser.
        try {
          await browser.close();
        } catch (error) {
          result.errors.push(error.message);
        }
        result[endpoint ? "cdpDisconnected" : "browserClosed"] =
          !browser.isConnected();
      }
      if (server) {
        if (server.exitCode === null && server.signalCode === null) {
          server.kill();
        }
        try {
          await serverDone;
        } catch (error) {
          result.errors.push(error.message);
        }
        result.serverExited =
          server.exitCode !== null || server.signalCode !== null;
      }
      return result;
    },
  };
}

async function verifyRuntime(page) {
  // A static source document establishes the PC origin without booting the game.
  await page.goto(new URL("game.js", url).href);
  for (const file of await readdir(runtime)) {
    if (!/\.(js|html|css)$/.test(file)) continue;
    const served = await page.evaluate(async (href) => {
      const response = await fetch(href, {
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok)
        throw new Error(`Runtime fetch ${response.status}: ${href}`);
      const blob = await response.blob();
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(",")[1]);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
      });
    }, new URL(file, url).href);
    assert.ok(
      Buffer.from(served, "base64").equals(
        await readFile(new URL(file, runtime)),
      ),
      `PC runtime mismatch: ${file} at ${url}`,
    );
  }
}
