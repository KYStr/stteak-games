import test from 'node:test';
import assert from 'node:assert/strict';
import {resultNextStep} from '../../../games/neon-drift/src/presentation.js';
test('school advice selects the first incomplete task before race advice',()=>{
  const tutorial={},tasks=['accelerate','entry','control','exit','recover'];
  const prompts=['下次目標：按住 W／油門，加速到 40 km/h，完成第一項任務。','下次目標：保持速度，配合方向與手煞車進入側滑。','下次目標：依當段進度提示，維持兩秒乾淨漂移。','下次目標：鬆開手煞車並收油或輕煞，讓車身回穩並入袋。','下次目標：按 R／回正，完成最後一項練習。'];
  for(let i=0;i<tasks.length;i++){assert.equal(resultNextStep({mode:'tutorial',collisions:5,tutorial}),prompts[i]);tutorial[tasks[i]]=true;}
  assert.equal(resultNextStep({mode:'tutorial',tutorial}),'五項練習已完成。返回車庫，開始自由挑戰或午夜巡迴。');
});
test('normal collision, drift and time advice is unchanged',()=>{
  for(const mode of ['time','drift'])assert.equal(resultNextStep({mode,collisions:1}),'下次目標：彎前先鬆油煞車，減少護欄碰撞，保住出彎速度。');
  assert.equal(resultNextStep({mode:'drift',collisions:0}),'下次目標：延長乾淨側滑至 ×4，試試內側黃色支線。');
  assert.equal(resultNextStep({mode:'time',collisions:0}),'下次目標：觀察幽靈車，在慢扇區更早準備出彎。');
});
