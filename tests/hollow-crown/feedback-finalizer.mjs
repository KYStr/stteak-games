import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';

// The browser runner and child contract fixture share the terminal exit path.
export async function finishFeedback(report,{error,page,artifact,cleanup}){
  try{
    if(error)throw error;
    assert.deepEqual(report.errors,[],'Feedback collected browser errors');
    report.passed=true;
  }catch(e){
    report.passed=false;report.failure=e.stack;process.exitCode=1;
    report.snapshot=await page?.evaluate(()=>hollowCrownDiagnostics.snapshot()).catch(()=>null);
    await page?.screenshot({path:artifact('feedback-failure.png')}).catch(()=>{});
    console.error(e);
  }finally{
    try{await writeFile(artifact('feedback.json'),JSON.stringify(report,null,2));}
    finally{await cleanup();}
  }
}
