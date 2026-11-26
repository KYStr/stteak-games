import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

for(const errors of [[],['synthetic collected page error']])test(`feedback terminal contract: ${errors.length} errors`,async()=>{
  const dir=await mkdtemp(join(tmpdir(),'hollow-feedback-'));
  try{
    const module=new URL('../../hollow-crown/feedback-finalizer.mjs',import.meta.url).href;
    const child=spawnSync(process.execPath,['--input-type=module','-e',`
      import {finishFeedback} from ${JSON.stringify(module)};
      import {writeFile} from 'node:fs/promises';
      const artifact=name=>${JSON.stringify(dir)}+'/'+name;
      const page={evaluate:async()=>({fixture:true}),url:()=> 'fixture:',viewportSize:()=>({width:1280,height:720}),context:()=>({newCDPSession:async()=>({send:async()=>({data:Buffer.from('screenshot').toString('base64')}),detach:async()=>{}})})};
      await finishFeedback({errors:${JSON.stringify(errors)}},{page,artifact,cleanup:()=>writeFile(artifact('cleanup'),'done')});
    `],{encoding:'utf8'});
    assert.equal(child.status,errors.length?1:0,child.stderr);
    const report=JSON.parse(await readFile(join(dir,'feedback.json'),'utf8'));
    assert.equal(report.passed,!errors.length);
    assert.equal(await readFile(join(dir,'cleanup'),'utf8'),'done');
    if(errors.length){assert.match(report.failure,/Feedback collected browser errors/);assert.equal(await readFile(join(dir,'feedback-failure.png'),'utf8'),'screenshot');}
  }finally{await rm(dir,{recursive:true,force:true});}
});
