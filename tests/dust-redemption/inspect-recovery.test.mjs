import assert from "node:assert/strict";
import test from "node:test";
import { inspect } from "./campaign.mjs";
import { fieldStepReadyFrame, interactionStateFrame, overlayClickFrame, overlayWaitFrame } from "./driver.mjs";
import {
  anchorGap,
  approachInspectAnchor,
  inspectRecovery,
  inspectRepositionDecision,
  inspectRingPoints,
  needsInspectReposition,
  SAFE_INSPECT_GAP,
} from "./inspect-recovery.mjs";

const anchor = { x: -13, z: 11 };
const b5coPlayer = { x: -14.544, z: 9.617 };
const distanceRefusal = "角色距離太遠；返回現場走近零件。";
const viewRefusal = "目前看見的是背面；轉動物件或操作視角，讓刻記朝向鏡頭。";

test("critical exposed inspections only attempt in place within the interaction radius", () => {
  const critical = { hp: 11, healingAvailable: false, exposed: true };
  for (const gap of [1.34, 1.6]) {
    assert.equal(inspectRepositionDecision({ ...critical, gap }), "inspect-in-place");
  }
  assert.equal(inspectRepositionDecision({ ...critical, gap: 2.07 }), "refuse");
  for (const safe of [{ hp: 25 }, { hp: 44 }, { healingAvailable: true }, { exposed: false }]) {
    assert.equal(inspectRepositionDecision({ ...critical, ...safe, gap: 2.07 }), "reposition");
  }
});

function waterReservePage(gap, { refusal = "", telegraph = false } = {}) {
  const actions = [];
  const id = "water-reserve";
  const step = "inspect-reserve";
  const state = {
    player: { hp: 11, x: -10 + gap, z: 5 },
    stats: { itemsUsed: 1 },
    profile: { inventory: { medkit: 1 }, equipment: { item: "medkit" } },
    fieldEffects: { healCharges: 0 },
    enemies: [{ hp: 100, shotLineClear: !telegraph, windup: telegraph ? 0.5 : 0 }],
    field: { active: id, tasks: [{ id, position: { x: -10, z: 5 } }], state: { progress: {} } },
  };
  const page = {
    async evaluate(frame, args) {
      if (frame === interactionStateFrame) return { mode: "field", hp: state.player.hp };
      if (frame === overlayClickFrame) {
        const action = args.selector.match(/data-action="([^"]+)"/)?.[1];
        assert.ok(["field-focus", "field-inspect"].includes(action), `Unexpected action ${action}`);
        actions.push(action);
        if (action === "field-inspect" && !refusal) state.field.state.progress[id] = [step];
        return { clicked: true };
      }
      assert.equal(frame.toString(), "() => dustDiagnostics()");
      return structuredClone(state);
    },
    async waitForFunction(frame) {
      assert.ok([overlayWaitFrame, fieldStepReadyFrame].includes(frame));
      return { jsonValue: async () => "ready", dispose: async () => {} };
    },
    locator(selector) {
      if (selector === "#overlay .field-message") return { allTextContents: async () => [refusal] };
      assert.equal(selector, "#overlay");
      return { innerText: async () => "決定維修槽的最後一桶" };
    },
  };
  return { page, step, actions };
}

test("B5da water-reserve replay inspects in place with the medkit already spent", async () => {
  const { page, step, actions } = waterReservePage(1.34);
  await inspect(page, step);
  assert.deepEqual(actions, ["field-focus", "field-inspect"]);
});

test("inspect beyond interaction range fails without closing the field panel or walking", async () => {
  const { page, step, actions } = waterReservePage(2.07, { telegraph: true });
  await assert.rejects(inspect(page, step), /could not walk closer to the task anchor/);
  assert.deepEqual(actions, []);
});

test("a distance refusal during a critical exposed inspect stops without repositioning", async () => {
  const { page, step, actions } = waterReservePage(1.34, { refusal: distanceRefusal });
  await assert.rejects(inspect(page, step), new RegExp(distanceRefusal));
  assert.deepEqual(actions, ["field-focus", "field-inspect"]);
});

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
