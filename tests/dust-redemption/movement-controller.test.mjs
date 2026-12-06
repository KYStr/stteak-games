import test from "node:test";
import assert from "node:assert/strict";
import { stickPressure, WaypointProgress } from "./progress-clock.mjs";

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
