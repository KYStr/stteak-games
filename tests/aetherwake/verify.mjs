import { spawnSync } from 'node:child_process';
import { readFileSync, mkdirSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const bridgeMode=Boolean(process.env.AETHERWAKE_CDP_URL);
const root = fileURLToPath(new URL('../../', import.meta.url));
const out = process.env.AETHERWAKE_EVIDENCE || '/tmp/aetherwake-acceptance';
mkdirSync(out, { recursive: true });
const outcomes=[];
function run(command, args, capture = false) {
  const result = spawnSync(command, args, { cwd: root, env: process.env, stdio: capture ? 'pipe' : 'inherit', encoding: 'utf8' });
  if (capture) {
    writeFileSync(path.join(out, 'unit.tap'), result.stdout + result.stderr);
    console.log(result.stdout.split('\n').slice(-9).join('\n'));
  }
  outcomes.push({command,args,exitCode:result.status,signal:result.signal,error:result.error?.message});
  writeFileSync(path.join(out,'suite-exits.json'),JSON.stringify(outcomes,null,2));
  if (result.status !== 0 && capture) console.error(result.stderr, result.stdout.slice(-5000));
}
const runtime = ['game.js','style.css','index.html','THREE-LICENSE.txt'];
const hashes = () => runtime.map(file => createHash('sha256').update(readFileSync(path.join(root, 'public/games/aetherwake', file))).digest('hex'));
const committed = hashes();
run('npm', ['--prefix','games/aetherwake','run','build']);
if (JSON.stringify(committed) !== JSON.stringify(hashes())) throw new Error('Runtime differs from source build. Rebuild and include public/games/aetherwake.');
console.log('PASS source build reproduces checked runtime bytes');
run('node', ['--experimental-vm-modules','--test', ...['tests/games/aetherwake','tests/aetherwake'].flatMap(dir=>readdirSync(path.join(root,dir)).filter(name=>/\.test\.(?:mjs|js)$/.test(name)).map(name=>`${dir}/${name}`))], true);
run('node', ['tests/aetherwake/gameplay.mjs']);
run('node', ['tests/aetherwake/allocations.mjs']);
process.env.AETHERWAKE_EXPECTED_SHA=hashes()[0];
run('node', ['tests/aetherwake/verify-browser.mjs']);
const failed=outcomes.filter(item=>item.exitCode!==0);
console.log(failed.length ? 'Aetherwake acceptance FAILED. Evidence:' : 'Aetherwake acceptance passed. Evidence:', out);
if(failed.length)process.exit(1);

if(bridgeMode)process.exit(0);
