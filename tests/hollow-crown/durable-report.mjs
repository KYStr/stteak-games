import {mkdirSync,writeFileSync} from 'node:fs';
import {artifact,artifactDir} from './test-config.mjs';
// Sync writes happen before the harness signal handler closes owned contexts.
export function durableReport(report,name){
 mkdirSync(artifactDir,{recursive:true});report.passed=false;report.incomplete=true;
 const persist=()=>writeFileSync(artifact(name),JSON.stringify(report,null,2)+'\n');
 for(const signal of ['SIGTERM','SIGINT'])process.prependOnceListener(signal,()=>{
  report.passed=false;report.incomplete=true;report.signal=signal;persist();
 });
 persist();return persist;
}
export async function resumePrimary(page){
 const button=page.locator('.primary[data-action="resume"]');
 if(await button.count()!==1)throw Error('Expected exactly one primary resume control');
 await button.click();
}
