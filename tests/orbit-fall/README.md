Run `npm --prefix games/orbit-fall test` from the repository root. This builds the
source, runs unit tests, and runs one Chrome at a time for fresh gameplay and
fixture-labelled lifecycle/cost cases. Browsers, contexts and owned servers close
in finally blocks. A failed check remains in the JSON and returns nonzero.

- `ORBIT_TEST_URL=http://127.0.0.1:8106/games/orbit-fall/` uses an existing server.
- `ORBIT_TEST_EVIDENCE=/absolute/path` selects the artifact directory.
- `ORBIT_TEST_SKIP_BUILD=1` avoids writes to the candidate during independent QA.
- `ORBIT_SOAK_SECONDS=5` selects a development-only short soak. Final evidence
  requires at least 180 seconds, a warmed restart path and an actual restart.

The campaign controller uses observed positions and keyboard input. It does
not teleport, change progression, accelerate the clock or impose reading delays.
`node tests/orbit-fall/campaign-bots.mjs` runs it separately against the same URL.
Fresh first-ending gates require both active-browser and simulation time >=600s.
Seed/route trials use the visible challenge seed field; lifecycle fixtures are
explicitly labelled. Raw event logs retain phase timing and host interruptions.

The performance gates are hardware-independent: <=250 calls, <=1.5M triangles,
<=256MiB textures, full update p95 <=6ms excluding rendering, <10% retained heap,
stable listeners/RAF/geometry/textures, bounded DPR and context restoration.
SwiftShader intervals/average/p95 and CPU throttle are reference evidence only.
Unforced heap observations and sampled allocation flame trees are distinct from
the two forced-GC retained-heap endpoints.

Round 4 coverage adds seed/difficulty best-record refresh (including zero values,
invalid input and legacy records), A1–C8 navigation, version-aware ending help,
and native Space/Enter activation of Tab-focused buttons. Menu and device tests
use native Playwright input. The flight controller uses keyboard input and
read-only target telemetry. It checks the nearest eligible object before each
interaction, brakes to <0.1 m/s, and replans after bounded
physical stalls. A final failure retains the physical goal, colliders, nearest
object, snapshot and screenshot; regression timeouts also retain a Playwright trace.

Required groups run independently in fresh contexts: round4, regressions, legacy,
performance, campaign, bots. Any required failure returns nonzero and is retained
with its original exception/category. Challenge bots still run if campaign fails,
using a clearly labelled story-unlock-only fixture with zero challenge progress.
The final matrix retains ten seeds per tier; shortened `ORBIT_MATRIX_SEEDS` runs
remain failures of that final gate. The exact <=180s mechanic-cadence assertion is
retained; reload events without mechanic features are excluded.

For development only, `ORBIT_TEST_GROUPS=round4,regressions,performance` selects a
subset and marks `fullAcceptance:false`. Omit it for the one-command final gate.
Soaks count active-browser time, log/resume interruptions and fail as inconclusive
at `ORBIT_SOAK_WALL_SECONDS` (default max(900, requested active seconds * 5)).
Forced GC is limited to retained-heap endpoints. `gc-trace.json` retains V8 GC
events grouped into equal 60-active-second windows; non-growing GC rates,
listeners, pending RAFs and renderer resources are required. Separate allocation
profiles cover steady optics, restart construction and moving cargo. Public Rapier getters retain their original semantics; the hot path uses optional
guarded copy-into adapters and owned native velocity/gravity vectors. A deterministic
600-step audit requires zero wrapper creation or FinalizationRegistry registration. Sampling attribution separates application, Three,
Rapier and Playwright/setup. SwiftShader frame times never affect the pass gate.

To reproduce stack attribution from retained raw samples without opening a browser:
`node tests/orbit-fall/allocation-analysis.mjs /absolute/path/to/evidence`.
This writes `allocation-attribution.json`, separating diagnostic/evaluator
serialization, save/setup boundaries, authored updates, Rapier and Three stacks.
A zero shader-setup sample does not claim zero allocations across the application.

Round 5 adds an independently runnable `round5` group for semantic B6 controls,
compatible/incompatible prefix reload, optical-isolation interruption/reload,
diagnostics report/download and 48 settled expanded-room marker layouts plus the
unsolved variant-1 B5 reproduction. `campaign` runs three zero-progress campaigns:
a fresh random journey and labelled seed 3095359210/1853268288 saved-state setups. Each
requires all repairs, both endings, >=600 active/simulation seconds and <=180s
mechanic gaps including the final introduction-to-ending interval. The required
original six groups remain intact. `build-reproduction.json` hashes every generated
code/vendor/license file from a clean isolated build.

The competent controller selects control approaches outside live arc volumes and
low debris-corridor stops, and visits the normal supply room when suit integrity
is low. Cargo route comparisons retain their direct/rail/bypass behavior. Campaign
seeds run independently so one failed trial cannot conceal the remaining trials.

Campaign/bot contexts install a test-only controller heartbeat. After a missing
1.5-second heartbeat, the page clicks the normal Pause button, releases captured
input through the game's own lifecycle flow, and logs a controller-delay event.
The controller resumes through the visible Resume button. Neither run state nor
clocks are assigned. This prevents host scheduling gaps from leaving thrust held
unattended. Paused time contributes no active/simulation time; all >=600s and
<=180s assertions remain unchanged. The normal performance group has no watchdog.

Round 6 transport and evidence:

- `ORBIT_PLAYWRIGHT_CORE=/absolute/path/to/playwright-core/index.mjs` overrides
  module discovery; fallback locations are the legacy `/workspace` tools path,
  `stteak8/tools` relative to this worktree, and the VM ts-runtime installation.
- `ORBIT_CDP_URL=http://127.0.0.1:9222` attaches to the PC Chrome bridge.
  Each invocation owns only its newly created contexts. Cleanup closes those
  contexts and disconnects; shared Chrome and unrelated contexts remain open.
- `ORBIT_TEST_URL=http://127.0.0.1:8122/games/orbit-fall/` is the game URL as seen
  by PC Chrome. It must serve this worktree's rebuilt public tree.
- Without CDP, `ORBIT_CHROME_EXECUTABLE` selects local Chrome, defaulting to
  `/usr/bin/google-chrome`. Existing launch arguments and assertions are unchanged.

Run Node directly under a persistent terminal/process owner for final acceptance:

```sh
ORBIT_CDP_URL=http://127.0.0.1:9222 ORBIT_TEST_URL=http://127.0.0.1:8122/games/orbit-fall/ ORBIT_TEST_SKIP_BUILD=1 ORBIT_TEST_EVIDENCE=/absolute/fresh/evidence node tests/orbit-fall/run.mjs
```

Atomic `group-<name>.json` manifests record running/passed/failed/interrupted
states. Every 15 wall seconds the current group and last read-only diagnostic
snapshot are checkpointed. SIGINT/SIGTERM flush interruption evidence before
owned-context/server cleanup. No controller heartbeat or progression is written
by checkpoint reads. Keep failed/interrupted directories; use a fresh one to retry.
The standalone campaign entry uses the same transport.

Bypass route totals retain unprotected approach exposure. Each cargo phase
requires activation and zero protected hits/exposure, measured against immutable
completion records captured before the game's phase reset; a following phase's
unprotected ticks cannot contaminate these deltas. Seed17 reachability and the
cross-corridor bypass regression are fixture-labelled, separate from zero-progress
challenge/campaign outcomes. All ten seeds/tier and nine route trials remain required.

Flight observations call `__orbitDiagnostics.snapshot()` inside `page.evaluate`
and return only compact controller fields over the bridge. Browser transport
serves the original public files without route interception or module rewriting.
The full snapshot still computes its telemetry in-page; renderer telemetry,
screen projections and physics object snapshots are omitted from the returned
payload. Phase predicates accept `solvedCount` or the full snapshot's
solved-puzzle list. Thrust is pulsed for `round(horizon * 450)` ms, clamped to 50–300 ms using the
simulation elapsed delta between observations, released before the next observation, then followed by a
16 ms wait. Precision corrections while braking retain 50 ms pulses to avoid
oscillating across small targets. Precision steering combines Space with thrust
only at observation horizons <=0.5s. At longer horizons it brakes for 300ms,
releases Space, then thrusts within the same decision. This precision thrust
pulse is sized to the remaining gap and coast time (one physics tick to 300ms),
using residual velocity after braking and vertical assist damping.
Stop-distance, speed-cap and crate-approach brake decisions remain Space-only.
Space remains held for Space-only brake decisions; precision brake pulses
release before thrust and the next observation. CDP precision sequences run
entirely on page timers, including the Space key-up. Flight helpers default to a
120 s leg simulation budget and factor 1, independent of the environment.
When `ORBIT_CDP_URL` is set, movement pulses dispatch synthetic
`KeyboardEvent`s on page timers and `run.mjs` doubles the flight leg budgets
(factor 1 and normal pulses otherwise). The runner passes these options to
flight helpers through its browser contexts.
Recovery legs inherit the same factor; game deadlines, recovery bounds and all
acceptance assertions remain intact.

Remote Chrome over CDP can announce a download and its suggested filename but
cancel both `saveAs` and `createReadStream`, even with `acceptDownloads:true`.
Before the diagnostics export click, the harness captures the blob associated
with the download anchor. If the artifact reports cancellation, it reads that
same blob's text into `diagnostics-export.json`; all JSON assertions still run
verbatim. Other artifact failures and missing blob captures remain failures.
The temporary object-URL/anchor hooks are restored after the export.
