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

export function pollAwarePressure(gap, pushing, pollSeconds) {
  return Math.min(
    stickPressure(gap, pushing),
    gap / (5 * Math.max(0.12, pollSeconds || 0)),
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
