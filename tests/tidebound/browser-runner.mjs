import {existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
export const cdpEndpoint=process.env.TIDEBOUND_CDP;
export const pcBase='http://127.0.0.1:8122/games/tidebound/';
export async function playwright(){
 const candidates=cdpEndpoint?['/opt/muse/assets/spaces/ts-runtime/dist/node_modules/playwright-core/index.mjs']:['/workspace/stteak8/tools/node_modules/playwright-core/index.mjs'];
 const path=candidates.find(existsSync);
 return import(path||'../../games/tidebound/node_modules/playwright-core/index.mjs');
}
export async function servedHash(page,base){
 const bytes=await page.evaluate(async url=>{const r=await fetch(url+'game.js',{cache:'no-store'});if(!r.ok)throw Error('Runtime HTTP '+r.status);return Array.from(new Uint8Array(await r.arrayBuffer()));},base);
 return createHash('sha256').update(Buffer.from(bytes)).digest('hex');
}
// Playwright Browser.close() on a connectOverCDP connection disconnects the
// client transport. It does not send Browser.close to the shared Chrome.
// Callers must close only their own contexts before disconnecting.
export async function disconnect(browser){await browser?.close();}
