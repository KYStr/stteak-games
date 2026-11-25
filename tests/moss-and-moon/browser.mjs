import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
// Shared tooling may live alongside managed worktrees or in the original host.
const shared=new URL('../../../../tools/',import.meta.url);
const playwright=[new URL('node_modules/playwright-core/index.mjs',shared),
 new URL('file:///workspace/stteak8/tools/node_modules/playwright-core/index.mjs'),
 new URL('../../games/moss-and-moon/node_modules/playwright-core/index.mjs',import.meta.url)]
 .find(url=>existsSync(url));
if(!playwright)throw new Error('Install shared playwright-core or run npm ci in games/moss-and-moon');
export const {chromium}=await import(playwright.href);
export const executablePath=process.env.MOSS_CHROME||[
 '/usr/bin/google-chrome',fileURLToPath(new URL('tidebound-chromium/chrome-linux/chrome',shared))
].find(path=>existsSync(path));
if(!executablePath)throw new Error('Chrome not found; set MOSS_CHROME to its executable');
