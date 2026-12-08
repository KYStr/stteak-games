import { tacticalSegmentClear } from "../../games/dust-redemption/enemy-tactics.js";

export function isTargetClosedError(error) {
  if (!error || error.name === "TimeoutError") return false;
  return /\btarget (?:(?:page, context or browser|page|context|browser) (?:(?:has been|was|is) )?)?closed\b/i
    .test(error.message ?? String(error));
}

export function gamePageCandidates(descriptors, gameUrl) {
  const game = new URL(gameUrl);
  const pathname = (url) => url.pathname.replace(/\/+$/, "");
  return descriptors.flatMap((descriptor) => {
    if (descriptor.closed) return [];
    const candidate = URL.canParse(descriptor.url) ? new URL(descriptor.url) : null;
    if (!candidate || !["http:", "https:"].includes(candidate.protocol) ||
        candidate.origin !== game.origin || pathname(candidate) !== pathname(game)) return [];
    const rank = candidate.href === game.href ? 0 : candidate.search ? 2 : 1;
    return [{ descriptor, rank }];
  }).sort((a, b) => a.rank - b.rank).map(({ descriptor }) => descriptor);
}

export function interactReconnectDecision(before, after, expected) {
  if (expected.includes(after.mode)) return "arrived";
  if (after.mode === "dead" || (after.hp != null && after.hp <= 0)) return "dead";
  if (
    (before.mode == null || before.mode === after.mode) &&
    (before.mission == null || before.mission === after.mission) &&
    (before.onward == null || before.onward === after.onward) &&
    after.hp > 0 && Number.isFinite(before.hp) && before.hp - after.hp < 15
  ) return "retry";
  return "mismatch";
}

// Wall time is an infrastructure watchdog; game time decides route/stall budgets.
export class ProgressClock {
  constructor({
    label,
    simulationBudget = 120,
    wallWatchdog = 1800000,
    stallSeconds = 10,
    progress,
    stallEligible,
    valid,
  } = {}) {
    Object.assign(this, {
      label,
      simulationBudget,
      wallWatchdog,
      stallSeconds,
      progress,
      stallEligible,
      valid,
    });
  }
  observe(d, wall = Date.now()) {
    if (this.startWall === undefined) {
      this.startWall = wall;
      this.startSim = d.challenge.activeSeconds;
      this.lastSim = this.startSim;
      this.best = this.progress?.(d);
      this.lastProgress = this.startSim;
    }
    if (d.mode === "dead" || d.mode === "error")
      throw Error(`${this.label}: ${d.mode}`);
    this.valid?.(d);
    const sim = d.challenge.activeSeconds;
    if (sim - this.startSim > this.simulationBudget)
      throw Error(
        `${this.label}: simulation budget exceeded (${sim - this.startSim}s)`,
      );
    const score = this.progress?.(d);
    const eligible = !this.stallEligible || this.stallEligible(d);
    if (!eligible) this.lastProgress = sim;
    if (score !== undefined && score < this.best - 0.03) {
      this.best = score;
      this.lastProgress = sim;
    }
    if (
      score !== undefined &&
      eligible &&
      sim - this.lastProgress > this.stallSeconds
    )
      throw Error(
        `${this.label}: movement stalled for ${this.stallSeconds} simulated seconds; ${JSON.stringify({ player: d.player, traversal: d.field?.traversal, party: d.nightFlow?.party, colliders: d.colliders })}`,
      );
    if (wall - this.startWall > this.wallWatchdog)
      throw Error(
        `${this.label}: infrastructure-or-render-progress timeout; simulation advanced ${sim - this.startSim}s`,
      );
    this.lastSim = sim;
  }
}

export function stickPressure(gap, pushing = false) {
  return Math.min(pushing ? 0.4 : 1, gap / 1.6);
}

// Self-contained so page trace ticks can use the same diagnostics projection.
export function escortFollowers({ player, field, nightFlow }) {
  const members = field?.onward?.following
    ? field.onward.members
    : field?.traversal?.type === "escort"
      ? nightFlow?.party?.members
      : null;
  if (!player || !members) return [];
  return members.map(({ id, state, position: [x, z] }) => ({
    ...(id !== undefined && { id }),
    ...(state !== undefined && { state }),
    position: [x, z],
    distance: Math.hypot(x - player.x, z - player.z),
  }));
}

export function isTrailingFollower(follower, player, target) {
  const [x, z] = follower.position;
  return follower.distance > 4 &&
    Math.hypot(x - target.x, z - target.z) >
      Math.hypot(player.x - target.x, player.z - target.z) + 0.1;
}

export function escortPaceScale(distance) {
  if (!Number.isFinite(distance)) return 1;
  return Math.max(0, Math.min(1, (6 - distance) / 3));
}

// The page controller serializes this function, then supplies escortPaceScale.
export function escortPace(followers, player, target) {
  const playerGap = Math.hypot(player.x - target.x, player.z - target.z);
  let distance = null;
  for (const follower of followers) {
    const [x, z] = follower.position;
    if (Math.hypot(x - target.x, z - target.z) > playerGap + 0.1)
      distance = distance === null ? follower.distance : Math.max(distance, follower.distance);
  }
  return { scale: escortPaceScale(distance), distance };
}

const escortRecoveryLimit = 4;

export class EscortWait {
  recoveryCount = 0;

  observe({ sim, player, followers, target }) {
    const { scale: paceScale, distance: followerDistance } = escortPace(followers, player, target);
    const action = (escortAction, waitReason = "none", follower, details) => ({
      escortAction, waitReason, recoveryCount: this.recoveryCount, follower,
      paceScale, followerDistance, ...details,
    });
    if (this.circle) {
      const { circleTarget, start } = this.circle;
      if (Math.hypot(player.x - circleTarget.x, player.z - circleTarget.z) <= 0.35 ||
          sim - start >= 5) {
        this.circle = null;
        return action("resume");
      }
      return action("circle", "static-follower", this.circle.follower, { circleTarget });
    }
    const backtrack = this.backtrack;
    if (backtrack) {
      const index = backtrack.id === undefined
        ? backtrack.index
        : followers.findIndex(({ id }) => id === backtrack.id);
      const follower = followers[index];
      if (!follower || follower.distance < 2) {
        this.backtrack = null;
        return action("resume");
      }
      if (sim - backtrack.start >= 5) {
        if (this.recoveryCount >= escortRecoveryLimit) {
          this.backtrack = null;
          this.wait = { released: true };
          return action("continue");
        }
        this.recoveryCount++;
        Object.assign(backtrack, { start: sim, reason: "reengage" });
        return action("backtrack", "reengage", follower, { event: "reengage" });
      }
      return action("backtrack", backtrack.reason, follower);
    }

    if (!this.circled) {
      const previous = this.nearby;
      this.nearby = new Map();
      for (const [index, follower] of followers.entries()) {
        if (follower.distance > 3) continue;
        const key = follower.id ?? index;
        const [x, z] = follower.position;
        let tracking = previous?.get(key);
        if (!tracking || Math.hypot(x - tracking.x, z - tracking.z) >= 0.05)
          tracking = { x, z, start: sim, playerX: player.x, playerZ: player.z };
        this.nearby.set(key, tracking);
        if (sim - tracking.start <= 5 ||
            Math.hypot(player.x - tracking.playerX, player.z - tracking.playerZ) <= 0.5)
          continue;
        let dx = player.x - x;
        let dz = player.z - z;
        if (Math.hypot(dx, dz) < 0.1) {
          dx = target.x - player.x;
          dz = target.z - player.z;
        }
        if (Math.hypot(dx, dz) < 0.1) {
          dx = 1;
          dz = 0;
        }
        const offset = 1.5 / Math.hypot(dx, dz);
        const circleTarget = { x: x - dz * offset, z: z + dx * offset };
        this.circle = { start: sim, follower, circleTarget };
        this.circled = true;
        if (!this.wait?.released) this.wait = null;
        return action("circle", "static-follower", follower, { circleTarget, event: "reengage" });
      }
    }

    const trailing = (follower) => isTrailingFollower(follower, player, target);
    const previous = this.wait;
    const index = previous?.id !== undefined
      ? followers.findIndex(({ id }) => id === previous.id)
      : previous?.index;
    const nextIndex = followers[index] && trailing(followers[index])
      ? index
      : followers.findIndex(trailing);
    const follower = followers[nextIndex];
    if (!follower) {
      this.wait = null;
      return action("continue");
    }
    const wait = this.wait = previous ?? { start: sim };
    if (wait.released) return action("continue");
    if (
      wait.id !== follower.id || wait.index !== nextIndex ||
      follower.distance < wait.bestDistance
    ) {
      Object.assign(wait, {
        id: follower.id, index: nextIndex,
        bestDistance: follower.distance, lastImprovement: sim,
      });
    }
    const reason = sim - wait.start >= 15
      ? "escort-wait-cap"
      : sim - wait.lastImprovement > 5
        ? "stuck-follower"
        : null;
    if (!reason) return action("wait", "trailing-follower");
    if (this.recoveryCount >= escortRecoveryLimit) {
      wait.released = true;
      return action("continue", reason);
    }
    this.recoveryCount++;
    this.wait = null;
    this.nearby = null;
    this.backtrack = { id: follower.id, index: nextIndex, start: sim, reason };
    return action("backtrack", reason, follower, { event: "reengage" });
  }
}

export function updatePollInterval(previous, sample) {
  return previous === undefined ? sample : 0.5 * previous + 0.5 * sample;
}

export function pollAwarePressure(brakeDistance, pushing, pollSeconds) {
  return Math.min(
    stickPressure(brakeDistance, pushing),
    brakeDistance / (5 * Math.max(0.12, pollSeconds || 0)),
  );
}

export function overshootRecovery(previousGap, gap) {
  return previousGap !== undefined && gap > previousGap;
}

export function subdividePath(path, maxStep = 0.75) {
  const route = [];
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i],
      n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / maxStep);
    for (let j = 1; j < n; j++)
      route.push({
        x: a.x + ((b.x - a.x) * j) / n,
        z: a.z + ((b.z - a.z) * j) / n,
      });
    if (n > 0) route.push({ x: b.x, z: b.z });
  }
  return route;
}

const arrivalTolerance = 0.06;
const turnCosine = Math.cos(Math.PI / 6);
const cornerMargin = 0.3;

// The route includes its start at index 0. Keep the final point as the steering
// target even after passing it so arrival still requires closing its gap.
export function remainingPath(points, player, index = 1) {
  const last = points.length - 1;
  for (; index < last; index++) {
    const from = points[index - 1],
      to = points[index],
      dx = player.x - to.x,
      dz = player.z - to.z;
    const passed = dx * (to.x - from.x) + dz * (to.z - from.z) >= 0;
    if (!passed && Math.hypot(dx, dz) >= arrivalTolerance) break;
  }

  const waypoint = points[index];
  const gap = Math.hypot(waypoint.x - player.x, waypoint.z - player.z);
  let remaining = gap,
    brakeDistance;
  for (let i = index; i < last; i++) {
    const from = points[i - 1],
      turn = points[i],
      to = points[i + 1];
    const incomingX = turn.x - from.x,
      incomingZ = turn.z - from.z,
      outgoingX = to.x - turn.x,
      outgoingZ = to.z - turn.z;
    const incomingLength = Math.hypot(incomingX, incomingZ),
      outgoingLength = Math.hypot(outgoingX, outgoingZ);
    if (
      brakeDistance === undefined &&
      incomingX * outgoingX + incomingZ * outgoingZ <
        incomingLength * outgoingLength * turnCosine
    )
      brakeDistance = remaining + cornerMargin;
    remaining += outgoingLength;
  }
  return {
    index,
    waypoint,
    gap,
    remaining,
    brakeDistance: Math.min(brakeDistance ?? remaining, remaining),
    arrived: index === last && gap < arrivalTolerance,
  };
}

export function nearestPathPoint(path, pos) {
  const start = path[0];
  let nearest = { ...start, segment: 0, along: 0, distance: Infinity };
  let pathLength = 0;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i];
    const dx = b.x - a.x,
      dz = b.z - a.z;
    const length = Math.hypot(dx, dz);
    if (length === 0) continue;
    const fraction = Math.max(
      0,
      Math.min(1, ((pos.x - a.x) * dx + (pos.z - a.z) * dz) / length ** 2),
    );
    const x = a.x + fraction * dx,
      z = a.z + fraction * dz;
    const distance = Math.hypot(pos.x - x, pos.z - z);
    if (distance <= nearest.distance)
      nearest = {
        x,
        z,
        segment: i - 1,
        along: pathLength + fraction * length,
        distance,
      };
    pathLength += length;
  }
  if (nearest.distance === Infinity)
    nearest.distance = Math.hypot(pos.x - start.x, pos.z - start.z);
  return { ...nearest, remainingDistance: pathLength - nearest.along };
}

export function remainingPathDistance(path, pos) {
  return nearestPathPoint(path, pos).remainingDistance;
}

export function distanceToPathTurn(path, nearest) {
  let distance = 0;
  let from = nearest;
  for (let i = nearest.segment + 1; i < path.length - 1; i++) {
    const a = path[i - 1],
      turn = path[i],
      b = path[i + 1];
    const dx = turn.x - a.x,
      dz = turn.z - a.z;
    const nextX = b.x - turn.x,
      nextZ = b.z - turn.z;
    distance += Math.hypot(turn.x - from.x, turn.z - from.z);
    if (
      Math.abs(dx * nextZ - dz * nextX) >
        1e-10 * Math.hypot(dx, dz) * Math.hypot(nextX, nextZ) ||
      dx * nextX + dz * nextZ < 0
    )
      return distance;
    from = turn;
  }
  return Infinity;
}

export function lookaheadPoint(
  path,
  pos,
  length,
  nearest = nearestPathPoint(path, pos),
) {
  let ahead = length;
  let from = nearest;
  for (let i = nearest.segment + 1; i < path.length; i++) {
    const to = path[i];
    const dx = to.x - from.x,
      dz = to.z - from.z;
    const distance = Math.hypot(dx, dz);
    if (distance > ahead)
      return {
        x: from.x + (dx * ahead) / distance,
        z: from.z + (dz * ahead) / distance,
      };
    ahead -= distance;
    from = to;
  }
  const { x, z } = path.at(-1);
  return { x, z };
}

export function purePursuitPressure(
  distToArrival,
  simCycleWorst,
  pushing = false,
) {
  if (distToArrival === 0) return 0;
  const travel =
    distToArrival > 1 ? distToArrival + 0.5 : 1.5 * distToArrival;
  return Math.min(pushing ? 0.4 : 1, travel / (5 * simCycleWorst));
}

export function pursuitSteering(path, pos, simCycleWorst, pushing = false) {
  const nearest = nearestPathPoint(path, pos);
  const length = 0.75;
  const rejoining = nearest.distance > 0.5;
  const lookahead = rejoining
    ? { x: nearest.x, z: nearest.z }
    : lookaheadPoint(path, pos, length, nearest);
  const end = path.at(-1);
  const distToArrival = Math.hypot(end.x - pos.x, end.z - pos.z);
  // Bound held travel on a leg leading into a turn to the steering point.
  // A full cruise cycle can otherwise cross a bend before the next poll.
  const turn = distanceToPathTurn(path, nearest);
  let pressure = purePursuitPressure(distToArrival, simCycleWorst, pushing);
  const correctingLateralError =
    nearest.remainingDistance > 0 && nearest.distance > arrivalTolerance / 2;
  if (rejoining) {
    pressure = Math.min(pressure, nearest.distance / (5 * simCycleWorst));
  } else if (Number.isFinite(turn) || correctingLateralError) {
    const steeringGap = Math.hypot(lookahead.x - pos.x, lookahead.z - pos.z);
    // Keep extra headroom while turning or correcting lateral error. Long
    // feedback cycles can extend an angled input past the outgoing leg.
    const steeringCycle =
      turn < length || correctingLateralError
        ? Math.max(simCycleWorst, 5)
        : simCycleWorst;
    pressure = Math.min(
      pressure,
      steeringGap / (5 * steeringCycle),
    );
  }
  // Feedback cycles over 5 seconds can otherwise reduce pressure to nearly zero.
  if (simCycleWorst > 5 && nearest.remainingDistance > 2) {
    pressure = Math.max(0.3, pressure);
  }
  return { nearest, lookahead, distToArrival, pressure };
}

// Keep the page decision self-contained so Playwright can serialize it.
export function steeringDecision(path, pos, tickSimDelta, pushing = false) {
  const arrivalTolerance = 0.06;

  function nearestPathPoint(path, pos) {
    const start = path[0];
    let nearest = { ...start, segment: 0, along: 0, distance: Infinity };
    let pathLength = 0;
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        b = path[i];
      const dx = b.x - a.x,
        dz = b.z - a.z;
      const length = Math.hypot(dx, dz);
      if (length === 0) continue;
      const fraction = Math.max(
        0,
        Math.min(1, ((pos.x - a.x) * dx + (pos.z - a.z) * dz) / length ** 2),
      );
      const x = a.x + fraction * dx,
        z = a.z + fraction * dz;
      const distance = Math.hypot(pos.x - x, pos.z - z);
      if (distance <= nearest.distance)
        nearest = {
          x,
          z,
          segment: i - 1,
          along: pathLength + fraction * length,
          distance,
        };
      pathLength += length;
    }
    if (nearest.distance === Infinity)
      nearest.distance = Math.hypot(pos.x - start.x, pos.z - start.z);
    return { ...nearest, remainingDistance: pathLength - nearest.along };
  }

  function distanceToPathTurn(path, nearest) {
    let distance = 0;
    let from = nearest;
    for (let i = nearest.segment + 1; i < path.length - 1; i++) {
      const a = path[i - 1],
        turn = path[i],
        b = path[i + 1];
      const dx = turn.x - a.x,
        dz = turn.z - a.z;
      const nextX = b.x - turn.x,
        nextZ = b.z - turn.z;
      distance += Math.hypot(turn.x - from.x, turn.z - from.z);
      if (
        Math.abs(dx * nextZ - dz * nextX) >
          1e-10 * Math.hypot(dx, dz) * Math.hypot(nextX, nextZ) ||
        dx * nextX + dz * nextZ < 0
      )
        return distance;
      from = turn;
    }
    return Infinity;
  }

  function lookaheadPoint(
    path,
    pos,
    length,
    nearest = nearestPathPoint(path, pos),
  ) {
    let ahead = length;
    let from = nearest;
    for (let i = nearest.segment + 1; i < path.length; i++) {
      const to = path[i];
      const dx = to.x - from.x,
        dz = to.z - from.z;
      const distance = Math.hypot(dx, dz);
      if (distance > ahead)
        return {
          x: from.x + (dx * ahead) / distance,
          z: from.z + (dz * ahead) / distance,
        };
      ahead -= distance;
      from = to;
    }
    const { x, z } = path.at(-1);
    return { x, z };
  }

  const nearest = nearestPathPoint(path, pos);
  const length = 0.75;
  const rejoining = nearest.distance > 0.5;
  const lookahead = rejoining
    ? { x: nearest.x, z: nearest.z }
    : lookaheadPoint(path, pos, length, nearest);
  const end = path.at(-1);
  const distToArrival = Math.hypot(end.x - pos.x, end.z - pos.z);
  const cruisePressure = pushing ? 0.4 : 1;
  const cycleTravel = 5 * tickSimDelta;
  let pressure = distToArrival > 1
    ? cruisePressure
    : Math.min(cruisePressure, distToArrival / cycleTravel);
  if (rejoining) {
    pressure = Math.min(pressure, nearest.distance / cycleTravel);
  } else {
    const turn = distanceToPathTurn(path, nearest);
    if (
      turn < length ||
      (nearest.remainingDistance > 0 && nearest.distance > arrivalTolerance)
    ) {
      // Keep an angled input from carrying past the steering point.
      const gap = Math.hypot(lookahead.x - pos.x, lookahead.z - pos.z);
      pressure = Math.min(pressure, gap / cycleTravel);
    } else {
      // A cruise tick can reach the bend before the next steering update.
      pressure = Math.min(pressure, turn / cycleTravel);
    }
  }
  return {
    nearest,
    lookahead,
    distToArrival,
    pressure,
    arrived: distToArrival <= arrivalTolerance,
  };
}

export function arrivalLatchAccepted(latch) {
  return latch != null && Number.isFinite(latch.simTime) && latch.hp > 0;
}

export function promptApproachInRange({
  hp, exposed = false, gap, radius, interactionRadius = 1.6, unreachable = false,
}) {
  return (gap === undefined || gap <= interactionRadius) &&
    (unreachable || hp < 35 || exposed || gap === undefined || radius === undefined ||
      gap <= Math.max(radius, 0.06));
}

export function walkReplanDecision({
  hp, mode, latch, expected, prompt = "", gap, radius, unreachable = false, ignorePrompt = false,
  interactionRadius = 1.6, exposed = false,
}) {
  if (mode === "dead" || hp <= 0) return "dead";
  if (hp > 0) {
    const arrivalGapOk =
      gap === undefined || radius === undefined || gap <= Math.max(radius, 0.06);
    if (arrivalLatchAccepted(latch) && arrivalGapOk) return "arrived-latch";
    if (expected?.modes.includes(mode)) return "arrived-mode";
    if (!ignorePrompt && promptApproachInRange({ hp, exposed, gap, radius, interactionRadius, unreachable }) &&
        arrivalInteractDecision(expected, prompt, 0, mode) === "fire")
      return "arrived-prompt";
    if (unreachable && expected && gap <= radius) return "arrived-radius";
  }
  return unreachable ? "cover" : "plan";
}

export function initialPlanRedispatchDecision({
  decision, gap, radius, attempt = 0, maxAttempts = 3,
}) {
  if (decision === "plan") return "plan";
  if (decision === "arrived-prompt") return "complete";
  if (!decision?.startsWith("arrived")) return "complete";
  if (gap === undefined || radius === undefined || gap <= Math.max(radius, 0.06))
    return "complete";
  return attempt < maxAttempts ? "redispatch" : "fail";
}

export function traversalCheckpointDecision({
  passed, gap, radius = 0.2, attempt = 0, maxAttempts = 3, activeWalkPlan = false,
}) {
  if (passed) return "passed";
  if (activeWalkPlan) return "wait";
  if (gap !== undefined && gap <= Math.max(radius, 0.06)) return "wait";
  return attempt < maxAttempts ? "redispatch" : "fail";
}

export function arrivalBeforeDeath(trace, arrivalTol) {
  for (const { gap, hp, escortAction } of trace) {
    if (hp <= 0) return false;
    if (escortAction !== "backtrack" && escortAction !== "circle" && escortAction !== "wait" &&
        gap <= arrivalTol && hp > 0) return true;
  }
  return false;
}

export async function boundedPromise(promise, timeoutMs) {
  let timer;
  try {
    return await Promise.race([
      promise,
      new Promise((resolve) => { timer = setTimeout(resolve, timeoutMs); }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

export function supplyThresholdMet(hp, medkit, guardZone = false) {
  return hp > 0 && hp < (medkit ? (guardZone ? 50 : 35) : 45);
}

export function exposedInteractSupplyDue({ hp, medkit, exposed, telegraph }) {
  return Boolean((exposed || telegraph) && supplyThresholdMet(hp, medkit, true));
}

export function postFieldCoverDecision({ hp, exposed, telegraph, coverPoint, atCover, supplyAvailable }) {
  if (hp <= 0) return "dead";
  if ((exposed || telegraph) && coverPoint && !atCover) return "cover";
  if (!coverPoint && hp < 50 && supplyAvailable) return "supply";
  return "continue";
}

export function arrivalInteractDecision(expected, prompt, elapsed, mode = "playing") {
  if (!expected || mode !== "playing") return "fallback";
  if (expected.promptTitles.includes(prompt.trim().replace(/^E\s+/, ""))) return "fire";
  return elapsed < 0.5 ? "wait" : "fallback";
}

export function arrivalInteractRetryDecision({
  attempt, maxAttempts = 3, mode, matched, hp, exposed, telegraph,
}) {
  if (mode === "dead" || hp <= 0 || !matched) return "fail";
  if (attempt > maxAttempts) return exposed || telegraph || hp < 50 ? "cover" : "fail";
  return ["press", "dom", "reposition"][attempt - 1] ?? "fail";
}

export function cluePromptWaitDecision({ simTime, hp, mode, matched }, start, expected) {
  if (mode === "dead" || hp <= 0) return "dead";
  if (expected.includes(mode)) return "arrived";
  if (start.hp - hp >= 15 || simTime - start.simTime >= 2) return "watchdog";
  return matched && mode === "playing" ? "matched" : false;
}

export function pageSupplyDue({ mode, player, stats, profile, enemies }) {
  const item = profile?.equipment?.item;
  const threatened = enemies?.some((enemy) =>
    enemy.hp > 0 && (enemy.shotLineClear === true || enemy.windup > 0));
  const threshold = threatened ? (item === "medkit" ? 50 : 45) : 35;
  return mode === "playing" && player?.hp < threshold && stats?.itemsUsed === 0 &&
    profile?.inventory?.medkit > 0 && (item == null || item === "medkit");
}

export function controllerHeartbeatDue(lastTickWallMs, nowMs, active) {
  return Boolean(active) && Number.isFinite(lastTickWallMs) &&
    Number.isFinite(nowMs) && nowMs - lastTickWallMs > 500;
}

export function pageTraceStalled(previous, current) {
  return Number.isFinite(previous?.simTime) && Number.isFinite(current?.simTime) &&
    Number.isFinite(previous?.ticks) && Number.isFinite(current?.ticks) &&
    current.ticks === previous.ticks && current.simTime - previous.simTime >= 2;
}

export function keyboardKeysForVector(dx, dz, camera, sectorOffset = 0) {
  if (dx === 0 && dz === 0) return [];
  const a = Math.PI / 4 + (camera * Math.PI) / 2;
  const x = dx * Math.cos(a) - dz * Math.sin(a);
  const z = dx * Math.sin(a) + dz * Math.cos(a);
  const sector = ((Math.round(Math.atan2(z, x) / (Math.PI / 4)) + sectorOffset) % 8 + 8) % 8;
  const sx = Math.round(Math.cos((sector * Math.PI) / 4));
  const sz = Math.round(Math.sin((sector * Math.PI) / 4));
  return [
    ...(sx ? [sx > 0 ? "ArrowRight" : "ArrowLeft"] : []),
    ...(sz ? [sz > 0 ? "ArrowDown" : "ArrowUp"] : []),
  ];
}

export function keyboardCalibrationDecision({ desired, observed, gapBefore, gapAfter }) {
  const displacement = Math.hypot(observed.dx, observed.dz);
  const desiredLength = Math.hypot(desired.dx, desired.dz);
  const progress = desiredLength
    ? (observed.dx * desired.dx + observed.dz * desired.dz) / desiredLength
    : 0;
  if (displacement < 0.05)
    return { decision: "no-displacement", sectorOffsetDelta: 0, progress, displacement, angleError: 0 };
  const angle = Math.atan2(desired.dz, desired.dx) - Math.atan2(observed.dz, observed.dx);
  const angleError = Math.atan2(Math.sin(angle), Math.cos(angle));
  const sectorOffsetDelta = Math.round(angleError / (Math.PI / 4)) || 0;
  const decision = sectorOffsetDelta === 0 && progress > 0 &&
    (gapAfter === undefined || gapAfter <= gapBefore + 0.05) ? "calibrated" : "recalibrate";
  return { decision, sectorOffsetDelta, progress, displacement, angleError };
}

export function captureReadinessDecision(surface) {
  if (!surface) return "status-timeout";
  if (surface.mode !== "playing" && surface.mode !== "town-walk") return "mode";
  if (!surface.canvasVisible) return "canvas-hidden";
  if (!surface.padVisible || !surface.point) return "pad-hidden";
  if (!surface.padHit) return "pad-obstructed";
  return "ready";
}

export function capturePrewarmDecision(status) {
  if (!status || status.stopReason === "missing") return "install";
  if (status.pointerId != null) return "confirmed";
  return Number.isFinite(status.ticks) ? "press" : "install";
}

export function captureVerificationDecision({ status, surface, mode } = {}) {
  const pointerId = status?.pointerId ?? surface?.pointerId ?? null;
  const effectiveMode = surface?.mode ?? mode ?? null;
  const captured = pointerId != null &&
    (effectiveMode === "playing" || effectiveMode === "town-walk");
  if (captured) return { captured, pointerId, mode: effectiveMode, reason: "captured" };
  const arriving = status?.arrived || status?.arrivalPending ||
    arrivalLatchAccepted(status?.arrivalLatch);
  if (arriving) return { captured, pointerId, mode: effectiveMode, reason: "arrival" };
  if (!status && !surface)
    return { captured, pointerId, mode: effectiveMode, reason: "status-timeout" };
  return { captured, pointerId, mode: effectiveMode, reason: "unconfirmed" };
}

export function keyboardBurstMs(gap, msPerMeter = 45, maxMs = 120) {
  if (!Number.isFinite(gap) || gap <= 0) return 8;
  const rate = Number.isFinite(msPerMeter) && msPerMeter > 0 ? msPerMeter : 45;
  const cap = Number.isFinite(maxMs) && maxMs > 0 ? maxMs : 120;
  return Math.max(8, Math.min(cap, gap * rate * 0.8));
}

export function keyboardBurstEscalation(burst, refocused = false) {
  if (!Number.isFinite(burst?.simDelta) || !Number.isFinite(burst.displacement) ||
      !Number.isFinite(burst.after?.x) || !Number.isFinite(burst.after?.z))
    return "page-burst-unavailable";
  if (burst.stalled) return "page-burst-stalled";
  if (burst.simDelta <= 0.001 || !(burst.frames > 0)) return "page-burst-no-tick";
  if (refocused && burst.displacement < 0.05) return "page-burst-no-displacement";
  return null;
}

export function keyboardAssistAbortDecision({ ack, hp, previousHp, displacement }) {
  if (ack?.installed === false && ack.captured === false && ack.active !== true) return "uncaptured";
  if (displacement < 0.05 && (hp < 35 || hp < previousHp)) return "exposure";
  return null;
}

export function updateKeyboardMsPerMeter(current, displacement, heldMs) {
  const fallback = Number.isFinite(current) && current > 0 ? current : 45;
  if (!Number.isFinite(displacement) || displacement <= 0 ||
      !Number.isFinite(heldMs) || heldMs <= 0) return fallback;
  const observed = heldMs / displacement;
  if (!Number.isFinite(observed) || observed <= 0) return fallback;
  return Math.max(8, Math.min(200, observed));
}

export function keyboardWaypointObservation(state, { segment, gap, simTime, crossTrack } = {}) {
  const safeGap = Number.isFinite(gap) ? gap : Infinity;
  const safeSegment = Number.isFinite(segment) ? segment : 0;
  const safeSim = Number.isFinite(simTime) ? simTime : 0;
  if (Number.isFinite(crossTrack) && crossTrack > 3) {
    return {
      decision: "recalibrate",
      state: state ?? { segment: safeSegment, bestGap: safeGap, regressions: 0, lastImprovementSim: safeSim },
    };
  }
  if (!state || safeSegment > state.segment) {
    return {
      decision: state ? "advance" : "progress",
      state: { segment: safeSegment, bestGap: safeGap, regressions: 0, lastImprovementSim: safeSim },
    };
  }
  if (safeGap < state.bestGap - 0.015) {
    return {
      decision: "progress",
      state: { segment: safeSegment, bestGap: safeGap, regressions: 0, lastImprovementSim: safeSim },
    };
  }
  if (safeGap > state.bestGap + 0.5) {
    const regressions = (state.regressions ?? 0) + 1;
    return {
      decision: regressions >= 2 ? "oscillation" : "regress",
      state: { ...state, segment: safeSegment, regressions },
    };
  }
  if (safeSim - (state.lastImprovementSim ?? safeSim) >= 2) {
    return { decision: "stall", state: { ...state, segment: safeSegment } };
  }
  return { decision: "hold", state: { ...state, segment: safeSegment } };
}

export function captureFailureDue(ackCaptured, pointerId) {
  return ackCaptured === false && pointerId == null;
}

export function ackLatencyFailureDue(commandedAtSim, simTime, ackArrived) {
  return !ackArrived && Number.isFinite(commandedAtSim) && Number.isFinite(simTime) &&
    simTime - commandedAtSim >= 2;
}

// B5dz: use the B5db inspect threshold of hp < 25. A gap over 10 m
// separates cover hops (radii up to 4 m) from B5dy mission legs (17.4 m
// or more, 23.4 m on walk 60). Only interaction walks supply
// expectInteraction (open() legs and interact approaches); plain go() and
// onward legs stay out of the gate, including B5dy walks 37–55, which
// survived exposed at a steady hp 28 with no supply.
export function openWalkRefusalDecision({ hp, healingAvailable, exposed, gap, expectInteraction }) {
  if (!expectInteraction) return null;
  if (!Number.isFinite(hp) || hp <= 0 || hp >= 25) return null;
  if (healingAvailable || !exposed) return null;
  if (!Number.isFinite(gap) || gap <= 10) return null;
  return "refuse";
}

// B5dx: at critical hp the walk-command ack window is where guard shots
// land (B5dw walk 35: 25 hp in a 1.77 sim s window; walks 31/33 lost 18/24 hp
// in theirs, while hp was flat once moving after the ack). A guard windup
// locks its aim point at the player's position when the windup starts and
// the shot only hits if the player box is still on that line when it
// resolves (game.js updateEnemies), so a stationary player is hit and a
// moving player dodges. The driver therefore pre-arms keyboard movement
// while the ack is pending instead of standing on the locked aim point.
// The 25 hp threshold is the B5dj/B5dh critical-hp threshold.
export function ackWindowPrearmDecision({ hp } = {}) {
  return Number.isFinite(hp) && hp > 0 && hp <= 25 ? "prearm" : null;
}

export function ackWallLatencyDue(commandSentWallMs, nowMs, ackArrived, pressured = false, deadlineMs = 1500) {
  return !ackArrived && !pressured && Number.isFinite(commandSentWallMs) &&
    Number.isFinite(nowMs) && Number.isFinite(deadlineMs) && nowMs - commandSentWallMs >= deadlineMs;
}

export function keyboardAssistDecision({ ackOverdue, ackArrived, pressuredTicks, displacement }) {
  if (ackOverdue && !ackArrived) return "assist";
  if (ackArrived && (pressuredTicks > 0 || displacement > 0.05)) return "switch-back";
  return "none";
}

export function pressureWatchdogSuppressed(ackCaptured, pointerId, pressuredTicks) {
  return pressuredTicks > 0 && !captureFailureDue(ackCaptured, pointerId);
}

export function stuckDecision(anchor, player, simTime, pressure, recoveries) {
  if (pressure <= 0.5 || !anchor ||
      Math.hypot(player.x - anchor.x, player.z - anchor.z) >= 0.05 ||
      simTime - anchor.simTime < 2) return null;
  return recoveries < 3 ? "slide" : "exhausted";
}

export function slideDirection(path, segment) {
  const a = path[segment], b = path[segment + 1];
  if (!a || !b) return null;
  const dx = b.x - a.x, dz = b.z - a.z;
  const length = Math.hypot(dx, dz);
  return length > 0 ? { x: dx / length, z: dz / length } : null;
}

function finitePoint(point) {
  return Number.isFinite(point?.x) && Number.isFinite(point?.z);
}

export function recoverySteeringTarget(path, pos, minDistance = 1) {
  if (!Array.isArray(path) || !finitePoint(pos) ||
      !Number.isFinite(minDistance) || minDistance < 0) return null;
  const distance = (point) => finitePoint(point)
    ? Math.hypot(point.x - pos.x, point.z - pos.z) : 0;
  for (const point of path) {
    const gap = distance(point);
    if (Number.isFinite(gap) && gap > 0 && gap >= minDistance) return point;
  }
  const last = path.at(-1);
  const gap = distance(last);
  return Number.isFinite(gap) && gap > 0 ? last : null;
}

export function backtrackPoint(path, pos, distance = 2) {
  if (!Array.isArray(path) || !path.length || !path.every(finitePoint) ||
      !finitePoint(pos) || !Number.isFinite(distance) || distance < 0) return null;
  let remaining = Math.max(0, nearestPathPoint(path, pos).along - distance);
  if (!Number.isFinite(remaining)) return null;
  for (let i = 1; i < path.length && remaining > 0; i++) {
    const a = path[i - 1], b = path[i];
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    if (remaining <= length) {
      const fraction = remaining / length;
      return { x: a.x + (b.x - a.x) * fraction, z: a.z + (b.z - a.z) * fraction };
    }
    remaining -= length;
  }
  return { x: path[0].x, z: path[0].z };
}

export function recoveryInflationHalfExtent(stage) {
  return stage === 1 ? 1.4 : stage === 2 ? 1.9 : 0.9;
}

export function recoveryVerificationDecision(start, current) {
  const pending = { decision: "pending", displacement: 0, elapsed: 0, pressured: false };
  if (![start?.startedSim, current?.simTime, start?.startPressuredTicks,
    current?.pressuredTicks, start?.startPos?.x, start?.startPos?.z,
    current?.pos?.x, current?.pos?.z].every(Number.isFinite)) return pending;
  const elapsed = current.simTime - start.startedSim;
  const displacement = Math.hypot(current.pos.x - start.startPos.x, current.pos.z - start.startPos.z);
  if (!Number.isFinite(elapsed) || elapsed < 0 || !Number.isFinite(displacement) ||
      start.startPressuredTicks < 0 || current.pressuredTicks < start.startPressuredTicks)
    return pending;
  const pressured = current.pressuredTicks > start.startPressuredTicks;
  let decision = "pending";
  if (displacement > 0.3) decision = "verified";
  else if (elapsed >= 1 && !pressured) decision = "pressure-missing";
  else if (elapsed >= 2) decision = "no-displacement";
  return { decision, displacement, elapsed, pressured };
}

export function pressureWatchdogDue(commandedAtSim, simTime, pressuredTicks) {
  return Number.isFinite(commandedAtSim) && Number.isFinite(simTime) &&
    pressuredTicks === 0 && simTime - commandedAtSim >= 1.5;
}

export function shouldFallbackPageSteering({
  monitorCycles,
  displacement,
  pageTicks,
  pointerId,
}) {
  // A captured pointer gets at least one tick to move. A missing trusted
  // pointer can never steer, even if the interval has yet to run.
  return (
    monitorCycles >= 3 &&
    displacement < 0.05 &&
    (pageTicks > 0 || pointerId == null)
  );
}

export class WaypointProgress {
  observe(gap, sim, { suspended = false } = {}) {
    if (this.bestGap === undefined || this.bestGap - gap >= 0.015) {
      this.bestGap = gap;
      this.lastImprovementSim = sim;
    }
    if (suspended || this.suspended) this.lastImprovementSim = sim;
    this.suspended = suspended;
    return !suspended && sim - this.lastImprovementSim >= 2;
  }
}

export function canReplanWalk(replans) {
  return replans < 2;
}

export function canIntervene(simTime, installedAtSim, lastInterventionSim = -Infinity) {
  return simTime - installedAtSim >= 2 && simTime - lastInterventionSim >= 2;
}

export const INTERACT_APPROACH_MARGIN = 0.3;

export function interactionApproachRadius(interactionRadius = 1.6) {
  return Math.max(0.06, interactionRadius - INTERACT_APPROACH_MARGIN);
}

export function interactApproachDecision({
  matched, anchorGap, targetGap, radius = 0.05, interactionRadius = 1.6,
}) {
  if (anchorGap > Math.max(radius, 0.06) || targetGap > interactionRadius) return "approach";
  return matched ? "press" : "wait";
}

export function arrivalSupplyDue({ hp, medkit, itemsUsed, allowSupply }) {
  return allowSupply === true && hp > 0 && hp < 50 && medkit > 0 && itemsUsed === 0;
}

export function interactionWaitDecision(
  expected, d, referenceHp,
  { allowSupply = true, exposed, telegraph, coverAvailable, watchdogState, startSimTime } = {},
) {
  if (d.mode === "dead" || d.player?.hp <= 0) return "dead";
  if (expected.includes(d.mode)) return d.mode;
  const drop = referenceHp - d.player?.hp;
  if (d.challenge?.activeSeconds - startSimTime >= 3 || drop >= 15 ||
      (drop >= 10 && (exposed || telegraph) && (coverAvailable || watchdogState)))
    return "watchdog";
  if (allowSupply && d.mode === "playing" && d.player?.hp < 35 && d.stats?.itemsUsed === 0)
    return "supply";
  return drop >= 10 ? "hp-drop" : false;
}

export function interactionRetreatDecision({ mode, hp, pos, simTime }, runtime, config) {
  if (mode === "dead" || hp <= 0) return "dead";
  if (config.expected.includes(mode)) return mode;
  if (simTime - runtime.startedSim >= 30) return "timeout";
  const gap = (point) => Math.hypot(pos.x - point.x, pos.z - point.z);
  if (runtime.phase === "retreat") {
    if (gap(config.coverPoint) <= 0.06) return "steer-anchor";
    return !runtime.steered && "steer-cover";
  }
  if (gap(config.anchor) <= Math.max(config.radius, 0.06)) return "returned";
  return !runtime.steered && "steer-anchor";
}

export function canRetryInteraction(attempt) {
  return attempt < 3;
}

export function overlayClickDecision(attempt, result) {
  if (attempt > 3) return "fail";
  if (result?.clicked) return "clicked";
  return attempt < 3 ? "retry" : "fallback";
}

export function overlayWaitDecision(
  { visible, enabled, overlayVisible = true, modeMatches = true }, d, referenceHp,
) {
  if (d.mode === "dead" || d.player?.hp <= 0) return "dead";
  if (referenceHp - d.player?.hp >= 15) return "watchdog";
  return visible && enabled && overlayVisible && modeMatches ? "ready" : false;
}

export function shouldPauseForDamage(referenceHp, hp, replans) {
  return canReplanWalk(replans) && referenceHp - hp >= 20;
}

export function telegraphCoverDue(enemies = [], {
  guardZone = false, alreadyRouted = false, gap, hp, referenceHp, pending = false,
} = {}) {
  if (gap < 1 && !(referenceHp - hp >= 15)) return false;
  return !guardZone && !alreadyRouted && (pending || enemies.some((enemy) =>
    enemy.state === "telegraph" && enemy.windup > 0 &&
    enemy.shotLineClear === true && (enemy.hp ?? 1) > 0));
}

export function enemyTelegraphsClear(enemies = []) {
  // An active enemy windup locks onto the player in the game diagnostics.
  return !enemies.some((enemy) => enemy.state === "telegraph" && enemy.windup > 0);
}

export function coverExposure(enemies) {
  return !Array.isArray(enemies) ||
    enemies.some((enemy) => enemy?.shotLineClear !== false);
}

export function canHoldCoverPause({ simTime, hp, exposed }, start) {
  return !exposed && hp > 0 &&
    (!start || (hp >= start.hp && simTime < start.simTime + 5));
}

function shotSegmentBlocked(from, to, colliders) {
  for (const box of colliders ?? []) {
    if (!box?.min || !box?.max) continue;
    // Enemy shots travel at chest height; only colliders spanning it block.
    if (box.min.y > 1.35 || box.max.y < 1.35) continue;
    let lo = 0,
      hi = 1,
      intersects = true;
    for (const k of ["x", "z"]) {
      const delta = to[k] - from[k];
      if (Math.abs(delta) < 1e-9) {
        if (from[k] <= box.min[k] || from[k] >= box.max[k]) {
          intersects = false;
          break;
        }
      } else {
        let near = (box.min[k] - from[k]) / delta,
          far = (box.max[k] - from[k]) / delta;
        if (near > far) [near, far] = [far, near];
        lo = Math.max(lo, near);
        hi = Math.min(hi, far);
        if (lo >= hi) {
          intersects = false;
          break;
        }
      }
    }
    if (intersects && lo < hi && hi > 0 && lo < 1) return true;
  }
  return false;
}

// Snapshot shot lines end at the current player position. Check for nearby
// enemies with an open line and sample their visibility along the planned path.
export function coverRouteDecision(path, enemies = [], colliders) {
  const threats = enemies.filter((enemy) =>
    enemy.shotLineClear === true && (enemy.hp ?? 1) > 0 &&
    nearestPathPoint(path, enemy).distance <= 18);
  const exposure = (route) => {
    let previous = route[0];
    let exposedDistance = 0;
    for (const point of subdividePath(route)) {
      if (threats.some((enemy) => !shotSegmentBlocked(enemy, point, colliders)))
        exposedDistance += Math.hypot(point.x - previous.x, point.z - previous.z);
      previous = point;
    }
    return exposedDistance;
  };
  const exposedDistance = exposure(path);
  return {
    useCover: exposedDistance > 0,
    reason: exposedDistance > 0 ? "shot-line-crossing" : "clear-path",
    threats,
    exposedDistance,
    exposure,
  };
}

export function preferCoverRoute(exposure, bestExposure, { hp, supplyAvailable }) {
  const critical = hp > 0 && hp < 25 && !supplyAvailable;
  return critical ? exposure < bestExposure : exposure + 0.25 < bestExposure;
}

// Route points whose shot line from every enemy is blocked by a collider.
// The page controller steers to the nearest one on a damage trigger instead
// of waiting for a monitor round trip to replan.
export function coverWaypoints(route, enemies, colliders) {
  if (!Array.isArray(route) || !Array.isArray(enemies) || !enemies.length)
    return [];
  const points = [];
  route.forEach((point, routeIndex) => {
    const covered = enemies.every((enemy) =>
      Number.isFinite(enemy?.x) && Number.isFinite(enemy?.z) &&
      shotSegmentBlocked(enemy, point, colliders));
    if (covered) points.push({ x: point.x, z: point.z, routeIndex });
  });
  return points;
}

export function nearbyCoverWaypoints(player, enemies, colliders) {
  const candidates = [player];
  for (const radius of [0.75, 1.5, 2.5, 4]) {
    for (let i = 0; i < 16; i++) {
      const angle = i * Math.PI / 8;
      candidates.push({
        x: player.x + radius * Math.cos(angle),
        z: player.z + radius * Math.sin(angle),
      });
    }
  }
  return coverWaypoints(candidates, enemies, colliders);
}

export function interactionCoverReachable(player, to, colliders) {
  return tacticalSegmentClear({
    from: player, to, colliders, radius: player.handsOccupied ? 0.8 : 0.45,
    bounds: 22.5,
  });
}

export function interactionCoverPoint(player, target, enemies, colliders, nearest = false) {
  const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const cost = (point) => distance(player, point) + (nearest ? 0 : distance(point, target));
  const covered = nearbyCoverWaypoints(player, enemies, colliders);
  covered.sort((a, b) => cost(a) - cost(b));
  const point = covered.find((to) => interactionCoverReachable(player, to, colliders));
  return point ? { x: point.x, z: point.z } : null;
}

export class WalkTrace {
  rows = [];

  append(walkId, samples) {
    for (const sample of samples)
      this.rows.push({
        ...sample,
        walkId,
        pos: sample.pos ?? { x: sample.x, z: sample.z },
      });
    if (this.rows.length > 2000)
      this.rows.splice(0, this.rows.length - 2000);
  }
}
