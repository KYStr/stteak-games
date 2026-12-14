import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
// Preserve the QA defaults, with the same tools under the mapped workspace.
const mappedModule=fileURLToPath(new URL('../../../../tools/node_modules/playwright-core/index.mjs',import.meta.url));
export const {chromium}=await import(process.env.NEON_PLAYWRIGHT_MODULE||(existsSync('/workspace/stteak8/tools/node_modules/playwright-core/index.mjs')?'/workspace/stteak8/tools/node_modules/playwright-core/index.mjs':mappedModule));
export const browserExecutable=process.env.NEON_BROWSER_BIN||(existsSync('/usr/bin/google-chrome')?'/usr/bin/google-chrome':'/opt/meta-chromium/chrome');

import {browserConfig} from './runner-contract.mjs';
// The CDP browser belongs to the bridge. Only contexts made here are ours.
export async function openBrowserSession(config=browserConfig(),driver=chromium){
  const browser=config.cdpURL
    ?await driver.connectOverCDP(config.cdpURL,{timeout:150000})
    :await driver.launch({executablePath:browserExecutable,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  const contexts=new Set();let closed=false,closing;
  const close=()=>closing??=(async()=>{closed=true;await Promise.allSettled([...contexts].map(context=>context.close()));if(!config.cdpURL)await browser.close();})();
  const signals=['SIGINT','SIGTERM'];
  const interrupt=()=>{process.exitCode=1;void close();};
  for(const signal of signals)process.once(signal,interrupt);
  return {async newPage(){assertOpen();const context=await browser.newContext({viewport:{width:1280,height:720}});if(closed){await context.close();throw Error('Browser session closed during context creation');}contexts.add(context);
    if(config.cdpURL)context.setDefaultTimeout?.(150000);
    return context.newPage();},async close(){for(const signal of signals)process.removeListener(signal,interrupt);await close();}};
  function assertOpen(){if(closed)throw Error('Browser session closed');}
}
export async function collectBrowserErrors(page,report){
  report.consoleErrors??=[];report.pageErrors??=[];report.failedRequests??=[];report.httpErrors??=[];report.policyViolations??=[];
  page.on('console',m=>{if(m.type()==='error')report.consoleErrors.push(m.text());});
  page.on('pageerror',e=>report.pageErrors.push(e.stack||e.message));
  page.on('requestfailed',r=>report.failedRequests.push({url:r.url(),reason:r.failure()}));
  page.on('response',r=>{if(r.status()>=400)report.httpErrors.push({url:r.url(),status:r.status()});});
  await page.exposeFunction('__neonPolicyViolation',event=>report.policyViolations.push(event));
  await page.addInitScript(()=>document.addEventListener('securitypolicyviolation',e=>{void window.__neonPolicyViolation({directive:e.violatedDirective,blockedURI:e.blockedURI});}));
}
export function browserErrorsEmpty(report){return ['consoleErrors','pageErrors','failedRequests','httpErrors','policyViolations'].every(key=>report[key]?.length===0);}

// CDP retains a client WebSocket after owned contexts close. End this CLI client
// only after awaited cleanup/artifact writes; never send Browser.close to Chrome.
export async function finishBrowserProcess(config){
  if(!config.cdpURL)return;
  await new Promise(resolve=>process.stdout.write('',resolve));
  await new Promise(resolve=>process.stderr.write('',resolve));
  process.exit(process.exitCode||0);
}
