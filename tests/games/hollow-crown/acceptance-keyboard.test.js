import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {keyboardPilotRepro} from '../../hollow-crown/keyboard-pilot-repro.mjs';

test('actual keyboard pilot wins all fourteen rooms across boss observer stop/restart boundaries',async()=>{
 const result=await keyboardPilotRepro();
 assert.equal(result.won,true);assert.equal(result.rooms,14);
 assert.deepEqual(result.boundaries,['regent-1','regent-2','arbiter-1','arbiter-2']);
});
test('acceptance live boss captures have a defensive keyboard pilot installed before resume',async()=>{
 const source=await readFile(new URL('../../hollow-crown/acceptance.mjs',import.meta.url),'utf8');
 const capture=source.slice(source.indexOf('const files=[];for(const width'),source.indexOf('bossCaptures.add(boundary.key)'));
 assert.match(capture,/await installPilot\(page,\{defensive:true\}\);\s*await resumePrimary\(page\);/);
 assert.match(capture,/await assertLive\(\);await shot\(boundary.key\+'-live-'\+width,boundary.key,boundary.id\);await assertLive\(\);/);
 assert.match(capture,/await page.click\('#pause-button'\)[\s\S]*acceptancePilot.stop\(\)/);
});

test('defensive capture input preserves all four live boss phases for two viewport transfers and campaign victory',async()=>{
 const result=await keyboardPilotRepro({captureDefenseSeconds:100});
 assert.equal(result.won,true);assert.equal(result.rooms,14);
 assert.deepEqual(result.boundaries,['regent-1','regent-2','arbiter-1','arbiter-2']);
});
