import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';

export function browserConfig(env=process.env){
  const cdpURL=env.NEON_CDP_URL||null;
  assert.ok(!cdpURL||env.NEON_GAME_URL,'NEON_CDP_URL requires explicit NEON_GAME_URL');
  const gameURL=env.NEON_GAME_URL||`http://127.0.0.1:${env.NEON_PORT||8105}/games/neon-drift/`;
  assert.ok(['http:','https:'].includes(new URL(gameURL).protocol),'NEON_GAME_URL must be an HTTP(S) URL');
  return {cdpURL,gameURL,external:!!env.NEON_GAME_URL};
}
export async function verifyServedBundle(gameURL,candidate,fetcher=fetch){
  const url=new URL('game.js',gameURL).href;
  const response=await fetcher(url,{cache:'no-store',signal:AbortSignal.timeout(60000)});
  assert.equal(response.status,200,`Bundle HTTP status: ${url}`);
  const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
  const expected=sha(await readFile(candidate)),served=sha(Buffer.from(await response.arrayBuffer()));
  assert.equal(served,expected,`Stale served bundle at ${url}; synchronize public/games/neon-drift before CDP acceptance`);
  return {url,expected,served,match:true};
}
export function gateUpdatePhases(report){
  for(const phase of ['normal','ghost']){
    const update=report[phase+'Update'];
    if(!(update?.count>0&&Number.isFinite(update.p95)&&update.p95<=6))report.failures.push(`${phase} complete non-render update p95 <=6ms with samples`);
  }
  return report.failures.length===0;
}
export function releasePassed(phases){
  return phases.length===7&&phases.every(p=>p.complete===true&&p.passed===true);
}
