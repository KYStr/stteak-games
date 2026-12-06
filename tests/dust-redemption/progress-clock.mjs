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
