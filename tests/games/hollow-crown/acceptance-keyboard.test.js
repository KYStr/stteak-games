import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {keyboardPilotRepro} from '../../hollow-crown/keyboard-pilot-repro.mjs';

test('actual keyboard pilot wins all fourteen rooms across boss observer stop/restart boundaries',async()=>{
 const result=await keyboardPilotRepro();
 assert.equal(result.won,true);assert.equal(result.rooms,14);
 assert.deepEqual(result.boundaries,['regent-1','regent-2','arbiter-1','arbiter-2']);
});
test('acceptance live boss captures have a keyboard pilot installed before resume',async()=>{
 const source=await readFile(new URL('../../hollow-crown/acceptance.mjs',import.meta.url),'utf8');
 const capture=source.slice(source.indexOf('const files=[];for(const width'),source.indexOf('bossCaptures.add(boundary.key)'));
 assert.match(capture,/await installPilot\(page\);\s*await resumePrimary\(page\);/);
 assert.match(capture,/await assertLive\(\);await shot\(boundary.key\+'-live-'\+width\);await assertLive\(\);/);
 assert.match(capture,/acceptancePilot.stop\(\)[\s\S]*await page.click\('#pause-button'\)/);
});
