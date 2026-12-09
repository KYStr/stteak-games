import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runInNewContext } from "node:vm";
import { planTacticalPath } from "../../games/dust-redemption/enemy-tactics.js";
import { SAFE_INSPECT_GAP } from "./inspect-recovery.mjs";
import { moveCircle } from "../../games/dust-redemption/physics.js";
import { tetherPosition } from "../../games/dust-redemption/cargo-tether.js";
import { FIELD_TASK_PROMPTS, inspect, open } from "./campaign.mjs";
import { persistWalkTraces } from "./runner-session.mjs";
import {
  movementFieldsOf,
  NoReachableRouteError,
  tetherCargoPosition,
  tetherDetourPoint,
  currentPage,
  snapshot,
  url,
  interact,
  interactionMode,
  interactionStateFrame,
  interactionWaitFrame,
  interactionRetreatFrame,
  action,
  fieldStepReadyFrame,
  cluePromptWaitFrame,
  overlayWaitFrame,
  overlayDomSummaryFrame,
  overlayClickFrame,
  waitForOverlayReady,
  click,
  traversalPassed,
  progressWaitFrame,
  waitForProgress,
  walkStartRow,
  fieldHealMoveKeys,
  pageSteeringMonitorReady,
  supplyAppliedFrame,
  supplyModeReadyFrame,
  useSupplyIfNeeded,
  coverHopIfExposed,
  planCoverHop,
  needsSupply,
  attachCampaignWalkTraces,
  escortTraceFields,
  pageSteeringInstall,
  pageSteeringReplan,
  pageSteeringStartCoverPause,
  pageSteeringSetPaused,
  pageSteeringSetEscort,
  pageSteeringStatus,
  pageCaptureSurfaceStatus,
  pageKeyboardBurst,
  pageKeyboardFocus,
  pageSteeringStop,
  walk,
  releaseSteeringMouse,
} from "./driver.mjs";
import {
  arrivalBeforeDeath,
  arrivalLatchAccepted,
  walkReplanDecision,
  initialPlanRedispatchDecision,
  traversalCheckpointDecision,
  boundedPromise,
  pageSupplyDue,
  controllerHeartbeatDue,
  pageTraceStalled,
  telegraphCoverDue,
  pressureWatchdogDue,
  captureFailureDue,
  capturePrewarmDecision,
  captureReadinessDecision,
  captureVerificationDecision,
  keyboardKeysForVector,
  keyboardCalibrationDecision,
  keyboardBurstMs,
  keyboardBurstEscalation,
  keyboardAssistAbortDecision,
  updateKeyboardMsPerMeter,
  keyboardWaypointObservation,
  ackLatencyFailureDue,
  ackWallLatencyDue,
  ackWindowPrearmDecision,
  keyboardAssistDecision,
  pressureWatchdogSuppressed,
  stuckDecision,
  slideDirection,
  recoverySteeringTarget,
  backtrackPoint,
  recoveryInflationHalfExtent,
  recoveryVerificationDecision,
  EscortWait,
  escortFollowers,
  escortPace,
  escortPaceScale,
  WalkTrace,
  canIntervene,
  canRetryInteraction,
  interactionWaitDecision,
  interactApproachDecision,
  interactionApproachRadius,
  arrivalSupplyDue,
  isTargetClosedError,
  gamePageCandidates,
  interactReconnectDecision,
  interactionRetreatDecision,
  coverRouteDecision,
  preferCoverRoute,
  supplyThresholdMet,
  exposedInteractSupplyDue,
  postFieldCoverDecision,
  arrivalInteractDecision,
  arrivalInteractRetryDecision,
  cluePromptWaitDecision,
  overlayWaitDecision,
  overlayClickDecision,
  canReplanWalk,
  canHoldCoverPause,
  coverExposure,
  coverWaypoints,
  interactionCoverPoint,
  enemyTelegraphsClear,
  shouldPauseForDamage,
  lookaheadPoint,
  nearestPathPoint,
  purePursuitPressure,
  pursuitSteering,
  shouldFallbackPageSteering,
  steeringDecision,
  remainingPathDistance,
  overshootRecovery,
  pollAwarePressure,
  remainingPath,
  stickPressure,
  subdividePath,
  updatePollInterval,
  WaypointProgress,
} from "./progress-clock.mjs";

function escortObservation(tracker, sim, x = -6, player = { x: 0, z: 0 }) {
  const followers = escortFollowers({
    player,
    field: { onward: { following: true, members: [
      { id: "porter", state: "following", position: [x, 0] },
    ] } },
  });
  return tracker.observe({ sim, player, followers, target: { x: 1, z: 0 } });
}

test("capture failure requires a negative acknowledgement and a missing pointer", () => {
  for (const ackCaptured of [false, true, undefined]) {
    for (const pointerId of [null, undefined, 0, 7]) {
      const failed = ackCaptured === false && pointerId == null;
      assert.equal(captureFailureDue(ackCaptured, pointerId), failed);
      assert.equal(pressureWatchdogSuppressed(ackCaptured, pointerId, 1), !failed);
      assert.equal(pressureWatchdogSuppressed(ackCaptured, pointerId, 0), false);
    }
  }
});

test("stuck recovery requires sustained pressure without movement and is bounded", () => {
  const anchor = { x: 0, z: 0, simTime: 10 };
  const nearby = { x: 0.049, z: 0 };
  assert.equal(stuckDecision(anchor, nearby, 12, 0.501, 0), "slide");
  assert.equal(stuckDecision(anchor, nearby, 12, 0.5, 0), null);
  assert.equal(stuckDecision(anchor, { x: 0, z: 0.05 }, 12, 1, 0), null);
  assert.equal(stuckDecision(anchor, nearby, 11.999, 1, 0), null);
  assert.equal(stuckDecision(null, nearby, 12, 1, 0), null);
  assert.equal(stuckDecision(anchor, nearby, 12, 1, 2), "slide");
  assert.equal(stuckDecision(anchor, nearby, 12, 1, 3), "exhausted");
});

const walk19Pin = {
  player: { x: -12.904336358756067, z: 0.13500003266483748 },
  cargo: { x: -14.562648753914292, z: -0.5649999673351659 },
  tangent: { x: 1, z: 0 },
  colliders: [
    { id: "clinic-handoff-gate-left-post", min: { x: -14.30, z: -1.22 }, max: { x: -14.10, z: -0.78 } },
    { id: "clinic-handoff-gate-right-post", min: { x: -11.90, z: -1.22 }, max: { x: -11.70, z: -0.78 } },
    { id: "clinic-handoff-gate", min: { x: -14.10, z: -1.20 }, max: { x: -11.90, z: -0.72 } },
    { id: "receiving-south-0", min: { x: -15.59, z: -1.08 }, max: { x: -14.02, z: -0.92 } },
    { id: "receiving-south-1", min: { x: -11.98, z: -1.08 }, max: { x: -10.02, z: -0.92 } },
    { id: "receiving-west", min: { x: -15.58, z: -7.09 }, max: { x: -15.42, z: -0.92 } },
    { id: "cover-4", min: { x: -0.50, z: 0.30 }, max: { x: 2.50, z: 1.70 } },
  ],
};

test("B5dc walk 19 tether and post block both eastward probes", () => {
  const { player, cargo, colliders } = walk19Pin;
  const limited = tetherPosition(player, { x: player.x + 0.05, z: player.z }, cargo, 1.8);
  const moved = moveCircle(player, limited.x - player.x, limited.z - player.z, colliders, 0.34, 23);
  // The recorded player position has about 2e-11 m of residual tether slack.
  assert.ok(Math.hypot(moved.x - player.x, moved.z - player.z) < 1e-9);
  assert.deepEqual(moveCircle(cargo, 0.05, 0, colliders, 0.25, 23), cargo);
});

test("B5dc walk 19 detour frees the cargo on the left and sustains eastward movement", () => {
  const detour = tetherDetourPoint(walk19Pin);
  assert.equal(detour?.side, "left");
  assert.ok(Math.hypot(detour.point.x - (-13.363), detour.point.z - 0.439) <= 0.1);
  assert.ok(Math.abs(detour.travelled - 0.55) <= 0.05);
  assert.ok(detour.sustained >= 0.5);
});

test("tether cargo lookup selects the nearby mail-onward cargo", () => {
  const { player, cargo } = walk19Pin;
  const unload = { id: "mail-unload", cargo: { x: -9.32, z: -3.95 } };
  const onward = { id: "mail-onward", cargo };
  assert.deepEqual(tetherCargoPosition({ tasks: [unload, onward] }, player), cargo);
  assert.equal(tetherCargoPosition({ tasks: [unload] }, player), null);
});

test("tether detour requires cargo and rejects two blocked headings", () => {
  assert.equal(tetherDetourPoint({ ...walk19Pin, cargo: null }), null);
  assert.equal(tetherDetourPoint({ ...walk19Pin, cargo: undefined }), null);
  // Each interior face is one player radius from the center, leaving no step.
  const colliders = [
    { min: { x: -1, z: -1 }, max: { x: -0.34, z: 1 } },
    { min: { x: 0.34, z: -1 }, max: { x: 1, z: 1 } },
    { min: { x: -1, z: -1 }, max: { x: 1, z: -0.34 } },
    { min: { x: -1, z: 0.34 }, max: { x: 1, z: 1 } },
  ];
  assert.equal(tetherDetourPoint({
    player: { x: 0, z: 0 }, cargo: { x: -0.15, z: 0 }, tangent: walk19Pin.tangent, colliders,
  }), null);
});

test("wall slide follows the selected path segment tangent", () => {
  const route = [{ x: 0, z: 0 }, { x: 3, z: 4 }, { x: 3, z: 2 }, { x: 3, z: 2 }];
  assert.deepEqual(slideDirection(route, 0), { x: 0.6, z: 0.8 });
  assert.deepEqual(slideDirection(route, 1), { x: 0, z: -1 });
  assert.equal(slideDirection(route, 2), null);
  assert.equal(slideDirection(route, 3), null);
});

test("recovery steering skips nearby waypoints and never returns a zero vector", () => {
  const pos = { x: 0, z: 0 };
  const near = { x: 0.75, z: 0 };
  const far = { x: 0, z: 1 };
  assert.equal(recoverySteeringTarget([pos, near, far], pos), far);
  assert.equal(recoverySteeringTarget([pos, near], pos), near);
  assert.equal(recoverySteeringTarget([near, pos], pos), null);
  assert.equal(recoverySteeringTarget([pos, pos], pos, 0), null);
  assert.equal(recoverySteeringTarget([], pos), null);
});

test("recovery backtracks from the nearest projection and clamps at the route start", () => {
  const start = { x: 0, z: 0 };
  const route = [start, { x: 3, z: 0 }, { x: 3, z: 4 }];
  assert.deepEqual(backtrackPoint(route, { x: 4, z: 1 }), { x: 2, z: 0 });
  assert.deepEqual(backtrackPoint(route, { x: 1, z: 0.5 }), start);
  assert.deepEqual(backtrackPoint([start, start], start), start);
  assert.equal(backtrackPoint([], start), null);
  assert.equal(backtrackPoint(route, { x: NaN, z: 0 }), null);
  assert.equal(backtrackPoint(route, start, -1), null);
});

test("recovery inflation grows across stages and defaults to stage zero", () => {
  assert.deepEqual([0, 1, 2, -1, 3, NaN].map(recoveryInflationHalfExtent),
    [0.9, 1.4, 1.9, 0.9, 0.9, 0.9]);
});

test("recovery verification distinguishes motion, absent pressure, and a pressured stall", () => {
  const start = { startedSim: 10, startPos: { x: 0, z: 0 }, startPressuredTicks: 4 };
  const verify = (simTime, x, pressuredTicks) =>
    recoveryVerificationDecision(start, { simTime, pos: { x, z: 0 }, pressuredTicks });
  assert.deepEqual(verify(10.5, 0.4, 5),
    { decision: "verified", displacement: 0.4, elapsed: 0.5, pressured: true });
  assert.deepEqual(verify(11, 0, 4),
    { decision: "pressure-missing", displacement: 0, elapsed: 1, pressured: false });
  assert.deepEqual(verify(12, 0.3, 5),
    { decision: "no-displacement", displacement: 0.3, elapsed: 2, pressured: true });
  assert.deepEqual(verify(11.99, 0, 5),
    { decision: "pending", displacement: 0, elapsed: 11.99 - 10, pressured: true });
  const invalid = { decision: "pending", displacement: 0, elapsed: 0, pressured: false };
  assert.deepEqual(verify(12, Infinity, 5), invalid);
  assert.deepEqual(verify(NaN, 0, 5), invalid);
  assert.deepEqual(recoveryVerificationDecision(null, null), invalid);
});

test("escort pace tapers from full pressure at 3m to zero at 6m", () => {
  for (const [distance, scale] of [
    [null, 1], [NaN, 1], [2, 1], [3, 1], [4.5, 0.5], [6, 0], [7, 0],
  ]) assert.equal(escortPaceScale(distance), scale);
  const player = { x: 0, z: 0 };
  const target = { x: 10, z: 0 };
  assert.deepEqual(escortPace([
    { position: [8, 0], distance: 8 },
    { position: [-3, 0], distance: 3 },
    { position: [-4.5, 0], distance: 4.5 },
  ], player, target), { scale: 0.5, distance: 4.5 });
  assert.deepEqual(escortPace([
    { position: [-0.1, 0], distance: 0.1 },
  ], player, target), { scale: 1, distance: null });
});

test("escort decisions report the pacing distance even before waiting", () => {
  const tracker = new EscortWait();
  const pacing = escortObservation(tracker, 0, -3.5);
  assert.equal(pacing.escortAction, "continue");
  assert.equal(pacing.paceScale, (6 - 3.5) / 3);
  assert.equal(pacing.followerDistance, 3.5);
  const waiting = escortObservation(tracker, 1, -7);
  assert.equal(waiting.escortAction, "wait");
  assert.equal(waiting.paceScale, 0);
  assert.equal(waiting.followerDistance, 7);
});

test("a stuck escort follower triggers backtrack and resumes inside 2m", () => {
  const tracker = new EscortWait();
  assert.equal(escortObservation(tracker, 100).escortAction, "wait");
  assert.equal(escortObservation(tracker, 105).escortAction, "wait");
  const recovery = escortObservation(tracker, 105.1);
  assert.equal(recovery.escortAction, "backtrack");
  assert.equal(recovery.waitReason, "stuck-follower");
  assert.equal(recovery.event, "reengage");
  assert.deepEqual(recovery.follower, {
    id: "porter", state: "following", position: [-6, 0], distance: 6,
  });
  assert.equal(escortObservation(tracker, 106, -2).escortAction, "backtrack");
  assert.equal(escortObservation(tracker, 107, -1.9).escortAction, "resume");
  assert.equal(escortObservation(tracker, 108).escortAction, "wait");
});

test("an approaching escort follower waits until it closes the trailing gap", () => {
  const tracker = new EscortWait();
  for (const [sim, position] of [[0, -6], [4, -5.9], [8, -5], [12, -4.1]]) {
    const decision = escortObservation(tracker, sim, position);
    assert.equal(decision.escortAction, "wait");
    assert.equal(decision.waitReason, "trailing-follower");
    assert.equal(decision.recoveryCount, 0);
  }
  const arrived = escortObservation(tracker, 13, -4);
  assert.equal(arrived.escortAction, "continue");
  assert.equal(arrived.waitReason, "none");
});

test("escort wait reaches its cap at 15 simulated seconds despite improvement", () => {
  const tracker = new EscortWait();
  for (let sim = 0; sim < 15; sim++)
    assert.equal(escortObservation(tracker, sim, -7 + sim / 10).escortAction, "wait");
  const decision = escortObservation(tracker, 15, -5.5);
  assert.equal(decision.escortAction, "backtrack");
  assert.equal(decision.waitReason, "escort-wait-cap");
  const retry = escortObservation(tracker, 20);
  assert.equal(retry.escortAction, "backtrack");
  assert.equal(retry.waitReason, "reengage");
  assert.equal(retry.event, "reengage");
  assert.equal(retry.recoveryCount, 2);
  assert.equal(escortObservation(tracker, 21, -1.9).escortAction, "resume");
});

test("escort backtrack re-engages on repeated timeouts until the follower is inside 2m", () => {
  const tracker = new EscortWait();
  escortObservation(tracker, 0);
  escortObservation(tracker, 6);
  for (const sim of [11, 16]) {
    const retry = escortObservation(tracker, sim, -2);
    assert.equal(retry.escortAction, "backtrack");
    assert.equal(retry.waitReason, "reengage");
    assert.equal(retry.event, "reengage");
    assert.equal(escortObservation(tracker, sim + 1, -2).event, undefined);
  }
  assert.equal(escortObservation(tracker, 18, -1.9).escortAction, "resume");
});

test("escort recovery is limited to four attempts even after the follower catches up", () => {
  const tracker = new EscortWait();
  assert.equal(escortObservation(tracker, 0).escortAction, "wait");
  assert.equal(escortObservation(tracker, 6).recoveryCount, 1);
  for (const [sim, recoveryCount] of [[11, 2], [16, 3], [21, 4]]) {
    const decision = escortObservation(tracker, sim);
    assert.equal(decision.escortAction, "backtrack");
    assert.equal(decision.event, "reengage");
    assert.equal(decision.recoveryCount, recoveryCount);
  }
  for (const sim of [26, 27, 50]) {
    const decision = escortObservation(tracker, sim);
    assert.equal(decision.escortAction, "continue");
    assert.equal(decision.recoveryCount, 4);
  }
  escortObservation(tracker, 51, -1);
  assert.equal(escortObservation(tracker, 52).escortAction, "wait");
  assert.equal(escortObservation(tracker, 58).escortAction, "continue");
});

test("escort circles a static nearby follower once and resumes at the circle target", () => {
  const tracker = new EscortWait();
  const moved = { x: 0.6, z: 0 };
  assert.equal(escortObservation(tracker, 0, -1).escortAction, "continue");
  assert.equal(escortObservation(tracker, 5, -1, moved).escortAction, "continue");
  const circle = escortObservation(tracker, 5.1, -1, moved);
  assert.equal(circle.escortAction, "circle");
  assert.equal(circle.waitReason, "static-follower");
  assert.equal(circle.event, "reengage");
  assert.deepEqual(circle.circleTarget, { x: -1, z: 1.5 });
  assert.equal(escortObservation(tracker, 6, -1, moved).event, undefined);
  assert.equal(escortObservation(tracker, 7, -1, circle.circleTarget).escortAction, "resume");
  assert.equal(escortObservation(tracker, 15, -1, moved).escortAction, "continue");
});

test("escort circles time out and require both follower stillness and player movement", () => {
  const moved = { x: 0.6, z: 0 };
  for (const [x, player] of [[-1.1, moved], [-1, { x: 0, z: 0 }]]) {
    const tracker = new EscortWait();
    escortObservation(tracker, 0, -1);
    assert.equal(escortObservation(tracker, 6, x, player).escortAction, "continue");
  }
  const tracker = new EscortWait();
  escortObservation(tracker, 0, -1);
  assert.equal(escortObservation(tracker, 6, -1, moved).escortAction, "circle");
  assert.equal(escortObservation(tracker, 11, -1, moved).escortAction, "resume");
});

function approach(initialError, intervals, pressure) {
  let error = initialError;
  const errors = [error];
  for (let i = 0; i < 20 && Math.abs(error) > 0.06; i++) {
    const dt = intervals[i % intervals.length];
    error -= Math.sign(error) * pressure(Math.abs(error)) * 5 * dt;
    errors.push(error);
  }
  return errors;
}

test("proportional pressure settles inside 0.06m where the old floor oscillates", () => {
  const proportional = approach(0.07, [7 / 30], stickPressure);
  assert.ok(Math.abs(proportional.at(-1)) <= 0.06);

  const floored = approach(0.07, [7 / 30], (gap) =>
    Math.min(1, Math.max(0.12, gap / 1.6)),
  );
  assert.equal(floored.length, 21);
  for (const [i, error] of floored.entries()) {
    assert.ok(Math.abs(error) > 0.06);
    assert.equal(Math.sign(error), i % 2 === 0 ? 1 : -1);
  }
});

test("proportional pressure converges with mixed feedback intervals and keeps the push cap", () => {
  const errors = approach(1.6, [0.18, 0.3, 0.23, 0.26], stickPressure);
  assert.ok(Math.abs(errors.at(-1)) <= 0.06);
  assert.equal(stickPressure(1.6, true), 0.4);
});

test("poll-aware pressure brakes for slow feedback and preserves fast-poll pressure", () => {
  const gap = 0.75;
  const slow = pollAwarePressure(gap, false, 2.5);
  assert.ok(slow <= gap / (5 * 2.5) + Number.EPSILON);
  assert.ok(slow < stickPressure(gap, false));
  for (const pollSeconds of [0, 0.12])
    assert.equal(
      pollAwarePressure(gap, false, pollSeconds),
      stickPressure(gap),
    );
  assert.equal(pollAwarePressure(10, true, 0.12), 0.4);
});

test("pressure is capped for a 1.95-second simulation cycle", () => {
  const pressure = pollAwarePressure(0.703, false, 1.95);
  assert.ok(pressure > 0 && pressure <= 0.0722);
});

test("capped pressure closes the gap without overshooting at 1.95 seconds per cycle", () => {
  const simCycle = 1.95;
  let gap = 3.75;
  for (let cycle = 0; gap >= 0.06 && cycle < 20; cycle++) {
    const travel = 5 * pollAwarePressure(gap, false, simCycle) * simCycle;
    assert.ok(travel <= gap + Number.EPSILON);
    const nextGap = gap - Math.min(gap, travel);
    assert.ok(nextGap < gap);
    gap = nextGap;
  }
  assert.ok(gap < 0.06);
});

test("gap growth inserts one neutral cycle and clears the comparison baseline", () => {
  const gaps = [0.703, 1.531, 2.066, 2.066, 1.5];
  let previousGap;
  const neutral = gaps.map((gap) => {
    const recover = overshootRecovery(previousGap, gap);
    previousGap = recover ? undefined : gap;
    return recover;
  });
  assert.deepEqual(neutral, [false, true, false, false, false]);
});

test("path subdivision limits each step and preserves exact endpoints", () => {
  const start = { x: 0, z: 0 },
    end = { x: 7, z: 0 },
    route = subdividePath([start, end]);
  assert.equal(route.length, 10);
  assert.deepEqual(route.at(-1), end);
  let previous = start;
  for (const waypoint of route) {
    assert.ok(
      Math.hypot(waypoint.x - previous.x, waypoint.z - previous.z) <= 0.75,
    );
    previous = waypoint;
  }
  const near = { x: 0.25, z: 0.25 };
  assert.deepEqual(subdividePath([start, near]), [near]);
});

test("analog pursuit floors stale-cycle pressure until the final two meters", () => {
  const path = [{ x: 0, z: 0 }, { x: 16, z: 0 }];
  for (const pushing of [false, true]) {
    const far = pursuitSteering(path, path[0], 23.528, pushing);
    assert.ok(far.pressure >= 0.3);
    if (pushing) assert.ok(far.pressure <= 0.4);
    const near = pursuitSteering(path, { x: 14, z: 0 }, 23.528, pushing);
    assert.equal(near.nearest.remainingDistance, 2);
    assert.ok(near.pressure < 0.3);
  }
});

test("controller heartbeat requires an active controller and over 500 ms without a tick", () => {
  assert.equal(controllerHeartbeatDue(100, 601, true), true);
  assert.equal(controllerHeartbeatDue(100, 600, true), false);
  assert.equal(controllerHeartbeatDue(100, 601, false), false);
  assert.equal(controllerHeartbeatDue(NaN, 601, true), false);
  assert.equal(controllerHeartbeatDue(100, Infinity, true), false);
});

test("page trace stalls only when simulation advances two seconds without a tick", () => {
  const previous = { simTime: 3, ticks: 8 };
  assert.equal(pageTraceStalled(previous, { simTime: 5, ticks: 8 }), true);
  assert.equal(pageTraceStalled(previous, { simTime: 4.99, ticks: 8 }), false);
  assert.equal(pageTraceStalled(previous, { simTime: 5, ticks: 9 }), false);
  assert.equal(pageTraceStalled(previous, { simTime: Infinity, ticks: 8 }), false);
  assert.equal(pageTraceStalled({ simTime: 3 }, { simTime: 5 }), false);
  assert.equal(pageTraceStalled(null, previous), false);
});

test("telegraph cover requires an exposed live enemy winding up outside routed cover", () => {
  const enemy = { state: "telegraph", windup: 0.5, shotLineClear: true };
  assert.equal(telegraphCoverDue([enemy]), true);
  assert.equal(telegraphCoverDue([{ ...enemy, hp: 1 }]), true);
  assert.equal(telegraphCoverDue([enemy], { guardZone: true }), false);
  assert.equal(telegraphCoverDue([enemy], { alreadyRouted: true }), false);
  assert.equal(telegraphCoverDue([]), false);
  for (const change of [{ state: "aim" }, { windup: 0 }, { shotLineClear: false },
    { shotLineClear: 1 }, { hp: 0 }]) {
    assert.equal(telegraphCoverDue([{ ...enemy, ...change }]), false);
  }
});

function simulateRoute(path, speed = 5, intervals = [1.95]) {
  const route = [path[0], ...subdividePath(path)];
  const progress = new WaypointProgress();
  const samples = [];
  let player = path[0],
    sim = 0,
    ema,
    lastCycle = intervals[0];
  for (let step = 0; sim <= 68; step++) {
    const { lookahead, distToArrival, pressure } = pursuitSteering(
      route,
      player,
      Math.max(ema ?? lastCycle, lastCycle),
    );
    const remaining = remainingPathDistance(route, player);
    samples.push({ player, remaining, distToArrival, pressure });
    if (distToArrival < 0.06) return { sim, samples };
    assert.equal(
      progress.observe(Math.max(remaining, distToArrival), sim),
      false,
      "route stalled",
    );
    const dx = lookahead.x - player.x,
      dz = lookahead.z - player.z;
    const gap = Math.hypot(dx, dz);
    const cycle = intervals[Math.min(step, intervals.length - 1)];
    const travel = speed * pressure * cycle;
    player = {
      x: player.x + (dx / gap) * travel,
      z: player.z + (dz / gap) * travel,
    };
    sim += cycle;
    lastCycle = cycle;
    ema = updatePollInterval(ema, cycle);
  }
  assert.fail("route did not arrive within 68 simulated seconds");
}

test("straight 26m route cruises across subdivisions within the simulation budget", () => {
  const path = [
    { x: 0, z: 0 },
    { x: 26, z: 0 },
  ];
  const { sim, samples } = simulateRoute(path, 4);
  assert.ok(sim <= 68);
  assert.ok(samples.at(-1).player.x / sim > 1);
  const cruise = simulateRoute(path);
  assert.equal(cruise.samples[0].pressure, 1);
  assert.ok(cruise.samples[3].distToArrival <= 0.5);
  assert.ok(cruise.sim <= 7 * 1.95 + Number.EPSILON);
});

test("a final 5m approach enters the 0.5m band in one cycle and settles", () => {
  const { samples } = simulateRoute([{ x: 0, z: 0 }, { x: 5, z: 0 }]);
  assert.ok(samples[1].distToArrival <= 0.5);
  assert.ok(Math.max(...samples.map(({ player }) => player.x - 5)) <= 0.5);
  assert.ok(samples[3].distToArrival <= 0.125);
  assert.ok(samples.length <= 6);
  assert.ok(samples.at(-1).distToArrival <= 0.06);
});

test("a 3.3m arrival gap uses enough pressure to close in one cycle", () => {
  const distance = 3.3;
  const simCycle = 1.95;
  const pressure = purePursuitPressure(distance, simCycle);
  const travel = 5 * simCycle * pressure;
  assert.ok(pressure >= 0.35);
  assert.ok(travel >= distance && travel <= distance + 0.5);
  assert.equal(purePursuitPressure(10, simCycle, true), 0.4);
});

test("a material turn limits overshoot to 0.3m without stalling", () => {
  const turn = { x: 8, z: 0 };
  const { samples } = simulateRoute([{ x: 0, z: 0 }, turn, { x: 8, z: 8 }]);
  assert.ok(Math.max(...samples.map(({ player }) => player.x)) <= turn.x + 0.3);
  assert.ok(samples.at(-1).remaining < 0.06);
});

test("the final approach closes the arrival gap monotonically", () => {
  const { samples } = simulateRoute(
    [
      { x: 0, z: 0 },
      { x: 1, z: 0 },
    ],
    4,
  );
  for (let i = 1; i < samples.length; i++)
    assert.ok(samples[i].distToArrival < samples[i - 1].distToArrival);
  assert.ok(samples.at(-1).distToArrival < 0.06);
});

test("pure pursuit completes a 26m turning route across a 4.83s cycle spike", () => {
  const path = [
    { x: 0, z: 0 },
    { x: 5.75, z: 0 },
    { x: 5.75, z: 20.25 },
  ];
  const { sim, samples } = simulateRoute(path, 5, [1.95, 1.95, 4.83, 1.95]);
  assert.ok(sim <= 68);
  let previousArrivalGap = Infinity;
  let finalSamples = 0;
  for (const { player, distToArrival } of samples) {
    assert.ok(nearestPathPoint(path, player).distance <= 2);
    if (distToArrival <= 2 || finalSamples > 0) {
      finalSamples++;
      assert.ok(distToArrival < previousArrivalGap);
    }
    previousArrivalGap = distToArrival;
  }
  assert.ok(finalSamples >= 2);
  assert.ok(samples.at(-1).distToArrival < 0.06);
});

test("lookahead advances 0.75m along the path through a nearby turn", () => {
  const path = [
    { x: 0, z: 0 },
    { x: 2, z: 0 },
    { x: 2, z: 2 },
  ];
  const route = [path[0], ...subdividePath(path)];
  const pos = { x: 1.5, z: -0.25 };
  const lookahead = lookaheadPoint(route, pos, 0.75);
  assert.deepEqual(lookahead, { x: 2, z: 0.25 });
  for (const steer of [pursuitSteering, steeringDecision])
    assert.deepEqual(steer(route, pos, 1.95).lookahead, lookahead);
  assert.equal(remainingPathDistance(route, pos), 2.5);
});

test("braking distance targets the next material turn or final arrival", () => {
  const start = { x: 0, z: 0 },
    turn = { x: 2, z: 0 },
    end = { x: 2, z: 2 };
  const straight = [start, ...subdividePath([start, turn])];
  assert.equal(remainingPath(straight, { x: 0.5, z: 0 }).brakeDistance, 1.5);

  const corner = [start, ...subdividePath([start, turn, end])];
  assert.equal(remainingPath(corner, { x: 1.75, z: 0 }).brakeDistance, 0.55);
  const nearArrival = { x: 2, z: 1.875 };
  assert.equal(
    remainingPath(corner, nearArrival, corner.length - 1).brakeDistance,
    0.125,
  );

  const shortLeg = [start, turn, { x: 2, z: 0.125 }];
  assert.equal(remainingPath(shortLeg, { x: 1.75, z: 0 }).brakeDistance, 0.375);
});

test("a 2.5-second feedback interval settles an analog route with bounded overshoot", () => {
  const route = subdividePath([
    { x: 0, z: 0 },
    { x: 7, z: 0 },
  ]);
  const pollSeconds = 2.5,
    stepLimit = 50;
  function simulate(pressure) {
    let x = 0,
      index = 0,
      steps = 0,
      overshoot = 0;
    while (index < route.length && steps < stepLimit) {
      const error = route[index].x - x;
      if (Math.abs(error) < 0.06) {
        index++;
        continue;
      }
      x += Math.sign(error) * pressure(Math.abs(error)) * 5 * pollSeconds;
      overshoot = Math.max(overshoot, x - route[index].x);
      steps++;
    }
    return {
      index,
      steps,
      overshoot,
      finalError: Math.abs(x - route.at(-1).x),
    };
  }
  const braked = simulate((gap) => pollAwarePressure(gap, false, pollSeconds));
  assert.equal(braked.index, route.length);
  assert.ok(braked.steps < stepLimit);
  assert.ok(braked.overshoot <= 1);
  assert.ok(braked.finalError <= 0.06);
  assert.ok(simulate(() => 1).overshoot > 1);
});

test("movement diagnostics retain only the fields used by analog polls", () => {
  const member = { id: "a", state: "safe", position: [2, 3] };
  const player = { x: 1, z: 2, hp: 40, handsOccupied: false };
  const traversal = { type: "escort", index: 1, route: [[1, 2]] };
  const onward = { following: true, members: [{ ...member, hp: 100 }] };
  const progress = { "night-escort": ["group-checkpoints"] };
  const diagnostics = {
    mode: "playing",
    mission: "night",
    player: { ...player, firing: false },
    camera: 1,
    challenge: { activeSeconds: 4, score: 15 },
    stats: { itemsUsed: 0, shots: 2 },
    profile: {
      equipment: { item: "medkit", weapon: "rifle" },
      supplies: { medicine: 2, ammo: 10 },
    },
    field: {
      active: "night-escort",
      traversal: { ...traversal, paused: false },
      onward: { ...onward, target: [4, 5] },
      state: { progress: { ...progress, other: [] }, completed: [] },
    },
    nightFlow: { status: {}, party: { members: onward.members } },
    colliders: [],
    encounter: {},
    tasks: [],
  };
  assert.deepEqual(movementFieldsOf(diagnostics), {
    mode: "playing",
    player: { x: 1, z: 2, hp: 40 },
    camera: 1,
    challenge: { activeSeconds: 4 },
    stats: { itemsUsed: 0 },
    profile: { equipment: { item: "medkit" }, supplies: { medicine: 2 } },
    field: {
      active: "night-escort",
      traversal,
      onward: { following: true, members: [member] },
      state: { progress },
    },
    nightFlow: {
      party: { members: [member] },
    },
  });
  const absent = movementFieldsOf({
    ...diagnostics,
    profile: null,
    field: null,
    nightFlow: { party: null },
  });
  assert.equal(absent.profile, null);
  assert.equal(absent.nightFlow, null);
  assert.deepEqual(absent.field, {
    active: undefined,
    traversal: null,
    onward: null,
    state: { progress: { "night-escort": undefined } },
  });
});

for (const pollSeconds of [0.7, 2.5]) {
  test(`held EMA-capped pressure converges with ${pollSeconds}s polls`, () => {
    const route = subdividePath([
      { x: 0, z: 0 },
      { x: 7, z: 0 },
    ]);
    let x = 0,
      sim = 0,
      ema;
    for (const waypoint of route) {
      const progress = new WaypointProgress();
      let gap = Math.abs(waypoint.x - x);
      for (let poll = 0; gap >= 0.06 && poll < 20; poll++) {
        assert.equal(progress.observe(gap, sim), false);
        ema = updatePollInterval(ema, pollSeconds);
        const pressure = pollAwarePressure(gap, false, ema);
        assert.ok(pressure <= gap / (5 * Math.max(0.12, ema)));
        // Use 4m/s so steady capped progress takes multiple observations.
        x += Math.sign(waypoint.x - x) * pressure * 4 * pollSeconds;
        sim += pollSeconds;
        assert.ok(x - waypoint.x <= 0.75);
        gap = Math.abs(waypoint.x - x);
      }
      assert.ok(gap < 0.06);
      assert.equal(progress.observe(gap, sim), false);
    }
    assert.ok(Math.abs(x - route.at(-1).x) < 0.06);
  });
}

test("poll interval gives equal weight to the previous EMA and the new sample", () => {
  const first = updatePollInterval(undefined, 0.5);
  assert.equal(first, 0.5);
  assert.equal(updatePollInterval(updatePollInterval(first, 2.5), 0.5), 1);
});

test("the pressure watchdog requires 1.5 simulation seconds without pressure", () => {
  assert.equal(pressureWatchdogDue(0, 1.5, 0), true);
  assert.equal(pressureWatchdogDue(0, 2, 0), true);
  assert.equal(pressureWatchdogDue(3, 6, 0), true);
  assert.equal(pressureWatchdogDue(0, 1.49, 0), false);
  assert.equal(pressureWatchdogDue(0, 2, 1), false);
  for (const invalid of [undefined, NaN, Infinity]) {
    assert.equal(pressureWatchdogDue(invalid, 2, 0), false);
    assert.equal(pressureWatchdogDue(0, invalid, 0), false);
  }
});

test("a missing install acknowledgement fails after two simulation seconds", () => {
  assert.equal(ackLatencyFailureDue(10, 11.99, false), false);
  assert.equal(ackLatencyFailureDue(10, 12, false), true);
  assert.equal(ackLatencyFailureDue(10, 13, true), false);
  assert.equal(ackLatencyFailureDue(10, undefined, false), false);
  assert.equal(ackLatencyFailureDue(Infinity, 12, false), false);
});

test("the ack-window pre-arm fires only at critical hp", () => {
  // B5dx: the B5dj/B5dh critical-hp threshold (25). At 25 the B5dw walk-35
  // drink leaves exactly enough hp for one guard shot to matter; above it
  // the walk survives the ack window without pre-arming.
  for (const hp of [1, 5, 14, 25]) assert.equal(ackWindowPrearmDecision({ hp }), "prearm");
  for (const hp of [0, 26, 62, 82, undefined, NaN, Infinity])
    assert.equal(ackWindowPrearmDecision({ hp }), null);
  assert.equal(ackWindowPrearmDecision(), null);
});

test("the wall deadline requires an unacknowledged command without pressure", () => {
  assert.equal(ackWallLatencyDue(100, 1599, false), false);
  assert.equal(ackWallLatencyDue(100, 1600, false), true);
  assert.equal(ackWallLatencyDue(100, 1601, false), true);
  assert.equal(ackWallLatencyDue(100, 1601, true), false);
  assert.equal(ackWallLatencyDue(100, 1601, false, true), false);
  assert.equal(ackWallLatencyDue(100, 200, false, false, 100), true);
  for (const invalid of [undefined, NaN, Infinity, -Infinity]) {
    assert.equal(ackWallLatencyDue(invalid, 1601, false), false);
    assert.equal(ackWallLatencyDue(100, invalid, false), false);
  }
  assert.equal(ackWallLatencyDue(100, 1601, false, false, NaN), false);
});

test("keyboard assist switches back after acknowledgement and verified movement or pressure", () => {
  const pending = { ackOverdue: false, ackArrived: false, pressuredTicks: 0, displacement: 0 };
  const overdue = { ...pending, ackOverdue: true };
  const acknowledged = { ...overdue, ackArrived: true };
  assert.equal(keyboardAssistDecision(pending), "none");
  assert.equal(keyboardAssistDecision({ ...overdue, displacement: 0.1 }), "assist");
  assert.equal(keyboardAssistDecision({ ...acknowledged, pressuredTicks: 1 }), "switch-back");
  assert.equal(keyboardAssistDecision({ ...acknowledged, displacement: 0.051 }), "switch-back");
  assert.equal(keyboardAssistDecision({ ...acknowledged, displacement: 0.05 }), "none");
});

test("keyboard assist aborts on uncaptured input or no movement under exposure", () => {
  const exposed = { hp: 23, previousHp: 23, displacement: 0 };
  assert.equal(keyboardAssistAbortDecision(exposed), "exposure");
  assert.equal(keyboardAssistAbortDecision({ ...exposed, displacement: 0.1 }), null);
  assert.equal(keyboardAssistAbortDecision({ ...exposed, hp: 72, previousHp: 73 }), "exposure");
  assert.equal(keyboardAssistAbortDecision({ ...exposed, hp: 35, previousHp: 35 }), null);
  assert.equal(keyboardAssistAbortDecision({ ack: { installed: false, captured: false } }), "uncaptured");
  assert.equal(keyboardAssistAbortDecision({
    ack: { installed: false, captured: false, active: false, reason: "keyboard" },
  }), "uncaptured");
  assert.equal(keyboardAssistAbortDecision({ ack: { installed: true, captured: false } }), null);
});

test("keyboard bursts escalate on zero simulation time, stalled frames, or failed refocus", () => {
  const burst = { after: { x: 1, z: 0 }, simDelta: 0.1, displacement: 0.1, frames: 2 };
  assert.equal(keyboardBurstEscalation(burst), null);
  assert.equal(keyboardBurstEscalation({ ...burst, simDelta: 0 }), "page-burst-no-tick");
  assert.equal(keyboardBurstEscalation({ ...burst, frames: 0 }), "page-burst-no-tick");
  assert.equal(keyboardBurstEscalation({ ...burst, stalled: true }), "page-burst-stalled");
  assert.equal(keyboardBurstEscalation({ ...burst, displacement: 0 }), null);
  assert.equal(keyboardBurstEscalation({ ...burst, displacement: 0 }, true), "page-burst-no-displacement");
});

test("bounded promises return settled values and time out pending work", async () => {
  assert.equal(await boundedPromise(Promise.resolve("ready"), 100), "ready");
  assert.equal(await boundedPromise(new Promise(() => {}), 5), undefined);
  await assert.rejects(boundedPromise(Promise.reject(Error("failed")), 100), /failed/);
});

test("page supply requires low HP, an unused item, and an available compatible medkit", () => {
  const ready = {
    mode: "playing", player: { hp: 34 }, stats: { itemsUsed: 0 },
    profile: { inventory: { medkit: 1 }, equipment: { item: "medkit" } },
  };
  assert.equal(pageSupplyDue(ready), true);
  assert.equal(pageSupplyDue({ ...ready, profile: { inventory: { medkit: 1 } } }), true);
  for (const overrides of [
    { mode: "dead" },
    { player: { hp: 35 } },
    { stats: { itemsUsed: 1 } },
    { profile: { inventory: { medkit: 0 } } },
    { profile: { equipment: { item: "medkit" } } },
    { profile: { inventory: { medkit: 1 }, equipment: { item: "medicine" } } },
  ]) assert.equal(pageSupplyDue({ ...ready, ...overrides }), false);
});

test("page supply raises the medkit threshold under live exposure or windup", () => {
  const exposed = { hp: 100, shotLineClear: true };
  const windingUp = { hp: 100, shotLineClear: false, windup: 0.5 };
  const due = runInNewContext(`(${pageSupplyDue.toString()})`);
  for (const [hp, enemies, expected] of [
    [37, [exposed], true],
    [37, [windingUp], true],
    [37, [], false],
    [50, [exposed], false],
    [49, [exposed], true],
  ]) {
    assert.equal(due({
      mode: "playing", player: { hp }, stats: { itemsUsed: 0 }, enemies,
      profile: { inventory: { medkit: 1 }, equipment: { item: "medkit" } },
    }), expected);
  }
});

const readyCaptureSurface = (pointerId = null, overrides = {}) => ({
  mode: "playing", canvasVisible: true, padVisible: true, padHit: true,
  element: "#move-pad", point: { x: 50, y: 50 }, pointerId, ...overrides,
});

function fakeFallbackKeyboard(move) {
  const held = new Set();
  return {
    held,
    keyboard: {
      async down(key) { assert.match(key, /^Arrow/); held.add(key); },
      async up(key) { assert.ok(held.delete(key)); },
    },
    async waitForTimeout(ms) {
      const x = Number(held.has("ArrowRight")) - Number(held.has("ArrowLeft"));
      const z = Number(held.has("ArrowDown")) - Number(held.has("ArrowUp"));
      if (x || z) move((x + z) / Math.hypot(x, z) * Math.SQRT1_2 * 4 * ms / 1000);
    },
  };
}

test("keyboard sector offsets rotate in either direction and wrap around", () => {
  assert.deepEqual(keyboardKeysForVector(1, 0, 0, 1), ["ArrowDown"]);
  assert.deepEqual(keyboardKeysForVector(1, 0, 0, -2), ["ArrowRight", "ArrowUp"]);
  assert.deepEqual(keyboardKeysForVector(1, 0, 0, 9), ["ArrowDown"]);
});

test("keyboard calibration checks projected progress, heading, and gap", () => {
  const desired = { dx: 1, dz: 0 };
  const calibrate = (dx, dz, gapAfter) => keyboardCalibrationDecision({
    desired, observed: { dx, dz }, gapBefore: 1, gapAfter,
  });
  assert.deepEqual(calibrate(0.25, 0, 0.75), {
    decision: "calibrated", sectorOffsetDelta: 0, progress: 0.25,
    displacement: 0.25, angleError: 0,
  });
  assert.equal(calibrate(0.25, 0).decision, "calibrated");
  assert.equal(calibrate(0.25, 0, 1.06).decision, "recalibrate");
  const diagonal = calibrate(0.2, 0.2);
  assert.equal(diagonal.decision, "recalibrate");
  assert.equal(diagonal.sectorOffsetDelta, -1);
  assert.equal(diagonal.angleError, -Math.PI / 4);
  const reversed = calibrate(-0.25, 0);
  assert.equal(reversed.decision, "recalibrate");
  assert.equal(Math.abs(reversed.sectorOffsetDelta), 4);
  assert.equal(reversed.progress, -0.25);
  assert.equal(calibrate(0.049, 0).decision, "no-displacement");
  assert.equal(keyboardCalibrationDecision({
    desired: { dx: 0, dz: 0 }, observed: { dx: 0.25, dz: 0 },
  }).decision, "recalibrate");
});

test("keyboard waypoint observations request recalibration beyond three metres cross-track", () => {
  const initial = { segment: 0, gap: 1, simTime: 0 };
  const { state } = keyboardWaypointObservation(undefined, initial);
  assert.deepEqual(keyboardWaypointObservation(state, { ...initial, crossTrack: 3.01 }), {
    decision: "recalibrate", state,
  });
  assert.equal(keyboardWaypointObservation(state, { ...initial, crossTrack: 3 }).decision, "hold");
});

test("keyboard directions rotate with the camera and quantize to eight directions", () => {
  assert.deepEqual(keyboardKeysForVector(0, 0, 0), []);
  assert.deepEqual(keyboardKeysForVector(1, 0, 0), ["ArrowRight", "ArrowDown"]);
  assert.deepEqual(keyboardKeysForVector(1, 0, 1), ["ArrowLeft", "ArrowDown"]);
  assert.deepEqual(keyboardKeysForVector(1, -1, 0), ["ArrowRight"]);
  assert.deepEqual(keyboardKeysForVector(-1, -1, 0), ["ArrowUp"]);
});

test("capture readiness requires a playable mode and a visible, unobstructed pad", () => {
  assert.equal(captureReadinessDecision(undefined), "status-timeout");
  for (const [overrides, decision] of [
    [{ mode: "parley" }, "mode"],
    [{ canvasVisible: false }, "canvas-hidden"],
    [{ padVisible: false }, "pad-hidden"],
    [{ point: null }, "pad-hidden"],
    [{ padHit: false }, "pad-obstructed"],
    [{}, "ready"],
    [{ mode: "town-walk" }, "ready"],
  ]) assert.equal(captureReadinessDecision(readyCaptureSurface(null, overrides)), decision);
});

test("capture verification falls back to surface evidence when status times out", () => {
  assert.deepEqual(captureVerificationDecision({
    status: undefined, surface: readyCaptureSurface(7), mode: "playing",
  }), { captured: true, pointerId: 7, mode: "playing", reason: "captured" });
  assert.deepEqual(captureVerificationDecision({
    status: { pointerId: 3 }, surface: undefined, mode: "town-walk",
  }), { captured: true, pointerId: 3, mode: "town-walk", reason: "captured" });
  assert.deepEqual(captureVerificationDecision({}),
    { captured: false, pointerId: null, mode: null, reason: "status-timeout" });
  assert.equal(captureVerificationDecision({
    status: { arrivalPending: true }, surface: readyCaptureSurface(null), mode: "playing",
  }).reason, "arrival");
});

test("keyboard bursts are short, adaptive, and waypoint observations detect oscillation", () => {
  assert.equal(keyboardBurstMs(0.75), 27);
  assert.equal(keyboardBurstMs(10), 120);
  assert.equal(keyboardBurstMs(0), 8);
  assert.equal(updateKeyboardMsPerMeter(45, 7 / 3, 105), 45);
  assert.equal(updateKeyboardMsPerMeter(45, 0, 105), 45);
  assert.equal(updateKeyboardMsPerMeter(45, 0.1, 105), 200);

  let observation = keyboardWaypointObservation(undefined, { segment: 0, gap: 0.75, simTime: 0 });
  assert.equal(observation.decision, "progress");
  observation = keyboardWaypointObservation(observation.state, { segment: 0, gap: 0.7, simTime: 0.5 });
  assert.equal(observation.decision, "progress");
  observation = keyboardWaypointObservation(observation.state, { segment: 0, gap: 1.4, simTime: 1 });
  assert.equal(observation.decision, "regress");
  observation = keyboardWaypointObservation(observation.state, { segment: 0, gap: 1.5, simTime: 1.5 });
  assert.equal(observation.decision, "oscillation");
  observation = keyboardWaypointObservation(observation.state, { segment: 1, gap: 0.4, simTime: 2 });
  assert.equal(observation.decision, "advance");
  observation = keyboardWaypointObservation(observation.state, { segment: 1, gap: 0.4, simTime: 4.1 });
  assert.equal(observation.decision, "stall");
});

for (const scenario of ["pressure", "stalled-poll", "late-ack"]) {
  const stalledPoll = scenario !== "pressure";
  const lateAck = scenario === "late-ack";
  const deadline = lateAck ? 2 : 1.5;
  const stopReason = lateAck ? "fallback" : "watchdog";
  test(
    lateAck ? "a late acknowledgement falls back to keyboard with a stalled movement poll" : stalledPoll
      ? "the page watchdog completes the walk with the keyboard with a stalled poll"
      : "the pressure watchdog releases page steering and completes the walk with the keyboard",
    async () => {
      let sim = 0, x = 0, polls = 0, fallback = false;
      const input = [];
      const keys = fakeFallbackKeyboard((dx) => { x += dx; });
      let resolveInstall;
      const install = new Promise((resolve) => { resolveInstall = resolve; });
      const page = {
        locator: () => ({
          evaluate: async () => true,
          boundingBox: async () => ({ x: 0, y: 0, width: 100, height: 100 }),
        }),
        mouse: {
          move: async () => assert.fail("fallback moved the mouse"),
          down: async () => assert.fail("fallback pressed the mouse"),
        },
        keyboard: keys.keyboard,
        waitForFunction: async () => ({ dispose: async () => {} }),
        waitForTimeout: keys.waitForTimeout,
        evaluate: async (read, payload) => {
          if (read === pageKeyboardFocus) return { focused: true, activeTag: "CANVAS" };
          if (read === pageSteeringInstall) return install;
          if (read === pageSteeringStatus)
            return stalledPoll ? { watchdogDue: !lateAck, simTime: deadline } : { stopReason: "missing" };
          if (read === pageSteeringStop) {
            assert.equal(payload, stopReason);
            assert.equal(sim, deadline);
            input.push(payload);
            fallback = true;
            resolveInstall({ active: true, captured: false, simTime: sim, hp: 100, pos: { x, z: 0 } });
            return { trace: [] };
          }
          if (read === movementFieldsOf) {
            assert.ok(++polls <= 24);
            if (stalledPoll && !fallback) {
              sim = deadline;
              return new Promise(() => {});
            }
            sim += fallback ? 0.15 : 0.75;
          }
          const state = {
            mode: "playing",
            player: { x, z: 0, hp: 100 },
            challenge: { activeSeconds: sim },
            field: {},
            stats: { itemsUsed: 0 },
            camera: 0,
            colliders: [],
          };
          return read === movementFieldsOf ? read(state) : state;
        },
      };
      await walk(page, { x: 0.75, z: 0 }, 0);
      assert.ok(Math.abs(x - 0.75) < 0.06);
      assert.deepEqual(input, [stopReason]);
      assert.equal(keys.held.size, 0);
      const traces = {};
      attachCampaignWalkTraces(page, traces);
      const watchdogs = traces.campaignPageTrace.filter((row) => row.event === "pressureWatchdog");
      assert.deepEqual(watchdogs.map((row) => row.simTime), lateAck ? [] : [deadline]);
      if (lateAck) assert.ok(traces.campaignPageTrace.some((row) =>
        row.event === "captureFailure" && row.reason === "ack-latency" && row.simTime === deadline));
      const command = traces.campaignPageTrace.find((row) => row.event === "walkCommand");
      const ack = traces.campaignPageTrace.find((row) => row.event === "walkCommandAck");
      assert.equal(command.simTime, 0);
      assert.equal(command.commandAckWallMs, null);
      assert.equal(ack.simTime, deadline);
      assert.equal(ack.commandSentWallMs, command.commandSentWallMs);
      assert.ok(Number.isFinite(ack.commandAckWallMs));
    },
  );
}

for (const scenario of ["walk 4", "exhausted budget", "mail-seal arrival"]) {
  test(`keyboard fallback handles a pending telegraph during ${scenario}`, async () => {
    const mailSeal = scenario === "mail-seal arrival";
    const target = { x: -6.032, z: 0.254 };
    const start = { x: -12.002, z: 10.955 };
    const state = {
      mode: "playing", player: { ...start, hp: 64 }, camera: 0,
      challenge: { activeSeconds: 31.25 }, stats: { itemsUsed: 0 }, field: {},
      enemies: [], colliders: [],
    };
    let controller, route, resolveInstall, burstCount = 0, planningAfterDue = false;
    const replans = [];
    const page = {
      locator: () => ({ evaluate: async () => true }),
      async evaluate(read, payload) {
        if (read === pageSteeringInstall) {
          assert.deepEqual(payload.coverPoints, []);
          route = payload.route;
          controller = {
            active: true, pointerId: null, telegraphCoverDue: true,
            replan(points) { this.path = points; },
          };
          state.challenge.activeSeconds = 34.98;
          state.player.hp = 55;
          return new Promise((resolve) => { resolveInstall = resolve; });
        }
        if (read === pageSteeringStatus) {
          planningAfterDue ||= Boolean(controller?.stopReason && controller.telegraphCoverDue);
          return runInNewContext(`(${read.toString()})()`, {
            window: { __dustSteer: controller }, dustDiagnostics: () => state,
          });
        }
        if (read === pageSteeringStop) {
          assert.equal(payload, "fallback");
          controller.active = false;
          controller.stopReason = payload;
          resolveInstall({ active: true, captured: false, simTime: 34.98, hp: 55, pos: start });
          // Synthetic geometry gives the replanner a covered route.
          state.enemies = [{ x: -7, z: 3, hp: 100, state: "telegraph", windup: 0.5, shotLineClear: true }];
          state.colliders = [{ min: { x: -11, y: 0, z: 7 }, max: { x: -9, y: 2, z: 8 } }];
          return { trace: [{ event: "telegraphCover", action: "replan-due", simTime: 34.98 }] };
        }
        if (read === pageSteeringReplan) {
          assert.equal(burstCount, 0);
          replans.push(payload);
          runInNewContext(`(${read.toString()})(command)`, {
            window: { __dustSteer: controller }, command: payload,
            dustDiagnostics: () => state,
          });
          return;
        }
        if (read === pageKeyboardBurst) {
          const points = controller.path ?? route;
          const before = { ...state.player };
          assert.ok(++burstCount < points.length);
          Object.assign(state.player, points[burstCount]);
          state.challenge.activeSeconds += 0.15;
          return { before, after: { ...state.player }, simDelta: 0.15, frames: 2, displacement: 0.5 };
        }
        if (read === movementFieldsOf) return read(state);
        if (mailSeal && planningAfterDue) {
          Object.assign(state, { mode: "field", player: { ...target, hp: 55 }, field: { active: "mail-seal" } });
        }
        return structuredClone(state);
      },
    };
    const radius = mailSeal ? {
      radius: 0.05,
      expectInteraction: { id: "mail-seal", modes: ["field"], promptTitles: ["核對三缺口鉛封", "核驗藥品與收貨授權"] },
    } : 0;
    await walk(page, target, radius, scenario === "exhausted budget" ? 2 : 0);
    const traces = {};
    attachCampaignWalkTraces(page, traces);
    assert.ok(traces.campaignPageTrace.some(({ event, reason }) =>
      event === "captureFailure" && reason === "ack-latency"));
    assert.ok(traces.campaignPageTrace.some(({ event, action }) =>
      event === "telegraphCover" && action === "replan-due"));
    const cover = traces.campaignPageTrace.filter(({ event }) => event === "coverReplan");
    if (scenario === "walk 4") {
      assert.deepEqual(cover.map(({ reason, simTime, hp }) => ({ reason, simTime, hp })),
        [{ reason: "telegraph", simTime: 34.98, hp: 55 }]);
      assert.equal(replans.length, 1);
      assert.ok(replans[0].coverPoints.length > 0);
      assert.equal(controller.telegraphCoverDue, false);
      assert.equal(controller.active, false);
    } else {
      assert.deepEqual(cover, []);
      assert.deepEqual(replans, []);
    }
    if (mailSeal) {
      assert.equal(burstCount, 0);
      assert.ok(traces.campaignPollTrace.some(({ event, reason, decision }) =>
        event === "walkPlanCancelled" && reason === "telegraph" && decision === "arrived-mode"));
    } else {
      assert.ok(burstCount > 1);
    }
    assert.deepEqual({ x: state.player.x, z: state.player.z }, target);
  });
}

for (const outcome of ["capture", "fallback"]) {
  test(`monitor retries a missing pointer across cycles until ${outcome}`, async () => {
    const target = { x: 0.75, z: 0 };
    let x = 0, sim = 0, waits = 0, installed = false, pointerId = null;
    const commands = [], presses = [];
    const keys = fakeFallbackKeyboard((dx) => { x += dx; });
    const page = {
      locator: () => ({ evaluate: async () => true }),
      context: () => ({
        newCDPSession: async () => ({
          async send(method, event) {
            assert.equal(method, "Input.dispatchMouseEvent");
            if (event.type === "mousePressed") {
              presses.push(waits);
              if (outcome === "capture" && waits === 2) pointerId = 7;
            }
            if (event.type === "mouseReleased") pointerId = null;
          },
        }),
      }),
      mouse: { move: async () => assert.fail("unexpected mouse steering") },
      keyboard: keys.keyboard,
      waitForTimeout: keys.waitForTimeout,
      async waitForFunction(predicate) {
        assert.equal(predicate, pageSteeringMonitorReady);
        waits++;
        return { dispose: async () => {} };
      },
      async evaluate(read, arg) {
        if (read === pageKeyboardFocus) return { focused: true, activeTag: "CANVAS" };
        if (read === pageSteeringInstall) {
          installed = true;
          commands.push(arg.reinstall);
          return { active: true, captured: false };
        }
        if (read === pageCaptureSurfaceStatus) return readyCaptureSurface(pointerId, {
          padHit: outcome === "capture" ? waits > 0 : true,
        });
        if (read === pageSteeringStatus) return installed
          ? { ticks: 0, pointerId }
          : { stopReason: "missing" };
        if (read === pageSteeringStop) return { trace: [] };
        if (read === movementFieldsOf) {
          if (pointerId !== null) x = target.x;
          sim += 0.15;
        }
        const state = {
          mode: "playing", player: { x, z: 0, hp: 100 }, camera: 0,
          challenge: { activeSeconds: sim }, stats: { itemsUsed: 0 }, field: {}, colliders: [],
        };
        return read === movementFieldsOf ? read(state) : state;
      },
    };
    await walk(page, target, 0);
    assert.ok(Math.abs(x - target.x) <= 0.06);
    assert.equal(keys.held.size, 0);
    assert.deepEqual(commands, [false, true]);
    const traces = {};
    attachCampaignWalkTraces(page, traces);
    const attempts = traces.campaignPageTrace.filter(({ event }) => event === "captureAttempt");
    assert.ok(new Set(attempts.filter(({ phase }) => phase === "monitor")
      .map(({ monitorCycle }) => monitorCycle)).size >= 2);
    assert.ok(presses.length >= 2);
    if (outcome === "capture") {
      assert.equal(attempts[0].reason, "pad-obstructed");
      const last = attempts.at(-1);
      assert.deepEqual(
        [last.mode, last.element, last.pointerId, last.inputMethod, last.canvasVisible, last.padVisible],
        ["playing", "#move-pad", 7, "cdp", true, true],
      );
      await releaseSteeringMouse(page);
    } else {
      assert.ok(traces.campaignPageTrace.some(({ event, keys }) =>
        event === "fallbackKeyState" && keys.length > 0));
      assert.deepEqual(traces.campaignPageTrace.filter(({ event }) =>
        event === "fallbackKeyState").at(-1).keys, []);
    }
  });
}

test("capture pre-warm distinguishes a captured pointer, a missing controller, and failure", () => {
  for (const pointerId of [0, 7]) assert.equal(capturePrewarmDecision({ pointerId }), "confirmed");
  assert.equal(capturePrewarmDecision({ ticks: 5, pointerId: null }), "press");
  for (const status of [undefined, { stopReason: "missing" }, {}, { pointerId: null, pressuredTicks: 1 }])
    assert.equal(capturePrewarmDecision(status), "install");
});

test("an active controller without capture can retry capture after the command", () => {
  assert.equal(keyboardAssistAbortDecision({
    ack: { installed: false, captured: false, active: true },
  }), null);
});

async function walkWithPrewarm(
  surfaceStatus,
  expectedPointerId,
  steeringStatus = (pointerId) => ({ ticks: 5, pointerId, pressuredTicks: 5 }),
  { target = { x: 1, z: 0 }, startState, expectedError } = {},
) {
  let player = startState?.player ?? { x: 0, z: 0, hp: 91 };
  let pointerId = null;
  let commands = 0, sim = 3;
  const keys = fakeFallbackKeyboard((dx) => { player.x += dx; });
  const page = {
    locator: () => ({
      evaluate: async () => true,
      boundingBox: async () => ({ x: 0, y: 0, width: 100, height: 100 }),
    }),
    mouse: {
      move: async () => {},
      down: async () => { pointerId = 9; },
      up: async () => { pointerId = null; },
    },
    keyboard: keys.keyboard,
    waitForTimeout: keys.waitForTimeout,
    async evaluate(read, config) {
      if (read === pageKeyboardFocus) return { focused: true, activeTag: "CANVAS" };
      if (read === pageCaptureSurfaceStatus) return surfaceStatus(pointerId);
      if (read === pageSteeringStatus) return steeringStatus(pointerId, commands);
      if (read === pageSteeringInstall) {
        commands++;
        assert.equal(pointerId, expectedPointerId);
        assert.deepEqual(config.target, target);
        if (pointerId === null)
          return { active: false, installed: false, captured: false, reason: "keyboard", simTime: sim };
        player = { ...player, ...target };
        return { active: true, captured: true, simTime: sim, hp: player.hp, pos: target };
      }
      if (read === pageKeyboardBurst && startState) {
        const before = { ...player };
        const dx = target.x - player.x;
        const dz = target.z - player.z;
        const gap = Math.hypot(dx, dz);
        const displacement = Math.min(config.maxDisplacement, gap);
        player = { ...player, x: player.x + dx * displacement / gap, z: player.z + dz * displacement / gap };
        sim += 0.15;
        return { before, after: player, displacement, simDelta: 0.15, frames: 2 };
      }
      if (read === pageSteeringStop) return { arrived: true, trace: [] };
      if (read === movementFieldsOf) sim += 0.15;
      const state = {
        mode: "playing", challenge: { activeSeconds: sim }, field: {},
        camera: 0, stats: { itemsUsed: 0 }, colliders: [], ...startState, player,
      };
      return read === movementFieldsOf ? read(state) : state;
    },
  };
  if (expectedError) {
    await assert.rejects(walk(page, target, 0), expectedError);
    assert.equal(commands, 0);
  } else {
    await walk(page, target, 0);
    assert.equal(commands, 1);
    if (expectedPointerId === null) {
      assert.ok(Math.hypot(player.x - target.x, player.z - target.z) <= 0.06);
    } else {
      assert.deepEqual({ x: player.x, z: player.z }, target);
    }
  }
  const traces = {};
  attachCampaignWalkTraces(page, traces);
  await releaseSteeringMouse(page);
  return traces.campaignPageTrace;
}

test("a walk pre-warms an existing controller before sending the page command", async () => {
  const trace = await walkWithPrewarm(readyCaptureSurface, 9);
  assert.deepEqual(trace.filter((row) => row.event === "capturePrewarm")
    .map(({ phase, decision, pointerId }) => [phase, decision, pointerId]),
  [["initial", "press", null]]);
  assert.deepEqual(trace.filter(({ event }) => event === "captureAttempt")
    .map(({ phase, mode, captured, pointerId }) => [phase, mode, captured, pointerId]),
  [["prewarm", "playing", true, 9]]);
  assert.equal(trace.some((row) => row.event === "captureRetry"), false);
});

const b5doWalk32Start = { x: -13.614435706643052, z: -7.629132682202325 };
const b5doWalk32Target = { x: -13, z: 5 };
const b5doWalk32Sim = 33.49866666666627;

function b5doWalk32Page({ incompletePlanningState, verificationError } = {}) {
  // The ford is blocked and the walk ends beside the bypass collider.
  const colliders = [
    [-24.05, -0.895, -14.85, 0.895],
    [-14.9, -0.8, -11.1, 0.8],
    [-11.15, -0.895, -9.75, 0.895],
    [-10.695, -4.75, -8.905, 0.05],
    [-9.85, -5.595, 0.05, -3.805],
    [-0.895, -4.75, 0.895, 0.05],
    [-0.05, -0.895, 10.15, 0.895],
    [13.85, -0.895, 24.05, 0.895],
    [-11, 0, -9, 2],
    [-13.6, 4.4, -12.4, 5.6],
  ].map(([left, near, right, far]) => ({
    min: { x: left, y: 0, z: near }, max: { x: right, y: 1.5, z: far },
  }));
  const state = {
    mode: "playing", mission: "broken-water", player: { ...b5doWalk32Start, hp: 31 }, camera: 0,
    challenge: { activeSeconds: b5doWalk32Sim }, field: { onward: { index: 0 } },
    stats: { itemsUsed: 0 }, fieldEffects: { healCharges: 0 },
    profile: { equipment: { item: "medkit" }, inventory: { medkit: 1 }, supplies: { medicine: 0 } },
    enemies: [{ x: -7.6, z: 0.3, hp: 90, shotLineClear: true, windup: 0 }],
    colliders,
  };
  const events = [];
  const globals = {
    dustDiagnostics: () => structuredClone(state),
    document: {
      activeElement: { tagName: "CANVAS" },
      querySelector: () => ({ textContent: "" }),
    },
  };
  let turn, started = false, setupTurns = 0, pointerId = null, route, arrivalLatch;
  // Concurrent CDP calls share a turn. At 0.55 sim seconds per turn, the
  // recorded 6.15-second setup spans about 11 turns of burst damage.
  const nextTurn = () => turn ??= new Promise((resolve) => setImmediate(() => {
    turn = undefined;
    if (started && !route) {
      state.challenge.activeSeconds += 0.55;
      state.player.hp -= [0, 5, 6][setupTurns++ % 3];
    }
    resolve();
  }));
  let captureVerificationStarted;
  const verifyingCapture = new Promise((resolve) => { captureVerificationStarted = resolve; });
  const page = {
    locator: () => ({ evaluate: async () => {
      await nextTurn();
      if (verificationError) {
        await verifyingCapture;
        throw Error("touch setup failed");
      }
      return true;
    } }),
    mouse: {
      async move() {},
      async down() { events.push("mouse-down"); pointerId = 1; },
      async up() { events.push("mouse-up"); pointerId = null; },
    },
    keyboard: {
      async press(key) {
        assert.equal(key, "KeyF");
        events.push("supply-press");
        await nextTurn();
        state.player.hp += 31;
        state.stats.itemsUsed++;
      },
    },
    async waitForFunction(read, arg) {
      if (read === supplyAppliedFrame) {
        await nextTurn();
        await nextTurn();
        assert.equal(read(arg, state), true);
        return { jsonValue: async () => true, dispose: async () => {} };
      }
      assert.equal(read, pageSteeringMonitorReady);
      return { dispose: async () => {} };
    },
    async evaluate(read, arg) {
      const event = read === interactionStateFrame
        ? (arg?.blur ? "supply-before" : "supply-after")
        : read.name;
      events.push(event);
      await nextTurn();
      if (read.name === "walkPlanningFrame" || !read.name) {
        const planning = read.name === "walkPlanningFrame";
        const frame = structuredClone(runInNewContext(`(${read})`, globals)(arg));
        started = true;
        if (planning && incompletePlanningState) delete frame.profile.supplies.medicine;
        return frame;
      }
      if (read === interactionStateFrame) {
        const frame = structuredClone(runInNewContext(`(${read})`, globals)(arg));
        events.push(`${event}-done`);
        return frame;
      }
      if (read === pageCaptureSurfaceStatus) return readyCaptureSurface(pointerId);
      if (read === pageSteeringStatus) {
        if (pointerId && verificationError) {
          captureVerificationStarted();
          throw verificationError;
        }
        return { mode: "playing", ticks: 5, pointerId, arrivalLatch };
      }
      if (read === pageSteeringInstall) {
        assert.equal(pointerId, 1);
        route = arg.route;
        return {
          active: true, installed: true, captured: true, simTime: state.challenge.activeSeconds,
          hp: state.player.hp, pos: { x: state.player.x, z: state.player.z },
        };
      }
      if (read === movementFieldsOf) {
        // Replay movement after the setup window using the installed route.
        const arrived = simulatePageSteering(route, [], state.player).at(-1);
        state.player = { ...arrived.player, hp: state.player.hp };
        state.challenge.activeSeconds += arrived.sim;
        arrivalLatch = { simTime: state.challenge.activeSeconds, hp: state.player.hp, gap: arrived.gap };
        return read(state);
      }
      assert.equal(read, pageSteeringStop);
      return { trace: [] };
    },
  };
  return { page, state, events };
}

test("B5do walk 32 overlaps setup, verifies capture once, and reaches the bypass with HP to spare", async () => {
  const { page, state, events } = b5doWalk32Page();
  await walk(page, b5doWalk32Target);
  const setup = events.slice(0, events.indexOf("pageSteeringInstall"));
  assert.equal(setup[0], "walkPlanningFrame");
  assert.equal(setup[1], "pageSteeringStatus");
  assert.ok(setup.indexOf("supply-press") < setup.lastIndexOf("pageSteeringStatus"));
  assert.ok(setup.lastIndexOf("pageSteeringStatus") < setup.indexOf("supply-after-done"));
  assert.equal(setup.filter((event) => event === "pageSteeringStatus").length, 2);
  assert.equal(events.includes("supply-before"), false);
  const trace = {};
  attachCampaignWalkTraces(page, trace);
  assert.deepEqual(trace.campaignPageTrace.filter(({ event }) => event === "capturePrewarm")
    .map(({ phase, decision }) => [phase, decision]), [["initial", "press"]]);
  assert.deepEqual(trace.campaignPageTrace.filter(({ event }) => event === "captureAttempt")
    .map(({ phase, mode, captured, pointerId }) => [phase, mode, captured, pointerId]),
  [["prewarm", "playing", true, 1]]);
  const [{ walkId, ...use }] = trace.campaignPollTrace.filter(({ event }) => event === "supplyUse");
  const supplies = { itemsUsed: 0, medicine: 0, medkit: 1, item: "medkit", healCharges: 0 };
  assert.deepEqual(use, {
    mode: "playing", mission: "broken-water", onward: 0, hp: 31, simTime: b5doWalk32Sim,
    pos: b5doWalk32Start, focus: "CANVAS", prompt: "", matched: true, interactionId: undefined,
    supplies, event: "supplyUse", applied: true, suppliesAfter: { ...supplies, itemsUsed: 1 },
  });
  assert.ok(Math.hypot(state.player.x - b5doWalk32Target.x, state.player.z - b5doWalk32Target.z) <= 1.6);
  assert.ok(state.player.hp >= 20 + 10, `arrival HP ${state.player.hp} should beat B5do's 20 by at least 10`);
  await releaseSteeringMouse(page);
});

test("B5do walk 32 reads supply state before pressing when known state is absent", async () => {
  const { page, events } = b5doWalk32Page();
  assert.equal(await useSupplyIfNeeded(page, true), true);
  assert.ok(events.includes("supply-before"));
  assert.ok(events.indexOf("supply-before-done") < events.indexOf("supply-press"));
});

test("B5do walk 32 rechecks stale supply state before pressing", async () => {
  const { page, state, events } = b5doWalk32Page();
  const known = await snapshot(page);
  state.stats.itemsUsed = 1;
  assert.equal(await useSupplyIfNeeded(page, true, known), false);
  assert.ok(events.includes("supply-before"));
  assert.equal(events.includes("supply-press"), false);
  assert.equal(interactionTrace(page).find(({ event }) => event === "supplyDecision").pressOutcome,
    "already-used-before-press");
});

test("B5do walk 32 rechecks supply state when the fresh planning read lacks a trace field", async () => {
  const { page, events } = b5doWalk32Page({ incompletePlanningState: true });
  await walk(page, b5doWalk32Target);
  assert.ok(events.includes("supply-before"));
  assert.ok(events.indexOf("supply-before-done") < events.indexOf("supply-press"));
  const [use] = interactionTrace(page).filter(({ event }) => event === "supplyUse");
  assert.equal(use.supplies.medicine, 0);
  await releaseSteeringMouse(page);
});

test("failed walk setup settles in-flight prewarm and releases a mouse pressed before verification failed", async () => {
  const { page, events } = b5doWalk32Page({ verificationError: Error("verification failed") });
  await assert.rejects(walk(page, b5doWalk32Target), /touch setup failed/);
  assert.deepEqual(events.filter((event) => event.startsWith("mouse-")), ["mouse-down", "mouse-up"]);
  assert.equal(events.includes("pageSteeringInstall"), false);
});


const b5dqWalk7Start = { x: 7.639487543226747, z: 4.993525105021 };
const b5dqMailSwitch = { x: 6, z: 5 };
// All 36 collider bounds from the B5dq failure state.
const b5dqColliders = [
  ["cover-1", "crate-high", -3.5, 0, 7.35, -0.5, 1.8, 8.65],
  ["cover-2", "crate-low", 6.5, 0, 9.35, 9.5, 1.05, 10.65],
  ["cover-4", "crate-low", -0.5, 0, 0.30000000000000004, 2.5, 1.05, 1.7],
  ["cover-5", "crate-high", 8.5, 0, -1.8, 11.5, 1.8, -0.19999999999999996],
  ["cover-6", "crate-low", -9.5, 0, -8.75, -6.5, 1.05, -7.25],
  ["cover-7", "crate-high", 1.5, 0, -8.7, 4.5, 1.8, -7.3],
  ["cover-8", "crate-low", 7.5, 0, -13.75, 10.5, 1.05, -12.25],
  ["building--21--17", "crate-low", -23.5, 0, -20.5, -18.5, 4, -13.5],
  ["building--21--6", "crate-low", -23.5, 0, -9.5, -18.5, 4, -2.5],
  ["building--21-5", "crate-low", -23.5, 0, 1.5, -18.5, 4, 8.5],
  ["building--21-16", "crate-low", -23.5, 0, 12.5, -18.5, 4, 19.5],
  ["building-21--17", "crate-low", 18.5, 0, -20.5, 23.5, 4, -13.5],
  ["building-21--6", "crate-low", 18.5, 0, -9.5, 23.5, 4, -2.5],
  ["building-21-5", "crate-low", 18.5, 0, 1.5, 23.5, 4, 8.5],
  ["building-21-16", "crate-low", 18.5, 0, 12.5, 23.5, 4, 19.5],
  ["field-mail-seal", "field-work", -13.6, 0, 10.4, -12.4, 1.5, 11.6],
  ["field-mail-switch", "field-work", 5.3, 0, 4.3, 6.7, 1.5, 5.7],
  ["clinic-handoff-gate-left-post", "mission-prop", -14.300000190734863, 7.152557657263969e-09, -1.215000033378601, -14.100000381469727, 1.6399999856948853, -0.7849999666213989],
  ["clinic-handoff-gate-right-post", "mission-prop", -11.899999618530273, 7.152557657263969e-09, -1.215000033378601, -11.699999809265137, 1.6399999856948853, -0.7849999666213989],
  ["clinic-handoff-gate", "mission-gate", -14.100000023841858, 0.07999998331069946, -1.2000000029802322, -11.899999952316284, 1.4200000762939453, -0.7150000035762787],
  ["aid-handoff-gate-left-post", "mission-prop", -10.300000190734863, 7.152557657263969e-09, -1.215000033378601, -10.100000381469727, 1.6399999856948853, -0.7849999666213989],
  ["aid-handoff-gate-right-post", "mission-prop", -7.900000095367432, 7.152557657263969e-09, -1.215000033378601, -7.699999809265137, 1.6399999856948853, -0.7849999666213989],
  ["aid-handoff-gate", "mission-gate", -10.300000002980232, 0.07999998331069946, -3.200000047683716, -9.815000003576278, 1.4200000762939453, -0.9999999761581417],
  ["porter-egress-gate-left-post", "mission-prop", -11.800000190734863, 7.152557657263969e-09, 11.78499984741211, -11.600000381469727, 1.6399999856948853, 12.21500015258789],
  ["porter-egress-gate-right-post", "mission-prop", -8.399999618530273, 7.152557657263969e-09, 11.78499984741211, -8.199999809265137, 1.6399999856948853, 12.21500015258789],
  ["porter-egress-gate", "mission-gate", -11.600000023841858, 0.07999998331069946, 11.799999997019768, -8.399999952316284, 1.4200000762939453, 12.284999996423721],
  ["receiving-south-0", "mission-prop", -15.585000038146973, 0, -1.0800000429153442, -14.015000343322754, 1.5, -0.9200000166893005],
  ["receiving-south-1", "mission-prop", -11.984999656677246, 0, -1.0800000429153442, -10.015000343322754, 1.5, -0.9200000166893005],
  ["receiving-south-end", "mission-prop", -7.985000133514404, 0, -1.0800000429153442, -6.414999961853027, 1.5, -0.9200000166893005],
  ["receiving-west", "mission-prop", -15.579999923706055, 0, -7.085000038146973, -15.420000076293945, 1.5, -0.9150000214576721],
  ["receiving-north", "mission-prop", -15.585000038146973, 0, -7.079999923706055, -6.414999961853027, 1.5, -6.920000076293945],
  ["receiving-east", "mission-prop", -6.579999923706055, 0, -7.085000038146973, -6.420000076293945, 1.5, -0.9150000214576721],
  ["porter-west", "mission-prop", -23.084999084472656, 0, 11.920000076293945, -11.515000343322754, 1.5, 12.079999923706055],
  ["porter-east", "mission-prop", -8.484999656677246, 0, 11.920000076293945, -2.9149999618530273, 1.5, 12.079999923706055],
  ["clinic-receiving-board", "mission-prop", -15.050000190734863, 0, 10.9399995803833, -13.949999809265137, 1.7599999904632568, 11.095499992370605],
  ["mail-dispatch-line-stand", "mission-prop", 5.724999904632568, 2.3841858265427618e-08, 4.420000076293945, 6.275000095367432, 1.5499999523162842, 4.735000133514404],
].map(([id, kind, minX, minY, minZ, maxX, maxY, maxZ]) => ({
  id, kind, min: { x: minX, y: minY, z: minZ }, max: { x: maxX, y: maxY, z: maxZ },
}));

function b5dqWalk7State() {
  return {
    mode: "playing", mission: "dry-mail", camera: 0,
    player: { ...b5dqWalk7Start, hp: 41, handsOccupied: false },
    challenge: { activeSeconds: 79.7634666666717 },
    stats: { itemsUsed: 1 }, fieldEffects: { healCharges: 0 },
    profile: { equipment: { item: "medkit" }, inventory: { medkit: 0 }, supplies: { medicine: 0 } },
    enemies: [], colliders: b5dqColliders,
  };
}

test("B5dq walk 7 reaches a safe mail-switch stand-off with the live colliders", async () => {
  const state = b5dqWalk7State();
  const end = { x: 7.25, z: 5 };
  const plan = (to, radius) => planTacticalPath({
    from: b5dqWalk7Start, to, radius, colliders: b5dqColliders, bounds: 22.5,
  });
  const baseCandidates = [
    b5dqMailSwitch,
    ...Array.from({ length: 24 }, (_, i) => ({
      x: b5dqMailSwitch.x + Math.cos(i * Math.PI / 12),
      z: b5dqMailSwitch.z + Math.sin(i * Math.PI / 12),
    })),
  ];
  for (const radius of [0.45, 0.4, 0.34]) {
    for (const point of baseCandidates) assert.equal(plan(point, radius), null);
  }
  assert.deepEqual(plan(end, 0.45), [b5dqWalk7Start, end]);

  let route, arrivalLatch, waypoint = 0;
  const page = {
    locator: () => ({ evaluate: async () => true }),
    async waitForFunction(read) {
      assert.equal(read, pageSteeringMonitorReady);
      return { dispose: async () => {} };
    },
    async evaluate(read, arg) {
      if (read.name === "walkPlanningFrame" || !read.name) return structuredClone(state);
      if (read === pageCaptureSurfaceStatus) return readyCaptureSurface(1);
      if (read === pageSteeringStatus) {
        return { mode: "playing", ticks: 5, pointerId: 1, arrived: Boolean(arrivalLatch), arrivalLatch };
      }
      if (read === pageSteeringInstall) {
        route = arg.route;
        return {
          active: true, installed: true, captured: true,
          simTime: state.challenge.activeSeconds, hp: state.player.hp, pos: b5dqWalk7Start,
        };
      }
      if (read === movementFieldsOf) {
        waypoint = Math.min(waypoint + 1, route.length - 1);
        Object.assign(state.player, route[waypoint]);
        state.challenge.activeSeconds += 0.15;
        if (waypoint === route.length - 1) {
          arrivalLatch = { simTime: state.challenge.activeSeconds, hp: state.player.hp, gap: 0 };
        }
        return read(state);
      }
      assert.equal(read, pageSteeringStop);
      return { trace: [], arrivalLatch };
    },
  };

  await walk(page, b5dqMailSwitch, 1);
  const trace = {};
  attachCampaignWalkTraces(page, trace);
  const command = trace.campaignPageTrace.find(({ event }) => event === "walkCommand");
  assert.deepEqual(command?.target, end);
  assert.ok(arrivalLatch);
  const { x, z } = state.player;
  assert.notDeepEqual({ x, z }, b5dqWalk7Start);
  assert.ok(Math.hypot(x - b5dqMailSwitch.x, z - b5dqMailSwitch.z) <= SAFE_INSPECT_GAP);
});

test("unreachable exact-point walk cancels prewarm after one bounded status read", async () => {
  let statusReads = 0;
  const page = {
    async evaluate(read) {
      if (read.name === "walkPlanningFrame") return b5dqWalk7State();
      assert.equal(read, pageSteeringStatus);
      statusReads++;
      // Model an unanswered evaluate through its entire 1500 ms budget.
      await new Promise((resolve) => setTimeout(resolve, 1500));
    },
  };
  const started = performance.now();
  await assert.rejects(walk(page, b5dqMailSwitch, 0), NoReachableRouteError);
  const elapsed = performance.now() - started;
  assert.ok(elapsed < 4000, `failed setup took ${elapsed.toFixed(0)} ms`);
  assert.equal(statusReads, 1);
});

test("a walk retries prewarm capture after transient surface status timeouts", async () => {
  let surfaceReads = 0;
  const trace = await walkWithPrewarm((pointerId) =>
    ++surfaceReads <= 2 ? undefined : readyCaptureSurface(pointerId), 9);
  assert.deepEqual(trace.filter(({ event }) => event === "captureAttempt")
    .map(({ phase, reason, captured }) => [phase, reason, captured]), [
    ["prewarm", "status-timeout", false],
    ["prewarm", "status-timeout", false],
    ["prewarm", "captured", true],
  ]);
  assert.equal(trace.some(({ event }) =>
    ["captureFailure", "captureRetry", "fallbackKeyState"].includes(event)), false);
});

test("a dead prewarm capture stops after one attempt without a retry status read", async () => {
  const trace = await walkWithPrewarm(() => readyCaptureSurface(null, {
    mode: "dead", element: "#overlay", padHit: false,
  }), null, undefined, { expectedError: /dead during prewarm/ });
  assert.deepEqual(trace.filter(({ event }) => event === "captureAttempt")
    .map(({ phase, mode, reason }) => [phase, mode, reason]), [["prewarm", "dead", "mode"]]);
  assert.deepEqual(trace.filter(({ event }) => event === "capturePrewarm")
    .map(({ phase }) => phase), ["initial"]);
});

test("B5dg post-bypass cover hop uses the pre-decided point and moves after bounded prewarm fails", async () => {
  const start = { x: -11.643899204893291, z: 4.993903178390921 };
  const target = { x: start.x, z: start.z - 2.5 };
  const state = {
    mode: "field", player: { ...start, hp: 20 }, camera: 0,
    challenge: { activeSeconds: 50.898 }, stats: { itemsUsed: 1 },
    profile: { equipment: { item: "medkit" }, inventory: { medkit: 1 } },
    fieldEffects: { healCharges: 0 }, field: { active: "water-bypass" },
    enemies: [{ x: start.x + 4, z: target.z, hp: 100, shotLineClear: true, windup: 0.5 }],
    colliders: [{
      min: { x: start.x + 0.9, y: 0, z: target.z - 0.025 },
      max: { x: start.x + 1.1, y: 2, z: target.z + 0.025 },
    }],
  };
  const planned = planCoverHop(state);
  assert.deepEqual(planned, { origin: start, point: target });
  state.mode = "playing";
  state.field = {};
  state.challenge.activeSeconds = 53.59806666666761;
  const bursts = [];
  const page = {
    locator: () => ({ evaluate: async () => true }),
    async evaluate(read, config) {
      if (read === pageSteeringStatus) return { ticks: 5, pointerId: null };
      if (read === pageCaptureSurfaceStatus) return readyCaptureSurface(null, { padHit: false });
      if (read === pageSteeringInstall)
        return { active: false, installed: false, captured: false, simTime: state.challenge.activeSeconds };
      if (read === pageSteeringStop) return { trace: [] };
      if (read === pageKeyboardBurst) {
        bursts.push(config.keys);
        const before = { ...state.player };
        const displacement = Math.min(config.maxDisplacement, state.player.z - target.z);
        state.player.z -= displacement;
        state.challenge.activeSeconds += 0.15;
        return { before, after: { ...state.player }, displacement, simDelta: 0.15, frames: 2 };
      }
      return read === movementFieldsOf ? read(state) : structuredClone(state);
    },
  };
  assert.equal(await coverHopIfExposed(page, planned), "cover");
  assert.ok(bursts.some((keys) => keys.includes("ArrowUp")));
  assert.ok(Math.hypot(state.player.x - start.x, state.player.z - start.z) > 0);
  assert.ok(Math.hypot(state.player.x - target.x, state.player.z - target.z) <= 0.06);
  const traces = {};
  attachCampaignWalkTraces(page, traces);
  const hop = traces.campaignPollTrace.find(({ event }) => event === "coverHop");
  assert.equal(hop.precomputed, true);
  assert.deepEqual(hop.coverPoint, target);
  const bypass = traces.campaignPageTrace.find(({ event }) => event === "criticalHpKeyboardBypass");
  assert.deepEqual(bypass.target, target);
  assert.equal(bypass.hp, 20);
  assert.equal(bypass.supplyAvailable, false);
  assert.equal(bypass.exposed, true);
  assert.equal(bypass.telegraph, true);
  assert.equal(traces.campaignPageTrace.filter(({ event }) => event === "capturePrewarm").length, 1);
  assert.equal(traces.campaignPageTrace.filter(({ event }) => event === "captureAttempt").length, 1);
  state.player = { ...start, hp: 20 };
  state.colliders = [];
  assert.equal(await coverHopIfExposed(page, planned), "continue");
  attachCampaignWalkTraces(page, traces);
  const staleHop = traces.campaignPollTrace.findLast(({ event }) => event === "coverHop");
  assert.equal(staleHop.precomputed, false);
  assert.equal(staleHop.coverPoint, null);
});

for (const ready of [true, false]) {
  test(`B5di walk 36 uses bounded prewarm with ${ready ? "a healthy" : "an unready"} capture surface`, async () => {
    const target = { x: -13, z: -7 };
    const startState = {
      player: { x: -8.666, z: 5.031, hp: 20 },
      stats: { itemsUsed: 1 },
      profile: { equipment: { item: "medkit" }, inventory: { medkit: 1 } },
      enemies: [{ x: -8, z: 3, hp: 100, shotLineClear: true, windup: 0.5 }],
    };
    const trace = await walkWithPrewarm(
      ready ? readyCaptureSurface : () => readyCaptureSurface(null, { padHit: false }),
      ready ? 9 : null, undefined, { target, startState },
    );
    const rows = (name) => trace.filter(({ event }) => event === name);
    const [bounded] = rows("criticalHpBoundedPrewarm");
    assert.equal(bounded.hp, 20);
    assert.equal(bounded.supplyAvailable, false);
    assert.equal(bounded.exposed, true);
    assert.equal(bounded.telegraph, true);
    assert.deepEqual(rows("capturePrewarm").map(({ phase, decision }) => [phase, decision]),
      [["initial", "press"]]);
    const attempts = rows("captureAttempt");
    assert.deepEqual(attempts.map(({ phase, captured }) => [phase, captured]), [["prewarm", ready]]);
    const [command] = rows("walkCommand");
    const [ack] = rows("walkCommandAck");
    assert.deepEqual(command.target, target);
    assert.ok(trace.indexOf(attempts[0]) < trace.indexOf(command));
    assert.ok(trace.indexOf(command) < trace.indexOf(ack));
    assert.equal(ack.captured, ready);
    if (ready) {
      assert.deepEqual(ack.pos, target);
      assert.equal(rows("fallbackKeyState").length, 0);
      assert.equal(rows("criticalHpKeyboardBypass").length, 0);
    } else {
      const bypasses = rows("criticalHpKeyboardBypass");
      assert.equal(bypasses.length, 1);
      assert.ok(trace.indexOf(ack) < trace.indexOf(bypasses[0]));
      assert.ok(rows("fallbackKeyState").some(({ keys }) => keys.length > 0));
    }
  });
}

test("a walk sends the page command after three unready prewarm attempts", { timeout: 1000 }, async () => {
  const trace = await walkWithPrewarm(() => undefined, null);
  const commandIndex = trace.findIndex(({ event }) => event === "walkCommand");
  assert.ok(commandIndex >= 0);
  const attempts = trace.filter(({ event }) => event === "captureAttempt");
  assert.equal(attempts.length, 3);
  for (const attempt of attempts) {
    assert.equal(attempt.phase, "prewarm");
    assert.equal(attempt.reason, "status-timeout");
    assert.equal(attempt.inputMethod, null);
    assert.ok(trace.indexOf(attempt) < commandIndex);
  }
  assert.ok(trace.some(({ event, keys }) => event === "fallbackKeyState" && keys.length > 0));
});

test("a timed-out install prewarm rechecks for an already captured controller", { timeout: 5000 }, async () => {
  let reads = 0;
  const trace = await walkWithPrewarm(
    () => assert.fail("an already captured controller needs no prewarm press"), null,
    () => ++reads === 1 ? new Promise(() => {}) : { ticks: 5, pointerId: 9 });
  assert.deepEqual(trace.filter(({ event }) => event === "capturePrewarm")
    .map(({ phase, decision, statusTimedOut, pointerId }) => [phase, decision, statusTimedOut, pointerId]),
  [["initial", "install", true, null], ["retry", "confirmed", false, 9]]);
  assert.equal(trace.some(({ event }) => event === "captureAttempt"), false);
});

test("a walk dispatches after three timed-out install prewarm reads", { timeout: 8000 }, async () => {
  const trace = await walkWithPrewarm(
    () => assert.fail("an unknown controller needs no prewarm press"), null,
    (_, commands) => commands ? {} : new Promise(() => {}));
  const commandIndex = trace.findIndex(({ event }) => event === "walkCommand");
  assert.ok(commandIndex >= 0);
  const reads = trace.filter(({ event }) => event === "capturePrewarm");
  assert.deepEqual(reads.map(({ phase, decision, statusTimedOut }) => [phase, decision, statusTimedOut]),
    [["initial", "install", true], ["retry", "install", true], ["retry", "install", true]]);
  assert.ok(reads.every((row) => trace.indexOf(row) < commandIndex));
});

async function walkWithPendingAck({ takeDamage = false } = {}) {
  const target = { x: 1, z: 0 };
  let player = { x: 0, z: 0, hp: 82 };
  let installed = false, stopped = false, bursts = 0, itemsUsed = 0;
  let blockedPoll = false, fallbackBursts = 0, sim = 3;
  const keys = fakeFallbackKeyboard((dx) => {
    if (stopped) {
      fallbackBursts++;
      player = { ...player, x: player.x + dx };
    } else if (++bursts === 1 && takeDamage) {
      player = { ...player, x: player.x + 0.08, hp: 34 };
    }
  });
  const stops = [];
  const page = {
    locator: () => ({
      evaluate: async () => true,
      boundingBox: async () => ({ x: 0, y: 0, width: 100, height: 100 }),
    }),
    mouse: { move: async () => {}, down: async () => {}, up: async () => {} },
    keyboard: {
      ...keys.keyboard,
      async press(key) {
        assert.equal(key, "KeyF");
        assert.equal(stopped, false);
        itemsUsed++;
        player = { ...player, hp: 82 };
      },
    },
    waitForTimeout: keys.waitForTimeout,
    async waitForFunction(read) {
      if (read === supplyAppliedFrame) {
        return { jsonValue: async () => itemsUsed === 1, dispose: async () => {} };
      }
      if (read === pageSteeringMonitorReady) {
        // The main steering loop's normal readiness wait. Which 1500 ms
        // timer wins the first readMonitor race — the ack-overdue signal or
        // the movement poll timeout — decides whether the driver waits here
        // before entering the keyboard-assist loop. The fake page is always
        // ready, so resolve immediately; the assist/supply assertions below
        // still prove the monitor's behaviour either way.
        return { jsonValue: async () => true, dispose: async () => {} };
      }
      assert.fail(`unexpected waitForFunction predicate: ${read?.name ?? read}`);
    },
    async evaluate(read, reason) {
      // A real CDP evaluate is a round-trip: yield to the event loop so the
      // driver's wall-clock timers (ack overdue, stall guard) can fire
      // between polls. Without this the fake's synchronously-resolving reads
      // let the monitor microtask-spin through 30 polls (~1.5 sim seconds)
      // in ~10 ms of wall time and trip the pressure watchdog before the
      // 1500 ms ack timer ever runs.
      await new Promise((resolve) => setTimeout(resolve, 0));
      if (read === pageSteeringStatus) return {};
      if (read === pageKeyboardFocus) return { focused: true, activeTag: "CANVAS" };
      if (read === pageSteeringInstall) {
        installed = true;
        return new Promise(() => {});
      }
      if (read === pageSteeringStop) {
        stopped = true;
        stops.push(reason);
        return { trace: [] };
      }
      if (read === movementFieldsOf) {
        if (installed && !blockedPoll) {
          blockedPoll = true;
          return new Promise(() => {});
        }
        sim += 0.05;
      }
      const state = {
        mode: "playing", player, challenge: { activeSeconds: sim }, field: {},
        camera: 0, stats: { itemsUsed }, colliders: [],
        profile: { equipment: { item: "medkit" }, inventory: { medkit: 1 - itemsUsed } },
      };
      if (read === interactionStateFrame) {
        return { mode: state.mode, hp: player.hp, supplies: { itemsUsed, medkit: 1 - itemsUsed, item: "medkit" } };
      }
      return read === movementFieldsOf ? read(state) : state;
    },
  };
  await walk(page, target, 0);
  assert.ok(Math.hypot(player.x - target.x, player.z - target.z) <= 0.06);
  const traces = {};
  attachCampaignWalkTraces(page, traces);
  await releaseSteeringMouse(page);
  assert.equal(traces.campaignPageTrace.some(({ event }) => event === "walkCommandAck"), false);
  return { ...traces, bursts, fallbackBursts, stops };
}

test("keyboard assist evaluates and uses supply while the walk command is pending", { timeout: 6500 }, async () => {
  const { campaignPageTrace, campaignPollTrace } = await walkWithPendingAck({ takeDamage: true });
  assert.ok(campaignPageTrace.some(({ event }) => event === "keyboardAssist"));
  assert.ok(campaignPollTrace.some(({ event, hp, applied }) =>
    event === "supplyDecision" && hp === 34 && applied));
});

test("three consecutive stalled assist bursts hand the walk to keyboard fallback", { timeout: 6500 }, async () => {
  const { campaignPageTrace, bursts, fallbackBursts, stops } = await walkWithPendingAck();
  const stall = campaignPageTrace.find(({ event }) => event === "keyboardAssistStall");
  assert.equal(stall?.bursts, 3);
  assert.equal(bursts, 3);
  assert.deepEqual(stops, ["fallback"]);
  assert.ok(fallbackBursts > 0);
});

// B5dx replay: the exact B5dw walk-35 geometry. Walk 35 started at
// (-8.511, 5.171) with hp 5, drank to 25, and died inside the 1.77 sim s /
// 377 ms wall ack window (25 hp bled, zero displacement). The guard model
// below reproduces the game rule (game.js updateEnemies): a windup locks
// its aim point at the player's position when it starts, and the shot only
// hits if the player box is still on that line when it resolves — so a
// player who moves >= 0.5 m off the locked point during the window dodges,
// and a stationary one takes the 25 hp burst.
const b5dxWalk35Start = { x: -8.511, z: 5.171 };
const b5dxWalk35Target = { x: -13, z: -7 };
const b5dxWalk35Sim = 64.41;

async function walkWithDelayedAck({
  hp, position = b5dxWalk35Start, target = b5dxWalk35Target, replaySettleDrift = false,
  ackDelayWallMs = 377, ackDelaySim = 1.77,
}) {
  let player = { ...position, hp };
  let pointerId = null, commands = 0, sim = b5dxWalk35Sim, installed = false;
  let arrivalLatch, installPending = null;
  const events = [];
  const held = new Set();
  let attemptStart = player;
  const moveHeldKeys = (ms) => {
    const x = Number(held.has("ArrowRight")) - Number(held.has("ArrowLeft"));
    const z = Number(held.has("ArrowDown")) - Number(held.has("ArrowUp"));
    const length = Math.hypot(x, z);
    if (length) {
      player = {
        ...player,
        x: player.x + x / length * 4 * ms / 1000,
        z: player.z + z / length * 4 * ms / 1000,
      };
    }
  };
  const latchArrival = () => {
    if (Math.hypot(player.x - target.x, player.z - target.z) > 0.06)
      player = { ...target, hp: player.hp };
    arrivalLatch = {
      simTime: sim, hp: player.hp, gap: Math.hypot(player.x - target.x, player.z - target.z),
    };
  };
  const page = {
    locator: () => ({
      evaluate: async () => true,
      boundingBox: async () => ({ x: 0, y: 0, width: 100, height: 100 }),
    }),
    mouse: {
      move: async () => {},
      down: async () => { pointerId = 9; },
      up: async () => { pointerId = null; },
    },
    keyboard: {
      async down(key) {
        assert.match(key, /^Arrow/);
        // Input dispatched behind an in-flight install reaches the page after its ack.
        if (!installed && installPending) await installPending;
        held.add(key);
        events.push(["key-down", key, Date.now()]);
      },
      async up(key) {
        // The renderer still applies the held key while key-up is pending
        // after the arrival latch releases analog pressure.
        if (replaySettleDrift && arrivalLatch) {
          await new Promise((resolve) => setTimeout(resolve, 250));
          moveHeldKeys(250);
        }
        assert.ok(held.delete(key));
        events.push(["key-up", key, Date.now()]);
      },
      async press() {
        assert.fail("no supply press is expected on the B5dx replay leg");
      },
    },
    async waitForTimeout(ms) {
      // Real wall wait: the pre-arm loop polls on this, so a fake that
      // returned immediately would spin sim time forward thousands of
      // times before the install ack resolved. Before installation, the
      // fake applies keyboard movement at 4 m/s wall time.
      await new Promise((resolve) => setTimeout(resolve, ms));
      if (!installed) moveHeldKeys(ms);
      sim += ms / 1000 * (ackDelaySim / (ackDelayWallMs / 1000));
    },
    async waitForFunction(read) {
      if (read === pageSteeringMonitorReady)
        return { jsonValue: async () => true, dispose: async () => {} };
      assert.fail(`unexpected waitForFunction predicate: ${read?.name ?? read}`);
    },
    async evaluate(read, config) {
      if (read !== pageSteeringInstall)
        await new Promise((resolve) => setTimeout(resolve, 0));
      if (read === pageKeyboardFocus) return { focused: true, activeTag: "CANVAS" };
      if (read === pageCaptureSurfaceStatus) return readyCaptureSurface(pointerId);
      // Live, the monitor's evaluates queue behind the pending install
      // evaluate (B5dw walk 35: zero poll samples between walkCommand and
      // walkCommandAck), so the pressure watchdog cannot fire inside the
      // ack window. Gate the monitor reads on the install the same way.
      if (installPending && (read === pageSteeringStatus || read === movementFieldsOf))
        await installPending;
      if (read === pageSteeringStatus)
        // Live, the controller's tick() runs synchronously inside the
        // install (pointer captured), so pressuredTicks is already > 0 by
        // the time the ack is delivered and the pressure watchdog does not
        // fire on a healthy install — even after a 1.77 sim s ack window.
        return { mode: "playing", ticks: 5, pointerId, arrivalLatch, pressuredTicks: installed ? 3 : 0 };
      if (read === pageSteeringInstall) {
        commands++;
        assert.equal(pointerId, 9);
        assert.deepEqual(config.target, target);
        installed = false;
        arrivalLatch = undefined;
        attemptStart = player;
        const commandSim = sim;
        // Start the queue at dispatch, before yielding to other input.
        installPending = new Promise((resolve) => setTimeout(() => {
          installed = true;
          sim = Math.max(sim, commandSim + ackDelaySim);
          const displacement = Math.hypot(player.x - attemptStart.x, player.z - attemptStart.z);
          if (!replaySettleDrift && displacement < 0.5)
            player = { ...player, hp: Math.max(0, player.hp - 25) };
          if (replaySettleDrift) latchArrival();
          events.push(["ack", Date.now(), displacement, player.hp]);
          resolve({
            active: true, installed: false, captured: true, simTime: sim,
            hp: player.hp, pos: { x: player.x, z: player.z },
          });
        }, ackDelayWallMs));
        return installPending;
      }
      if (read === pageSteeringStop) return { arrived: true, trace: [] };
      if (read === movementFieldsOf && installed && !arrivalLatch) latchArrival();
      const state = {
        mode: player.hp > 0 ? "playing" : "dead",
        player, challenge: { activeSeconds: sim }, field: {}, camera: 0,
        stats: { itemsUsed: 1 }, colliders: [],
        profile: { equipment: { item: "medkit" }, inventory: { medkit: 0 } },
        fieldEffects: { healCharges: 0 },
        enemies: [{ x: -8, z: 3, hp: 100, shotLineClear: true, windup: 0.5 }],
      };
      return read === movementFieldsOf ? read(state) : state;
    },
  };
  try {
    await walk(page, target, 0);
  } finally {
    await releaseSteeringMouse(page);
  }
  if (!replaySettleDrift) {
    assert.equal(commands, 1);
    assert.deepEqual({ x: player.x, z: player.z }, target);
  }
  assert.equal(held.size, 0);
  const traces = {};
  attachCampaignWalkTraces(page, traces);
  return { ...traces, events, commands, player, ackPlayerHp: player.hp };
}

test("B5dx critical-hp walk pre-arms keyboard movement and dodges the ack-window burst", { timeout: 8000 }, async () => {
  const { campaignPageTrace, events, ackPlayerHp } = await walkWithDelayedAck({ hp: 25 });
  const [prearm] = campaignPageTrace.filter(({ event }) => event === "ackWindowPrearm");
  assert.equal(prearm?.reason, "ack-arrived");
  assert.equal(prearm.hp, 25);
  assert.ok(prearm.keys.length > 0);
  assert.ok(prearm.gap > 0);
  assert.ok(prearm.holdWallMs > 0);
  const ack = campaignPageTrace.find(({ event }) => event === "walkCommandAck");
  assert.equal(ack?.hp, 25);
  assert.ok(Math.abs(ack.ackLatencySim - 1.77) < 0.05);
  const [ackEvent] = events.filter(([name]) => name === "ack");
  assert.ok(ackEvent[2] >= 0.5, `displacement at ack ${ackEvent[2]} should clear the locked aim point`);
  assert.equal(ackEvent[3], 25);
  assert.equal(ackPlayerHp, 25);
  const firstKeyDown = events.find(([name]) => name === "key-down");
  assert.ok(firstKeyDown && firstKeyDown[2] < ackEvent[1], "keys must be held before the ack resolves");
  assert.ok(events.some(([name]) => name === "key-up"));
});

test("B5dx walk above critical hp does not pre-arm and takes the ack-window burst", { timeout: 8000 }, async () => {
  const { campaignPageTrace, events } = await walkWithDelayedAck({ hp: 82 });
  assert.equal(campaignPageTrace.some(({ event }) => event === "ackWindowPrearm"), false);
  const ack = campaignPageTrace.find(({ event }) => event === "walkCommandAck");
  assert.equal(ack?.hp, 57);
  assert.ok(Math.abs(ack.ackLatencySim - 1.77) < 0.05);
  const [ackEvent] = events.filter(([name]) => name === "ack");
  assert.equal(ackEvent[2], 0);
  assert.equal(events.filter(([name]) => name === "key-down").length, 0);
});

test("B5ec walk 34 moves before the install ack and survives at 20 hp", { timeout: 8000 }, async () => {
  const { campaignPageTrace, events, player } = await walkWithDelayedAck({
    hp: 20, position: { x: 4.754, z: 11.464 }, target: { x: -8.7, z: 5 },
    ackDelayWallMs: 553, ackDelaySim: 2.60,
  });
  const ack = campaignPageTrace.find(({ event }) => event === "walkCommandAck");
  assert.equal(ack?.hp, 20);
  assert.ok(Math.abs(ack.ackLatencySim - 2.60) < 0.05);
  const ackEvent = events.find(([name]) => name === "ack");
  assert.ok(ackEvent[2] >= 0.5, `displacement at ack ${ackEvent[2]} should clear the locked aim point`);
  assert.equal(player.hp, 20);
});

const walk38Target = { x: -18, z: -15.2 };

test("B5e8 walk 38 skips the pre-arm when already at the target", { timeout: 8000 }, async () => {
  const { campaignPageTrace, events, commands, player } = await walkWithDelayedAck({
    hp: 13, position: { x: -17.98, z: -15.167 }, target: walk38Target, replaySettleDrift: true,
  });
  assert.equal(commands, 1);
  assert.ok(!events.some(([event]) => event === "key-down"));
  assert.ok(!campaignPageTrace.some(({ event }) => event === "ackWindowPrearm"));
  assert.ok(Math.hypot(player.x - walk38Target.x, player.z - walk38Target.z) <= 0.3);
});

test("B5e8 walk 38 pre-arms once and settles on the replan after post-latch drift", { timeout: 8000 }, async () => {
  const { campaignPageTrace, commands, player } = await walkWithDelayedAck({
    hp: 13, position: { x: -18.746, z: -15.933 }, target: walk38Target, replaySettleDrift: true,
  });
  assert.equal(commands, 2, "post-latch movement must force a settle replan");
  assert.equal(campaignPageTrace.filter(({ event, keys }) =>
    event === "ackWindowPrearm" && keys.length > 0).length, 1);
  assert.ok(Math.hypot(player.x - walk38Target.x, player.z - walk38Target.z) <= 0.3);
});

async function walkB5dyWalk60Geometry({
  hp, surfaceMode, position = { x: -11.704, z: 11.962 }, target = { x: 11, z: 6.3 },
}) {
  const sim = 41.15;
  let player = { ...position, hp };
  let pointerId = null, installed = false, arrivalLatch = null;
  const events = [];
  const held = new Set();
  const page = {
    locator: () => ({
      evaluate: async () => true,
      boundingBox: async () => ({ x: 0, y: 0, width: 100, height: 100 }),
    }),
    mouse: {
      move: async () => {},
      down: async () => { pointerId = 9; },
      up: async () => { pointerId = null; },
    },
    keyboard: {
      async down(key) {
        assert.match(key, /^Arrow/);
        held.add(key);
        events.push(["key-down", key]);
      },
      async up(key) {
        assert.ok(held.delete(key));
        events.push(["key-up", key]);
      },
      async press() { assert.fail("no supply press is expected on B5dy walk 60"); },
    },
    waitForTimeout: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    async waitForFunction(read) {
      assert.equal(read, pageSteeringMonitorReady);
      return { jsonValue: async () => true, dispose: async () => {} };
    },
    async evaluate(read, config) {
      await new Promise((resolve) => setTimeout(resolve, 0));
      if (read === pageKeyboardFocus) return { focused: true, activeTag: "CANVAS" };
      if (read === pageCaptureSurfaceStatus) return readyCaptureSurface(pointerId, { mode: surfaceMode });
      if (read === pageSteeringStatus)
        return { mode: "playing", ticks: 5, pointerId, arrivalLatch, pressuredTicks: installed ? 3 : 0 };
      if (read === pageSteeringInstall) {
        if (surfaceMode === "dead")
          assert.fail("walkCommand must not be sent for a dead walk");
        assert.equal(pointerId, 9);
        assert.deepEqual(config.target, target);
        events.push(["command"]);
        await page.waitForTimeout(25);
        installed = true;
        return { active: true, installed: false, captured: true, simTime: sim, hp, pos: player };
      }
      if (read === pageSteeringStop) return { arrived: Boolean(arrivalLatch), trace: [] };
      if (read === movementFieldsOf && installed && !arrivalLatch) {
        player = { ...target, hp };
        arrivalLatch = { simTime: sim, hp, gap: 0 };
      }
      const state = {
        mode: "playing", player, challenge: { activeSeconds: sim }, field: {}, camera: 0,
        stats: { itemsUsed: 1 }, colliders: [],
        profile: { equipment: { item: "medkit" }, inventory: { medkit: 0 } },
        fieldEffects: { healCharges: 0 },
        enemies: [{ x: -8, z: 3, hp: 100, shotLineClear: true, windup: 0.5 }],
      };
      return read === movementFieldsOf ? read(state) : state;
    },
  };
  const run = () => walk(page, target, {
    radius: 0.4,
    expectInteraction: { id: "signal-patch", modes: ["field"], promptTitles: ["signal-patch"] },
  });
  const traces = {};
  try {
    if (surfaceMode === "dead") await assert.rejects(run(), /dead during prewarm/);
    else {
      await run();
      assert.deepEqual({ x: player.x, z: player.z }, target);
    }
    if (surfaceMode === "dead")
      assert.equal(pointerId, null, "a failed walk must release the steering mouse");
    assert.equal(held.size, 0, "the walk must release steering keys");
  } finally {
    attachCampaignWalkTraces(page, traces);
    await releaseSteeringMouse(page);
  }
  return { traces, events };
}

test("B5e5 B5e4 walk 9 at hp 23 proceeds and resolves", async () => {
  const position = { x: 7.291, z: 4.999 };
  const target = { x: -15, z: -8 };
  const { traces: { campaignPageTrace, campaignPollTrace }, events } =
    await walkB5dyWalk60Geometry({ hp: 23, surfaceMode: "playing", position, target });
  const start = campaignPollTrace.find(({ event }) => event === "walkStart");
  assert.equal(start?.hp, 23);
  assert.deepEqual(start?.pos, position);
  assert.deepEqual(start?.target, target);
  assert.equal(campaignPageTrace.filter(({ event }) => event === "walkCommand").length, 1);
  assert.equal(campaignPageTrace.some(({ event }) => event === "walkRefused"), false);
  assert.equal(campaignPollTrace.some(({ event }) => event === "walkRefused"), false);
  assert.deepEqual(events.filter(([event]) => event === "command"), [["command"]]);
  assert.ok(events.some(([event]) => event === "key-down"));
});

test("B5e5 B5dy walk 60 at hp 11 prewarms and proceeds", async () => {
  const { traces: { campaignPageTrace, campaignPollTrace } } =
    await walkB5dyWalk60Geometry({ hp: 11, surfaceMode: "playing" });
  const commands = campaignPageTrace.filter(({ event }) => event === "walkCommand");
  assert.equal(commands.length, 1);
  assert.equal(campaignPageTrace.some(({ event }) => event === "walkRefused"), false);
  assert.equal(campaignPollTrace.some(({ event }) => event === "walkRefused"), false);
  const prewarmIndex = campaignPageTrace.findIndex(({ event }) => event === "capturePrewarm");
  assert.ok(prewarmIndex >= 0 && prewarmIndex < campaignPageTrace.indexOf(commands[0]));
  assert.equal(campaignPageTrace[prewarmIndex].hp, 11);
  assert.ok(campaignPageTrace.some(({ event, phase, captured }) =>
    event === "captureAttempt" && phase === "prewarm" && captured === true));
});

test("B5dz death-mode prewarm capture aborts before the walk command", async () => {
  const { traces: { campaignPageTrace }, events } =
    await walkB5dyWalk60Geometry({ hp: 30, surfaceMode: "dead" });
  const attempts = campaignPageTrace.filter(({ event }) => event === "captureAttempt");
  assert.deepEqual(attempts.map(({ mode }) => mode), ["dead"]);
  const death = campaignPageTrace.find(({ event }) => event === "prewarmDeath");
  assert.equal(death?.mode, "dead");
  assert.equal(death?.phase, "capture");
  assert.equal(campaignPageTrace.some(({ event }) =>
    ["walkCommand", "ackWindowPrearm"].includes(event)), false);
  assert.deepEqual(events, []);
});

test("B5dz walk above critical hp with a live capture proceeds to a command", async () => {
  const { traces: { campaignPageTrace }, events } =
    await walkB5dyWalk60Geometry({ hp: 30, surfaceMode: "playing" });
  assert.deepEqual(events, [["command"]]);
  assert.equal(campaignPageTrace.filter(({ event }) => event === "walkCommand").length, 1);
  assert.equal(campaignPageTrace.some(({ event }) => ["walkRefused", "prewarmDeath"].includes(event)), false);
});

function declinedPageSteering(read) {
  if (read === pageSteeringInstall)
    return { active: false, reason: "test-fallback" };
  if ([pageSteeringStop, pageSteeringStatus, pageSteeringSetPaused].includes(read))
    return {};
}

for (const failure of ["budget error", "death assertion"]) {
  test(`a keyboard fallback ${failure} includes the last 200 polls`, async () => {
    let polls = 0;
    const page = {
      locator: () => ({
        evaluate: async () => true,
        boundingBox: async () => ({ x: 0, y: 0, width: 100, height: 100 }),
      }),
      mouse: { move: async () => {}, down: async () => {}, up: async () => {} },
      waitForTimeout: async () => {},
      evaluate: async (read) => {
        const pageSteering = declinedPageSteering(read);
        if (pageSteering) return pageSteering;
        const movement = read === movementFieldsOf;
        if (movement) polls++;
        const sim = failure === "budget error" && polls === 245 ? 32 : polls / 64;
        const state = {
          mode:
            failure === "death assertion" && polls === 205 ? "dead" : "playing",
          player: { x: 0, z: 0, hp: 100 },
          challenge: { activeSeconds: sim },
          field: {
            onward: { following: true, members: [{ position: [-5, 0] }] },
          },
          stats: { itemsUsed: 0 },
          camera: 0,
          colliders: [],
        };
        return movement ? read(state) : state;
      },
    };
    await assert.rejects(walk(page, { x: 0.75, z: 0 }, 0), (error) => {
      if (failure === "death assertion") {
        assert.equal(error.code, "ERR_ASSERTION");
        assert.equal(error.actual, "dead");
        assert.equal(error.expected, "playing");
        assert.equal(polls, 205);
      } else {
        assert.match(error.message, /analog movement: simulation budget exceeded/);
      }
      assert.equal(error.pageSteeringFallback, true);
      assert.ok(polls > 200);
      assert.equal(error.pollTrace.length, 200);
      for (const poll of error.pollTrace) {
        assert.deepEqual(poll.lookahead, { x: 0.75, z: 0 });
        if (poll.simTime !== 32) assert.equal(poll.simCycleWorst, 1 / 64);
        assert.equal(poll.remainingDistance, 0.75);
        assert.equal(poll.pressure, 0);
        assert.deepEqual(poll.followers, [{ position: [-5, 0], distance: 5 }]);
      }
      assert.equal(error.pollTrace[0].waitReason, "trailing-follower");
      assert.ok(error.message.includes(JSON.stringify(error.pollTrace)));
      return true;
    });
  });
}

test("stationary and circular-orbit gaps stall after two simulated seconds", () => {
  for (const gapAt of [
    () => 0.2,
    (t) => Math.hypot(0.2 * Math.cos(t), 0.2 * Math.sin(t)),
  ]) {
    const progress = new WaypointProgress();
    for (const sim of [0, 0.5, 1, 1.5, 1.99])
      assert.equal(progress.observe(gapAt(sim), sim), false);
    assert.equal(progress.observe(gapAt(2), 2), true);
  }
});

test("steady net improvement accumulates across small steps and ignores regressions", () => {
  const progress = new WaypointProgress();
  for (let i = 0; i <= 12; i++) {
    assert.equal(progress.observe(0.5 - i * 0.009, i / 2), false);
  }
  assert.equal(progress.observe(0.8, 7), false);
  assert.equal(progress.observe(0.4, 8), true);
});

test("deliberate waits give a fresh two-second window on resume", () => {
  const progress = new WaypointProgress();
  assert.equal(progress.observe(0.2, 0), false);
  assert.equal(progress.observe(0.2, 1.5, { suspended: true }), false);
  assert.equal(progress.observe(0.2, 4, { suspended: true }), false);
  assert.equal(progress.observe(0.2, 8), false);
  assert.equal(progress.observe(0.2, 9.99), false);
  assert.equal(progress.observe(0.2, 10), true);
});

function pageStep(player, decision, delta) {
  const dx = decision.lookahead.x - player.x;
  const dz = decision.lookahead.z - player.z;
  const travel = 5 * decision.pressure * delta;
  const length = Math.hypot(dx, dz);
  return {
    x: player.x + (dx / length) * travel,
    z: player.z + (dz / length) * travel,
  };
}

function simulatePageSteering(
  path,
  deltas,
  start = path[0],
  isPaused = () => false,
) {
  const decide = runInNewContext(`(${steeringDecision.toString()})`);
  const route = [path[0], ...subdividePath(path)];
  const progress = new WaypointProgress();
  const samples = [];
  const fastTick = 0.05 * 9.6;
  let player = start, sim = 0, ema;
  for (let tick = 0; tick < 200; tick++) {
    const cycle = Math.max(0.12, ema ?? 0.48);
    const decision = decide(route, player, cycle);
    const paused = isPaused(tick);
    samples.push({ player, gap: decision.distToArrival, sim, decision, cycle });
    assert.equal(
      progress.observe(
        Math.max(decision.nearest.remainingDistance, decision.distToArrival),
        sim,
        { suspended: paused },
      ),
      false,
    );
    if (!paused && decision.arrived) return samples;
    const delta = deltas[tick] ?? fastTick;
    if (!paused) player = pageStep(player, decision, delta);
    sim += delta;
    ema = updatePollInterval(ema, delta);
  }
  assert.fail("page steering did not arrive within 200 ticks");
}

function assertMonotonicApproach(samples) {
  const start = samples.findIndex(({ gap }) => gap <= 2);
  assert.ok(start >= 0);
  for (let i = start + 1; i < samples.length; i++)
    assert.ok(samples[i].gap <= samples[i - 1].gap);
  assert.ok(samples.at(-1).gap <= 0.06);
}

test("page ticks complete a 26m route in under 8 simulated seconds", () => {
  const samples = simulatePageSteering(
    [{ x: 0, z: 0 }, { x: 13, z: 0 }, { x: 13, z: 13 }],
    [],
  );
  assert.ok(samples.at(-1).sim < 8);
  assert.ok(samples.at(-1).gap <= 0.06);
});

test("page ticks hold position for trailing followers and arrive after resuming", () => {
  const path = [{ x: 0, z: 0 }, { x: 13, z: 0 }, { x: 13, z: 13 }];
  const pauseStart = 2;
  const resumeTick = 8;
  const samples = simulatePageSteering(
    path,
    [],
    path[0],
    (tick) => tick >= pauseStart && tick < resumeTick,
  );
  assert.ok(samples[pauseStart].player.x > path[0].x);
  for (let tick = pauseStart; tick < resumeTick; tick++) {
    assert.deepEqual(samples[tick + 1].player, samples[tick].player);
  }
  assert.ok(samples.at(-1).sim < 11);
  assert.ok(samples.at(-1).gap <= 0.06);
});

test("page steering uses the target gap after passing the route end", () => {
  const target = { x: 1, z: 0 };
  const route = [{ x: 0, z: 0 }, target];
  const overshot = steeringDecision(route, { x: 4.7, z: 0 }, 0.48);
  assert.equal(overshot.nearest.remainingDistance, 0);
  assert.equal(overshot.distToArrival, 3.7);
  assert.equal(overshot.arrived, false);
  assert.ok(overshot.pressure > 0);
  assert.deepEqual(overshot.lookahead, target);

  const close = steeringDecision(route, { x: 1, z: 0.06 }, 0.48);
  assert.equal(close.distToArrival, 0.06);
  assert.equal(close.arrived, true);
});

test("arrival must be recorded alive before any death", () => {
  const alive = { gap: 1, hp: 100 };
  const arrival = { gap: 0.06, hp: 1 };
  const death = { gap: 0.05, hp: 0 };
  assert.equal(arrivalBeforeDeath([alive, arrival, death], 0.06), true);
  assert.equal(arrivalBeforeDeath([alive, death, arrival], 0.06), false);
  assert.equal(arrivalBeforeDeath([alive, death], 0.06), false);
});

test("page ticks steer a 26m L route through a simulation spike", () => {
  const samples = simulatePageSteering(
    [{ x: 0, z: 0 }, { x: 13, z: 0 }, { x: 13, z: 13 }],
    [0.48, 0.48, 1.5, 0.48],
  );
  // Full pressure can carry one tick past the turn after the spike.
  const outsideCorner = samples.filter(({ player }) => player.x - 13 > 0.3);
  assert.ok(outsideCorner.length <= 1);
  assert.ok(outsideCorner.every(({ player }) => player.x - 13 <= 5 * 0.48));
  assertMonotonicApproach(samples);
});

test("page ticks stay within 0.5m of an L-shaped cover path through spikes", () => {
  const path = [{ x: 0, z: 0 }, { x: 13, z: 0 }, { x: 13, z: 13 }];
  const samples = simulatePageSteering(path, [0.48, 0.48, 1.5, 0.48, 0.72]);
  for (const { decision } of samples)
    assert.ok(
      decision.nearest.distance <= 0.5,
      `cross-track: ${decision.nearest.distance}`,
    );
  assert.ok(samples.at(-1).gap <= 0.06);
});

test("steering rejoins from 1.5m off path before advancing the target", () => {
  const path = [{ x: 0, z: 0 }, { x: 8, z: 0 }, { x: 8, z: 8 }];
  const start = { x: 2, z: -1.5 };
  const samples = simulatePageSteering(path, [0.24, 0.24], start);
  const rejoined = samples.findIndex(
    ({ decision }) => decision.nearest.distance <= 0.5,
  );
  assert.ok(rejoined >= 2);
  for (const { decision, cycle } of samples.slice(0, rejoined)) {
    const { nearest, lookahead, pressure } = decision;
    assert.equal(lookahead.x, nearest.x);
    assert.equal(lookahead.z, nearest.z);
    assert.ok(pressure <= nearest.distance / (5 * cycle));
  }
  for (const { decision } of samples)
    assert.ok(decision.nearest.distance <= 1.5);
  for (const { decision } of samples.slice(rejoined))
    assert.ok(decision.nearest.distance <= 0.5);
  assert.ok(samples.at(-1).gap <= 0.06);

  const fallback = pursuitSteering(path, start, 1.95);
  assert.deepEqual(fallback.lookahead, { x: 2, z: 0 });
  assert.ok(fallback.pressure <= 1.5 / (5 * 1.95));
});

test("walk traces persist as JSON arrays of poll and page tick rows", async (t) => {
  const evidence = await mkdtemp(join(tmpdir(), "dust-walk-traces-"));
  t.after(() => rm(evidence, { recursive: true }));
  const error = Object.assign(new Error("walk failed"), {
    pollTrace: [{ simCycleWorst: 0.48, gap: 0.05 }],
    pageTrace: [{ simTime: 2, gap: 0.05, hp: 0, mode: "dead", x: 9.95, z: 0 }],
  });
  const files = await persistWalkTraces(evidence, error);
  assert.deepEqual(files, {
    pollTrace: "poll-trace.json",
    pageTrace: "page-trace.json",
  });
  for (const [key, file] of Object.entries(files))
    assert.deepEqual(
      JSON.parse(await readFile(join(evidence, file), "utf8")),
      error[key],
    );

  const campaignPollTrace = [
    { ...error.pollTrace[0], walkId: 1 },
    { ...error.pollTrace[0], walkId: 2 },
  ];
  const campaignPageTrace = [
    { ...error.pageTrace[0], walkId: 1 },
    { ...error.pageTrace[0], walkId: 2 },
  ];
  await persistWalkTraces(evidence, { ...error, campaignPollTrace, campaignPageTrace });
  assert.deepEqual(
    JSON.parse(await readFile(join(evidence, files.pollTrace), "utf8")),
    campaignPollTrace,
  );
  assert.deepEqual(
    JSON.parse(await readFile(join(evidence, files.pageTrace), "utf8")),
    campaignPageTrace,
  );
});

test("page ticks brake an approach from 3.3m", () => {
  const samples = simulatePageSteering([{ x: 0, z: 0 }, { x: 3.3, z: 0 }], []);
  assert.ok(samples.every(({ player }) => player.x - 3.3 <= 0.3));
  assertMonotonicApproach(samples);
});

test("page fallback requires three monitor cycles and less than 0.05m of movement", () => {
  const sample = {
    monitorCycles: 3,
    displacement: 0.049,
    pageTicks: 4,
    pressuredTicks: 0,
    pointerId: 1,
  };
  assert.equal(shouldFallbackPageSteering({ ...sample, monitorCycles: 2 }), false);
  assert.equal(shouldFallbackPageSteering({ ...sample, displacement: 0.05 }), false);
  assert.equal(shouldFallbackPageSteering(sample), true);
  assert.equal(shouldFallbackPageSteering({ ...sample, pressuredTicks: 4 }), true);
  assert.equal(shouldFallbackPageSteering({ ...sample, pageTicks: 0 }), false);
  assert.equal(
    shouldFallbackPageSteering({ ...sample, pageTicks: 0, pointerId: null }),
    true,
  );
});

test("analog walks reuse captured steering and reinstall once after a page reset", async () => {
  let player = { x: 0, z: 0, hp: 100 };
  let sim = 0, ticks = 0, polls = 0, route, installed = false, captured = false;
  const events = [];
  const pageActions = [];
  const page = {
    locator: () => ({
      evaluate: async () => { pageActions.push("locator.evaluate"); return true; },
      boundingBox: async () => {
        pageActions.push("boundingBox");
        return { x: 0, y: 0, width: 100, height: 100 };
      },
    }),
    mouse: {
      move: async () => {},
      down: async () => { captured = true; events.push("down"); },
      up: async () => { captured = false; events.push("up"); },
    },
    waitForFunction: async (predicate, arg, options) => {
      assert.equal(predicate, pageSteeringMonitorReady);
      assert.equal(arg.interval, 1000);
      assert.equal(options.polling, "raf");
      return { dispose: async () => {} };
    },
    evaluate: async (read, payload) => {
      pageActions.push(read);
      if (read === pageCaptureSurfaceStatus) return readyCaptureSurface(captured ? 1 : null);
      if (read === pageSteeringInstall) {
        const fresh = !installed;
        if (fresh) events.push("install");
        installed = true;
        events.push("command");
        route = payload.route;
        ticks = 0;
        assert.equal(payload.tickMs, 50);
        return { active: true, installed: fresh, captured, simTime: sim };
      }
      if (read === pageSteeringStatus)
        return installed ? { ticks, pressuredTicks: ticks, pointerId: captured ? 1 : null } : { stopReason: "missing" };
      if (read === pageSteeringStop) {
        events.push("stop");
        return { arrived: true, trace: [] };
      }
      if (read === movementFieldsOf) {
        assert.ok(++polls <= 24);
        if (polls % 2 === 0) {
          for (let i = 0; i < 20; i++) {
            const decision = steeringDecision(route, player, 0.48);
            if (decision.arrived) break;
            player = { ...player, ...pageStep(player, decision, 0.48) };
            sim += 0.48;
            ticks++;
          }
        }
      }
      const state = {
        mode: "playing",
        player,
        challenge: { activeSeconds: sim },
        camera: 0,
        field: {},
        stats: { itemsUsed: 0 },
        colliders: [],
      };
      return read === movementFieldsOf ? read(state) : state;
    },
  };
  await walk(page, { x: 10, z: 0 }, 0);
  assert.ok(Math.abs(10 - player.x) <= 0.06);
  assert.equal(polls, 2);
  assert.deepEqual(events, ["install", "command", "down", "stop"]);
  pageActions.length = 0;
  await walk(page, { x: 12, z: 0 }, 0);
  assert.deepEqual(pageActions.slice(0, 2), [pageSteeringStatus, pageSteeringInstall]);
  assert.ok(Math.abs(12 - player.x) <= 0.06);
  assert.deepEqual(route.at(-1), { x: 12, z: 0 });
  assert.deepEqual(events.slice(4), ["command", "stop"]);

  installed = captured = false;
  await walk(page, { x: 14, z: 0 }, 0);
  assert.ok(Math.abs(14 - player.x) <= 0.06);
  assert.deepEqual(events.slice(6), ["install", "command", "up", "down", "stop"]);
  await releaseSteeringMouse(page);
  const traces = {};
  attachCampaignWalkTraces(page, traces);
  const expected = {
    event: "walkStart",
    simTime: 0,
    hp: 100,
    pos: { x: 0, z: 0 },
    target: { x: 10, z: 0 },
    supplies: { itemsUsed: 0, medicine: null, medkit: null, item: null, healCharges: null },
    walkId: 1,
  };
  for (const { wallMs, ...row } of [traces.campaignPageTrace[0], traces.campaignPollTrace[0]]) {
    assert.ok(Number.isFinite(wallMs));
    assert.deepEqual(row, expected);
  }
  assert.deepEqual(
    traces.campaignPageTrace.filter((row) => row.event === "controllerInstall").map((row) => row.walkId),
    [1, 3],
  );
  const commands = traces.campaignPageTrace.filter((row) => row.event === "walkCommand");
  const retries = traces.campaignPageTrace.filter((row) => row.event === "captureRetry");
  assert.deepEqual(retries.map((row) => row.walkId), [1, 3]);
  assert.deepEqual(commands.map((row) => row.target.x), [10, 12, 14]);
  for (const row of commands) {
    assert.ok(Number.isFinite(row.simTime));
    assert.ok(Number.isFinite(row.commandSentWallMs));
    assert.equal(row.commandAckWallMs, null);
  }
  const acks = traces.campaignPageTrace.filter((row) => row.event === "walkCommandAck");
  assert.deepEqual(acks.map((row) => row.walkId), [1, 2, 3]);
  for (const [index, ack] of acks.entries()) {
    assert.equal(ack.commandSentWallMs, commands[index].commandSentWallMs);
    assert.ok(Number.isFinite(ack.commandAckWallMs));
  }
  const firstPressure = traces.campaignPageTrace.filter((row) => row.event === "firstPressure");
  assert.deepEqual(firstPressure.map((row) => row.walkId), [1, 2, 3]);
  assert.ok(firstPressure.every((row) => Number.isFinite(row.wallMs)));
});

for (const arrival of ["none", "trace", "latch", "snapshot-latch"]) {
  const arrivedAlive = arrival !== "none";
  test(
    arrivedAlive
      ? `page steering accepts a live arrival from the ${arrival} before the monitor sees death`
      : "page steering attaches the death tick to the assertion",
    async () => {
      const death = { simTime: 2, gap: 0.05, pressure: 0, hp: 0, mode: "dead" };
      const trace = arrival === "trace"
        ? [{ ...death, simTime: 1.5, hp: 1, mode: "playing" }, death]
        : [death];
      const events = [];
      let replanSnapshot = false;
      const page = {
        locator: () => ({
          evaluate: async () => true,
          boundingBox: async () => ({ x: 0, y: 0, width: 100, height: 100 }),
        }),
        mouse: {
          move: async () => {},
          down: async () => events.push("down"),
          up: async () => events.push("up"),
        },
        evaluate: async (read, reason) => {
          if (read === pageCaptureSurfaceStatus) return readyCaptureSurface(events.includes("down") ? 1 : null);
          if (read === pageSteeringInstall) return { active: true, captured: false };
          if (read === pageSteeringStatus)
            return {
              pointerId: events.includes("down") ? 1 : null,
              arrived: arrival === "snapshot-latch" ? replanSnapshot : arrivedAlive && events.includes("down"),
              stopReason: (arrival !== "snapshot-latch" && events.includes("down")) || replanSnapshot
                ? "death" : null,
              arrivalLatch: (arrival === "latch" && events.includes("down")) || replanSnapshot
                ? { simTime: 1.5, hp: 1, gap: 0.05 }
                : null,
            };
          if (read === pageSteeringStop) {
            events.push(reason);
            return { trace };
          }
          const moved = events.includes("down");
          if (arrival === "snapshot-latch" && moved && read !== movementFieldsOf)
            replanSnapshot = true;
          const dead = moved && (arrival !== "snapshot-latch" || replanSnapshot);
          const state = {
            mode: dead ? "dead" : "playing",
            player: { x: dead ? 9.95 : moved ? 1 : 0, z: 0, hp: dead ? 0 : 100 },
            challenge: { activeSeconds: dead ? 2 : 0 },
            camera: 0,
            field: {},
            stats: { itemsUsed: 0 },
            colliders: [],
          };
          return read === movementFieldsOf ? read(state) : state;
        },
      };
      const walking = walk(page, { x: 10, z: 0 }, 0);
      if (arrivedAlive) {
        await walking;
      } else {
        await assert.rejects(walking, (error) => {
          assert.equal(error.code, "ERR_ASSERTION");
          assert.equal(error.actual, "dead");
          assert.deepEqual(error.pageTrace, [death]);
          assert.ok(error.message.includes(JSON.stringify(trace)));
          return true;
        });
      }
      assert.deepEqual(events, arrivedAlive ? ["down", "terminal"] : ["down", "terminal", "up"]);
    },
  );
}

test("the monitor fails from arrival interaction evidence before polling movement", async () => {
  const target = { x: 10, z: 0 };
  const exhausted = {
    event: "arrivalInteractExhausted", id: "mail-seal", attempt: 4,
    method: "cover", modeBefore: "playing", modeAfter: "playing", hp: 40, simTime: 2,
  };
  const state = {
    mode: "playing", player: { x: 0, z: 0, hp: 100 }, camera: 0,
    challenge: { activeSeconds: 0 }, stats: { itemsUsed: 0 }, colliders: [],
  };
  let installed = false;
  let movementPolls = 0;
  const page = {
    locator: () => ({ evaluate: async () => true }),
    evaluate: async (read) => {
      if (read === pageSteeringInstall) {
        installed = true;
        return { active: true, captured: true };
      }
      if (read === pageSteeringStop) return { trace: [exhausted] };
      if (read === pageSteeringStatus) return installed
        ? { stopReason: "interact-fallback", arrivalInteractExhausted: exhausted }
        : { stopReason: "missing" };
      if (read === movementFieldsOf) {
        if (installed) movementPolls++;
        return read(state);
      }
      return structuredClone(state);
    },
  };
  await assert.rejects(walk(page, target, { expectInteraction: negotiation }), (error) => {
    assert.match(error.message, /exhausted arrival interaction retries/);
    assert.deepEqual(error.arrivalInteract, exhausted);
    assert.deepEqual(error.pageTrace, [exhausted]);
    return true;
  });
  assert.equal(movementPolls, 0);
});

test("B5dv signal-patch presses in place at the recorded and planned approaches", async (t) => {
  const id = "signal-patch";
  const anchor = { x: 11, z: 5 };
  const prompt = "E　核對這只信袋的完整名單";
  const rosterApproach = { x: 11, z: 5 + SAFE_INSPECT_GAP };
  const codeApproach = { x: 12.7, z: 5.8 };
  for (const { name, position, target, arrival } of [
    {
      name: "recorded walk 60 arrival",
      position: { x: 11, z: 6.6 },
      target: { x: 11, z: 6.6 },
      arrival: { x: 10.960, z: 6.612 },
    },
    {
      name: "roster approach with the recorded arrival offset",
      target: rosterApproach,
      arrival: { x: 10.960, z: 6.312 },
    },
    {
      name: "receiver-code approach on the plaque side",
      position: codeApproach,
      target: codeApproach,
      arrival: { x: 12.74, z: 5.812 },
    },
  ]) {
    await t.test(name, async () => {
      const state = {
        mode: "playing", mission: "last-signal", camera: 0,
        player: { x: 10, z: 8, hp: 29 },
        challenge: { activeSeconds: 51 },
        field: { tasks: [{ id, position: anchor }] },
        profile: { equipment: { item: "medkit" }, inventory: { medkit: 1 } },
        stats: { itemsUsed: 1 }, fieldEffects: { healCharges: 0 },
        enemies: [], colliders: [], render: { bufferWidth: 1920 },
      };
      const keys = [];
      let commands = 0;
      let viewport = { width: 1280, height: 720 };
      const globals = {
        dustDiagnostics: () => state,
        document: { querySelector: () => ({ textContent: commands ? prompt : "" }) },
      };
      const page = {
        locator: () => ({
          evaluate: async () => true,
          boundingBox: async () => ({ x: 0, y: 0, width: 100, height: 100 }),
        }),
        viewportSize: () => viewport,
        async setViewportSize(size) { viewport = size; },
        async waitForTimeout() {},
        async screenshot() {},
        keyboard: {
          async press(key) {
            keys.push(key);
            assert.equal(key, "KeyE");
            assert.deepEqual(state.player, { ...arrival, hp: 29 });
            state.mode = "field";
            state.field.active = id;
          },
        },
        async waitForFunction(read) {
          assert.equal(read, interactionWaitFrame);
          return { jsonValue: async () => "field", dispose: async () => {} };
        },
        async evaluate(read, arg) {
          if (read.name === "walkPlanningFrame") {
            assert.equal(arg, 1, "corrective walk started");
          }
          if (read === pageCaptureSurfaceStatus) return readyCaptureSurface(1);
          if (read === pageSteeringInstall) {
            assert.equal(++commands, 1, "corrective walk dispatched");
            assert.deepEqual(arg.route.at(-1), target);
            state.player = { ...arrival, hp: 29 };
            state.challenge.activeSeconds = 51.55;
            return { active: true, captured: true };
          }
          if (read === pageSteeringStatus) return { pointerId: 1, arrived: commands > 0 };
          if (read === pageSteeringStop) {
            const gap = Math.hypot(arrival.x - target.x, arrival.z - target.z);
            return { arrivalLatch: { simTime: 51.55, hp: 29, gap } };
          }
          if (read === movementFieldsOf) return read(state);
          return structuredClone(runInNewContext(`(${read})(arg)`, { ...globals, arg }));
        },
      };

      await open(page, id, position);
      assert.deepEqual(keys, ["KeyE"]);
      const trace = {};
      attachCampaignWalkTraces(page, trace);
      const rows = trace.campaignPollTrace;
      assert.deepEqual(rows.filter(({ event }) => event === "walkStart").map((row) => row.target), [target]);
      assert.equal(rows.some(({ event }) => event === "unreachableAnchorFallback"), false);
      assert.ok(rows.some(({ event, available }) => event === "supplyDecision" && available === false));
      assert.deepEqual(
        rows.filter(({ event }) => event === "interactionApproach")
          .map(({ phase, decision, matched, pos, hp, supplies }) => [
            phase, decision, matched, pos, hp, supplies.itemsUsed, supplies.healCharges,
          ]),
        ["arrival", "before-press"].map((phase) => [phase, "press", true, arrival, 29, 1, 0]),
      );
    });
  }
});

for (const scenario of ["walk fires at arrival", "open passes the prompt", "open recovers from exhaustion"]) {
  test(`B5dl water-bypass: ${scenario}`, async () => {
    const walkOnly = scenario === "walk fires at arrival";
    const exhaust = scenario === "open recovers from exhaustion";
    const id = "water-bypass";
    const target = { x: -13, z: 5 };
    const start = { x: -13.464205353832408, z: -7.588958414787047 };
    const arrival = { x: -11.645013892078145, z: 4.994024318365908 };
    const arrivalSim = 46.547966666667264;
    const promptTitles = ["把壓力導向修補旁通"];
    const prompt = `E　${promptTitles[0]}`;
    const expected = { id, modes: ["field"], promptTitles };
    const radius = interactionApproachRadius();
    const state = {
      mode: "playing", player: { ...start, hp: 73 }, camera: 0,
      challenge: { activeSeconds: 32.16516666666632 },
      field: { tasks: [{ id, position: [target.x, target.z] }] },
      profile: { equipment: { item: "medkit" }, inventory: { medkit: 1 } },
      stats: { itemsUsed: 0 }, enemies: [],
      render: { bufferWidth: 1920 },
      colliders: [{ id: "cover-3", min: { x: -11, y: 0, z: 0 }, max: { x: -9, y: 1.8, z: 2 } }],
    };
    const exhausted = {
      event: "arrivalInteractExhausted", id, attempt: 4, method: "cover",
      modeBefore: "playing", modeAfter: "playing", hp: 11, simTime: arrivalSim,
    };
    let tick, installed = false, arrived = false, nodePresses = 0;
    let viewport = { width: 1280, height: 720 };
    const pageKeys = [];
    const contextPrompt = { textContent: "" };
    const enterField = () => {
      state.mode = "field";
      state.field.active = id;
    };
    const window = {
      dispatchEvent(event) {
        assert.equal(event.code, "KeyE");
        assert.equal(state.challenge.activeSeconds, arrivalSim);
        pageKeys.push(event.type);
        if (event.type === "keyup") enterField();
      },
    };
    const pad = { addEventListener() {} };
    const globals = {
      window, globalThis: window, dustDiagnostics: () => state,
      document: { querySelector: (selector) => selector === "#context" ? contextPrompt : pad },
      KeyboardEvent: class {
        constructor(type, options) { Object.assign(this, { type, ...options }); }
      },
      setInterval(callback, ms) { if (ms === 50) tick = callback; },
      clearInterval() {},
    };
    const evaluate = (read, arg) =>
      structuredClone(runInNewContext(`(${read.toString()})(arg)`, { ...globals, arg }));
    const page = {
      locator: () => ({
        evaluate: async () => true,
        boundingBox: async () => ({ x: 0, y: 0, width: 100, height: 100 }),
      }),
      viewportSize: () => viewport,
      async setViewportSize(size) { viewport = size; },
      async waitForTimeout() {},
      async screenshot() {},
      keyboard: {
        async press(key) {
          assert.ok(exhaust, "successful arrival presses E in the page");
          assert.equal(key, "KeyE");
          nodePresses++;
          enterField();
        },
      },
      async waitForFunction(read, payload) {
        assert.ok(exhaust, "successful arrival needs no Node-side wait");
        assert.equal(read, interactionWaitFrame);
        return { jsonValue: async () => evaluate(read, payload), dispose: async () => {} };
      },
      async evaluate(read, payload) {
        if (read === pageCaptureSurfaceStatus) return readyCaptureSurface(1);
        if (read === pageSteeringInstall) {
          assert.equal(installed, false);
          assert.deepEqual(payload.expectInteraction, {
            ...expected, anchor: target, radius, interactionRadius: 1.6,
          });
          installed = true;
          if (exhaust) return { active: true, captured: true };
        }
        if (read === pageSteeringStatus && installed && !arrived) {
          arrived = true;
          state.player = { ...arrival, hp: 11 };
          state.challenge.activeSeconds = arrivalSim;
          state.stats.itemsUsed = 1;
          state.enemies = [{
            x: 1.278737046106298, z: -1.2914086306611323,
            hp: 90, state: "telegraph", windup: 0.5, shotLineClear: true,
          }];
          contextPrompt.textContent = prompt;
          assert.deepEqual(planCoverHop(state), {
            origin: arrival, point: { x: arrival.x, z: arrival.z - 2.5 },
          });
          tick?.();
        }
        if (exhaust && arrived) {
          if (read === pageSteeringStatus)
            return { stopReason: "interact-fallback", arrivalInteractExhausted: exhausted };
          if (read === pageSteeringStop) return { trace: [exhausted] };
        }
        if (read === movementFieldsOf) return read(state);
        return evaluate(read, payload);
      },
    };

    if (walkOnly) await walk(page, target, { radius, expectInteraction: expected });
    else await open(page, id);
    assert.equal(state.mode, "field");
    assert.equal(state.field.active, id);
    assert.equal(nodePresses, exhaust ? 1 : 0);
    const traces = {};
    attachCampaignWalkTraces(page, traces);
    assert.deepEqual(traces.campaignPollTrace.find(({ event }) => event === "walkStart").pos, start);
    assert.equal(traces.campaignPollTrace.find(({ event }) => event === "walkStart").hp, 73);
    if (exhaust) {
      assert.ok(traces.campaignPageTrace.some(({ event }) => event === "arrivalInteractExhausted"));
    } else {
      assert.deepEqual(pageKeys, ["keydown", "keyup"]);
      const fire = traces.campaignPageTrace.find(({ event }) => event === "arrivalInteract");
      assert.equal(fire.decision, "fire");
      assert.equal(fire.actualMode, "field");
      assert.equal(fire.id, id);
      assert.equal(fire.prompt, prompt);
      assert.equal(fire.hp, 11);
      assert.equal(fire.simTime, arrivalSim);
      assert.equal(Number(fire.gap.toFixed(3)), 1.355);
    }
  });
}

test("B5e3 walk 59 fires signal-earth on the arrival tick at 44 HP", () => {
  const id = "signal-earth";
  const anchor = { x: -13, z: 12 };
  const end = { x: -11.7, z: 12 };
  const player = { x: -11.704, z: 11.963, hp: 44 };
  const simTime = 45.45;
  const prompt = "E　先接地，再接電源";
  const diagnostics = { mode: "playing", player, camera: 0, challenge: { activeSeconds: simTime } };
  const keys = [];
  let tick;
  const pad = { addEventListener() {} };
  const globals = {
    window: {
      dispatchEvent({ type, code }) {
        keys.push({ type, code, hp: diagnostics.player.hp, simTime: diagnostics.challenge.activeSeconds });
        if (type === "keyup" && code === "KeyE") diagnostics.mode = "field";
      },
    },
    document: { querySelector: (selector) => selector === "#context" ? { textContent: prompt } : pad },
    dustDiagnostics: () => diagnostics,
    KeyboardEvent: class {
      constructor(type, options) { Object.assign(this, { type, ...options }); }
    },
    setInterval(callback, ms) { if (ms === 50) tick = callback; },
    clearInterval() {},
  };
  const evaluate = (fn, arg) =>
    runInNewContext(`(${fn.toString()})(arg)`, { ...globals, arg });
  evaluate(pageSteeringInstall, {
    walkId: 59,
    route: [anchor, end],
    target: end,
    arrivalTol: 0.06,
    tickMs: 50,
    steeringSource: steeringDecision.toString(),
    coverExposureSource: coverExposure.toString(),
    coverPauseSource: canHoldCoverPause.toString(),
    telegraphsClearSource: enemyTelegraphsClear.toString(),
    arrivalInteractSource: arrivalInteractDecision.toString(),
    expectInteraction: {
      id, modes: ["field"], promptTitles: FIELD_TASK_PROMPTS.get(id), anchor,
      radius: interactionApproachRadius(), interactionRadius: 1.6,
    },
  });
  tick();
  const { stopReason, arrived, arrivalLatch, trace, ticks } = evaluate(pageSteeringStop, "terminal");
  const fire = trace.find(({ event }) => event === "arrivalInteract");
  assert.equal(stopReason, "arrived", `walk 59 stop: ${stopReason}, arrival interaction: ${fire?.decision ?? "none"}`);
  assert.equal(arrived, true);
  assert.equal(ticks, 1);
  assert.equal(arrivalLatch.simTime, simTime);
  assert.equal(arrivalLatch.hp, 44);
  assert.equal(Number(arrivalLatch.gap.toFixed(3)), 0.037);
  assert.equal(fire?.decision, "fire");
  assert.equal(fire.actualMode, "field");
  assert.equal(fire.id, id);
  assert.equal(fire.prompt, prompt);
  assert.equal(fire.simTime, simTime);
  assert.equal(fire.hp, 44);
  assert.deepEqual(keys, [
    { type: "keydown", code: "KeyE", hp: 44, simTime },
    { type: "keyup", code: "KeyE", hp: 44, simTime },
  ]);
});

test("Signal field prompt lookup accepts the authored and runtime arrival titles", () => {
  for (const [id, titles] of [
    ["signal-earth", ["先接地，再接電源"]],
    ["signal-patch", ["接通兩段電報線", "核對這只信袋的完整名單"]],
  ]) {
    const promptTitles = FIELD_TASK_PROMPTS.get(id);
    assert.deepEqual(promptTitles, titles);
    for (const title of titles) {
      assert.equal(arrivalInteractDecision({ id, modes: ["field"], promptTitles }, `E　${title}`, 0), "fire");
    }
  }
});

test("B5ea replays the B5e9 signal-patch arrival and starts the plaque-side open alive", async () => {
  const id = "signal-patch";
  const step = "inspect-full-roster";
  const approach = { x: 11, z: 6.3 };
  const plaque = { x: 12.7, z: 5.8 };
  const start = { x: -11.80631661149918, z: 10.94688096692432 };
  const arrival = { x: 10.957817102228388, z: 6.311269355924816 };
  const prompt = "E　核對這只信袋的完整名單";
  const state = {
    mode: "playing", mission: "last-signal", camera: 0,
    player: { ...start, hp: 80 }, challenge: { activeSeconds: 36.83166666666627 },
    field: { tasks: [{ id, position: { x: 11, z: 5 } }], state: { progress: {} } },
    profile: { equipment: { item: "medkit" }, inventory: { medkit: 1 } },
    stats: { itemsUsed: 1 }, fieldEffects: { healCharges: 0 },
    enemies: [], colliders: [], render: { bufferWidth: 1920 },
  };
  const enterField = () => {
    state.mode = "field";
    state.field.active = id;
  };
  let commands = 0;
  let status;
  let viewport = { width: 1280, height: 720 };
  const page = {
    locator: () => ({
      evaluate: async () => true,
      boundingBox: async () => ({ x: 0, y: 0, width: 100, height: 100 }),
    }),
    viewportSize: () => viewport,
    async setViewportSize(size) { viewport = size; },
    async waitForTimeout() {},
    async screenshot() {},
    keyboard: {
      async press(key) {
        assert.equal(key, "KeyE");
        enterField();
      },
    },
    async waitForFunction(frame, arg) {
      const value = frame === overlayWaitFrame ? "ready"
        : frame === fieldStepReadyFrame ? true
        : frame === interactionWaitFrame ? arg.expected[0] : undefined;
      assert.ok(value, `Unexpected wait ${frame.name}`);
      return { jsonValue: async () => value, dispose: async () => {} };
    },
    async evaluate(frame, arg) {
      if (frame === pageCaptureSurfaceStatus) return readyCaptureSurface(1);
      if (frame === pageSteeringStatus) return { ...status, pointerId: 1 };
      if (frame === pageSteeringStop) return status;
      if (frame === pageSteeringInstall) {
        const first = ++commands === 1;
        assert.deepEqual(arg.target, first ? approach : plaque);
        const ack = {
          active: true, captured: true, hp: first ? 38 : state.player.hp,
          simTime: first ? 39.281566666666414 : state.challenge.activeSeconds,
          pos: first ? start : arrival,
        };
        // Replay the observed ack damage and movement samples. Run the real
        // serialized arrival controller against the runtime prompt.
        state.player = { ...(first ? arrival : plaque), hp: ack.hp };
        state.challenge.activeSeconds = first ? 46.347966666666885 : ack.simTime + 1;
        let tick;
        const context = {
          window: {
            dispatchEvent({ type, code }) {
              assert.equal(code, "KeyE");
              if (type === "keydown") enterField();
            },
          },
          document: { querySelector: (selector) => selector === "#context"
            ? { textContent: prompt } : { addEventListener() {} } },
          dustDiagnostics: () => state,
          KeyboardEvent: class {
            constructor(type, options) { Object.assign(this, { type, ...options }); }
          },
          setInterval(callback, ms) { if (ms === arg.tickMs) tick = callback; },
          clearInterval() {},
          arg: { ...arg, checkTouch: false },
        };
        runInNewContext(`(${frame})(arg)`, context);
        tick();
        if (state.mode === "playing") {
          // The unrecognized prompt consumed the 0.5 sim-s arrival wait.
          state.challenge.activeSeconds += 0.5;
          tick();
        }
        context.arg = "terminal";
        status = structuredClone(runInNewContext(`(${pageSteeringStop})(arg)`, context));
        return ack;
      }
      if (frame === overlayClickFrame) {
        const control = arg.selector.match(/data-action="([^"]+)"/)?.[1];
        assert.ok(["field-focus", "field-inspect", "field-close"].includes(control));
        if (arg.activate) {
          if (control === "field-inspect") state.field.state.progress[id] = [step];
          if (control === "field-close") {
            state.mode = "playing";
            state.field.active = undefined;
          }
        }
        return { clicked: true };
      }
      if (frame === movementFieldsOf) return frame(state);
      if (frame === interactionStateFrame && arg?.interactionId === id && state.mode === "playing") {
        // B5e9's fallback arrived at the first press decision after this burst.
        state.player.hp = 20;
        state.challenge.activeSeconds = 49.74776666666712;
      }
      return structuredClone(runInNewContext(`(${frame})(arg)`, {
        arg, dustDiagnostics: () => state, document: { querySelector: () => ({ textContent: prompt }) },
      }));
    },
  };

  await open(page, id);
  assert.equal(state.player.hp, 38);
  await inspect(page, step);
  assert.deepEqual(state.field.state.progress[id], [step]);
  await action(page, "field-close");
  // Keep the recorded post-close interval. The field pauses simulation, so
  // early entry shifts this interval ahead of both recorded damage bursts.
  state.challenge.activeSeconds += 52.18096666666728 - 50.46446666666717;
  assert.ok(state.challenge.activeSeconds < 49.74776666666712);
  await open(page, id, plaque);

  const traces = {};
  attachCampaignWalkTraces(page, traces);
  const starts = traces.campaignPollTrace.filter(({ event }) => event === "walkStart");
  assert.deepEqual(starts.map(({ target, pos, hp }) => [target, pos, hp]), [
    [approach, start, 80], [plaque, arrival, 38],
  ]);
  assert.ok(starts.every(({ supplies }) => supplies.itemsUsed === 1 && supplies.healCharges === 0));
  const ack = traces.campaignPageTrace.find(({ event }) => event === "walkCommandAck");
  assert.equal(ack?.hp, 38);
  assert.deepEqual(ack.pos, start);
  const fire = traces.campaignPageTrace.find(({ event }) => event === "arrivalInteract");
  assert.equal(fire?.decision, "fire");
  assert.equal(fire.actualMode, "field");
  assert.equal(fire.hp, 38);
});

test("serialized page controller steers the trusted pointer and guards escort recovery arrival", () => {
  const events = [];
  const listeners = new Map();
  let tick, heartbeat, intervalCount = 0, capturedId = null;
  let wallMs = 1000;
  let recapturableId = null;
  const keys = [];
  const pad = {
    addEventListener(type, listener) {
      assert.equal(listeners.has(type), false);
      listeners.set(type, listener);
    },
    hasPointerCapture: (id) => id === capturedId,
    setPointerCapture(id) {
      if (id !== recapturableId) throw Error("inactive pointer");
      capturedId = id;
    },
    getBoundingClientRect: () => ({ left: 10, top: 20, width: 100, height: 50 }),
    dispatchEvent: (event) => events.push(event),
  };
  const state = {
    mode: "playing",
    player: { x: 0, z: 0, hp: 100 },
    camera: 0,
    challenge: { activeSeconds: 0 },
  };
  const contextPrompt = { textContent: "" };
  const globals = {
    window: { dispatchEvent: (event) => keys.push(event) },
    document: { querySelector: (selector) => selector === "#context" ? contextPrompt : pad },
    dustDiagnostics: () => state,
    PointerEvent: class {
      constructor(type, options) {
        Object.assign(this, { type, ...options });
      }
    },
    KeyboardEvent: class {
      constructor(type, options) {
        Object.assign(this, { type, ...options });
      }
    },
    Date: { now: () => wallMs },
    performance: { now: () => wallMs },
    clearInterval: () => {},
    setInterval(callback, ms) {
      if (ms === 100) {
        heartbeat = callback;
        return;
      }
      assert.equal(ms, 50);
      intervalCount++;
      tick = callback;
      return intervalCount;
    },
  };
  const evaluate = (fn, arg) =>
    runInNewContext(`(${fn.toString()})(arg)`, { ...globals, arg });
  const end = { x: 3.3, z: 0 };
  const config = {
    route: [state.player, end],
    target: end,
    arrivalTol: 0.06,
    pushing: false,
    steeringSource: steeringDecision.toString(),
    coverExposureSource: coverExposure.toString(),
    coverPauseSource: canHoldCoverPause.toString(),
    telegraphsClearSource: enemyTelegraphsClear.toString(),
    escortFollowersSource: escortFollowers.toString(),
    escortPaceSource: escortPace.toString(),
    escortPaceScaleSource: escortPaceScale.toString(),
    escortTraceSource: escortTraceFields.toString(),
    controllerHeartbeatSource: controllerHeartbeatDue.toString(),
    telegraphCoverSource: telegraphCoverDue.toString(),
    pressureWatchdogSource: pressureWatchdogDue.toString(),
    pageSupplySource: pageSupplyDue.toString(),
    arrivalInteractSource: arrivalInteractDecision.toString(),
    arrivalInteractRetrySource: arrivalInteractRetryDecision.toString(),
    tickMs: 50,
  };
  const installed = evaluate(pageSteeringInstall, config);
  assert.equal(installed.installed, true);
  assert.equal(typeof heartbeat, "function");
  assert.equal(evaluate(pageSteeringStatus).lastTickWallMs, 1000);
  assert.equal(evaluate(pageSteeringStatus).tickAgeMs, 0);
  wallMs += 100;
  assert.equal(evaluate(pageSteeringStatus).tickAgeMs, 100);
  const capture = listeners.get("pointerdown");
  capture({ isTrusted: false, pointerId: 8, pointerType: "mouse" });
  tick();
  assert.equal(events.length, 0);
  assert.equal(evaluate(pageSteeringStatus).lastTickWallMs, wallMs);

  capturedId = 9;
  state.challenge.activeSeconds = 0.48;
  capture({ isTrusted: true, pointerId: 9, pointerType: "mouse" });
  const move = events.at(-1);
  assert.equal(move.type, "pointermove");
  assert.equal(move.pointerId, 9);
  assert.equal(move.buttons, 1);
  assert.ok(Math.abs((move.clientX - 60) / 38 - Math.SQRT1_2) < 1e-10);
  assert.ok(Math.abs((move.clientY - 45) / 19 - Math.SQRT1_2) < 1e-10);

  evaluate(pageSteeringSetPaused, true);
  tick();
  assert.equal(events.at(-1).clientX, 60);
  assert.equal(events.at(-1).clientY, 45);
  assert.equal(evaluate(pageSteeringStatus).pressuredTicks, 1);
  evaluate(pageSteeringSetPaused, false);

  state.enemies = [{ shotLineClear: true, state: "telegraph", windup: 0.5 }];
  assert.equal(evaluate(pageSteeringStartCoverPause), false);
  state.enemies[0].shotLineClear = false;
  assert.equal(evaluate(pageSteeringStartCoverPause), true);
  assert.equal(events.at(-1).clientX, 60);
  assert.equal(evaluate(pageSteeringStatus).coverPaused, true);
  state.challenge.activeSeconds = 0.5;
  state.player.hp = 99;
  tick();
  assert.equal(evaluate(pageSteeringStatus).coverPaused, false);
  assert.notEqual(events.at(-1).clientX, 60);
  evaluate(pageSteeringReplan, [state.player, end]);

  const follower = { id: "family", state: "following", position: [-5, 0] };
  state.field = { traversal: { type: "escort" } };
  state.nightFlow = { party: { members: [follower] } };
  evaluate(pageSteeringSetEscort, {
    decision: { escortAction: "backtrack", waitReason: "stuck-follower", recoveryCount: 1 },
    route: [state.player, { x: -5, z: 0 }],
  });
  state.player = { ...state.player, x: -5 };
  tick();
  assert.equal(evaluate(pageSteeringStatus).arrived, false);
  evaluate(pageSteeringSetEscort, {
    decision: { escortAction: "resume", waitReason: "none", recoveryCount: 1 },
    route: [state.player, end],
  });

  state.player = { ...state.player, x: 3.25, hp: 100 };
  tick();

  const stopped = evaluate(pageSteeringStop, "released");
  assert.equal(stopped.arrived, true);
  assert.equal(stopped.stopReason, "arrived");
  const latch = { simTime: 0.5, hp: 100, gap: Math.abs(end.x - state.player.x) };
  assert.deepEqual({ ...evaluate(pageSteeringStatus).arrivalLatch }, latch);
  assert.deepEqual({ ...stopped.arrivalLatch }, latch);
  const latchRow = Array.from(stopped.trace).find((row) => row.event === "arrivalLatch");
  assert.deepEqual(JSON.parse(JSON.stringify(latchRow)), {
    event: "arrivalLatch", ...latch, pos: { x: 3.25, z: 0 },
  });
  assert.equal(stopped.trace.length, 12);
  assert.deepEqual(
    Array.from(stopped.trace).filter((row) => row.event).map(
      ({ event, simTime, hp, exposed }) => ({ event, simTime, hp, exposed }),
    ),
    [
      { event: "coverPauseStart", simTime: 0.48, hp: 100, exposed: false },
      { event: "coverPauseEnd", simTime: 0.5, hp: 99, exposed: false },
      { event: "replan", simTime: 0.5, hp: 99, exposed: false },
      { event: "replan", simTime: 0.5, hp: 99, exposed: false },
      { event: "replan", simTime: 0.5, hp: 99, exposed: false },
      { event: "arrivalLatch", simTime: 0.5, hp: 100, exposed: undefined },
    ],
  );
  const recovery = JSON.parse(JSON.stringify(stopped.trace.at(-4)));
  assert.deepEqual(recovery.followers, [{ ...follower, distance: 0 }]);
  assert.equal(recovery.escortAction, "backtrack");
  assert.equal(recovery.waitReason, "stuck-follower");
  assert.equal(recovery.recoveryCount, 1);
  assert.equal(arrivalBeforeDeath([recovery], 0.06), false);
  assert.equal(stopped.trace.at(-1).hp, 100);
  assert.equal(stopped.trace.at(-1).mode, "playing");
  assert.ok(stopped.trace.at(-1).gap <= 0.06);
  assert.equal(events.at(-1).type, "pointermove");
  assert.equal(events.at(-1).pointerId, 9);
  assert.equal(events.at(-1).clientX, 60);
  assert.equal(events.at(-1).clientY, 45);
  const idleEvents = events.length;
  tick();
  assert.equal(events.length, idleEvents);

  state.nightFlow.party.members = [];
  const next = { x: 3.25, z: 4 };
  const second = evaluate(pageSteeringInstall, {
    ...config, route: [state.player, next], target: next,
  });
  assert.equal(second.installed, false);
  assert.equal(second.captured, true);
  assert.equal(intervalCount, 1);
  assert.equal(evaluate(pageSteeringStatus).pressuredTicks, 1);
  assert.equal(evaluate(pageSteeringStatus).arrivalLatch, null);
  assert.ok(events.at(-1).clientX < 60);
  assert.ok(events.at(-1).clientY > 45);

  state.nightFlow.party.members = [follower];
  follower.position = [state.player.x, -6];
  tick();
  assert.equal(events.at(-1).clientX, 60);
  tick();
  follower.position = [state.player.x, -3];
  tick();
  follower.position = [state.player.x, -4.5];
  tick();
  const paced = evaluate(pageSteeringStop, "released").trace;
  assert.deepEqual(Array.from(paced).filter((row) => row.event === "paceCap")
    .map(({ paceScale, followerDistance }) => [paceScale, followerDistance]), [
    [0, 6], [0.5, 4.5],
  ]);
  assert.equal(paced.at(-1).pressure, paced.at(-3).pressure * 0.5);
  state.nightFlow.party.members = [];
  capturedId = null;
  listeners.get("lostpointercapture")({ pointerId: 9 });
  assert.equal(evaluate(pageSteeringInstall, config).captured, false);
  assert.equal(intervalCount, 1);

  globals.window = { dispatchEvent: (event) => keys.push(event) };
  listeners.clear();
  assert.equal(evaluate(pageSteeringInstall, config).installed, true);
  assert.equal(evaluate(pageSteeringInstall, config).installed, false);
  assert.equal(intervalCount, 2);

  state.challenge.activeSeconds = 0;
  state.player = { x: 0, z: 0, hp: 50 };
  state.stats = { itemsUsed: 0 };
  state.profile = { inventory: { medkit: 1 }, equipment: { item: "medkit" } };
  const supplyWalk = { ...config, walkId: 1 };
  evaluate(pageSteeringInstall, supplyWalk);
  state.challenge.activeSeconds = 1.49;
  tick();
  assert.equal(evaluate(pageSteeringStatus).watchdogDue, false);
  assert.deepEqual(keys, []);
  state.player.hp = 34;
  state.challenge.activeSeconds = 2;
  tick();
  tick();
  assert.equal(evaluate(pageSteeringStatus).watchdogDue, true);
  assert.deepEqual(keys.map(({ type, code }) => [type, code]), [
    ["keydown", "KeyF"], ["keyup", "KeyF"],
  ]);
  const supplyRows = evaluate(pageSteeringStop, "released").trace
    .filter((row) => row.event === "supplyUse");
  assert.equal(supplyRows.length, 1);
  assert.deepEqual({ ...supplyRows[0], pos: { ...supplyRows[0].pos } }, {
    event: "supplyUse", simTime: 2, hp: 34, pos: { x: 0, z: 0 }, medkit: 1, itemsUsed: 0,
  });
  evaluate(pageSteeringInstall, supplyWalk);
  tick();
  assert.equal(keys.length, 2);

  state.player.hp = 100;
  evaluate(pageSteeringInstall, config);
  capturedId = recapturableId = 10;
  listeners.get("pointerdown")({ isTrusted: true, pointerId: 10, pointerType: "pen" });
  capturedId = null;
  listeners.get("lostpointercapture")({ pointerId: 10 });
  assert.equal(evaluate(pageSteeringInstall, config).captured, true);
  assert.equal(events.at(-1).pointerType, "pen");
  capturedId = null;
  listeners.get("lostpointercapture")({ pointerId: 10 });
  tick();
  assert.equal(evaluate(pageSteeringStatus).pointerId, 10);
  assert.equal(events.at(-1).type, "pointermove");
  const captureRows = evaluate(pageSteeringStop, "released").trace
    .filter((row) => row.event === "captureReacquired");
  assert.deepEqual(Array.from(captureRows, (row) => row.pointerId), [10, 10]);

  const arrivalWalk = {
    ...config,
    expectInteraction: { id: "mail-manifest", modes: ["clue"], promptTitles: ["捐贈貨單"] },
  };
  state.player.x = end.x;
  contextPrompt.textContent = "E　空糧袋";
  evaluate(pageSteeringInstall, arrivalWalk);
  assert.equal(evaluate(pageSteeringStatus).arrivalPending, true);
  assert.equal(keys.length, 2);
  contextPrompt.textContent = "E　捐贈貨單";
  state.challenge.activeSeconds += 0.5001;
  globals.window.dispatchEvent = (event) => {
    keys.push(event);
    if (event.code === "KeyE" && event.type === "keyup") state.mode = "clue";
  };
  tick();
  tick();
  assert.equal(state.mode, "clue");
  assert.equal(evaluate(pageSteeringStatus).arrived, true);
  assert.deepEqual(keys.slice(2).map(({ type, code }) => [type, code]), [
    ["keydown", "KeyE"], ["keyup", "KeyE"],
  ]);
  assert.equal(evaluate(pageSteeringStop, "terminal").trace
    .find((row) => row.event === "arrivalInteract").decision, "fire");

  state.mode = "playing";
  globals.window.dispatchEvent = (event) => keys.push(event);
  contextPrompt.textContent = "E　空糧袋";
  evaluate(pageSteeringInstall, arrivalWalk);
  state.challenge.activeSeconds += 0.6;
  tick();
  assert.equal(evaluate(pageSteeringStatus).arrived, true);
  assert.equal(keys.length, 4);
  assert.equal(evaluate(pageSteeringStop, "terminal").trace
    .find((row) => row.event === "arrivalInteract").decision, "fallback");

  wallMs += 501;
  heartbeat();
  assert.equal(intervalCount, 2);
  state.player.x = 0;
  evaluate(pageSteeringInstall, config);
  const beforeHeartbeat = evaluate(pageSteeringStatus);
  wallMs += 501;
  state.challenge.activeSeconds += 2;
  assert.equal(evaluate(pageSteeringStatus).simTime, state.challenge.activeSeconds);
  heartbeat();
  const afterHeartbeat = evaluate(pageSteeringStatus);
  assert.equal(intervalCount, 3);
  assert.equal(afterHeartbeat.ticks, beforeHeartbeat.ticks + 1);
  assert.equal(afterHeartbeat.tickAgeMs, 0);
  assert.equal(evaluate(pageSteeringStop, "released").trace
    .filter((row) => row.event === "controllerHeartbeatRestart").length, 1);

  state.player.x = end.x;
  contextPrompt.textContent = "E　捐贈貨單";
  let contextClicks = 0;
  contextPrompt.click = () => { contextClicks++; };
  const keysBeforeRetries = keys.length;
  evaluate(pageSteeringInstall, {
    ...arrivalWalk,
    expectInteraction: {
      ...arrivalWalk.expectInteraction, anchor: { x: end.x + 0.25, z: 0 },
      radius: 0.06, interactionRadius: 1.6,
    },
  });
  tick();
  tick();
  tick();
  assert.equal(contextClicks, 1);
  assert.deepEqual(keys.slice(keysBeforeRetries).map((event) => event.code),
    ["KeyE", "KeyE", "KeyE", "KeyE"]);
  assert.equal(evaluate(pageSteeringStatus).arrivalPending, true);
  assert.equal(evaluate(pageSteeringStatus).stopReason, null);
  tick();
  assert.equal(events.at(-1).type, "pointermove");
  assert.notEqual(events.at(-1).clientX, 60);
  state.challenge.activeSeconds += 1.01;
  tick();
  const exhaustedStatus = evaluate(pageSteeringStatus);
  assert.equal(exhaustedStatus.stopReason, "interact-fallback");
  assert.equal(exhaustedStatus.arrived, false);
  assert.equal(exhaustedStatus.arrivalLatch, null);
  assert.equal(exhaustedStatus.arrivalInteractExhausted.attempt, 4);
  const exhausted = evaluate(pageSteeringStop, "terminal");
  const retries = exhausted.trace.filter((row) => row.event === "arrivalInteractRetry");
  assert.deepEqual(Array.from(retries, ({ method, attempt, modeBefore, modeAfter }) =>
    [method, attempt, modeBefore, modeAfter]), [
    ["press", 1, "playing", "playing"],
    ["dom", 2, "playing", "playing"],
    ["reposition", 3, "playing", "playing"],
  ]);

  globals.window = { dispatchEvent: (event) => keys.push(event) };
  listeners.clear();
  state.challenge.activeSeconds = 20;
  state.player.x = 0;
  const recoveryWalk = {
    ...config, walkId: 27,
    stuckSource: stuckDecision.toString(),
    slideSource: slideDirection.toString(),
    recoveryVerificationSource: recoveryVerificationDecision.toString(),
  };
  evaluate(pageSteeringInstall, recoveryWalk);
  listeners.get("pointerdown")({ isTrusted: true, pointerId: 10, pointerType: "pen" });
  state.challenge.activeSeconds = 22;
  tick();
  assert.equal(evaluate(pageSteeringStatus).sliding, true);
  state.challenge.activeSeconds = 25;
  tick();
  const slideStatus = evaluate(pageSteeringStatus);
  assert.equal(slideStatus.recoveryDue.kind, "slide");
  assert.equal(evaluate(pageSteeringMonitorReady, { interval: Infinity }), true);
  assert.equal(slideStatus.recoveryDisplacement.displacement, 0);
  assert.equal(slideStatus.recoveryDisplacement.verified, false);

  evaluate(pageSteeringReplan, { route: recoveryWalk.route, recoveryStage: 0 });
  assert.equal(evaluate(pageSteeringStatus).recoveryDue, null);
  state.challenge.activeSeconds = 26;
  tick();
  evaluate(pageSteeringInstall, { ...recoveryWalk, reinstall: true });
  assert.equal(evaluate(pageSteeringStatus).recoveryVerifying, true);
  state.challenge.activeSeconds = 27;
  tick();
  const stalled = evaluate(pageSteeringStatus);
  assert.equal(stalled.recoveryDue.kind, "replan");
  assert.equal(stalled.recoveryDue.stage, 0);
  assert.equal(stalled.recoveryDue.reason, "no-displacement");
  assert.equal(stalled.recoveryDisplacement.decision, "no-displacement");
  assert.equal(events.at(-1).clientX, 60);
  assert.equal(events.at(-1).clientY, 45);

  evaluate(pageSteeringReplan, { route: recoveryWalk.route, recoveryStage: 1 });
  state.player.x = 0.4;
  state.challenge.activeSeconds = 27.5;
  tick();
  const recovered = evaluate(pageSteeringStatus);
  assert.equal(recovered.recoveryStage, 1);
  assert.equal(recovered.recoveryDue, null);
  assert.equal(recovered.recoveryDisplacement.verified, true);
  assert.equal(recovered.recoveryVerifying, false);
  const recoveryRows = evaluate(pageSteeringStop, "released").trace;
  assert.equal(recoveryRows.filter(({ event }) => event === "recoveryVerification").length, 2);
  assert.equal(recoveryRows.filter(({ event }) => event === "recoveryDisplacement").length, 3);

  const inactiveTicks = evaluate(pageSteeringStatus).ticks;
  capturedId = recapturableId = 11;
  listeners.get("pointerdown")({ isTrusted: true, pointerId: 11, pointerType: "mouse" });
  assert.equal(evaluate(pageSteeringStatus).pointerId, 11);
  assert.equal(evaluate(pageSteeringStatus).ticks, inactiveTicks);
  const anchor = { x: state.player.x, z: state.player.z };
  const coverPoint = { ...anchor, x: anchor.x + 1 };
  const retreat = { expected: ["field"], anchor, coverPoint, radius: 0.05,
    decisionSource: interactionRetreatDecision.toString() };
  assert.equal(evaluate(interactionRetreatFrame, retreat), false);
  assert.equal(globals.window.__dustSteer.walkId, recoveryWalk.walkId);
  assert.deepEqual(globals.window.__dustSteer.target, coverPoint);
  Object.assign(state.player, coverPoint);
  assert.equal(evaluate(interactionRetreatFrame, retreat), false);
  assert.deepEqual(globals.window.__dustSteer.target, anchor);
  Object.assign(state.player, anchor);
  assert.equal(evaluate(interactionRetreatFrame, retreat).reason, "returned");
});

test("a 20 HP drop triggers a cover pause", () => {
  assert.equal(shouldPauseForDamage(100, 81, 0), false);
  assert.equal(shouldPauseForDamage(100, 80, 0), true);
  assert.equal(shouldPauseForDamage(100, 79, 0), true);
});

test("cover waits for active enemy aim telegraphs to clear", () => {
  const enemies = [
    { state: "cover-warning", windup: 0 },
    { state: "telegraph", windup: 0.25 },
  ];
  assert.equal(enemyTelegraphsClear(enemies), false);
  assert.equal(enemyTelegraphsClear([{ ...enemies[1], windup: 0 }]), true);
  assert.equal(enemyTelegraphsClear([enemies[0], { state: "aim", windup: 0 }]), true);
  assert.equal(enemyTelegraphsClear([]), true);
});

test("exposed damage pauses are rejected so steering can continue", () => {
  for (const enemies of [undefined, [{}], [{ shotLineClear: true }]]) {
    assert.equal(canHoldCoverPause({ simTime: 10, hp: 80, exposed: coverExposure(enemies) }), false);
  }
});

test("a covered position allows a damage pause", () => {
  for (const enemies of [[], [{ shotLineClear: false, state: "telegraph", windup: 0.5 }]]) {
    assert.equal(canHoldCoverPause({ simTime: 10, hp: 80, exposed: coverExposure(enemies) }), true);
  }
});

test("a damage pause aborts on the first HP drop or loss of cover", () => {
  const start = { simTime: 10, hp: 80, exposed: false };
  assert.equal(canHoldCoverPause({ ...start, simTime: 10.01 }, start), true);
  assert.equal(canHoldCoverPause({ ...start, simTime: 10.01, hp: 79 }, start), false);
  assert.equal(canHoldCoverPause({ ...start, simTime: 10.01, exposed: true }, start), false);
});

test("a damage pause ends at five simulation seconds", () => {
  const start = { simTime: 10, hp: 80, exposed: false };
  assert.equal(canHoldCoverPause({ ...start, simTime: 14.999 }, start), true);
  assert.equal(canHoldCoverPause({ ...start, simTime: 15 }, start), false);
  assert.equal(canHoldCoverPause({ ...start, simTime: 16 }, start), false);
});

test("a third damage trigger cannot replan the walk", () => {
  assert.equal(shouldPauseForDamage(80, 60, 1), true);
  assert.equal(canReplanWalk(2), false);
  assert.equal(shouldPauseForDamage(60, 20, 2), false);
});

test("cover waypoints require every enemy shot line blocked at chest height", () => {
  const route = [{ x: 0, z: 0 }, { x: 5, z: 0 }, { x: 5, z: 5 }];
  const enemies = [{ x: 0, z: 0 }, { x: 0, z: 5 }];
  const tall = [{ min: { x: 2, y: 0, z: -1 }, max: { x: 3, y: 2, z: 1 } }];
  // (5,0) is blocked from (0,0) but clear from (0,5); (5,5) is clear.
  assert.deepEqual(coverWaypoints(route, enemies, tall), []);
  assert.deepEqual(coverWaypoints(route, [enemies[0]], tall), [
    { x: 5, z: 0, routeIndex: 1 },
  ]);
  const low = [{ min: { x: 2, y: 0, z: -1 }, max: { x: 3, y: 1, z: 1 } }];
  assert.deepEqual(coverWaypoints(route, [enemies[0]], low), []);
  assert.deepEqual(coverWaypoints(route, [], tall), []);
});

for (const hasCover of [true, false]) {
  const name = hasCover
    ? "the page controller replans to a cover waypoint on a 20 HP drop"
    : "the page controller requests a damage replan when cover has no route";
  test(name, () => {
    const listeners = new Map();
    const events = [];
    let capturedId = null, tick;
    const pad = {
      addEventListener: (type, fn) => listeners.set(type, fn),
      hasPointerCapture: (id) => id === capturedId,
      getBoundingClientRect: () => ({ left: 22, top: 26, width: 100, height: 50 }),
      dispatchEvent: (event) => events.push(event),
    };
    const state = {
      mode: "playing",
      player: { x: 0, z: 0, hp: 100 },
      camera: 0,
      challenge: { activeSeconds: 0 },
      field: {},
      enemies: [{ shotLineClear: true, state: "telegraph", windup: 0.5 }],
    };
    const globals = {
      window: {},
      document: { querySelector: () => pad },
      dustDiagnostics: () => state,
      PointerEvent: class {
        constructor(type, options) { Object.assign(this, { type, ...options }); }
      },
      setInterval: (callback, ms) => { if (ms === 50) tick = callback; },
    };
    const evaluate = (fn, arg) =>
      runInNewContext(`(${fn.toString()})(arg)`, { ...globals, arg });
    const end = { x: 6, z: 0 };
    evaluate(pageSteeringInstall, {
      route: [state.player, { x: 3, z: 0 }, end],
      target: end,
      arrivalTol: 0.06,
      pushing: false,
      steeringSource: steeringDecision.toString(),
      coverExposureSource: coverExposure.toString(),
      coverPauseSource: canHoldCoverPause.toString(),
      telegraphsClearSource: enemyTelegraphsClear.toString(),
      escortFollowersSource: escortFollowers.toString(),
      escortPaceSource: escortPace.toString(),
      escortPaceScaleSource: escortPaceScale.toString(),
      escortTraceSource: escortTraceFields.toString(),
      coverPoints: hasCover ? [{ x: 3, z: 0, routeIndex: 1 }] : [],
      tickMs: 50,
    });
    capturedId = 7;
    listeners.get("pointerdown")({ isTrusted: true, pointerId: 7, pointerType: "mouse" });
    assert.equal(evaluate(pageSteeringStatus).damageReplans, 0);
    state.player.hp = 80;
    state.challenge.activeSeconds = 0.1;
    tick();
    const status = evaluate(pageSteeringStatus);
    assert.equal(status.damageReplans, 1);
    assert.equal(status.damageReferenceHp, 80);
    assert.equal(status.coverPaused, false);
    assert.equal(status.damageCoverDue, !hasCover);
    if (!hasCover) {
      evaluate(pageSteeringReplan, [state.player, end]);
      assert.equal(evaluate(pageSteeringStatus).damageCoverDue, false);
    }
    const stopped = evaluate(pageSteeringStop, "released");
    const damage = Array.from(stopped.trace).filter((row) => row.event === "damageCover");
    assert.equal(damage.length, 1);
    if (hasCover) {
      assert.equal(damage[0].action, "cover-route");
      assert.equal(damage[0].coverPoint.routeIndex, 1);
      assert.ok(stopped.trace.some((row) => row.event === "replan" && row.reason === "damage"));
    } else {
      assert.equal(damage[0].action, "no-route-fallback");
    }
  });
}

test("the monitor wakes early on watchdog due or HP drop", () => {
  const state = {
    player: { hp: 100 },
    challenge: { activeSeconds: 1 },
  };
  const globals = {
    window: { __dustSteer: { active: true, pressuredTicks: 0 } },
    dustDiagnostics: () => state,
    performance: { now: () => 0 },
  };
  const ready = (wait) =>
    runInNewContext(`(${pageSteeringMonitorReady.toString()})(arg)`, { ...globals, arg: wait });
  const wait = { interval: 1000, commandedAtSim: 0, referenceHp: 100 };
  assert.equal(ready(wait), false);
  state.challenge.activeSeconds = 1.5;
  assert.equal(ready(wait), true);
  state.challenge.activeSeconds = 2;
  assert.equal(ready(wait), true);
  state.challenge.activeSeconds = 1;
  state.player.hp = 90;
  assert.equal(ready(wait), true);
  state.player.hp = 100;
  globals.window.__dustSteer.pressuredTicks = 1;
  state.challenge.activeSeconds = 5;
  assert.equal(ready(wait), false);
  assert.equal(ready({ ...wait, ackPending: true }), true);
});

test("supply application is detected by HP gain or item use", () => {
  const before = { hp: 19, itemsUsed: 0 };
  assert.equal(supplyAppliedFrame(before, { player: { hp: 49 }, stats: { itemsUsed: 1 } }), true);
  assert.equal(supplyAppliedFrame(before, { player: { hp: 19 }, stats: { itemsUsed: 1 } }), true);
  assert.equal(supplyAppliedFrame(before, { player: { hp: 19 }, stats: { itemsUsed: 0 } }), false);
});

test("the campaign trace keeps the latest 2000 rows across walks", () => {
  const trace = new WalkTrace();
  const sample = { simTime: 0, hp: 100, gap: 3, pressure: 1, x: 0, z: 1 };
  trace.append(1, Array.from({ length: 1500 }, (_, simTime) => ({ ...sample, simTime })));
  trace.append(2, Array.from({ length: 600 }, (_, i) => ({ ...sample, simTime: i + 1500 })));
  assert.equal(trace.rows.length, 2000);
  assert.deepEqual(trace.rows[0], { ...sample, simTime: 100, walkId: 1, pos: { x: 0, z: 1 } });
  assert.equal(trace.rows[1399].walkId, 1);
  assert.equal(trace.rows[1400].walkId, 2);
  assert.equal(trace.rows.at(-1).simTime, 2099);
});

test("a pending telegraph replan yields to parley reached after the monitor sample", async () => {
  const target = { x: 10, z: 0 };
  const state = {
    mode: "playing", player: { x: 0, z: 0, hp: 82 }, camera: 0,
    challenge: { activeSeconds: 52.281 }, stats: { itemsUsed: 0 }, colliders: [],
  };
  const latch = { simTime: 55.431, hp: 73, gap: 0.052 };
  const replans = [];
  let installed = false, monitorSampled = false;
  const page = {
    locator: () => ({ evaluate: async () => true }),
    evaluate: async (read, payload) => {
      if (read === pageSteeringInstall) {
        installed = true;
        return { active: true, captured: true };
      }
      if (read === pageSteeringReplan) {
        replans.push(payload);
        throw Error("A stale replan reached the page");
      }
      if (read === pageSteeringStop) return { trace: [] };
      if (read === movementFieldsOf) {
        monitorSampled ||= installed;
        return read(state);
      }
      if (read === pageSteeringStatus) {
        if (!installed) return { stopReason: "missing" };
        if (!monitorSampled) return { ticks: 3, pointerId: 1, pressuredTicks: 1 };
        // The monitor already sampled movement, but the next planning read
        // will see the latch and mode produced by the page controller.
        state.mode = "parley";
        state.player = { x: 9.948, z: 0, hp: 73 };
        state.walkArrivalLatch = latch;
        state.challenge.activeSeconds = latch.simTime;
        return { ticks: 3, pointerId: 1, pressuredTicks: 1, telegraphCoverDue: true };
      }
      return structuredClone(state);
    },
  };
  await walk(page, target, { radius: 0.3, expectInteraction: negotiation });
  assert.deepEqual(replans, []);
  const trace = interactionTrace(page);
  const cancelled = trace.find((row) => row.event === "walkPlanCancelled");
  assert.equal(cancelled?.reason, "telegraph");
  assert.equal(cancelled?.decision, "arrived-latch");
});

test("the monitor plans an exit when the player is inside the inflated stuck box", async () => {
  let player = { x: -4, z: 0, hp: 100 };
  let originalRoute, replannedRoute, backtrackRoute;
  const stuckPoint = { x: 0, z: 0 };
  const expectedBacktrack = { x: -2, z: 0 };
  const page = {
    locator: () => ({
      evaluate: async () => true,
      boundingBox: async () => ({ x: 0, y: 0, width: 100, height: 100 }),
    }),
    evaluate: async (read, payload) => {
      if (read === pageSteeringInstall) {
        originalRoute = payload.route;
        return { active: true, captured: true };
      }
      if (read === pageSteeringStatus) {
        if (!originalRoute) return { stopReason: "missing" };
        if (backtrackRoute)
          return { arrived: true, arrivalLatch: { simTime: 8, hp: 100, gap: 0 } };
        if (replannedRoute) return {
          pointerId: 1, stuckDue: true, stuckPoint,
          recoveryDue: {
            kind: "replan", stage: 0, reason: "no-displacement",
            displacement: 0, pos: stuckPoint, simTime: 7,
          },
        };
        player = { ...player, ...stuckPoint };
        return { ticks: 100, pointerId: 1, pressuredTicks: 99, stuckDue: true, stuckPoint, stuckRecoveries: 1 };
      }
      if (read === pageSteeringReplan) {
        if (!replannedRoute) {
          assert.equal(payload.recoveryStage, 0);
          replannedRoute = payload.route;
        } else {
          assert.equal(payload.recoveryStage, 1);
          assert.deepEqual(payload.stuckPoint, stuckPoint);
          backtrackRoute = payload.route;
          player = { ...player, ...backtrackRoute.at(-1) };
        }
        return;
      }
      if (read === pageSteeringStop) return { trace: [] };
      const state = {
        mode: "playing", player, camera: 0, challenge: { activeSeconds: 5 },
        field: {}, stats: { itemsUsed: 0 }, colliders: [],
      };
      return read === movementFieldsOf ? read(state) : state;
    },
  };

  await walk(page, { x: 6, z: 0 }, 0);
  assert.deepEqual(replannedRoute[0], stuckPoint);
  assert.deepEqual(replannedRoute.at(-1), { x: 6, z: 0 });
  assert.ok(replannedRoute.some(({ z }) => Math.abs(z) > 0.9));
  assert.deepEqual(backtrackPoint(originalRoute, stuckPoint), expectedBacktrack);
  const stageZeroBacktrack = backtrackPoint(replannedRoute, stuckPoint);
  assert.deepEqual(stageZeroBacktrack, stuckPoint);
  assert.notDeepEqual(backtrackRoute[1], stageZeroBacktrack);
  assert.deepEqual(backtrackRoute.slice(0, 2), [stuckPoint, expectedBacktrack]);
  assert.deepEqual(backtrackRoute.at(-1), { x: 6, z: 0 });
  assert.ok(backtrackRoute.some(({ z }) => Math.abs(z) > 1.4));
  const traces = {};
  attachCampaignWalkTraces(page, traces);
  assert.deepEqual(traces.campaignPageTrace.find((row) => row.event === "stuckReplan")?.stuckPoint, stuckPoint);
  const recovery = traces.campaignPageTrace.filter(({ event }) => event === "stuckReplan");
  assert.deepEqual(recovery.map(({ stage, inflationHalfExtent }) => [stage, inflationHalfExtent]),
    [[0, 0.9], [1, 1.4]]);
  assert.deepEqual(recovery[1].backtrackPoint, expectedBacktrack);
  assert.equal(recovery[1].displacement, 0);
});

test("the walk monitor replans on exposed damage while steering stays armed", async () => {
  let simTime = 0;
  let position = 0;
  let hp = 100;
  let armed = false;
  const installedRoutes = [];
  const stopReasons = [];
  const page = {
    locator: () => ({
      evaluate: async () => true,
      boundingBox: async () => ({ x: 0, y: 0, width: 100, height: 100 }),
    }),
    mouse: {
      move: async () => {},
      down: async () => { armed = true; },
      up: async () => { armed = false; },
    },
    waitForFunction: async (predicate, { interval }) => {
      assert.equal(predicate, pageSteeringMonitorReady);
      assert.equal(interval, 1000);
      assert.equal(simTime, 0);
      assert.equal(armed, true);
      position = 2;
      hp = 80;
      simTime++;
      return { dispose: async () => {} };
    },
    evaluate: async (read, payload) => {
      if (read === pageCaptureSurfaceStatus) return readyCaptureSurface(armed ? 1 : null);
      if (read === pageSteeringInstall) {
        installedRoutes.push(payload.route);
        return { active: true, captured: armed };
      }
      if (read === pageSteeringStartCoverPause) return false;
      if (read === pageSteeringReplan) {
        assert.equal(simTime, 1);
        assert.equal(armed, true);
        installedRoutes.push(payload);
        position = 10;
        return;
      }
      if (read === pageSteeringStatus) return { ticks: armed ? 1 : 0, pointerId: armed ? 1 : null };
      if (read === pageSteeringStop) {
        stopReasons.push(payload);
        return { trace: [] };
      }
      const state = {
        mode: "playing",
        player: { x: position, z: 0, hp },
        camera: 0,
        challenge: { activeSeconds: simTime },
        enemies: [{ shotLineClear: true, state: "telegraph", windup: 0.5 }],
        stats: { itemsUsed: 0 },
        colliders: [],
      };
      return read === movementFieldsOf ? read(state) : state;
    },
  };

  await walk(page, { x: 10, z: 0 }, 0);
  assert.deepEqual(stopReasons, ["released"]);
  assert.deepEqual(installedRoutes.map((route) => route[0]), [
    { x: 0, z: 0 }, { x: 2, z: 0 },
  ]);
  assert.equal(armed, true);
  await releaseSteeringMouse(page);
  assert.equal(armed, false);
});

test("interaction waits match only the requested panels and completed checkpoints", () => {
  assert.equal(interactionMode(["field", "parley"], { mode: "field" }), "field");
  assert.equal(interactionMode(["field", "parley"], { mode: "playing" }), false);
  assert.equal(traversalPassed({ field: { traversal: { index: 2 } } }, 2), false);
  assert.equal(traversalPassed({ field: { traversal: { index: 3 } } }, 2), true);
  assert.equal(traversalPassed({ field: { traversal: null } }, 2), true);
});

test("page interventions require two simulation seconds of runtime and cooldown", () => {
  assert.equal(canIntervene(11.999, 10), false);
  assert.equal(canIntervene(12, 10), true);
  assert.equal(canIntervene(12, 11, 9), false);
  assert.equal(canIntervene(12, 9, 10.001), false);
  assert.equal(canIntervene(12, 10, 10), true);
});

test("matching interaction prompts still require both approach and target range", () => {
  const state = { matched: true, anchorGap: 0.06, targetGap: 1.6, radius: 0.05 };
  assert.equal(interactApproachDecision({ ...state, anchorGap: 0.675 }), "approach");
  assert.equal(interactApproachDecision({ ...state, targetGap: 1.639 }), "approach");
  assert.equal(interactApproachDecision(state), "press");
  assert.equal(interactApproachDecision({ ...state, matched: false }), "wait");
});

test("interaction approach radius leaves room for the walk arrival tolerance", () => {
  assert.equal(interactionApproachRadius(), 1.3);
  assert.equal(interactionApproachRadius(2), 1.7);
  assert.equal(interactionApproachRadius(0.2), 0.06);
});

test("Broken Water approach can press after arriving inside interaction range", () => {
  const state = { matched: true, radius: 1.8 };
  assert.equal(interactApproachDecision({ ...state, anchorGap: 1.657, targetGap: 1.657 }), "approach");
  assert.equal(interactApproachDecision({ ...state, anchorGap: 1.36, targetGap: 1.36 }), "press");
});

test("arrival supply is due once for a living player below 50 HP with a medkit", () => {
  const state = { hp: 46, medkit: 1, itemsUsed: 0, allowSupply: true };
  assert.equal(arrivalSupplyDue(state), true);
  for (const override of [{ hp: 50 }, { hp: 0 }, { medkit: 0 }, { itemsUsed: 1 }, { allowSupply: false }]) {
    assert.equal(arrivalSupplyDue({ ...state, ...override }), false);
  }
});

test("interaction wait uses a three-second simulation deadline after the press", () => {
  const config = { expected: ["field"], referenceHp: 46, startSimTime: 12 };
  const frame = runInNewContext(`(${interactionWaitFrame})`);
  for (const [mode, hp, activeSeconds, decision] of [
    ["playing", 46, 14.99, false],
    ["playing", 46, 15, "watchdog"],
    ["field", 46, 15, "field"],
    ["dead", 0, 15, "dead"],
  ]) {
    const d = { mode, player: { hp }, challenge: { activeSeconds } };
    assert.equal(interactionWaitDecision(config.expected, d, config.referenceHp, config), decision);
    assert.equal(frame(config, d), decision);
  }
});

test("interaction waits match the panel, detect damage and death, or keep waiting", () => {
  const config = { expected: ["field", "clue"], referenceHp: 80 };
  for (const [mode, hp, decision, itemsUsed = 0, referenceHp = 80] of [
    ["field", 40, "field"],
    ["clue", 80, "clue"],
    ["clue", 0, "dead"],
    ["playing", 70, "hp-drop"],
    ["playing", 66, "hp-drop"],
    ["playing", 65, "watchdog"],
    ["playing", 71, false],
    ["dead", 80, "dead"],
    ["playing", 0, "dead"],
    ["playing", 49, "watchdog", 0, 64],
    ["playing", 34, "supply", 0, 45],
    ["playing", 49, "hp-drop", 0, 60],
    ["playing", 49, false, 1, 50],
    ["playing", 50, "hp-drop", 0, 60],
    ["field-other", 49, false, 0, 50],
  ]) {
    const d = { mode, player: { hp }, stats: { itemsUsed } };
    assert.equal(interactionWaitDecision(config.expected, d, referenceHp), decision);
    const frame = runInNewContext(`(${interactionWaitFrame})`, {
      dustDiagnostics: () => d,
    });
    assert.equal(frame({ ...config, referenceHp }), decision);
  }
});

test("interaction waits trigger the watchdog after ten damage when threatened with cover available", () => {
  const config = { expected: ["field"], referenceHp: 44 };
  const d = { mode: "playing", player: { hp: 34, x: 1, z: 2 }, stats: { itemsUsed: 0 } };
  const frame = runInNewContext(`(${interactionWaitFrame})`, { dustDiagnostics: () => d });
  for (const [options, decision] of [
    [{ exposed: true, coverAvailable: true }, "watchdog"],
    [{ telegraph: true, watchdogState: true }, "watchdog"],
    [{ exposed: true }, "supply"],
    [{ coverAvailable: true }, "supply"],
    [{ exposed: true, allowSupply: false }, "hp-drop"],
  ]) {
    assert.equal(interactionWaitDecision(config.expected, d, config.referenceHp, options), decision);
    const result = frame({ ...config, ...options });
    assert.equal(result.reason ?? result, decision);
  }
});

test("exposed field interactions use the guard supply threshold", () => {
  const state = { hp: 37, medkit: true, exposed: true, telegraph: false };
  assert.equal(exposedInteractSupplyDue(state), true);
  assert.equal(exposedInteractSupplyDue({ ...state, exposed: false }), false);
  assert.equal(exposedInteractSupplyDue({ ...state, hp: 50 }), false);
  assert.equal(exposedInteractSupplyDue({ ...state, exposed: false, telegraph: true }), true);
  assert.equal(exposedInteractSupplyDue({ ...state, hp: 0 }), false);
});

test("post-field decisions prioritize reachable cover and fall back to supply", () => {
  const state = { hp: 37, exposed: true, coverPoint: { x: 1, z: 2 }, supplyAvailable: true };
  assert.equal(postFieldCoverDecision(state), "cover");
  assert.equal(postFieldCoverDecision({ ...state, exposed: false, telegraph: true }), "cover");
  assert.equal(postFieldCoverDecision({ ...state, coverPoint: null }), "supply");
  assert.equal(postFieldCoverDecision({ ...state, coverPoint: null, hp: 50 }), "continue");
  assert.equal(postFieldCoverDecision({ ...state, coverPoint: null, supplyAvailable: false }), "continue");
  assert.equal(postFieldCoverDecision({ ...state, exposed: false }), "continue");
  assert.equal(postFieldCoverDecision({ ...state, atCover: true }), "continue");
  assert.equal(postFieldCoverDecision({ ...state, hp: 0 }), "dead");
});

test("overlay waits require a visible enabled control and guard against damage and death", () => {
  const selector = "#overlay button";
  const referenceHp = 60;
  for (const [control, mode, hp, expected, expectedMode, overlayState] of [
    ["enabled", "playing", 60, "ready"],
    ["missing", "playing", 60, false],
    ["hidden", "playing", 60, false],
    ["disabled", "playing", 60, false],
    ["missing", "playing", 46, false],
    ["missing", "playing", 45, "watchdog"],
    ["enabled", "playing", 44, "watchdog"],
    ["enabled", "playing", 0, "dead"],
    ["enabled", "dead", 60, "dead"],
    ["enabled", "hub", 60, "ready", "hub"],
    ["duplicate", "hub", 60, "ready", "hub"],
    ["enabled", "title", 60, false, "hub"],
    ["enabled", "hub", 60, false, "hub", "hidden"],
    ["enabled", "hub", 60, false, "hub", "missing"],
    ["enabled", "hub", 60, false, "hub", "zero-width"],
    ["enabled", "hub", 60, false, "hub", "invisible"],
    ["enabled", "hub", 60, false, "hub", "no-display"],
    ["enabled", "title", 45, "watchdog", "hub", "hidden"],
    ["enabled", "dead", 45, "dead", "hub", "hidden"],
  ]) {
    const d = { mode, player: { hp } };
    const visible = control !== "missing" && control !== "hidden";
    const enabled = control !== "missing" && control !== "disabled";
    const overlay = {
      classList: { contains: (name) => name === "hidden" && overlayState === "hidden" },
      getBoundingClientRect: () => ({ width: overlayState === "zero-width" ? 0 : 100, height: 30 }),
    };
    const button = {
      getBoundingClientRect: () => ({ width: 100, height: 30 }),
      matches: () => !enabled,
      closest: () => null,
    };
    const frame = runInNewContext(`(${overlayWaitFrame})`, {
      dustDiagnostics: () => d,
      document: {
        querySelector(value) {
          assert.equal(value, "#overlay");
          return overlayState === "missing" ? null : overlay;
        },
        querySelectorAll(value) {
          assert.equal(value, selector);
          if (control === "missing") return [];
          if (control === "duplicate") return [{ ...button, matches: () => true }, button];
          return [button];
        },
      },
      getComputedStyle: (el) => el === overlay ? {
        visibility: overlayState === "invisible" ? "hidden" : "visible",
        display: overlayState === "no-display" ? "none" : "block",
      } : { visibility: visible ? "visible" : "hidden" },
    });
    const flags = {
      visible, enabled, overlayVisible: overlayState === undefined,
      modeMatches: expectedMode === undefined || mode === expectedMode,
    };
    assert.equal(overlayWaitDecision(flags, d, referenceHp), expected);
    assert.equal(frame({ selector, referenceHp, expectedMode }), expected);
  }
  assert.equal(overlayWaitDecision({ visible: true, enabled: true }, { mode: "hub" }, 60), "ready");
});

test("overlay DOM summary counts controls and captures bounded action evidence", () => {
  const selector = "#overlay button";
  const button = (action, disabled, width) => ({
    id: action, tagName: "BUTTON", getAttribute: () => action,
    getBoundingClientRect: () => ({ width, height: 30 }),
    matches: () => disabled, closest: () => null,
  });
  const brief = button("brief", false, 100);
  const matches = [brief, button("locked", true, 100), button("hidden", false, 0)];
  const overlay = {
    classList: { contains: () => false },
    getAttribute: () => "x".repeat(500),
    getBoundingClientRect: () => ({ width: 200, height: 100 }),
    querySelectorAll(value) {
      assert.equal(value, "[data-action]");
      return [...matches, ...Array(80).fill(brief)];
    },
  };
  const frame = runInNewContext(`(${overlayDomSummaryFrame})`, {
    dustDiagnostics: () => ({ mode: "hub", player: { hp: 60 } }),
    document: {
      activeElement: brief,
      querySelector: () => overlay,
      querySelectorAll(value) {
        assert.equal(value, selector);
        return matches;
      },
    },
    getComputedStyle: () => ({ visibility: "visible", display: "block" }),
  });
  const summary = JSON.parse(JSON.stringify(frame({ selector })));
  assert.equal(summary.mode, "hub");
  assert.equal(summary.hp, 60);
  assert.deepEqual(summary.overlay, {
    hidden: false, className: "x".repeat(200), width: 200, height: 100,
    visibility: "visible", display: "block",
  });
  assert.deepEqual(summary.target, { selector, count: 3, visible: 2, enabled: 1 });
  assert.equal(summary.actions.length, 80);
  assert.deepEqual(summary.actions.slice(0, 3), [
    { action: "brief", id: "brief", disabled: false, visible: true, enabled: true },
    { action: "locked", id: "locked", disabled: true, visible: true, enabled: false },
    { action: "hidden", id: "hidden", disabled: false, visible: false, enabled: false },
  ]);
  assert.deepEqual(summary.activeElement, { tag: "BUTTON", action: "brief", id: "brief" });
});

for (const ready of [true, false]) {
  test(`waitForOverlayReady handles ${ready ? "readiness" : "timeout with DOM actions"}`, async () => {
    const selector = "#overlay button";
    const calls = [];
    const page = {
      async evaluate(frame, args) {
        if (frame === interactionStateFrame) {
          calls.push("hp");
          return { hp: 60 };
        }
        assert.equal(frame, overlayDomSummaryFrame);
        assert.deepEqual(args, { selector });
        calls.push("summary");
        return { actions: [{ action: "brief" }] };
      },
      async waitForFunction(frame, config, options) {
        assert.equal(frame, overlayWaitFrame);
        assert.deepEqual(config, { selector, referenceHp: 60, expectedMode: "hub" });
        assert.deepEqual(options, { polling: "raf", timeout: ready ? 30000 : 25 });
        calls.push("wait");
        if (!ready) throw Object.assign(new Error("wait timed out"), { name: "TimeoutError" });
        return { jsonValue: async () => "ready", dispose: async () => calls.push("dispose") };
      },
    };
    if (ready) {
      await waitForOverlayReady(page, selector, { expectedMode: "hub" });
      assert.deepEqual(calls, ["hp", "wait", "dispose"]);
    } else {
      await assert.rejects(
        waitForOverlayReady(page, selector, { expectedMode: "hub", referenceHp: 60, timeout: 25 }),
        /#overlay button.*expected mode hub.*timeout.*"actions":\[\{"action":"brief"/,
      );
      assert.deepEqual(calls, ["wait", "summary"]);
    }
  });
}

test("overlay click decisions bound DOM attempts before fallback", () => {
  for (const [attempt, result, expected] of [
    [1, { clicked: true }, "clicked"],
    [1, { clicked: false }, "retry"],
    [2, undefined, "retry"],
    [3, { clicked: true }, "clicked"],
    [3, { clicked: false }, "fallback"],
    [4, { clicked: false }, "fail"],
  ]) assert.equal(overlayClickDecision(attempt, result), expected);
});

for (const [name, activate, unobstructed, reason] of [
  ["ready", undefined, true, "clicked"],
  ["obstructed", true, false, "obstructed"],
  ["evidence mode", false, true, "ready"],
]) {
  test(`overlay click frame handles ${name}`, () => {
    const selector = "#overlay button";
    const child = {};
    const activationCalls = [];
    let scrolled = false;
    const button = {
      getBoundingClientRect: () => ({ left: 10, top: 20, width: 100, height: 30 }),
      matches: () => false,
      closest: () => null,
      scrollIntoView(options) {
        assert.equal(options.behavior, "instant");
        scrolled = true;
      },
      contains: (hit) => hit === child,
      focus(options) {
        assert.equal(options.preventScroll, true);
        activationCalls.push("focus");
      },
      click: () => activationCalls.push("click"),
      outerHTML: "<button>" + "x".repeat(600) + "</button>",
    };
    const frame = runInNewContext(`(${overlayClickFrame})`, {
      document: {
        querySelectorAll(value) {
          assert.equal(value, selector);
          return [
            {
              ...button,
              matches: () => true,
              focus: () => assert.fail("focused disabled control"),
              click: () => assert.fail("disabled control"),
            },
            button,
          ];
        },
        elementFromPoint(x, y) {
          assert.equal(scrolled, true);
          assert.equal(x, 60);
          assert.equal(y, 35);
          return unobstructed ? child : {};
        },
      },
      getComputedStyle: () => ({ visibility: "visible" }),
    });
    const result = frame({ selector, activate });
    assert.equal(result.clicked, reason === "clicked");
    assert.deepEqual(activationCalls, result.clicked ? ["focus", "click"] : []);
    assert.equal(result.reason, reason);
    assert.equal(result.unobstructed, unobstructed);
    assert.equal(result.width, 100);
    assert.equal(result.height, 30);
    assert.equal(result.outerHTML, button.outerHTML.slice(0, 500));
  });
}

for (const [name, successAttempt, fallbackFails, expected] of [
  ["retries the DOM click", 2, false, [31000, 11000, "dom", 11000, "dom"]],
  ["forces one fallback", null, false, [30000, 10000, "dom", 10000, "dom", 10000, "dom", "force"]],
  ["captures evidence after fallback fails", null, true,
    [30000, 10000, "dom", 10000, "dom", 10000, "dom", "force", "summary", "evidence"]],
]) {
  test(`click() ${name}`, async () => {
    const selector = "#overlay button";
    const calls = [];
    const options = successAttempt ? { expectedMode: "hub", readyTimeout: 31000, attemptTimeout: 11000 } : {};
    let attempts = 0;
    const page = {
      async waitForFunction(frame, config, { timeout }) {
        assert.equal(frame, overlayWaitFrame);
        assert.deepEqual(config, {
          selector, referenceHp: 60, ...(successAttempt ? { expectedMode: "hub" } : {}),
        });
        calls.push(timeout);
        return { jsonValue: async () => "ready", dispose: async () => {} };
      },
      async evaluate(frame, args) {
        if (frame === interactionStateFrame) return { mode: "title", hp: 60 };
        if (frame === overlayDomSummaryFrame) {
          assert.deepEqual(args, { selector });
          calls.push("summary");
          return { actions: [{ action: "brief" }] };
        }
        assert.equal(frame, overlayClickFrame);
        assert.equal(args.selector, selector);
        if (args.activate === false) {
          calls.push("evidence");
          return { clicked: false, reason: "obstructed" };
        }
        assert.equal(args.activate, true);
        calls.push("dom");
        return { clicked: ++attempts === successAttempt };
      },
      locator(value) {
        assert.equal(value, selector);
        return {
          filter(options) {
            assert.deepEqual(options, { visible: true });
            return {
              first: () => ({
                async click(options) {
                  assert.deepEqual(options, { force: true, timeout: 10000 });
                  calls.push("force");
                  if (fallbackFails) throw Error("fallback failed");
                },
              }),
            };
          },
        };
      },
    };
    if (fallbackFails) {
      await assert.rejects(
        click(page, selector, options),
        /#overlay button.*"dom":.*"action":"brief".*obstructed.*title.*fallback failed/,
      );
    } else {
      await click(page, selector, options);
    }
    assert.deepEqual(calls, expected);
  });
}

test("click() includes DOM actions when the initial wait times out without a retry", async () => {
  const selector = "#overlay button";
  const page = {
    async waitForFunction(frame, config, options) {
      assert.equal(frame, overlayWaitFrame);
      assert.deepEqual(config, { selector, referenceHp: 60, expectedMode: "hub" });
      assert.deepEqual(options, { polling: "raf", timeout: 25 });
      throw Object.assign(new Error("wait timed out"), { name: "TimeoutError" });
    },
    async evaluate(frame, args) {
      if (frame === interactionStateFrame) return { mode: "hub", hp: 60 };
      assert.equal(frame, overlayDomSummaryFrame);
      assert.deepEqual(args, { selector });
      return { actions: [{ action: "brief" }] };
    },
  };
  await assert.rejects(
    click(page, selector, { expectedMode: "hub", readyTimeout: 25 }),
    /#overlay button.*expected mode hub.*timeout.*"action":"brief"/,
  );
});

test("click() re-waits and evaluates a fresh click after its evaluation times out", async () => {
  const selector = "#overlay button";
  const calls = [];
  const page = {
    async waitForFunction(frame, config, { timeout }) {
      assert.equal(frame, overlayWaitFrame);
      assert.deepEqual(config, { selector, referenceHp: 60 });
      calls.push(timeout);
      return { jsonValue: async () => "ready", dispose: async () => {} };
    },
    async evaluate(frame, args) {
      if (frame === interactionStateFrame) return { mode: "hub", hp: 60 };
      assert.equal(frame, overlayClickFrame);
      assert.deepEqual(args, { selector, activate: true });
      calls.push("dom");
      if (calls.length === 3) return new Promise(() => {});
      return { clicked: true };
    },
  };
  await click(page, selector, { evaluateTimeout: 5 });
  assert.deepEqual(calls, [30000, 10000, "dom", 10000, "dom"]);
});

test("interaction retry accepts either switch panel and stops immediately on death", async () => {
  for (const [reasons, expectedPresses] of [[["hp-drop", "parley"], 2], [["dead"], 1]]) {
    let presses = 0;
    const d = { mode: "playing", player: { hp: 80 } };
    const page = {
      async evaluate(read, options) {
        assert.equal(read, interactionStateFrame);
        assert.equal(typeof options.blur, "boolean");
        return { mode: d.mode, hp: d.player.hp, matched: true };
      },
      keyboard: {
        async press(key) {
          assert.equal(key, "KeyE");
          presses++;
        },
      },
      async waitForFunction(predicate, config, options) {
        assert.equal(predicate, interactionWaitFrame);
        assert.deepEqual(config.expected, ["parley", "field"]);
        assert.equal(options.timeout, 15000);
        const reason = reasons.shift();
        if (reason === "hp-drop") d.player.hp -= 10;
        return { jsonValue: async () => reason, dispose: async () => {} };
      },
    };
    const interaction = interact(page, ["parley", "field"]);
    if (expectedPresses === 1) await assert.rejects(interaction, /got dead/);
    else assert.equal(await interaction, "parley");
    assert.equal(presses, expectedPresses);
  }
});

test("target-closed errors are distinct from timeouts and generic failures", () => {
  for (const message of [
    "keyboard.press: Target page, context or browser has been closed",
    "Target page has been closed",
    "Target context was closed",
    "Target browser is closed",
    "Protocol error (Input.dispatchKeyEvent): Target closed",
  ]) assert.equal(isTargetClosedError(new Error(message)), true);
  assert.equal(isTargetClosedError(null), false);
  assert.equal(isTargetClosedError(new Error("Timeout 1000ms exceeded")), false);
  assert.equal(isTargetClosedError(new Error("Unexpected closed connection")), false);
});

test("replacement candidates keep stable URL preference and exclude unrelated pages", () => {
  const game = "http://localhost:8102/games/dust-redemption/";
  const descriptor = (url, closed = false) => ({ url, closed });
  const query = descriptor(game + "?run=1");
  const otherQuery = descriptor(game + "?run=2");
  const exact = descriptor(game);
  const path = descriptor(game.slice(0, -1));
  assert.deepEqual(gamePageCandidates([
    query, descriptor("about:blank"), descriptor(game, true), otherQuery,
    descriptor("chrome://newtab/"), descriptor(game + "archive"),
    descriptor(game.replace("localhost", "127.0.0.1")), path, exact,
  ], game), [exact, path, query, otherQuery]);
});

test("reconnect state accepts arrival or a live matching interaction within the HP budget", () => {
  const before = { mode: "playing", mission: "dry-mail", onward: 1, hp: 64 };
  const decide = (changes) => interactReconnectDecision(before, { ...before, ...changes }, ["field"]);
  assert.equal(decide({ mode: "field" }), "arrived");
  assert.equal(decide({ mode: "dead" }), "dead");
  assert.equal(decide({ hp: 0 }), "dead");
  assert.equal(decide({ hp: 50 }), "retry");
  assert.equal(decide({ hp: 49 }), "mismatch");
  assert.equal(decide({ hp: null }), "mismatch");
  assert.equal(decide({ mode: "paused" }), "mismatch");
  assert.equal(decide({ mission: "dawn-pact" }), "mismatch");
  assert.equal(decide({ onward: 0 }), "mismatch");
  assert.equal(interactReconnectDecision({ hp: 64 }, before, ["field"]), "retry");
});

test("interact replaces a closed page and keeps its campaign traces", async () => {
  const before = { mode: "playing", mission: "dry-mail", onward: 1, hp: 64, matched: true };
  let mode = "playing";
  const keys = [];
  const replacement = {
    url: () => url,
    async evaluate(frame) {
      if (frame === interactionStateFrame) return { ...before, mode };
      return { mode, mission: before.mission, field: { onward: { index: 1 } }, player: { hp: 64 } };
    },
    keyboard: {
      async press(key) {
        keys.push(key);
        mode = "field";
      },
    },
    async waitForFunction(frame) {
      assert.equal(frame, interactionWaitFrame);
      return { jsonValue: async () => mode, dispose: async () => {} };
    },
  };
  const page = {
    async evaluate(frame) {
      assert.equal(frame, interactionStateFrame);
      return before;
    },
    context: () => ({ pages: () => [replacement] }),
    keyboard: {
      async press(key) {
        keys.push(key);
        throw new Error("keyboard.press: Target page, context or browser has been closed");
      },
    },
  };

  assert.equal(await interact(page, "field"), "field");
  assert.deepEqual(keys, ["KeyE", "KeyE"]);
  assert.equal(currentPage(page), replacement);
  assert.equal((await snapshot(page)).mode, "field");
  assert.deepEqual(interactionTrace(page).map(({ event }) => event),
    ["pageClosed", "reconnectAttempt", "stateVerification", "reconnectResult"]);
  assert.deepEqual(interactionTrace(replacement), interactionTrace(page));
});

test("interact preserves lifecycle evidence when a replacement has the wrong onward index", async () => {
  const before = { mode: "playing", mission: "dry-mail", onward: 1, hp: 64, matched: true };
  const replacement = {
    url: () => url,
    async evaluate() {
      return { mode: "playing", mission: "dry-mail", field: { onward: { index: 0 } }, player: { hp: 64 } };
    },
  };
  let reads = 0;
  const page = {
    isClosed: () => reads > 0,
    async evaluate() {
      reads++;
      return before;
    },
    context: () => ({ pages: () => [replacement] }),
  };

  await assert.rejects(interact(page, "field"), (error) => {
    const prefix = "Interaction page lifecycle failure: ";
    assert.ok(error.message.startsWith(prefix));
    const evidence = JSON.parse(error.message.slice(prefix.length));
    assert.equal(evidence.reason, "no-state-match");
    assert.equal(evidence.before.onward, 1);
    assert.equal(evidence.after.onward, 0);
    assert.deepEqual(evidence.candidates, [{ url, closed: false }]);
    assert.equal(error.campaignPollTrace.find((row) => row.event === "stateVerification").decision, "mismatch");
    return true;
  });
  assert.equal(currentPage(page), page);
});

test("interaction prompts match the exact clue title", () => {
  for (const [prompt, matched] of [
    ["E　Water contract", true],
    ["E　Water contract copy", false],
    ["E　Water meter", false],
    ["E　進入掩體", false],
    ["右鍵探頭 · 左鍵射擊 · E 離開掩體", false],
  ]) {
    const frame = runInNewContext(`(${interactionStateFrame})`, {
      dustDiagnostics: () => ({ mode: "playing" }),
      document: { querySelector: () => ({ textContent: prompt }) },
    });
    assert.equal(frame({ promptTitle: "Water contract" }).matched, matched);
  }
});

const clueCoverBox = {
  min: { x: 1, y: 0, z: -0.5 }, max: { x: 2, y: 2, z: 0.5 },
};
const clueGuard = { x: 4, z: 0, hp: 100 };
const clueAnchor = { x: 0, z: 1.5 };

test("interaction cover chooses the closest reachable covered point and returns null without cover", () => {
  const point = interactionCoverPoint(clueAnchor, clueAnchor, [clueGuard], [clueCoverBox]);
  assert.ok(point);
  assert.ok(Math.abs(Math.hypot(point.x - clueAnchor.x, point.z - clueAnchor.z) - 0.75) < 1e-9);
  assert.deepEqual(coverWaypoints([point], [clueGuard], [clueCoverBox]), [{ ...point, routeIndex: 0 }]);
  assert.equal(interactionCoverPoint(clueAnchor, clueAnchor, [clueGuard], []), null);
});

function fakeInteractionPage({
  pose = clueAnchor, hp = 100, mode = "playing", profile, prompt = () => "E　Water contract",
  colliders = [clueCoverBox], walkArrivalGap, onWait, onPromptWait, onSupplyMode,
}) {
  const d = {
    mode, player: { ...pose, hp }, camera: 0,
    stats: { itemsUsed: 0 }, challenge: { activeSeconds: 0 },
    colliders, enemies: [clueGuard], profile,
  };
  const keys = [];
  const held = new Set();
  let focused = true;
  const context = {
    window: {},
    dustDiagnostics: () => structuredClone(d),
    document: {
      body: { classList: { contains: () => false } },
      get activeElement() {
        return { tagName: focused ? "BUTTON" : "BODY", blur: () => { focused = false; } };
      },
      querySelector(selector) {
        assert.equal(selector, "#context");
        return { textContent: prompt(d.player) };
      },
    },
  };
  const evaluate = (fn, arg) => runInNewContext(`(${fn})`, context)(arg);
  let arrivalLatch;
  const page = {
    evaluate: async (fn, arg) => {
      if (walkArrivalGap !== undefined) {
        if (fn === pageSteeringInstall) {
          const { x, z } = arg.target;
          const dx = d.player.x - x;
          const dz = d.player.z - z;
          const gap = Math.hypot(dx, dz);
          assert.ok(gap > walkArrivalGap);
          d.player.x = x + dx * walkArrivalGap / gap;
          d.player.z = z + dz * walkArrivalGap / gap;
          const simTime = ++d.challenge.activeSeconds;
          arrivalLatch = { simTime, hp: d.player.hp, gap: walkArrivalGap };
          return { active: true, captured: true, simTime };
        }
        if (fn === pageSteeringStatus) {
          return arrivalLatch ? { arrived: true, arrivalLatch } : { stopReason: "missing" };
        }
        if (fn === pageSteeringStop) return { trace: [] };
      }
      return evaluate(fn, arg);
    },
    locator: () => ({ evaluate: async () => walkArrivalGap !== undefined }),
    keyboard: {
      async press(key) {
        assert.equal(focused, false);
        keys.push(key);
        if (key === "KeyF") {
          d.stats.itemsUsed++;
          d.player.hp += 30;
        }
      },
      async down(key) { held.add(key); },
      async up(key) { held.delete(key); },
    },
    async waitForTimeout(ms) {
      const x = Number(held.has("KeyD")) - Number(held.has("KeyA"));
      const z = Number(held.has("KeyS")) - Number(held.has("KeyW"));
      const step = Math.min(1, ms / 35) * 0.15;
      d.player.x += (x + z) * step;
      d.player.z += (z - x) * step;
      d.challenge.activeSeconds += 0.05;
    },
    async waitForFunction(fn, config) {
      if (fn === pageSteeringMonitorReady && walkArrivalGap !== undefined) {
        return { dispose: async () => {} };
      }
      if (fn === interactionWaitFrame) {
        onWait(d, config);
        focused = true;
      } else if (fn === cluePromptWaitFrame) {
        assert.equal(evaluate(fn, config), false);
        onPromptWait(d);
      } else if (fn === supplyModeReadyFrame) {
        assert.equal(evaluate(fn, config), false);
        onSupplyMode(d);
      } else if (fn !== interactionRetreatFrame) {
        assert.equal(fn, supplyAppliedFrame);
      }
      const decision = evaluate(fn, config);
      assert.ok(decision);
      return { jsonValue: async () => decision, dispose: async () => {} };
    },
  };
  return { page, keys };
}

function interactionTrace(page) {
  const result = {};
  attachCampaignWalkTraces(page, result);
  return result.campaignPollTrace;
}

test("Broken Water wall approach lands in range and presses E once", async () => {
  const anchor = { x: -13, z: 5 };
  const { page, keys } = fakeInteractionPage({
    pose: { x: -11.15, z: 4.99 },
    colliders: [{
      min: { x: -13.5, y: 0, z: 4.5 }, max: { x: -12.5, y: 2, z: 5.5 },
    }],
    walkArrivalGap: 0.057,
    onWait(d) { d.mode = "field"; },
  });
  assert.equal(await interact(page, "field", {
    target: anchor, radius: 1.8, promptTitle: "Water contract",
  }), "field");
  assert.deepEqual(keys, ["KeyE"]);
  const traces = {};
  attachCampaignWalkTraces(page, traces);
  const commands = traces.campaignPageTrace.filter((row) => row.event === "walkCommand");
  assert.equal(commands.length, 1);
  const { target } = commands[0];
  assert.ok(Math.hypot(target.x - anchor.x, target.z - anchor.z) <= 1.3 + 1e-9);
  assert.equal(traces.campaignPollTrace.filter((row) => row.event === "walkStart").length, 1);
  const decisions = traces.campaignPollTrace.filter((row) => row.event === "interactionApproach");
  assert.deepEqual(decisions.map(({ phase, decision }) => [phase, decision]), [
    ["arrival", "approach"], ["before-press", "press"],
  ]);
});

test("a mismatched clue prompt repositions before pressing E", async () => {
  const { page, keys } = fakeInteractionPage({
    pose: { x: 0, z: 2.25 },
    prompt: ({ z }) => z > 1.7 ? "E　進入掩體" : "E　Water contract",
    onWait(d) { d.mode = "clue"; },
  });
  assert.equal(await interact(page, "clue", {
    target: clueAnchor, promptTitle: "Water contract", interactionId: "contract",
  }), "clue");
  assert.deepEqual(keys, ["KeyE"]);
  const rows = interactionTrace(page);
  assert.deepEqual(rows.filter((row) => row.event === "interactionPrompt").map((row) => [
    row.matched, row.interactionId,
  ]), [[false, "contract"], [true, "contract"]]);
  assert.equal(rows.filter((row) => row.event !== "interactionApproach")[1].event, "walkStart");
});

test("interaction repositions to fresh anchors on prompt mismatch and retry", async () => {
  const movedAnchors = [{ x: 0, z: 2.25 }, { x: 0, z: 3 }];
  let resolved = 0;
  let presses = 0;
  const { page, keys } = fakeInteractionPage({
    prompt: ({ z }) => Math.abs(z - movedAnchors[presses].z) < 0.15
      ? "E　Water contract" : "",
    onWait(d) {
      assert.ok(Math.abs(d.player.z - movedAnchors[presses].z) < 0.15);
      presses++;
      if (presses === 1) d.player.hp -= 10;
      else d.mode = "clue";
    },
  });
  assert.equal(await interact(page, "clue", {
    target: clueAnchor,
    resolveTarget: async () => movedAnchors[resolved++],
    promptTitle: "Water contract",
  }), "clue");
  assert.deepEqual(keys, ["KeyE", "KeyE"]);
  assert.equal(resolved, 2);
  assert.deepEqual(interactionTrace(page).filter((row) => row.event === "walkStart")
    .map((row) => row.target), movedAnchors);
});

test("walk-start supply uses an equipped medkit before a guard-zone walk at 37 HP with no medicine upgrades", async () => {
  const { page, keys } = fakeInteractionPage({
    hp: 37,
    profile: {
      equipment: { item: "medkit" },
      inventory: { medkit: 1 },
      supplies: { medicine: 0 },
    },
  });
  assert.equal(await useSupplyIfNeeded(page, true), true);
  assert.deepEqual(keys, ["KeyF"]);
  const [row] = interactionTrace(page).filter((entry) => entry.event === "supplyUse");
  assert.equal(row.supplies.medkit, 1);
  assert.equal(row.supplies.medicine, 0);
  assert.equal(row.suppliesAfter.itemsUsed, 1);
});

test("Broken Water walk 33 uses a medkit at 37 HP under threat without a cover route", async () => {
  const known = {
    mode: "playing",
    player: { x: -13.665, z: -7.643, hp: 37 },
    challenge: { activeSeconds: 139.69 },
    enemies: [{ hp: 100, shotLineClear: true, windup: 0.5 }],
    stats: { itemsUsed: 0 },
    profile: { equipment: { item: "medkit" }, inventory: { medkit: 1 } },
  };
  const { page, keys } = fakeInteractionPage({
    pose: known.player, hp: known.player.hp, profile: known.profile,
  });
  assert.equal(await useSupplyIfNeeded(page, false, known), true);
  assert.deepEqual(keys, ["KeyF"]);
  const row = interactionTrace(page).find((entry) => entry.event === "supplyDecision");
  assert.equal(row.guardZone, false);
  assert.equal(row.exposed, true);
  assert.equal(row.telegraph, true);
  assert.equal(row.due, true);
  assert.equal(row.pressOutcome, "applied");
});

test("walk-start supply waits for playing before pressing F at critical HP", async () => {
  const { page, keys } = fakeInteractionPage({
    hp: 10, mode: "clue",
    profile: { equipment: { item: "medkit" }, inventory: { medkit: 1 } },
    onSupplyMode(d) { d.mode = "playing"; },
  });
  assert.equal(await useSupplyIfNeeded(page), true);
  assert.deepEqual(keys, ["KeyF"]);
  const row = interactionTrace(page).find((entry) => entry.event === "supplyDecision");
  assert.equal(row.mode, "clue");
  assert.equal(row.pressFinalMode, "playing");
  assert.equal(row.pressOutcome, "applied");
});

test("a stalled clue prompt retreats to verified cover before the next approach", async () => {
  let waits = 0;
  const { page, keys } = fakeInteractionPage({
    prompt: ({ x, z }) => waits && Math.hypot(x - clueAnchor.x, z - clueAnchor.z) < 0.26
      ? "E　Water contract" : "E　進入掩體",
    onPromptWait(d) {
      waits++;
      d.player.hp -= 20;
    },
    onWait(d) { d.mode = "clue"; },
  });
  assert.equal(await interact(page, "clue", {
    target: clueAnchor, promptTitle: "Water contract",
  }), "clue");
  assert.equal(waits, 1);
  assert.deepEqual(keys, ["KeyE"]);
  const rows = interactionTrace(page);
  const watchdog = rows.find((row) => row.event === "interactionWatchdog");
  assert.equal(watchdog.phase, "prompt");
  assert.equal(watchdog.drop, 20);
  assert.deepEqual(rows.filter((row) => row.event === "walkStart").map((row) => row.target),
    [watchdog.coverPoint, clueAnchor]);
});

test("interaction supply presses F once and resumes the same E attempt", async () => {
  const references = [];
  const { page, keys } = fakeInteractionPage({
    hp: 45,
    onWait(d, config) {
      references.push(config.referenceHp);
      if (references.length === 1) d.player.hp = 34;
      else d.mode = "clue";
    },
  });
  assert.equal(await interact(page, "clue"), "clue");
  assert.deepEqual(keys, ["KeyE", "KeyF"]);
  assert.deepEqual(references, [45, 64]);
  const [row] = interactionTrace(page).filter((entry) => entry.event === "supplyUse");
  assert.equal(row.applied, true);
  assert.equal(row.focus, "BUTTON");
  assert.equal(row.supplies.itemsUsed, 0);
  assert.equal(row.suppliesAfter.itemsUsed, 1);
});

test("interaction watchdog retreats at most twice and keeps the three-E limit", async () => {
  const { page, keys } = fakeInteractionPage({
    onWait(d) { d.player.hp -= 15; },
  });
  await assert.rejects(interact(page, "clue", { target: clueAnchor }), /playing/);
  assert.deepEqual(keys, ["KeyE", "KeyE", "KeyE"]);
  const rows = interactionTrace(page);
  const watchdogs = rows.filter((row) => row.event === "interactionWatchdog");
  assert.deepEqual(watchdogs.map((row) => row.retreatCount), [1, 2, 2]);
  assert.deepEqual(watchdogs.map((row) => row.drop), [15, 15, 15]);
  assert.ok(watchdogs[0].coverPoint);
  assert.ok(watchdogs[1].coverPoint);
  assert.equal(watchdogs[2].coverPoint, null);
  assert.equal(rows.filter((row) => row.event === "walkStart").length, 4);
});

test("interactions stop retrying after the third attempt", () => {
  assert.equal(canRetryInteraction(1), true);
  assert.equal(canRetryInteraction(2), true);
  assert.equal(canRetryInteraction(3), false);
  assert.equal(canRetryInteraction(4), false);
});

test("page progress wait checks the simulation budget before accepting completion", async () => {
  const samples = [12, 12.25, 13].map((activeSeconds, index) => ({
    mode: "playing",
    mission: "mail",
    challenge: { activeSeconds },
    field: { traversal: { index } },
  }));
  const page = {
    async waitForFunction(predicate, config, options) {
      assert.equal(predicate, progressWaitFrame);
      assert.equal(options.polling, "raf");
      assert.ok(options.timeout >= 600000);
      const poll = runInNewContext(`(${predicate})`, {
        dustDiagnostics: () => samples.shift(),
      });
      assert.equal(poll(config), false);
      assert.equal(poll(config), false);
      return poll(config);
    },
  };
  await assert.rejects(
    waitForProgress(page, traversalPassed, {
      args: 1,
      label: "cargo checkpoint",
      simulationBudget: 0.5,
      wallWatchdog: 600000,
    }),
    /simulation budget exceeded/,
  );
});

test("walk start captures position, target, and health before steering samples", () => {
  const trace = new WalkTrace();
  const d = {
    player: { x: -16, z: 8, hp: 82 },
    challenge: { activeSeconds: 29.5 },
    stats: { itemsUsed: 0 },
    profile: { supplies: { medicine: 0 }, inventory: { medkit: 1 }, equipment: { item: "medkit" } },
    fieldEffects: { healCharges: 0 },
  };
  const target = { x: -12, z: 11 };
  trace.append(2, [walkStartRow(d, target)]);
  d.player.hp = 0;
  target.x = 0;
  assert.deepEqual(trace.rows[0], {
    event: "walkStart",
    simTime: 29.5,
    hp: 82,
    pos: { x: -16, z: 8 },
    target: { x: -12, z: 11 },
    supplies: { itemsUsed: 0, medicine: 0, medkit: 1, item: "medkit", healCharges: 0 },
    walkId: 2,
  });
});

test("page movement monitor wakes early when steering stops", () => {
  let now = 0;
  const window = { __dustSteer: { active: true } };
  const ready = runInNewContext(`(${pageSteeringMonitorReady})`, {
    window,
    performance: { now: () => now },
  });
  const wait = { interval: 1000 };
  assert.equal(ready(wait), false);
  now = 20;
  window.__dustSteer.active = false;
  assert.equal(ready(wait), true);
  window.__dustSteer.active = true;
  now = 1000;
  assert.equal(ready(wait), true);
});

test("supply thresholds use equipment and the once-per-run item flag", () => {
  for (const [item, hp, itemsUsed, expected] of [
    ["medkit", 34, 0, true],
    ["medkit", 50, 0, false],
    ["medkit", 34, 1, false],
    ["smoke", 46, 0, false],
    ["smoke", 44, 0, true],
  ]) {
    assert.equal(needsSupply({
      player: { hp },
      stats: { itemsUsed },
      profile: { equipment: { item }, supplies: { medicine: 0 } },
    }), expected);
  }
});

test("driver supply thresholds account for live exposure and windup", () => {
  const exposed = { hp: 100, shotLineClear: true };
  const windingUp = { hp: 100, shotLineClear: false, windup: 0.5 };
  for (const [item, hp, enemies, expected] of [
    ["medkit", 37, [exposed], true],
    ["medkit", 37, [windingUp], true],
    ["medkit", 37, [], false],
    ["medkit", 50, [exposed], false],
    ["smoke", 44, [exposed], true],
    ["smoke", 46, [exposed], false],
  ]) {
    assert.equal(needsSupply({
      player: { hp }, stats: { itemsUsed: 0 }, profile: { equipment: { item } }, enemies,
    }), expected);
  }
});

test("walk-start supply tracing records unavailable supplies only below threshold", async () => {
  const page = {};
  const supplies = { itemsUsed: 1, medicine: 0, medkit: 0, item: "medkit", healCharges: 0 };
  const d = {
    player: { x: 0, z: 0, hp: 46 },
    challenge: { activeSeconds: 3 },
    stats: { itemsUsed: 1 },
    profile: { equipment: { item: "medkit" }, supplies: { medicine: 0 }, inventory: { medkit: 0 } },
    fieldEffects: { healCharges: 0 },
  };
  assert.equal(await useSupplyIfNeeded(page, true, d), false);
  d.player.hp = 50;
  assert.equal(await useSupplyIfNeeded(page, true, d), false);
  const traces = {};
  attachCampaignWalkTraces(page, traces);
  assert.deepEqual(traces.campaignPollTrace.filter((row) => row.event === "supplyUnavailable"), [{
    event: "supplyUnavailable", simTime: 3, hp: 46, supplies,
    walkId: 0, pos: { x: 0, z: 0 },
    due: true, available: false, statsItemsUsed: 1, mode: null, pressOutcome: "unavailable",
  }]);
});

test("an unmatched clue prompt aborts at two simulation seconds or a 15 HP drop", () => {
  const start = { simTime: 10, hp: 70 };
  const expected = ["clue"];
  const state = { simTime: 11.99, hp: 56, mode: "playing", matched: false };
  assert.equal(cluePromptWaitDecision(state, start, expected), false);
  assert.equal(cluePromptWaitDecision({ ...state, simTime: 12 }, start, expected), "watchdog");
  assert.equal(cluePromptWaitDecision({ ...state, hp: 55, matched: true }, start, expected), "watchdog");
  assert.equal(cluePromptWaitDecision({ ...state, matched: true }, start, expected), "matched");
  assert.equal(cluePromptWaitDecision({ ...state, mode: "clue" }, start, expected), "arrived");
  assert.equal(cluePromptWaitDecision({ ...state, hp: 0 }, start, expected), "dead");
});

test("interaction retreat decides when to steer, wait, return, or abort", () => {
  const config = {
    expected: ["field"], coverPoint: { x: 1, z: 0 }, anchor: { x: 0, z: 0 }, radius: 0.1,
  };
  const state = { mode: "playing", hp: 50, pos: config.anchor, simTime: 10 };
  const runtime = { phase: "retreat", startedSim: 10 };
  assert.equal(interactionRetreatDecision({ ...state, mode: "dead" }, runtime, config), "dead");
  assert.equal(interactionRetreatDecision({ ...state, hp: 0 }, runtime, config), "dead");
  assert.equal(interactionRetreatDecision({ ...state, mode: "field" }, runtime, config), "field");
  assert.equal(interactionRetreatDecision(state, runtime, config), "steer-cover");
  runtime.steered = true;
  assert.equal(interactionRetreatDecision(state, runtime, config), false);
  const atCover = { ...state, pos: config.coverPoint };
  assert.equal(interactionRetreatDecision(atCover, runtime, config), "steer-anchor");
  runtime.phase = "approach";
  assert.equal(interactionRetreatDecision(atCover, { ...runtime, steered: false }, config), "steer-anchor");
  assert.equal(interactionRetreatDecision(atCover, runtime, config), false);
  assert.equal(interactionRetreatDecision({ ...state, pos: { x: 0.08, z: 0 } }, runtime, config), "returned");
  assert.equal(interactionRetreatDecision({ ...atCover, simTime: 40 }, runtime, config), "timeout");
});

test("the serialized interaction retreat frame steers to cover and back", () => {
  const anchor = { x: 0, z: 0 };
  const coverPoint = { x: 1, z: 0 };
  const routes = [];
  const d = { mode: "playing", player: { ...anchor, hp: 50 }, challenge: { activeSeconds: 3 } };
  const window = {
    __dustSteer: {
      walkId: 7,
      setPath(command, installed) {
        assert.equal(command.walkId, 7);
        assert.equal(command.reinstall, true);
        assert.equal(command.arrivalTol, 0.06);
        assert.equal(installed, false);
        routes.push(structuredClone(command.route));
        Object.assign(d.player, command.target);
      },
    },
  };
  const frame = runInNewContext(`(${interactionRetreatFrame})`, { window, dustDiagnostics: () => d });
  const config = { expected: ["field"], anchor, coverPoint, radius: 0.05,
    decisionSource: interactionRetreatDecision.toString() };
  const retreat = { ...config };
  assert.equal(frame(retreat), false);
  assert.equal(frame(retreat), false);
  assert.equal(frame(retreat).reason, "returned");
  assert.deepEqual(routes, [[anchor, coverPoint], [coverPoint, anchor]]);
  delete window.__dustSteer;
  assert.equal(frame({ ...config }).reason, "no-steer");
});

test("critical HP without supply accepts a longer detour for even a small exposure reduction", () => {
  const critical = { hp: 24, supplyAvailable: false };
  // The candidate's added distance is in cover. Only exposed distance counts.
  assert.equal(preferCoverRoute(4.9, 5, critical), true);
  assert.equal(preferCoverRoute(5, 5, critical), false);
  assert.equal(preferCoverRoute(5.1, 5, critical), false);
  assert.equal(preferCoverRoute(4.9, 5, { ...critical, hp: 25 }), false);
  assert.equal(preferCoverRoute(4.9, 5, { ...critical, supplyAvailable: true }), false);
  assert.equal(preferCoverRoute(4, 5, { ...critical, hp: 25 }), true);
});

test("an arrival latch requires a finite simulation time and live arrival HP", () => {
  assert.equal(arrivalLatchAccepted({ simTime: 2, hp: 10 }), true);
  assert.equal(arrivalLatchAccepted({ simTime: 2, hp: 0 }), false);
  assert.equal(arrivalLatchAccepted(null), false);
  assert.equal(arrivalLatchAccepted({ simTime: Infinity, hp: 10 }), false);
  assert.equal(arrivalLatchAccepted({ simTime: NaN, hp: 10 }), false);
});

const negotiation = { modes: ["parley"], promptTitles: ["Negotiate handoff"] };

test("live arrival cancels replanning even with a stale telegraph request", () => {
  const state = {
    mode: "playing", hp: 73, latch: { simTime: 55.431, hp: 73, gap: 0.052 },
    expected: negotiation,
  };
  assert.equal(walkReplanDecision(state), "arrived-latch");
  assert.equal(walkReplanDecision({ ...state, latch: null, mode: "parley" }), "arrived-mode");
  assert.equal(walkReplanDecision({ ...state, hp: 0 }), "dead");
  assert.equal(walkReplanDecision({ ...state, mode: "dead" }), "dead");
});

test("a stale arrival latch does not cancel a new checkpoint walk", () => {
  const state = {
    mode: "playing", hp: 68,
    latch: { simTime: 127.312, hp: 68, gap: 0.041 },
    gap: 6.022, radius: 0.2,
  };
  assert.equal(walkReplanDecision(state), "plan");
  assert.equal(walkReplanDecision({ ...state, gap: 0.041 }), "arrived-latch");
});

test("initial arrived cancellations redispatch only while outside the target radius", () => {
  assert.equal(initialPlanRedispatchDecision({
    decision: "arrived-latch", gap: 6.022, radius: 0.2, attempt: 0,
  }), "redispatch");
  assert.equal(initialPlanRedispatchDecision({
    decision: "arrived-latch", gap: 6.022, radius: 0.2, attempt: 3,
  }), "fail");
  assert.equal(initialPlanRedispatchDecision({
    decision: "arrived-latch", gap: 0.041, radius: 0.2, attempt: 0,
  }), "complete");
  assert.equal(initialPlanRedispatchDecision({
    decision: "plan", gap: 6.022, radius: 0.2, attempt: 0,
  }), "plan");
});

test("cargo checkpoint waits fail fast to redispatch when no walk plan is active", () => {
  assert.equal(traversalCheckpointDecision({
    passed: false, gap: 6.022, radius: 0.2, attempt: 0, activeWalkPlan: false,
  }), "redispatch");
  assert.equal(traversalCheckpointDecision({
    passed: false, gap: 6.022, radius: 0.2, attempt: 3, activeWalkPlan: false,
  }), "fail");
  assert.equal(traversalCheckpointDecision({
    passed: false, gap: 0.041, radius: 0.2, attempt: 0, activeWalkPlan: false,
  }), "wait");
  assert.equal(traversalCheckpointDecision({
    passed: false, gap: 6.022, radius: 0.2, attempt: 0, activeWalkPlan: true,
  }), "wait");
  assert.equal(traversalCheckpointDecision({
    passed: true, gap: 6.022, radius: 0.2, attempt: 0, activeWalkPlan: false,
  }), "passed");
});

const reachablePrompt = {
  mode: "playing", hp: 73, latch: null, expected: negotiation, prompt: "E　Negotiate handoff",
  gap: 0.689, radius: 0.05,
};

test("a reachable anchor with a matching prompt still plans an approach outside tolerance", () => {
  assert.equal(walkReplanDecision(reachablePrompt), "plan");
});

test("a reachable anchor accepts a matching prompt within tolerance", () => {
  assert.equal(walkReplanDecision({ ...reachablePrompt, gap: 0.05 }), "arrived-prompt");
});

test("low HP or exposure accepts a matching prompt within interaction range", () => {
  const lowHp = { ...reachablePrompt, hp: 23, gap: 1.6 };
  assert.equal(walkReplanDecision(lowHp), "arrived-prompt");
  assert.equal(walkReplanDecision({ ...reachablePrompt, exposed: true }), "arrived-prompt");
  assert.equal(walkReplanDecision({ ...lowHp, gap: 1.601, radius: 2 }), "plan");
  assert.equal(walkReplanDecision({ ...lowHp, interactionRadius: 1.2 }), "plan");
  assert.equal(initialPlanRedispatchDecision({
    decision: walkReplanDecision(lowHp), gap: lowHp.gap, radius: lowHp.radius,
  }), "complete");
});

test("low HP still plans an approach when the in-range prompt is stale", () => {
  assert.equal(walkReplanDecision({
    ...reachablePrompt, hp: 23, prompt: "E　Search crate",
  }), "plan");
});

test("a stale prompt title does not cancel planning within tolerance", () => {
  assert.equal(walkReplanDecision({
    ...reachablePrompt, gap: 0.05, prompt: "E　Search crate",
  }), "plan");
});

test("prompt bypass keeps planning even when the matching prompt could cancel it", () => {
  assert.equal(walkReplanDecision({ ...reachablePrompt, ignorePrompt: true }), "plan");
  assert.equal(walkReplanDecision({
    ...reachablePrompt, gap: 0.05, ignorePrompt: true,
  }), "plan");
});

test("an unreachable anchor accepts its matching interaction prompt", () => {
  assert.equal(walkReplanDecision({
    mode: "playing", hp: 73, expected: negotiation, prompt: "E　Negotiate handoff",
    gap: 1, radius: 0.3, unreachable: true,
  }), "arrived-prompt");
});

test("an unreachable anchor outside interaction range calls for a cover waypoint", () => {
  const state = { mode: "playing", hp: 73, expected: negotiation, gap: 1, radius: 0.3 };
  assert.equal(walkReplanDecision(state), "plan");
  assert.equal(walkReplanDecision({ ...state, unreachable: true }), "cover");
  assert.equal(walkReplanDecision({ ...state, gap: 0.3, unreachable: true }), "arrived-radius");
});

test("final approach suppresses new and pending telegraph cover unless HP drops by 15", () => {
  const enemy = { state: "telegraph", windup: 0.5, shotLineClear: true };
  const sample = { gap: 0.99, hp: 73, referenceHp: 87 };
  assert.equal(telegraphCoverDue([enemy], sample), false);
  assert.equal(telegraphCoverDue([], { ...sample, pending: true }), false);
  assert.equal(telegraphCoverDue([enemy], { ...sample, referenceHp: 88 }), true);
  assert.equal(telegraphCoverDue([], { ...sample, referenceHp: 88, pending: true }), true);
  assert.equal(telegraphCoverDue([enemy], { ...sample, gap: 1 }), true);
});

test("open shot lines near the middle of a planned route call for cover", () => {
  const path = [{ x: 0, z: 0 }, { x: 40, z: 0 }];
  const guard = { x: 20, z: 3, hp: 100, shotLineClear: true };
  assert.equal(coverRouteDecision(path, [guard]).useCover, true);
  assert.equal(coverRouteDecision(path, [{ ...guard, shotLineClear: false }]).useCover, false);
  assert.equal(coverRouteDecision(path, [{ ...guard, z: 25 }]).useCover, false);
});

test("medkits are saved at 46 HP except before a guard-zone walk", () => {
  assert.equal(supplyThresholdMet(46, true), false);
  assert.equal(supplyThresholdMet(46, true, true), true);
  assert.equal(supplyThresholdMet(30, true), true);
  assert.equal(supplyThresholdMet(35, true), false);
  assert.equal(supplyThresholdMet(50, true, true), false);
});

test("arrival fires the matching prompt and falls back after a bounded mismatch", () => {
  const expected = { id: "mail-manifest", modes: ["clue"], promptTitles: ["捐贈貨單"] };
  assert.equal(arrivalInteractDecision(expected, "E　捐贈貨單", 0), "fire");
  assert.equal(arrivalInteractDecision(expected, "E　捐贈貨單", 0.5001), "fire");
  assert.equal(arrivalInteractDecision(expected, "E　捐贈貨單", 0.5001, "field"), "fallback");
  assert.equal(arrivalInteractDecision(expected, "E　空糧袋", 0), "wait");
  assert.equal(arrivalInteractDecision(expected, "E　空糧袋", 0.5), "fallback");
  assert.equal(arrivalInteractDecision(undefined, "E　捐贈貨單", 0), "fallback");
});

test("arrival interaction retries are bounded and account for danger", () => {
  const live = { attempt: 1, mode: "playing", matched: true, hp: 100 };
  assert.equal(arrivalInteractRetryDecision(live), "press");
  assert.equal(arrivalInteractRetryDecision({ ...live, attempt: 2 }), "dom");
  assert.equal(arrivalInteractRetryDecision({ ...live, attempt: 3 }), "reposition");
  assert.equal(arrivalInteractRetryDecision({ ...live, attempt: 4, hp: 50 }), "fail");
  assert.equal(arrivalInteractRetryDecision({ ...live, attempt: 4, hp: 49 }), "cover");
  assert.equal(arrivalInteractRetryDecision({ ...live, attempt: 4, exposed: true }), "cover");
  assert.equal(arrivalInteractRetryDecision({ ...live, attempt: 4, telegraph: true }), "cover");
  assert.equal(arrivalInteractRetryDecision({ ...live, attempt: 2, maxAttempts: 1 }), "fail");
  assert.equal(arrivalInteractRetryDecision({ ...live, mode: "dead" }), "fail");
  assert.equal(arrivalInteractRetryDecision({ ...live, hp: 0 }), "fail");
  assert.equal(arrivalInteractRetryDecision({ ...live, matched: false }), "fail");
});

const b5e0Start = { x: -8.964, z: 5.015 };
const fieldHealTarget = { x: -13, z: -7 };
const fieldHealPrompt = "取用保留淨水 · 恢復 20 生命";
const drinkMoveKeys = ["ArrowRight", "ArrowUp"];

test("fieldHealMoveKeys aims the B5e0 displacement at camera sector zero", () => {
  assert.deepEqual(fieldHealMoveKeys(b5e0Start, fieldHealTarget, 0), drinkMoveKeys);
  assert.equal(fieldHealMoveKeys(b5e0Start, b5e0Start, 0), null);
  assert.equal(fieldHealMoveKeys(null, fieldHealTarget, 0), null);
  assert.equal(fieldHealMoveKeys(b5e0Start, null, 0), null);
});

function fieldHealWalkStub({
  start = { x: -8.484, z: 5.197 }, hp = 20, healPosition = [start.x, start.z],
  healCharges = 1, prompt = fieldHealPrompt, sniper = false, commandState = { hp, healCharges },
}) {
  const simStart = sniper ? 74.36366666667037 : 65.67;
  const state = {
    mode: "playing", mission: "broken-water", camera: 0,
    player: { ...start, hp },
    challenge: { activeSeconds: simStart },
    stats: { itemsUsed: 1 },
    profile: { equipment: { item: "medkit" }, inventory: { medkit: 0 }, supplies: { medicine: 0 } },
    fieldEffects: { healCharges, healPosition },
    enemies: [{ x: -8, z: 3, hp: 100, shotLineClear: true }],
    colliders: [],
  };
  const calls = [];
  const held = new Set();
  let route, arrivalLatch, drank = false, shotResolved = false;
  const resolveShot = () => {
    if (!sniper || !drank || shotResolved) return;
    shotResolved = true;
    state.challenge.activeSeconds = 75.24706666667055;
    if (drinkMoveKeys.every((key) => held.has(key))) {
      // Model one meter of displacement along the camera-zero keyboard sector.
      state.player.z -= 1;
    }
    if (Math.hypot(state.player.x - start.x, state.player.z - start.z) < 0.7) {
      state.player.hp = Math.max(0, state.player.hp - 24);
      if (state.player.hp === 0) state.mode = "dead";
    }
  };
  const page = {
    locator: () => ({ evaluate: async () => true }),
    keyboard: {
      async press(key) {
        calls.push(`press:${key}`);
        assert.equal(key, "KeyE");
        assert.equal(route, undefined);
        drank = true;
        state.player.hp += 20;
        state.fieldEffects.healCharges--;
      },
      async down(key) {
        calls.push(`down:${key}`);
        assert.ok(!held.has(key), `duplicate down for ${key}`);
        held.add(key);
      },
      async up(key) {
        calls.push(`up:${key}`);
        assert.ok(held.delete(key), `up without down for ${key}`);
      },
    },
    async waitForTimeout(ms) {
      await new Promise((resolve) => setTimeout(resolve, ms));
    },
    async waitForFunction(read) {
      calls.push(`wait:${read.name}`);
      resolveShot();
      assert.equal(read, pageSteeringMonitorReady);
      return { dispose: async () => {} };
    },
    async evaluate(read, arg) {
      calls.push(`eval:${read.name}`);
      resolveShot();
      if (!read.name) return structuredClone(state);
      if (read.name === "walkPlanningFrame") {
        return {
          ...structuredClone(state), walkPrompt: drank ? "" : prompt, walkSupplyFocus: "CANVAS",
        };
      }
      if (read === pageSteeringStatus) return { mode: state.mode, ticks: 5, pointerId: 1, arrivalLatch };
      if (read === pageCaptureSurfaceStatus) return readyCaptureSurface(1);
      if (read === pageSteeringInstall) {
        assert.equal(route, undefined);
        assert.deepEqual({
          hp: state.player.hp, healCharges: state.fieldEffects.healCharges,
        }, commandState);
        const hpAtCommand = hp + (drank ? 20 : 0);
        const waypoint = arg.route[1];
        const prearmKeys = hpAtCommand <= 25 && waypoint
          ? keyboardKeysForVector(waypoint.x - start.x, waypoint.z - start.z, 0)
          : [];
        assert.deepEqual([...held], prearmKeys);
        route = arg.route;
        assert.deepEqual(route.at(-1), fieldHealTarget);
        state.challenge.activeSeconds += 2.53;
        if (!sniper) state.player.hp -= 11;
        if (state.player.hp <= 0) state.mode = "dead";
        return {
          active: true, installed: true, captured: true,
          simTime: state.challenge.activeSeconds, hp: state.player.hp, pos: start,
        };
      }
      if (read === movementFieldsOf) {
        assert.ok(route);
        assert.equal(state.mode, "playing");
        Object.assign(state.player, route.at(-1));
        arrivalLatch = { simTime: state.challenge.activeSeconds, hp: state.player.hp, gap: 0 };
        return read(state);
      }
      assert.equal(read, pageSteeringStop);
      return { trace: [], arrivalLatch };
    },
  };
  return { page, state, calls, held, arrived: () => Boolean(arrivalLatch) };
}

function assertDrinkMoveOrder(calls) {
  const press = calls.indexOf("press:KeyE");
  assert.ok(press >= 0);
  assert.deepEqual(calls.slice(press + 1, press + 4), [
    ...drinkMoveKeys.map((key) => `down:${key}`), "eval:walkPlanningFrame",
  ]);
  const command = calls.indexOf("eval:pageSteeringInstall");
  assert.ok(command > press);
  const firstUp = calls.findIndex((call) => call.startsWith("up:"));
  assert.ok(firstUp > press && firstUp < command);
}

test("B5dt walk 35 drinks reserved water before prewarm and survives the ack bleed", async (t) => {
  const start = { x: -8.484, z: 5.197 };
  for (const scenario of [
    { name: "walk 35", hp: 11, drinks: true, commandState: { hp: 31, healCharges: 0 } },
    { name: "distant station", healPosition: [-13, -7] },
    { name: "empty station", healCharges: 0 },
    { name: "full health", hp: 100 },
    { name: "different prompt", prompt: "交付淨水" },
  ]) {
    await t.test(scenario.name, async () => {
      const { page, calls, held, state, arrived } = fieldHealWalkStub({ ...scenario, start });
      await walk(page, fieldHealTarget, 0);
      if (scenario.drinks) {
        assertDrinkMoveOrder(calls);
        assert.deepEqual(calls.filter((call) => call.startsWith("up:")),
          drinkMoveKeys.map((key) => `up:${key}`));
      } else {
        assert.ok(calls.every((call) => !call.startsWith("press:")));
      }
      assert.equal(held.size, 0);
      assert.equal(state.player.hp, (scenario.commandState?.hp ?? scenario.hp ?? 20) - 11);
      assert.ok(arrived());
      const traces = {};
      attachCampaignWalkTraces(page, traces);
      const uses = traces.campaignPollTrace.filter(({ event }) => event === "fieldHealUse");
      assert.equal(uses.length, scenario.drinks ? 1 : 0);
      if (scenario.drinks) {
        const [use] = uses;
        assert.deepEqual(
          [use.hpBefore, use.hpAfter, use.healChargesBefore, use.healChargesAfter],
          [11, 31, 1, 0],
        );
        const ack = traces.campaignPageTrace.find(({ event }) => event === "walkCommandAck");
        assert.ok(Math.abs(ack.ackLatencySim - 2.53) < 1e-9);
        assert.equal(ack.hp, 20);
        assert.deepEqual(ack.pos, start);
      }
    });
  }
});

test("B5e0 walk 36 drinks and moves off the sniper's locked aim point", async () => {
  const scenario = { start: b5e0Start, hp: 2, sniper: true, commandState: { hp: 22, healCharges: 0 } };
  const { page, calls, held, state, arrived } = fieldHealWalkStub(scenario);
  await walk(page, fieldHealTarget, 0);
  assertDrinkMoveOrder(calls);
  assert.equal(held.size, 0);
  assert.ok(arrived());
  assert.equal(state.player.hp, 22);
  const traces = {};
  attachCampaignWalkTraces(page, traces);
  const use = traces.campaignPollTrace.find(({ event }) => event === "fieldHealUse");
  assert.deepEqual(
    [use.hpBefore, use.hpAfter, use.healChargesBefore, use.healChargesAfter, use.keys],
    [2, 22, 1, 0, drinkMoveKeys],
  );
  const move = traces.campaignPageTrace.find(({ event }) => event === "fieldHealMove");
  assert.equal(move.reason, "command-dispatched");
  assert.deepEqual(move.keys, drinkMoveKeys);
  assert.equal(move.gap, Math.hypot(fieldHealTarget.x - b5e0Start.x, fieldHealTarget.z - b5e0Start.z));
  assert.ok(use.moveHoldWallMs >= 0 && use.moveHoldWallMs <= move.holdWallMs);
  assert.ok(move.holdWallMs < 1000);

  // Replay the old press-then-read order with the same burst and no displacement.
  const control = fieldHealWalkStub(scenario);
  await control.page.keyboard.press("KeyE");
  assert.equal(control.state.player.hp, 22);
  const shot = await control.page.evaluate(function walkPlanningFrame() {});
  assert.equal(shot.mode, "dead");
  assert.equal(shot.player.hp, 0);
  assert.equal(shot.fieldEffects.healCharges, 0);
  assert.deepEqual({ x: shot.player.x, z: shot.player.z }, b5e0Start);
});
