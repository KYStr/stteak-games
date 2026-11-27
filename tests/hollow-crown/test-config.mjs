import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {mkdir,writeFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {spawn} from 'node:child_process';
import net from 'node:net';
export const root=fileURLToPath(new URL('../../',import.meta.url));
export const port=Number(process.env.HOLLOW_TEST_PORT||8103);
if(!Number.isInteger(port)||port<1024||port>65535)throw Error('HOLLOW_TEST_PORT must be an integer TCP port');
export const url=process.env.HOLLOW_BASE_URL||`http://127.0.0.1:${port}/games/hollow-crown/`,origin=new URL(url).origin;
export const artifactDir=resolve(process.env.HOLLOW_EVIDENCE_DIR||join(process.env.HOLLOW_ARTIFACT_DIR||fileURLToPath(new URL('./artifacts/',import.meta.url)),`run-${Date.now()}-${randomUUID()}`));
export const artifact=name=>join(artifactDir,name);
export async function harness(){
  await mkdir(artifactDir,{recursive:true});
  const remote=!!process.env.HOLLOW_CDP_URL;
  let server,browser,cleanupPromise,profileIndex=0;const ownedContexts=new Set();
  const cleanup=()=>cleanupPromise||= (async()=>{try{
    // Playwright close() on connectOverCDP disconnects its transport. Never
    // send the CDP Browser.close command, or close the shared default context.
    if(remote){for(const context of ownedContexts)await context.close().catch(()=>{});await browser?.close();}
    else await browser?.close();
  }finally{if(server&&server.exitCode===null){server.kill('SIGTERM');await new Promise(r=>server.once('exit',r));}process.off('SIGINT',interrupt);process.off('SIGTERM',interrupt);}})();
  const interrupt=signal=>{cleanup().finally(()=>process.exit(signal==='SIGTERM'?143:130));};process.on('SIGINT',interrupt);process.on('SIGTERM',interrupt);
  try {
    if(!remote){
      await new Promise((resolve,reject)=>{const probe=net.createServer();probe.once('error',()=>reject(Error(`Port ${port} is in use.`)));probe.listen(port,'127.0.0.1',()=>probe.close(resolve));});
      server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1','--directory',root+'public'],{stdio:'ignore'});
      let ready=false;for(let i=0;i<50;i++){if(server.exitCode!==null)throw Error(`Server failed on port ${port}`);try{if((await fetch(url)).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}
      if(!ready)throw Error('Server did not start');
    }
    const {chromium}=await import(process.env.PLAYWRIGHT_PATH||'/workspace/stteak8/tools/node_modules/playwright-core/index.mjs');
    browser=remote?await chromium.connectOverCDP(process.env.HOLLOW_CDP_URL):await chromium.launch({executablePath:process.env.HOLLOW_CHROME_PATH||'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
    const newContext=async options=>{
      const context=await browser.newContext(options);ownedContexts.add(context);
      if(process.env.HOLLOW_CAPTURE_PROFILE==='1'){
        const newSession=context.newCDPSession.bind(context);
        context.newCDPSession=async page=>{const session=await newSession(page),send=session.send.bind(session);session.send=async(method,params)=>{const response=await send(method,params);if(method==='HeapProfiler.stopSampling')await writeFile(artifact(`allocation-profile-${profileIndex++}.json`),JSON.stringify(response));return response;};return session;};
      }
      return context;
    };
    // Only contexts created here are owned; never borrow the shared default context.
    const facade={newContext,newPage:async options=>{const context=await newContext(options);return context.newPage();},version:()=>browser.version()};
    return {browser:facade,cleanup};
  }catch(e){await cleanup();throw e;}
}
