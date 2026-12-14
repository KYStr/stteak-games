# Neon Drift release runner

The single release command is `npm --prefix games/neon-drift run acceptance`.
It cleans and rebuilds the public game, then runs all units, 36 golden traces,
calibration, baselines, functional browser acceptance and allocation performance,
in that order. `release.json` records every phase; aggregate `acceptance.json`
passes only when every phase completes and passes. Logs and partial browser and
allocation reports remain in `NEON_ARTIFACT_DIR` on failure. Release runs always
use all browser cases without resume reuse.

For the existing Lane 2 bridge, first build and synchronize **only**
`public/games/neon-drift/` to `D:/muse_render/stteak-public-lane2/games/neon-drift/`.
Then invoke:

```sh
NEON_CDP_URL=http://127.0.0.1:9232 \
NEON_GAME_URL=http://127.0.0.1:8132/games/neon-drift/ \
NEON_ARTIFACT_DIR=/absolute/path/to/verification \
npm --prefix games/neon-drift run acceptance
```

The clean rebuild must reproduce the synchronized candidate. Both browser phases
fetch `game.js` and verify SHA-256 against the local built candidate before
navigation; a stale copy fails, requiring synchronization and a fresh release run.
CDP mode attaches to the shared browser and owns only its new contexts. Without
an external URL the runners retain their local server/browser mode.
Do not run final allocation windows alongside other lanes' heavy runs.

After owned contexts close and artifacts are written, CDP CLI runners flush their
logs and exit their own Node process to release the client connection. They never
call `browser.close()` on the shared Chrome. The bundle fetch has a bounded
60-second network timeout for the SSH bridge; CPU/allocation gates are unchanged.

For a high-latency CDP bridge, set `NEON_PARALLEL=1` on the same command
to run up to three independent functional suites in fresh contexts over
one connection. Matrix and Tour start first. After a shared context loss
paused five suites together, the runner limits simultaneous WebGL contexts
and runs allocation separately in `NEON_ARTIFACT_DIR/allocation` after all
functional contexts close. An unexpected GPU reset still fails the run.
The default serial mode uses one functional context at a time. Both modes
require all seven phase verdicts, including every heap and CPU gate.
Parallel mode checks the random driver against the competent Tour after
joining all six functional suites.

On coarse-pointer hosts the keyboard and driver tests turn off touch assist
through the garage settings before driving. Touch and gamepad feedback
retain their own test inputs. CDP downloads use the page's export Blob after
verifying the browser download completes, since the download directory is
on the remote browser host.

### CPU telemetry

The functional and allocation runners request `?diagnostics=1` so
`neonDrift.performance().updateCpu` and `updateSamples` have live samples.
Plain play skips the optional CPU history and totals. Auto still measures
current cost for tier selection. Use `?profile=1` for both CPU telemetry and
the full frame and GPU diagnostics export.

Under Windows, run acceptance through npm. The runner uses Node with
`npm_execpath` for nested npm commands so that it can launch the same build,
test and asset scripts without a shell. Set `NEON_PLAYWRIGHT_MODULE` to a
file URL for the installed Playwright Core module when using a separate QA
directory on the browser host.

### Allocation review (2026-12-14 performance rubric, dimension 5)

The old r7 check required fewer than 32,768 sampled bytes per window and
separately for tick and LOD. The r7 seg3k paired experiment found samples at
function declarations, with a 1,376,508-byte baseline spread and five pairs
with no difference. Sampling alone cannot identify a construction expression.

Keep all four profiles, mapped ancestry, tick/LOD breakdowns and GC reports.
For a changed bundle or source map, repeat the seg3u StackDump capture with
full draws and the warmed bytecode run, map both to the byte-identical build,
inspect source guards and regenerate the registry. A recurring application
construction requires a product fix. Review unlocated PCs separately.
The registry records the SHA-256 of the runtime and of the JSON array of
source contents. Its stack expressions are attribution evidence at the
function level. They do not assign sampled bytes to individual instructions.

Use two 30-second ghost-enabled captures after 18 seconds of warmup to freeze
the conservative maximum. Each acceptance window charges all continuous,
HUD, clock, audio and non-Three descendant bytes, including discrete crossing
and model work. Only the test RAF shim and mapped Three internals are removed
from those categories. Divide by active seconds and multiply by 30. No
native bytes are subtracted. Every positive hot sample needs a registered
owner with evidence. See allocation-registry.json for the frozen value,
source guards and raw trace references.

For the r8 bundle, 21,510 direct mappings plus 19 individually reviewed
records cover both traces. Each `traces.*.resolved` row references its raw
log line, stack, owner and proof. The two application cases are shader
compilation on a program cache miss and ghost history serialization at a
checkpoint. These reviews do not exempt any HeapProfiler samples. The gate
also pins the maximum of the two original captures to 1,179,852 bytes.
