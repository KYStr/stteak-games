import test from "node:test";
import assert from "node:assert/strict";
import { decideCombatAction, flankCandidates } from "./combat-driver.mjs";

const viable = {
  targetAlive: true,
  ammo: 5,
  reserve: 10,
  lineClear: true,
  noDamageBursts: 0,
  distance: 4,
};
const decisions = [
  ["flanks when the shot line is blocked", { lineClear: false }, "flank"],
  [
    "flanks after two accepted bursts without damage",
    { noDamageBursts: 2 },
    "flank",
  ],
  [
    "fires with a clear line and one ineffective burst",
    { noDamageBursts: 1 },
    "fire",
  ],
  ["reloads an empty magazine with reserve", { ammo: 0 }, "reload"],
  ["fires the remaining rounds with no reserve", { reserve: 0 }, "fire"],
  [
    "fails when magazine and reserve are empty",
    { ammo: 0, reserve: 0 },
    "fail-empty",
  ],
  [
    "skips dead targets even when blocked and empty",
    { targetAlive: false, lineClear: false, ammo: 0, reserve: 0 },
    "skip-dead",
  ],
];
for (const [name, state, expected] of decisions) {
  test(name, () =>
    assert.equal(decideCombatAction({ ...viable, ...state }), expected),
  );
}

test("flank candidates are 3.2m from the target in open ground", () => {
  const points = flankCandidates({ x: 1, z: -1 }, []);
  assert.equal(points.length, 8);
  for (const { x, z } of points)
    assert.ok(Math.abs(Math.hypot(x - 1, z + 1) - 3.2) < 1e-9);
});

test("flank candidates clamp to route bounds and reject player clearance overlaps", () => {
  const target = { x: 22, z: 0 };
  const box = { min: { x: 22.65, z: -0.1 }, max: { x: 23, z: 0.1 } };
  const uncluttered = flankCandidates(target, []);
  assert.equal(uncluttered[0].x, 22.5);
  const points = flankCandidates(target, [box]);
  assert.ok(
    points.every(({ x, z }) => Math.abs(x) <= 22.5 && Math.abs(z) <= 22.5),
  );
  assert.deepEqual(points, uncluttered.slice(1));
});
