import {
  ProgressClock,
  WaypointProgress,
  overshootRecovery,
  pollAwarePressure,
  remainingPath,
  subdividePath,
  updatePollInterval,
} from "./progress-clock.mjs";
import assert from "node:assert/strict";
import { planTacticalPath } from "../../games/dust-redemption/enemy-tactics.js";
export const port = Number(process.env.DUST_PORT ?? 8102);
assert.ok(
  Number.isInteger(port) && port >= 1 && port <= 65535,
  "DUST_PORT must be an integer 1–65535",
);
export const url =
  process.env.DUST_CDP_URL && process.env.DUST_BASE_URL
    ? `${process.env.DUST_BASE_URL.replace(/\/+$/, "")}/`
    : `http://127.0.0.1:${port}/games/dust-redemption/`;
export const snapshot = (p) => p.evaluate(() => dustDiagnostics());
// Playwright runs this self-contained function with an undefined argument.
// Passing diagnostics explicitly lets unit tests exercise the same projection.
export function movementFieldsOf(d = dustDiagnostics()) {
  const { mode, player, camera, challenge, stats, profile, field, nightFlow } =
    d;
  const traversal = field?.traversal,
    onward = field?.onward;
  return {
    mode,
    player: player
      ? {
          x: player.x,
          z: player.z,
          hp: player.hp,
        }
      : null,
    camera,
    challenge: challenge ? { activeSeconds: challenge.activeSeconds } : null,
    stats: { itemsUsed: stats.itemsUsed },
    profile: profile
      ? {
          equipment: { item: profile.equipment?.item },
          supplies: { medicine: profile.supplies?.medicine },
        }
      : null,
    field: {
      active: field?.active,
      traversal: traversal
        ? {
            type: traversal.type,
            index: traversal.index,
            route: traversal.route,
          }
        : null,
      onward: onward
        ? {
            following: onward.following,
            members: onward.following
              ? onward.members?.map(({ position }) => ({ position }))
              : undefined,
          }
        : null,
      state: {
        progress: { "night-escort": field?.state?.progress?.["night-escort"] },
      },
    },
    nightFlow: nightFlow?.party
      ? {
          party: {
            members:
              nightFlow.party.members?.map(({ state, position }) => ({
                state,
                position,
              })) ?? [],
          },
        }
      : null,
  };
}
export const movementSnapshot = (p) => p.evaluate(movementFieldsOf);
export function completedEscortWaypoint(d, target) {
  const traversal = d.field?.traversal;
  if (
    traversal?.type !== "escort" ||
    !Array.isArray(traversal.route) ||
    !Number.isInteger(traversal.index) ||
    traversal.index <= 0
  )
    return false;
  return traversal.route.some(
    (point, index) =>
      index < traversal.index &&
      Math.hypot(point[0] - target.x, point[1] - target.z) <= 0.01,
  );
}
export function needsSupply(d) {
  const threshold =
    d.profile?.equipment?.item === "medkit"
      ? Math.min(45, 65 - 10 * (d.profile.supplies?.medicine || 0))
      : 45;
  return d.stats.itemsUsed === 0 && d.player.hp < threshold;
}
export function trailingFollowers(d, target) {
  const members = d.field.onward?.following
    ? d.field.onward.members
    : d.field.traversal?.type === "escort"
      ? d.nightFlow?.party.members
      : null;
  if (!members) return false;
  const remaining = Math.hypot(d.player.x - target.x, d.player.z - target.z);
  return members.some(
    (m) =>
      Math.hypot(m.position[0] - d.player.x, m.position[1] - d.player.z) > 4 &&
      Math.hypot(m.position[0] - target.x, m.position[1] - target.z) >
        remaining + 0.1,
  );
}
export async function waitForProgress(page, predicate, options = {}) {
  const initial = await snapshot(page),
    mission = initial.mission;
  const clock = new ProgressClock({
    ...options,
    stallEligible:
      options.stallEligible ||
      (options.escort
        ? (d) =>
            d.nightFlow.party.members.every(
              (m) =>
                Math.hypot(
                  m.position[0] - d.player.x,
                  m.position[1] - d.player.z,
                ) <= 6,
            )
        : undefined),
    valid(d) {
      assert.equal(d.mission, mission, `${options.label}: wrong mission`);
      assert.ok(
        ["playing", "field"].includes(d.mode),
        `${options.label}: unexpected modal ${d.mode}`,
      );
      if (options.escort) {
        const members = d.nightFlow?.party.members;
        assert.equal(
          members?.length,
          3,
          `${options.label}: missing family member`,
        );
        assert.deepEqual(
          members.map((m) => m.id).sort(),
          initial.nightFlow.party.members.map((m) => m.id).sort(),
        );
      }
      options.valid?.(d);
    },
  });
  let lastLog = Date.now();
  while (true) {
    const d = await snapshot(page);
    clock.observe(d);
    if (predicate(d)) return d;
    if (Date.now() - lastLog >= 30000) {
      console.log(
        `${options.label}: ${Math.round(clock.lastSim - clock.startSim)} simulated seconds progressed`,
      );
      lastLog = Date.now();
    }
    await page.waitForTimeout(500);
  }
}
export async function click(p, selector) {
  const target = p.locator(selector).filter({ visible: true }).first();
  await target.waitFor({ state: "visible" });
  assert.equal(await target.isEnabled(), true, `disabled control ${selector}`);
  // Static inspection scenes deliberately skip WebGL submissions. Under shared
  // SwiftShader Chrome's frame-based stability poll can stall even on an
  // unchanged button. Scroll, validate the actual hit target, then send native
  // pointer input; never force a click or invoke the DOM/event handler.
  await target.evaluate((el) =>
    el.scrollIntoView({
      block: "nearest",
      inline: "nearest",
      behavior: "instant",
    }),
  );
  const rect = await target.boundingBox();
  assert.ok(
    rect && rect.width > 0 && rect.height > 0,
    `visible bounds ${selector}`,
  );
  const point = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  assert.equal(
    await target.evaluate((el, point) => {
      const hit = document.elementFromPoint(point.x, point.y);
      return hit === el || el.contains(hit);
    }, point),
    true,
    `unobstructed control ${selector}`,
  );
  await p.mouse.click(point.x, point.y);
}
export async function action(p, a, extra = "") {
  await click(p, `#overlay [data-action="${a}"]:not(:disabled)${extra}`);
}
export async function mode(p, expected) {
  await p.waitForFunction((m) => dustDiagnostics().mode === m, expected, {
    timeout: 180000,
  });
}
export async function start(p) {
  await p.goto(url);
  await mode(p, "title");
  await action(p, "hub");
  await action(p, "brief");
  await action(p, "deploy");
  await mode(p, "playing");
}
function reachedSheet(d, target) {
  if (d.mode !== "field" || d.field?.traversal) return false;
  const gap = Math.hypot(d.player.x - target.x, d.player.z - target.z);
  if (gap < 2) return true;
  // Escort completion opens its real sheet within the authored 3m arrival
  // threshold. All three identities must have arrived; this never accepts an
  // arbitrary interruption or changes their/player positions.
  return (
    gap < 3.1 &&
    d.field.active === "night-escort" &&
    d.field.state.progress["night-escort"]?.includes("group-checkpoints") &&
    d.nightFlow?.party.members.length === 3 &&
    d.nightFlow.party.members.every((m) => m.state === "safe")
  );
}
export class NoReachableRouteError extends Error {}

export async function walk(p, target, radius = 1.6, replans = 0, onSample) {
  let d = await snapshot(p);
  if (completedEscortWaypoint(d, target)) {
    assert.equal(
      d.mode,
      "playing",
      "completed waypoint cannot hide a death or interruption",
    );
    return;
  }
  const from = d.player;
  // The attached cart moves with input. Keep its real collider in the game;
  // omit that one moving body only from this driver's static route search.
  const planningColliders =
    d.field?.traversal?.type === "push"
      ? d.colliders.filter((b) => b.kind !== "pact-cart")
      : d.colliders;
  const candidates = [
    target,
    ...Array.from({ length: radius === 0 ? 0 : 24 }, (_, i) => ({
      x: target.x + Math.cos((i * Math.PI) / 12) * radius,
      z: target.z + Math.sin((i * Math.PI) / 12) * radius,
    })),
  ];
  let path = null;
  for (const bodyRadius of [d.player.handsOccupied ? 0.8 : 0.45, 0.4, 0.34]) {
    for (const to of candidates) {
      const candidate = planTacticalPath({
        from,
        to,
        colliders: planningColliders,
        radius: bodyRadius,
        bounds: 22.5,
        maxDistance: 120,
      });
      if (candidate) {
        // Prefer the exact target, then the first reachable point inside the
        // requested tolerance. Re-solving every candidate for a global minimum
        // blocks the Node driver under shared CPU load without improving proof.
        path = candidate;
        break;
      }
    }
    if (path) break;
  }
  if (!path) {
    throw new NoReachableRouteError(
      `No reachable route to ${JSON.stringify(target)}`,
    );
  }
  if (
    await p.locator("body").evaluate((el) => el.classList.contains("touch"))
  ) {
    const pad = await p.locator("#move-pad").boundingBox(),
      cx = pad.x + pad.width / 2,
      cy = pad.y + pad.height / 2,
      r = pad.width * 0.38;
    await p.mouse.move(cx, cy);
    await p.mouse.down();
    let retry = false,
      pollInterval,
      simCycleEMA,
      lastPollWall,
      lastPollSim,
      heldPressure = 0;
    const pollTrace = [];
    const center = async () => {
      await p.mouse.move(cx, cy);
      heldPressure = 0;
    };
    // The onward corner callback reads colliders, so onSample walks use full polls.
    const sample = onSample ? snapshot : movementSnapshot;
    const poll = async (waypoint) => {
      const started = Date.now();
      const state = await sample(p);
      const finished = Date.now(),
        sim = state.challenge?.activeSeconds;
      // Include the input and wait between snapshots in the hold interval.
      pollInterval = updatePollInterval(
        pollInterval,
        (finished - (lastPollWall ?? started)) / 1000,
      );
      const simGapBefore =
        lastPollSim == null || sim == null ? null : sim - lastPollSim;
      if (simGapBefore !== null)
        simCycleEMA = updatePollInterval(simCycleEMA, simGapBefore);
      pollTrace.push({
        wallMs: finished - started,
        simGapBefore,
        simCycleEMA: simCycleEMA ?? null,
        pollSeconds: null,
        gap: state.player
          ? Math.hypot(waypoint.x - state.player.x, waypoint.z - state.player.z)
          : null,
        pressure: heldPressure,
        centered: heldPressure === 0,
      });
      if (pollTrace.length > 200) pollTrace.shift();
      lastPollWall = finished;
      lastPollSim = sim;
      return state;
    };
    try {
      const route = [path[0], ...subdividePath(path)];
      const progress = new WaypointProgress();
      let index = 1,
        previousRemaining,
        recovering = false;
      const waypointClock = (waypoint) =>
        new ProgressClock({
          label: "analog movement",
          simulationBudget:
            Math.hypot(waypoint.x - d.player.x, waypoint.z - d.player.z) / 2.4 +
            30,
        });
      let clock = route.length > 1 ? waypointClock(route[index]) : undefined;
      while (index < route.length) {
        d = await poll(route[index]);
        if (completedEscortWaypoint(d, target)) {
          assert.equal(
            d.mode,
            "playing",
            "completed waypoint cannot hide a death or interruption",
          );
          return;
        }
        if (reachedSheet(d, target)) return;
        assert.equal(d.mode, "playing");
        const resumed = onSample && (await onSample(d));
        if (resumed) {
          await center();
          await p.mouse.down();
          d = await poll(route[index]);
        }
        if (needsSupply(d)) await p.keyboard.press("KeyF");
        const routeState = remainingPath(route, d.player, index);
        const { waypoint, gap, remaining, brakeDistance, arrived } = routeState;
        const traceEntry = pollTrace.at(-1);
        traceEntry.remaining = remaining;
        traceEntry.brakeDistance = brakeDistance;
        if (routeState.index !== index) {
          index = routeState.index;
          clock = waypointClock(waypoint);
        }
        const waiting = trailingFollowers(d, waypoint);
        if (!waiting && arrived) break;
        try {
          clock.observe(d);
        } catch (error) {
          error.pollTrace = pollTrace;
          error.message += `; pollTrace: ${JSON.stringify(pollTrace)}`;
          throw error;
        }
        const stalled = progress.observe(remaining, d.challenge.activeSeconds, {
          suspended: waiting || resumed,
        });
        if (waiting) {
          previousRemaining = undefined;
          recovering = false;
          await center();
          await p.waitForTimeout(180);
          continue;
        }
        // Give a neutralized stick one fresh steering update before acting
        // on a stall. The progress clock still counts the neutral cycle.
        if (stalled && !recovering) {
          if (replans >= 2) {
            await center();
            const full = await snapshot(p);
            assert.ok(
              replans < 2,
              `Native movement stalled after replanning: ${JSON.stringify({ player: d.player, waypoint, target, colliders: full.colliders, pollTrace })}`,
            );
          }
          // Release and re-acquire the real stick, briefly retrace the last
          // certified segment, then plan again from current collision bounds.
          await center();
          await p.mouse.up();
          await p.mouse.down();
          const previous = route[index - 1];
          const rx = previous.x - d.player.x,
            rz = previous.z - d.player.z,
            len = Math.hypot(rx, rz),
            angle = Math.PI / 4 + (d.camera * Math.PI) / 2;
          if (len > 0.05) {
            await p.mouse.move(
              cx +
                ((rx * Math.cos(angle) - rz * Math.sin(angle)) / len) * r * 0.4,
              cy +
                ((rx * Math.sin(angle) + rz * Math.cos(angle)) / len) * r * 0.4,
            );
            await p.waitForTimeout(500);
          }
          retry = true;
          break;
        }
        if (!resumed && overshootRecovery(previousRemaining, remaining)) {
          // Drop the comparison baseline so the next poll can steer from
          // its fresh position. WaypointProgress keeps its best remaining distance.
          previousRemaining = undefined;
          recovering = true;
          await center();
          continue;
        }
        previousRemaining = remaining;
        recovering = false;
        const dx = waypoint.x - d.player.x,
          dz = waypoint.z - d.player.z;
        const a = Math.PI / 4 + (d.camera * Math.PI) / 2;
        const pollSeconds = simCycleEMA ?? pollInterval;
        traceEntry.pollSeconds = pollSeconds;
        const pressure = pollAwarePressure(
          brakeDistance,
          d.field.traversal?.type === "push",
          pollSeconds,
        );
        await p.mouse.move(
          cx + ((dx * Math.cos(a) - dz * Math.sin(a)) / gap) * r * pressure,
          cy + ((dx * Math.sin(a) + dz * Math.cos(a)) / gap) * r * pressure,
        );
        heldPressure = pressure;
        await p.waitForTimeout(Math.max(50, Math.min(120, (gap / 5) * 700)));
      }
    } finally {
      // Neutralize the real stick before releasing capture. A slow software
      // render can otherwise leave the last deflection active past the sampled
      // arrival position while the pointer-up command is being delivered.
      await center();
      await p.mouse.up();
    }
    if (retry) return walk(p, target, radius, replans + 1, onSample);
    const settled = await snapshot(p),
      end = path.at(-1);
    if (
      settled.mode === "playing" &&
      !completedEscortWaypoint(settled, target) &&
      Math.hypot(settled.player.x - end.x, settled.player.z - end.z) > 0.3
    ) {
      assert.ok(
        replans < 2,
        `native stick release did not settle: ${JSON.stringify({ target, end, player: settled.player, replans, pollTrace })}`,
      );
      return walk(p, target, radius, replans + 1, onSample);
    }
    return;
  }
  const route = [];
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i],
      n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.75);
    for (let j = 1; j <= n; j++)
      route.push({
        x: a.x + ((b.x - a.x) * j) / n,
        z: a.z + ((b.z - a.z) * j) / n,
      });
  }
  for (const waypoint of route) {
    let tries = 0;
    const clock = new ProgressClock({
      label: "keyboard movement",
      simulationBudget:
        Math.hypot(waypoint.x - d.player.x, waypoint.z - d.player.z) / 2.4 + 30,
    });
    while (true) {
      d = await snapshot(p);
      if (completedEscortWaypoint(d, target)) {
        assert.equal(
          d.mode,
          "playing",
          "completed waypoint cannot hide a death or interruption",
        );
        return;
      }
      if (reachedSheet(d, target)) return;
      assert.equal(d.mode, "playing", `Walking interrupted: ${d.mode}`);
      if (onSample && (await onSample(d))) d = await snapshot(p);
      if (needsSupply(d)) await p.keyboard.press("KeyF");
      if (trailingFollowers(d, waypoint)) {
        clock.observe(d);
        await p.waitForTimeout(500);
        continue;
      }
      const dx = waypoint.x - d.player.x,
        dz = waypoint.z - d.player.z,
        gap = Math.hypot(dx, dz);
      if (gap < 0.26 || (tries > 12 && gap < 0.6)) break;
      tries++;
      clock.observe(d);
      const a = Math.PI / 4 + (d.camera * Math.PI) / 2,
        x = dx * Math.cos(a) - dz * Math.sin(a),
        z = dx * Math.sin(a) + dz * Math.cos(a),
        angle = Math.atan2(z, x),
        sector = Math.round(angle / (Math.PI / 4));
      const sx = Math.round(Math.cos((sector * Math.PI) / 4)),
        sz = Math.round(Math.sin((sector * Math.PI) / 4));
      const held = [
        ...(sx ? [sx > 0 ? "KeyD" : "KeyA"] : []),
        ...(sz ? [sz > 0 ? "KeyS" : "KeyW"] : []),
      ];
      for (const k of held) await p.keyboard.down(k);
      await p.waitForTimeout(Math.max(35, Math.min(130, (gap / 5) * 1000)));
      for (const k of held) await p.keyboard.up(k);
    }
  }
}
