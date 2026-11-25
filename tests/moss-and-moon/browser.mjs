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
export async function openBrowser(options={}) {
 if(process.env.MOSS_CDP_URL) {
  const browser=await chromium.connectOverCDP(process.env.MOSS_CDP_URL);
  const owned=new Set(),newContext=browser.newContext.bind(browser),close=browser.close.bind(browser);
  browser.newContext=async options=>{const context=await newContext(options);owned.add(context);context.on('close',()=>owned.delete(context));return context;};
  browser.contexts=()=>Array.from(owned);
  browser.newPage=async options=>{const context=await browser.newContext(options);return context.newPage();};
  let closed=false;
  browser.close=async()=>{if(closed)return;closed=true;for(const context of owned)await context.close().catch(()=>{});await close();};
  return browser;
 }
 const executablePath=process.env.MOSS_CHROME||[
  '/usr/bin/google-chrome',fileURLToPath(new URL('tidebound-chromium/chrome-linux/chrome',shared))
 ].find(path=>existsSync(path));
 if(!executablePath)throw new Error('Chrome not found; set MOSS_CHROME to its executable');
 return chromium.launch({...options,executablePath});
}
