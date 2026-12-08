import assert from "node:assert/strict";
import test from "node:test";
import {
  anchorGap,
  approachInspectAnchor,
  inspectRecovery,
  inspectRingPoints,
  needsInspectReposition,
  SAFE_INSPECT_GAP,
} from "./inspect-recovery.mjs";

const anchor = { x: -13, z: 11 };
const b5coPlayer = { x: -14.544, z: 9.617 };
const distanceRefusal = "角色距離太遠；返回現場走近零件。";
const viewRefusal = "目前看見的是背面；轉動物件或操作視角，讓刻記朝向鏡頭。";

test("pre-inspect proximity catches the B5co gap and accepts a 1 m approach", () => {
  assert.equal(needsInspectReposition(b5coPlayer, anchor), true);
  assert.equal(needsInspectReposition({ x: -12, z: 11 }, anchor), false);
});

test("distance refusals retry within the three-attempt bound", () => {
  assert.deepEqual(
    [1, 2, 3].map((attempt) => inspectRecovery(distanceRefusal, attempt)),
    ["reposition", "reposition", "stop"],
  );
});

test("a distance refusal after a view rotation still gets a reposition", () => {
  assert.equal(inspectRecovery(viewRefusal, 1), "rotate");
  assert.equal(inspectRecovery(distanceRefusal, 2), "reposition");
  assert.equal(inspectRecovery(viewRefusal, 3), "stop");
  assert.equal(inspectRecovery("先完成前面的實體步驟。", 1), "stop");
});

test("a stationary walker advances to the next compass point", async () => {
  const points = inspectRingPoints(anchor, b5coPlayer);
  assert.equal(points.length, 8);
  assert.ok(points.every((point) => Math.abs(anchorGap(point, anchor) - 1) < 1e-12));
  assert.ok(points[0].x < anchor.x && points[0].z < anchor.z);
  assert.deepEqual(points[1], { x: -14, z: 11 });

  const targets = [];
  const reached = await approachInspectAnchor({
    anchor,
    player: b5coPlayer,
    walkTo: async (target) => {
      targets.push(target);
      return targets.length < 3 ? b5coPlayer : target;
    },
  });
  assert.equal(reached, true);
  assert.deepEqual(targets, [anchor, ...points.slice(0, 2)]);
});

test("a reposition with no displacement exhausts the ring and fails", async () => {
  const targets = [];
  const reached = await approachInspectAnchor({
    anchor,
    player: b5coPlayer,
    walkTo: async (target) => {
      targets.push(target);
      return b5coPlayer;
    },
  });
  assert.equal(reached, false);
  assert.deepEqual(targets, [anchor, ...inspectRingPoints(anchor, b5coPlayer)]);
});

test("the conservative mail-seal 3D bound clears 2.2 m at the safe gap", () => {
  const partDistanceBound = (gap) => Math.hypot(gap + 0.43, 0.58);
  assert.equal(SAFE_INSPECT_GAP, 1.3);
  assert.ok(partDistanceBound(SAFE_INSPECT_GAP) < 2.2);
  assert.ok(partDistanceBound(2.07) > 2.2);
});
