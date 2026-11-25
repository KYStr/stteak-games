# Round 6 chart lifecycle repair

Independent round 5 QA's F01 is implemented in `games/tidebound/src/main.js` and rebuilt into the public bundle. The chart has one lifecycle owner, cleared by `clearInput()` and disposed before modal DOM replacement/removal. Logical ownership and pinch distance clear before DOM capture release. Lost capture, cancellation, button-free mouse moves, failed capture and secondary mouse buttons are handled without changing pause/ready semantics. Chart pointer presses prevent native selection/drag defaults, and the chart surface disables text selection, so repeated drags retain capture.

`tests/tidebound/map-input.test.mjs` executes the production `setupMap()` against explicit capture stand-ins, including reentrant lostcapture. Browser regressions use real mouse capture and CDP touch input to test ready blur, outside release/hover, teardown, fresh pinch baseline and sailing/diving freeze/resume. Existing performance limits and default 180-second soaks remain intact.

The acceptance runner prefers the original shared Playwright and `/usr/bin/google-chrome`, with the locked game-local Playwright as fallback. Set `TIDEBOUND_CHROME` when Chrome is elsewhere. This host's `/opt/meta-chromium/chrome` cannot start without its host WebGL policy; verification uses downloaded Playwright Chromium 141.0.7390.37 with SwiftShader instead. No GUI is used.

Verification results and artifact paths are recorded below after execution. Early dependency/install/browser startup attempts are retained separately and do not count as acceptance passes.

Reproduce on this host (from the game worktree):

```sh
npm --cache /tmp/tidebound-npm-cache --prefix games/tidebound ci --no-audit --no-fund
npm --prefix games/tidebound run build
npm --prefix games/tidebound test
TIDEBOUND_CHROME=/home/hatch/workspace/stteak8/tools/tidebound-chromium/chrome-linux/chrome \
TIDEBOUND_PORT=8108 TIDEBOUND_SCENARIO=regressions \
TIDEBOUND_ARTIFACTS=/home/hatch/workspace/stteak8/work/tidebound/rounds/r6/f01-regressions-8 \
node tests/tidebound/acceptance.mjs
```

Use a new artifact directory on each rerun. Omit `TIDEBOUND_SCENARIO` and run `npm --prefix games/tidebound run check` for complete acceptance.

Completed targeted verification: build and 140/140 unit tests passed (`rounds/r6/build.log`, `unit.log`). `f01-regressions-8/acceptance.json` records 33 passing browser checks, zero console/uncaught/HTTP/request failures, and both owned browser/server closed. All five new chart scenarios passed. Standard harbor/celebration samples measured 90/97 complete-render draw calls and 4.2/5.1 ms cumulative JS update p95, within the unchanged 250-call/6-ms limits. These are software-renderer measurements on this host, not GPU claims.

`model/model-evidence.json` additionally records 45/45 successful stage trials and nine model story completions taking 668.0–901.8 active seconds. These deterministic rules runs are separate from real-input browser acceptance.

The complete run's fresh-storage browser story has passed: `full-1/story.json` records 802.9722 active seconds (13:22.97), 1,107.601 wall seconds, 12 discoveries, three lighthouse parts, 151 marks, zero rescues, full hull health and successful replay. This is real keyboard/mouse input with read-only snapshots, no teleporting or clock acceleration. Aggregate full acceptance remains pending until its final result below.
