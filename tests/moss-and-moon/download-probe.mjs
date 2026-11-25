// Minimal CDP repro: native mode preserves saveAs failure; default tests the fix.
// MOSS_DOWNLOAD_TRANSPORT=native MOSS_CDP_URL=... MOSS_BASE_URL=... node tests/moss-and-moon/download-probe.mjs
import assert from 'node:assert/strict';
import {tmpdir} from 'node:os';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {openBrowser} from './browser.mjs';
import {downloadFromUI} from './downloads.mjs';
import {base,ensureServer} from './server.mjs';
const artifacts=(process.env.MOSS_ARTIFACTS||'/tmp/moss-download-probe');
await mkdir(artifacts,{recursive:true});
let browser,server,cdp;const report={transport:process.env.MOSS_DOWNLOAD_TRANSPORT||'cdp-page-blob',nodeTempDirectory:tmpdir(),events:[]};
try {
 server=await ensureServer();browser=await openBrowser();
 const context=await browser.newContext({acceptDownloads:true});
 const page=await context.newPage();page.setDefaultTimeout(90000);
 if(process.env.MOSS_CDP_URL){
  cdp=await browser.newBrowserCDPSession();
  report.browserVersion=await cdp.send('Browser.getVersion');
  for(const event of ['Browser.downloadWillBegin','Browser.downloadProgress'])cdp.on(event,data=>report.events.push({event,...data}));
 }
 report.browserPlatform=await page.evaluate(()=>navigator.platform);
 assert.equal((await page.goto(base)).status(),200);
 await page.waitForFunction(()=>window.mossDiagnostics);
 await page.locator('#new-mode').selectOption('free');await page.locator('#start').click();
 await page.keyboard.press('Escape');
 const download=await downloadFromUI(page,()=>page.locator('[data-export]').click());
 await download.saveAs(artifacts+'/probe-export.json');
 report.download=download.evidence;
 const exported=JSON.parse(await readFile(artifacts+'/probe-export.json','utf8'));
 assert.equal(exported.game,'moss-and-moon');assert.ok(exported.state);
 report.result='PASS';
} catch(error){report.result='FAIL';report.error=String(error);throw error;}
finally{await writeFile(artifacts+'/probe.json',JSON.stringify(report,null,2));await cdp?.detach();await browser?.close();server?.kill('SIGTERM');}
