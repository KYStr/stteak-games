# Orbit Fall r8 acceptance

For a clean build and all Orbit Fall units, run this command at the repository root with Node.js 22.12 or later and Bash.

```sh
npm ci --prefix games/orbit-fall --ignore-scripts --no-audit --no-fund && npm --prefix games/orbit-fall run build && node --test tests/games/orbit-fall/*.test.js tests/orbit-fall/*.test.mjs
```

Use an existing, identity-verified Lane 6 Chrome and a server serving this
candidate. Run from the repository root. The runner attaches over CDP and
closes only its own contexts. It never launches Chrome or deploys files.

```sh
export ORBIT_PLAYWRIGHT_CORE="$HOME/workspace/stteak8/tools/node_modules/playwright-core/index.mjs"
export ORBIT_CDP_URL=http://127.0.0.1:9272
export ORBIT_TEST_URL=http://127.0.0.1:8172/games/orbit-fall/
export ORBIT_TEST_EVIDENCE=/absolute/path/to/run
export ORBIT_TEST_SKIP_BUILD=1
npm --prefix games/orbit-fall test
```

Omit ORBIT_TEST_SKIP_BUILD to rebuild before units. The isolated build comparison
and served file checks still run with the flag. The default evidence path under
tests/orbit-fall/evidence is scoped to the candidate and plan.

- `node tests/orbit-fall/run.mjs --list` prints the 66-job plan. The default
  command runs every job in order. Exit zero requires every bar to pass.
- `--baseline` selects the 19 named setup, cost, graphics, observer and cargo
  jobs. Use a separate directory. It cannot certify full acceptance.
- `--job=cost.render` runs only that job in the selected plan. The exit stays
  nonzero while the plan is incomplete. Run build before served and run
  matrix after its inputs. Old group, seed and shortened soak switches fail.
- Repeat the same command and directory after interruption. Each job publishes
  a raw capture, attachments and hashed receipt in one directory rename.
  Partial attempts remain outside results. Red jobs stay red on resume.
  Use a fresh directory to repeat a measurement. Use one writer per directory.
- `--verify` checks the finished plan offline, including raw lengths, identity,
  file hashes and recomputed bars. A stale SHA, duplicate, missing attachment,
  missing job or truncated window fails closed. Read acceptance.json only
  after verification. progress.json is an index and cannot authorize a pass.

## Evidence and limits

Each results/ID/raw.json contains the inputs to the bars in receipt.json.
Network evidence counts cold CDP encoded bytes through interactive readiness.
The 24-room sweep samples both cameras and quality settings, plus moving D2
airlock and D3 optics. It counts actual GL calls across the animate callback.
Offscreen Three depth and distance programs identify shadows. Fullscreen
shader-material triangles or quads identify post passes. Recheck these
classifiers when adding render passes. The ledger covers live texture storage
including faces, mips and array layers. Renderbuffers are separate. Unknown
formats fail the ledger. Renderer counters are a cross-check.

The diagnostics ring measures input through physics, view and HUD before
render. Each timed room has 32 synthetic key-to-velocity observations. The
4× job observes automatic residency before selecting low via settings.
Real stalls and a separate final 999 ms RAF timestamp test expose accumulated
work. Six steps is the proposed r8 clamp. An owned CDP session restores 1×
in finally. A separate seed-421 job must dock three times, win, retry and move.

The lifetime probe warms the restart path, compares two forced-GC endpoints
at least 180 active seconds apart and retains unforced samples and three GC
windows. Allocation sampling runs separately across optics, restart and cargo.
HUD decimal counts are a lower bound. Unresolved RAF samples stay red pending
source and native-floor review. A sampling zero alone cannot certify zero
allocations. Reprocess profiles with `node tests/orbit-fall/allocation-analysis.mjs
/absolute/path/to/run/results/cost.profiles` in a copy to preserve the receipt.

The trusted first-action observer records guidance and changed velocity.
Eight warm brake inputs check pressed state, changed visible button color
and the first non-silent decoded sample on a connected Web Audio path.
These are browser onset measurements, excluding physical speaker/display
latency. Other action cues and cold audio need further QA. Screenshots bracket
capture with room, modal, movement, phase and render identity. A fixed-camera
central pixel sample checks repeated high-contrast reversals. Inspect the
full images for z-fighting, materials, layout and polish.

Three independent journeys use a fresh random start and two labelled
zero-progress saves. Each must reach 18 repairs and both endings, span 600
active and simulation seconds to the first ending and keep mechanic gaps at
most 180 seconds. Challenge jobs use a story-unlock fixture with zero challenge
progress. They include idle, deterministic random and competent cargo, three
trials per engineering route, and ten seeds per tier. Controllers use keyboard
and ordinary UI actions. Matrix aggregation retains route medians, protected
bypass phases, distinct layouts and stage failure fractions. Incomplete trials
cannot stand in for losses. The prior lifecycle and regression groups remain
independent jobs. Automated acceptance does not assign the 14 QA scores.

### Compare repeated allocation captures

Run `node tests/orbit-fall/allocation-windows.mjs DIR1 DIR2 [DIR3 ...]`
with distinct cost.profiles result directories for one candidate, in run
order. Each must contain raw.json and the four CDP profiles. The tool
recomputes site bytes from the captures and rejects short windows, failed
cargo movement and mixed SHAs. Use separate runs of the same stock fixture.

Each row reports sampled bytes by run and window, including zeros for
misses. `everyRun` includes sites that moved between fixtures. `repeatedIn`
lists only windows where the site recurred across all runs. Restart is
checked and excluded from steady attribution as in the runner. CDP sampling
provides function locations and estimated bytes. It cannot identify the
allocated class or prove absence. This comparison never changes verdicts.
