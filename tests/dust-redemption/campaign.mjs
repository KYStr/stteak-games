import { decideCombatAction, flankCandidates } from "./combat-driver.mjs";
import { completeOnward } from "./onward.mjs";
import {
  anchorGap,
  approachInspectAnchor,
  inspectRecovery,
  inspectRepositionDecision,
  needsInspectReposition,
  SAFE_INSPECT_GAP,
} from "./inspect-recovery.mjs";
import assert from "node:assert/strict";
import {
  walk,
  snapshot,
  action,
  mode,
  interact,
  interactionThreatEvidence,
  supplyTraceFields,
  useSupplyIfNeeded,
  coverHopIfExposed,
  planCoverHop,
  waitForFieldStep,
  waitForProgress,
  releaseSteeringMouse,
  traversalPassed,
  NoReachableRouteError,
} from "./driver.mjs";
import {
  exposedInteractSupplyDue,
  interactionApproachRadius,
  traversalCheckpointDecision,
} from "./progress-clock.mjs";
export async function completeMail(
  p,
  {
    combat = false,
    route = "siding",
    onCarry,
    relief,
    handoff = "mutual-aid",
    stopAfterProbe = false,
  } = {},
) {
  const sealPrompt = ["核對三缺口鉛封", "核驗藥品與收貨授權"];
  const switchPrompt = ["扳動道岔，決定出貨線"];
  const communicationPrompts = ["通訊接點：傳達／斷線", "通訊已斷：可恢復接點"];
  const walkAndInteract = async (target, id, modes, promptTitles, options = {}) => {
    await walk(p, target, { radius: options.walkRadius ?? options.radius, expectInteraction: {
      id, modes: Array.isArray(modes) ? modes : [modes], promptTitles,
    } });
    return interact(p, modes, options);
  };
  await walkAndInteract({ x: -16, z: 8 }, "mail-manifest", "clue", ["捐贈貨單"]);
  const receivingBoard = (await snapshot(p)).colliders.find(
    (b) => b.id === "clinic-receiving-board",
  );
  assert.ok(receivingBoard);
  const boardApproach = { x: receivingBoard.x, z: receivingBoard.min.z - 0.5 };
  await action(p, "back-playing");
  await walkAndInteract(boardApproach, "mail-seal", "field", sealPrompt, {
    target: boardApproach, radius: 0.05,
  });
  await action(p, "field-adjust", '[data-step="show-back"][data-delta="1"]');
  await action(p, "field-adjust", '[data-step="show-back"][data-delta="1"]');
  await inspect(p, "inspect-seal");
  assert.ok(
    (await snapshot(p)).missionFlow.status.evidence["consignment-backplate"],
    "medicine backplate acquired",
  );
  await captureWork(p, "medicine-seal");
  await action(p, "mission-observe", '[data-source="clinic-receiving-board"]');
  if (
    !(await snapshot(p)).missionFlow.status.evidence["clinic-receiving-board"]
  ) {
    const refusal = await p.locator("#overlay").innerText();
    assert.match(refusal, /西側|走近/, "physical receiving-board refusal");
    await action(p, "field-close");
    await walkAndInteract(boardApproach, "mail-seal", "field", sealPrompt, {
      target: boardApproach, radius: 0.05,
    });
    await action(
      p,
      "mission-observe",
      '[data-source="clinic-receiving-board"]',
    );
  }
  assert.ok(
    (await snapshot(p)).missionFlow.status.evidence["clinic-receiving-board"],
    await p.locator("#overlay").innerText(),
  );
  await action(p, "mission-verify", '[data-reason="cross-source-match"]');
  await action(p, "mission-allocate", `[data-choice="${handoff}"]`);
  await action(p, "field-choice", '[data-choice="three-notches"]');
  assert.deepEqual((await snapshot(p)).field.state.completed, ["mail-seal"]);
  await action(p, "field-close");
  console.log("Mail: medicine verified");
  if (combat) {
    await defeatGuards(p);
    await walkAndInteract({ x: -13, z: 12.2 }, "mail-reclaim", "parley",
      ["清場後接管同一箱藥的交付"], { radius: 0.1 });
    await action(p, "mission-reclaim");
    assert.equal(
      (await snapshot(p)).missionFlow.status.handoffMethod,
      "reclaimed",
    );
    await action(p, "mission-close");
  } else {
    const resolveTarget = async () => {
      const guard = (await snapshot(p)).enemies.find((e) => e.id === "mail-1");
      assert.ok(guard?.hp > 0, "mail-1 is alive for handoff negotiation");
      return { x: guard.x, z: guard.z + 1.6 };
    };
    await interact(p, "parley", {
      target: await resolveTarget(),
      resolveTarget,
      radius: 0.3,
      promptTitle: "向哨兵出示核證記錄與分藥提案",
      interactionId: "mail-1-negotiation",
      expectInteraction: {
        id: "mail-1-negotiation",
        modes: ["parley"],
        promptTitles: ["向哨兵出示核證記錄與分藥提案"],
      },
    });
    await action(p, "mission-accept");
    assert.equal((await snapshot(p)).missionFlow.status.handoffAccepted, true);
    console.log("Mail: handoff negotiated");
  }
  await walkAndInteract({ x: 16, z: 4 }, "mail-rations", "clue", ["空糧袋"]);
  await action(p, "back-playing");
  const switchTarget = { x: 6, z: 5 };
  const switchApproach = { x: 7.1, z: 5.4 };
  const switchMode = await walkAndInteract(switchTarget, "mail-switch-or-communication",
    ["parley", "field"], [...switchPrompt, ...communicationPrompts], {
      target: switchApproach, interactionTarget: switchTarget, radius: 0.05, walkRadius: 1.6,
    });
  if (switchMode === "parley") {
    if (!combat && handoff === "mutual-aid") await action(p, "mission-relay");
    await action(p, "mission-close");
    await walkAndInteract(switchApproach, "mail-switch", "field", switchPrompt, {
      target: switchApproach, radius: 0.05,
    });
  }
  await inspect(p, "inspect-track");
  await action(
    p,
    "field-adjust",
    `[data-step="throw-switch"][data-delta="${route === "siding" ? -1 : 1}"]`,
  );
  await action(p, "field-choice", `[data-choice="${route}"]`);
  await action(p, "field-close");
  if (
    !combat &&
    handoff === "mutual-aid" &&
    !(await snapshot(p)).missionFlow.status.promiseRelayed
  ) {
    await walkAndInteract(switchApproach, "mail-dispatch-line", ["parley", "field"],
      communicationPrompts, { radius: 0.05 });
    await action(p, "mission-relay");
    const relay = await snapshot(p);
    assert.equal(
      relay.missionFlow.status.promiseRelayed,
      true,
      await p.locator("#overlay").innerText(),
    );
    await action(p, relay.mode === "field" ? "field-close" : "mission-close");
  }
  if (
    !combat &&
    handoff === "clinic-direct" &&
    (await snapshot(p)).missionFlow.status.communicationConnected
  ) {
    await walkAndInteract(switchApproach, "mail-dispatch-line", ["parley", "field"],
      communicationPrompts, { radius: 0.05 });
    await action(p, "mission-disconnect");
    const cut = await snapshot(p);
    assert.equal(
      cut.missionFlow.status.communicationConnected,
      false,
      await p.locator("#overlay").innerText(),
    );
    await action(p, cut.mode === "field" ? "field-close" : "mission-close");
  }
  console.log(
    `Mail: route set; ${combat ? "reclaimed custody" : handoff === "mutual-aid" ? "accepted promise relayed" : "clinic-only allocation, communication cut"}`,
  );

  await walkAndInteract({ x: -15, z: -8 }, "mail-letter", "clue", ["未寄出的求醫信"]);
  await action(p, "back-playing");
  await walkAndInteract({ x: -13, z: 11 }, "mail-unload", "field", ["把藥箱移進卸貨安全區"]);
  await action(p, "field-step", '[data-step="take-crate"]');
  const traversal = (await snapshot(p)).field.traversal;
  assert.equal(traversal.type, "carry");
  if (onCarry) {
    await onCarry(p);
    if (stopAfterProbe) return;
  }
  for (let i = 0; i < traversal.route.length; i++) {
    const [x, z] = traversal.route[i],
      offset = traversal.offset || { x: 0, z: 0 },
      target = { x: x - offset.x, z: z - offset.z };
    let passed = false;
    for (let attempt = 0; attempt <= 3; attempt++) {
      await walk(p, target, 0.2);
      const state = await snapshot(p);
      const gap = Math.hypot(state.player.x - target.x, state.player.z - target.z);
      const decision = traversalCheckpointDecision({
        passed: traversalPassed(state, i),
        gap,
        radius: 0.2,
        attempt,
        activeWalkPlan: false,
      });
      if (decision === "passed") {
        passed = true;
        break;
      }
      if (decision === "wait") {
        try {
          await waitForProgress(
            p,
            traversalPassed,
            {
              args: i,
              label: `cargo checkpoint ${i + 1}`,
              simulationBudget: 2,
              wallWatchdog: 600000,
            },
          );
          passed = true;
          break;
        } catch (error) {
          if (attempt >= 3 || !/simulation budget exceeded/.test(error.message))
            throw error;
        }
      } else if (decision === "fail") {
        assert.fail(`cargo checkpoint ${i + 1}: walk cancelled before dispatch`);
      }
    }
    assert.ok(passed, `cargo checkpoint ${i + 1} passed`);
  }
  console.log("Mail: same crate carried through the open gate");
  await p.keyboard.press("KeyE");
  await action(p, "field-step", '[data-step="place-crate"]');
  await action(p, "field-choice", '[data-choice="secure-pallet"]');
  await action(p, "field-close");
  await p.keyboard.press("KeyE");
  await action(p, "mission-confirm");
  await completeOnward(p, relief);
  assert.equal((await snapshot(p)).secured, true);
  console.log("Mail: receipt secured");
  await walkAndInteract({ x: -12, z: 17 }, "mail-exit", "result", ["返回暮砂鎮"]);
}
import { MISSIONS } from "../../games/dust-redemption/content.js";
import { WATER_FLOW } from "../../games/dust-redemption/water-flow.js";
import { SIGNAL_FLOW } from "../../games/dust-redemption/signal-flow.js";
import { LEDGER_FLOW } from "../../games/dust-redemption/ledger-flow.js";
import { NIGHT_FLOW } from "../../games/dust-redemption/night-flow.js";
import { PACT_FLOW } from "../../games/dust-redemption/pact-flow.js";
export async function clues(p, order) {
  const d = await snapshot(p),
    m = MISSIONS.find((m) => m.id === d.mission);
  const ordered = order
    ? order.map((id) => m.clues.find((c) => c.id === id))
    : m.clues;
  for (const c of ordered) {
    if ((await snapshot(p)).clues.includes(c.id)) continue;
    const target = { x: c.position[0], z: c.position[1] };
    const expectInteraction = { id: c.id, modes: ["clue"], promptTitles: [c.title] };
    await walk(p, target, { expectInteraction });
    await interact(p, "clue", {
      target, radius: 0.05, promptTitle: c.title, interactionId: c.id, expectInteraction,
    });
    console.log("Evidence", c.id);
    await action(p, "back-playing");
  }
}
async function go(p, position, r = 0.4) {
  await walk(
    p,
    Array.isArray(position) ? { x: position[0], z: position[1] } : position,
    r,
  );
}
// Field task titles from expansion-content.js and runtime overrides.
export const FIELD_TASK_PROMPTS = new Map([
  ["water-bypass", ["把壓力導向修補旁通"]],
  ["water-allocation", ["轉動三個配水輪"]],
  ["water-reserve", ["決定維修槽的最後一桶"]],
  ["signal-earth", ["先接地，再接電源"]],
  ["signal-patch", ["接通兩段電報線", "核對這只信袋的完整名單"]],
]);

const SIGNAL_ROSTER_VIEWPOINT = { x: 11, z: 5 + SAFE_INSPECT_GAP };
const SIGNAL_PATCH_ARRIVAL_TOLERANCE = 0.06;

export async function open(
  p,
  id,
  position = id === "signal-patch" ? SIGNAL_ROSTER_VIEWPOINT : undefined,
  approachRadius = position ? 0.4 : 1.8,
) {
  console.log("Work", id);
  const { field } = await snapshot(p);
  const task = field.tasks.find((t) => t.id === id);
  const destination = position || task.position;
  const promptTitles = FIELD_TASK_PROMPTS.get(id);
  const walkTo = async (radius) => {
    if (!promptTitles) return go(p, destination, radius);
    const target = Array.isArray(destination) ? { x: destination[0], z: destination[1] } : destination;
    try {
      await walk(p, target, {
        radius,
        expectInteraction: {
          id, modes: ["field"], promptTitles,
          // Wait for the selected viewpoint before opening the patch panel.
          ...(id === "signal-patch" && { interactionRadius: SIGNAL_PATCH_ARRIVAL_TOLERANCE }),
        },
      });
    } catch (error) {
      if (!error.message?.startsWith("Page steering exhausted arrival interaction retries")) throw error;
    }
  };
  try {
    await walkTo(Math.min(approachRadius, interactionApproachRadius()));
  } catch (error) {
    if (!(error instanceof NoReachableRouteError)) throw error;
    await walkTo(approachRadius);
  }
  const d = await snapshot(p);
  const guardDue = exposedInteractSupplyDue({
    hp: d.player.hp,
    medkit: d.profile?.equipment?.item === "medkit",
    ...interactionThreatEvidence(d.enemies),
  });
  await useSupplyIfNeeded(p, guardDue, d);
  // Both patch viewpoints are within the signal field's 2.3 m gate.
  // The waypoint arrival radius only controls walking to the viewpoint.
  const pressRange = id === "signal-patch"
    ? { radius: 2, interactionRadius: 2 }
    : { radius: approachRadius };
  await interact(p, "field", { target: task.position, interactionId: id, ...pressRange });
  assert.equal((await snapshot(p)).field.active, id);
  await captureWork(p, id);
}
function inspectRepositionGate(state, id, anchor, phase) {
  const supplies = supplyTraceFields(state);
  const threat = interactionThreatEvidence(state.enemies);
  const gap = anchorGap(state.player, anchor);
  const hp = state.player.hp;
  const healingAvailable = (supplies.itemsUsed === 0 && supplies.medkit > 0) || supplies.healCharges > 0;
  const decision = inspectRepositionDecision({
    hp, healingAvailable, exposed: threat.exposed || threat.telegraph, gap,
  });
  if (decision !== "reposition") {
    console.log("Inspect reposition", JSON.stringify({
      id, phase, decision, simTime: state.challenge?.activeSeconds, hp, gap, supplies, ...threat,
    }));
  }
  return decision;
}

async function repositionForInspect(p, id, anchor) {
  if (inspectRepositionGate(await snapshot(p), id, anchor, "before-close") !== "reposition") return false;
  await close(p);
  const state = await snapshot(p);
  if (inspectRepositionGate(state, id, anchor, "before-walk") !== "reposition") return false;
  const reached = await approachInspectAnchor({
    anchor,
    player: state.player,
    walkTo: async (target, radius) => {
      try {
        await walk(p, target, radius);
      } catch (error) {
        if (
          !(error instanceof NoReachableRouteError) &&
          !error.message.startsWith("Native movement stalled after replanning:")
        ) throw error;
      }
      return (await snapshot(p)).player;
    },
  });
  if (!reached) return false;
  await p.keyboard.press("KeyE");
  await mode(p, "field");
  assert.equal((await snapshot(p)).field.active, id, "Reopened inspection task");
  return true;
}

export async function inspect(p, step) {
  const selector = `[data-step="${step}"]`;
  let state = await snapshot(p);
  const id = state.field.active;
  const anchor = state.field.tasks.find((task) => task.id === id).position;
  let refusal = "";
  let rotateView = false;
  let canInspect = true;

  // The roster was read successfully from this viewpoint in B5e9, including
  // the native arrival offset. A distance refusal still takes the recovery path.
  const atRosterViewpoint = id === "signal-patch" && step === "inspect-full-roster" &&
    anchorGap(state.player, SIGNAL_ROSTER_VIEWPOINT) <= SIGNAL_PATCH_ARRIVAL_TOLERANCE;
  if (!atRosterViewpoint && needsInspectReposition(state.player, anchor)) {
    const decision = inspectRepositionGate(state, id, anchor, "initial");
    canInspect = decision !== "refuse";
    if (decision === "reposition") canInspect = await repositionForInspect(p, id, anchor);
  }

  for (let attempt = 1; canInspect; attempt++) {
    await action(p, "field-focus", selector);
    // Focusing resets the view angle, including after a distance reposition.
    if (rotateView) {
      for (let i = 0; i < 4; i++)
        await action(p, "field-view", '[data-delta="1"]');
    }
    await waitForFieldStep(p, step);
    await action(p, "field-inspect", selector);
    state = await snapshot(p);
    if (state.field.state.progress[id]?.includes(step)) return;

    const messages = await p.locator("#overlay .field-message").allTextContents();
    refusal = messages[0] ?? "";
    const recovery = inspectRecovery(refusal, attempt);
    if (recovery === "stop") break;
    if (recovery === "reposition") {
      if (inspectRepositionGate(await snapshot(p), id, anchor, "recovery") !== "reposition") break;
      canInspect = await repositionForInspect(p, id, anchor);
    } else {
      rotateView = !rotateView;
    }
  }

  const reason = canInspect ? "" : " (could not walk closer to the task anchor)";
  assert.fail(
    `Inspection ${step} refused${reason}: ${refusal || await p.locator("#overlay").innerText()}\n${JSON.stringify((await snapshot(p)).field)}`,
  );
}

async function adjust(p, step, n = 1) {
  for (let i = 0; i < Math.abs(n); i++)
    await action(
      p,
      "field-adjust",
      `[data-step="${step}"][data-delta="${Math.sign(n)}"]`,
    );
}
async function choose(p, id) {
  console.log("Choice", id);
  await action(p, "field-choice", `[data-choice="${id}"]`);
}
async function done(p, id) {
  assert.ok(
    (await snapshot(p)).field.state.completed.includes(id),
    `${id} failed: ${await p.locator("#overlay").innerText()}`,
  );
}
async function close(p) {
  await action(p, "field-close");
  await mode(p, "playing");
}
async function extract(p, onwardChoice) {
  await completeOnward(p, onwardChoice);
  const d = await snapshot(p),
    m = MISSIONS.find((m) => m.id === d.mission);
  assert.equal(d.secured, true);
  await go(p, m.exit);
  await p.keyboard.press("KeyE");
  if (m.choice) {
    await mode(p, "extraction");
    await action(p, "commit", `[data-id="${m.choice.options[0].id}"]`);
  }
  await mode(p, "result");
}
export async function completeWater(p, route = "retain-bypass") {
  await clues(p);
  await open(p, "water-bypass");
  await inspect(p, "trace-pipe");
  await adjust(p, "turn-bypass", 1);
  await action(p, "water-pressure");
  const plannedCover = planCoverHop(await snapshot(p));
  await choose(p, "bypass-downstream");
  await done(p, "water-bypass");
  await close(p);
  await coverHopIfExposed(p, plannedCover);
  await open(p, "water-allocation");
  await adjust(p, "set-clinic", 2);
  await adjust(p, "set-homes", 2);
  await adjust(p, "set-mine", 1);
  await choose(p, "two-two-one");
  await done(p, "water-allocation");
  await action(p, "water-routing", `[data-choice="${route}"]`);
  const f = WATER_FLOW["broken-water"],
    choice = f.decision.choices[route];
  // An incorrect live wheel invalidates measurement and can be corrected without consuming water.
  await action(p, "water-diverter", `[data-value="${choice.diverter}"]`);
  await action(p, "water-wheel", '[data-valve=mine][data-delta="-1"]');
  await action(p, "water-measure");
  assert.equal((await snapshot(p)).waterFlow.status.flowValid, false);
  await action(p, "water-wheel", '[data-valve=mine][data-delta="1"]');
  await action(p, "water-measure");
  assert.equal((await snapshot(p)).waterFlow.status.flowValid, true);
  await action(p, "water-guarantee");
  await close(p);
  await open(p, "water-reserve");
  await inspect(p, "inspect-reserve");
  await adjust(p, "turn-spout", -1);
  await choose(p, "keep-first-aid");
  await done(p, "water-reserve");
  await close(p);
  await go(p, f.recipients[choice.recipientId].position);
  await p.keyboard.press("KeyE");
  await action(p, "water-confirm");
  assert.ok((await snapshot(p)).waterFlow.status.receipt);
  await extract(
    p,
    route === "civilian-boost" ? "household-priority" : undefined,
  );
}
export async function completeSignal(p, channel = "ceasefire-line") {
  await clues(p);
  await open(p, "signal-earth");
  assert.match(await p.locator(".field-value").first().innerText(), /電池端子/);
  await action(p, "field-seat", "[data-step=earth-connected]");
  assert.equal((await snapshot(p)).field.state.completed.length, 0);
  await adjust(p, "earth-connected", 1);
  assert.match(await p.locator(".field-value").first().innerText(), /接地端子/);
  await action(p, "field-seat", "[data-step=earth-connected]");
  await adjust(p, "power-on", 1);
  await action(p, "signal-power");
  await choose(p, "earth-then-power");
  await done(p, "signal-earth");
  await close(p);
  await open(p, "signal-patch");
  await inspect(p, "inspect-full-roster");
  await close(p);
  // Use the plaque side for the receiver-code visibility check.
  await open(p, "signal-patch", { x: 12.7, z: 5.8 });
  await inspect(p, "inspect-receiver-code");
  await choose(p, "verify-complete-roster");
  await done(p, "signal-patch");
  await close(p);
  await go(p, { x: 11, z: 6.5 });
  await p.keyboard.press("KeyE");
  await action(p, "signal-channel", `[data-choice="${channel}"]`);
  if (channel === "ceasefire-line") {
    await action(p, "signal-send", "[data-content=standdown-order]");
    await action(p, "signal-pickup");
    await action(p, "signal-submit-relay");
    await done(p, "signal-relay");
    await close(p);
    assert.equal((await snapshot(p)).signalFlow.status.pouch.carrier, "player");
    await go(p, [11, 8]);
    await p.keyboard.press("KeyE");
    await action(p, "signal-drop");
    await action(p, "signal-close");
    assert.equal((await snapshot(p)).signalFlow.status.pouch.carrier, null);
    await p.keyboard.press("KeyE");
    await action(p, "signal-pickup");
    await action(p, "signal-close");
    assert.equal((await snapshot(p)).signalFlow.status.pouch.carrier, "player");
  } else {
    await action(p, "signal-branch", "[data-connected=false]");
    await close(p);
    await go(p, [-12, -2.7], 0.1);
    await p.keyboard.press("KeyE");
    await action(
      p,
      "signal-connect",
      "[data-endpoint=relay-south][data-connected=true]",
    );
    await action(p, "signal-send", "[data-content=full-roster]");
    const sent = (await snapshot(p)).signalFlow;
    const original = sent.status.transmission.messageId;
    const revision = sent.status.transmission.revision;
    await action(
      p,
      "signal-connect",
      "[data-endpoint=relay-south][data-connected=false]",
    );
    assert.equal((await snapshot(p)).signalFlow.status.transmission, null);
    assert.equal((await snapshot(p)).signalFlow.reply, null);
    const disconnected = (await snapshot(p)).signalFlow;
    assert.equal(disconnected.status.reply, null);
    assert.deepEqual(disconnected.physicalReply, {
      paperCount: 0,
      lampAngle: 0,
      pending: false,
    });
    assert.ok(disconnected.status.revision > revision);
    assert.equal(disconnected.status.localChoices.channel, "public-dispatch");
    await action(
      p,
      "signal-connect",
      "[data-endpoint=relay-south][data-connected=true]",
    );
    await action(p, "signal-send", "[data-content=full-roster]");
    assert.notEqual(
      (await snapshot(p)).signalFlow.status.transmission.messageId,
      original,
    );
    // A second reachable front approach must retain the same switch contract.
    await action(p, "signal-close");
    await go(p, [-12.8, -2.8], 0.1);
    await p.keyboard.press("KeyE");
    const second = (await snapshot(p)).signalFlow.status.transmission.messageId;
    await action(
      p,
      "signal-connect",
      "[data-endpoint=relay-south][data-connected=false]",
    );
    assert.equal((await snapshot(p)).signalFlow.status.transmission, null);
    assert.deepEqual((await snapshot(p)).signalFlow.physicalReply, {
      paperCount: 0,
      lampAngle: 0,
      pending: false,
    });
    await action(
      p,
      "signal-connect",
      "[data-endpoint=relay-south][data-connected=true]",
    );
    await action(p, "signal-send", "[data-content=full-roster]");
    assert.notEqual(
      (await snapshot(p)).signalFlow.status.transmission.messageId,
      second,
    );
    await action(p, "signal-submit-relay");
    await done(p, "signal-relay");
    await close(p);
  }
  await go(p, [-10, 15.5]);
  if (channel === "ceasefire-line")
    await p.waitForFunction(() => {
      const d = dustDiagnostics(),
        b = d.signalFlow.pouch.position,
        r = d.signalFlow.receiver.position;
      return Math.hypot(b[0] - r[0], b[2] - r[1]) < 1.78;
    });
  await p.keyboard.press("KeyE");
  await action(p, "signal-reply");
  await action(p, "signal-confirm");
  assert.ok((await snapshot(p)).signalFlow.status.receipt);
  await extract(p, channel === "public-dispatch" ? "exposed" : undefined);
}
export async function completeLedger(p, custody = "sealed-courier") {
  await clues(p);
  await open(p, "ledger-carriage", { x: -14, z: 3.6 });
  await adjust(p, "read-tag-back", 2);
  await adjust(p, "align-serials", 1);
  await action(p, "field-seat", "[data-step=align-serials]");
  await choose(p, "a17-314");
  await done(p, "ledger-carriage");
  await action(p, "ledger-original");
  assert.equal(
    (await snapshot(p)).ledgerFlow.status.original.carrier,
    "player-satchel",
  );
  await close(p);
  await open(p, "ledger-carbon", { x: 6, z: 15.6 });
  await adjust(p, "align-holes", 1);
  await action(p, "field-seat", "[data-step=align-holes]");
  await adjust(p, "rake-light", 1);
  await choose(p, "manager-impression");
  await done(p, "ledger-carbon");
  await close(p);
  await open(p, "ledger-copy", { x: 11, z: -5.7 }, 0.1);
  await action(p, "ledger-custody", `[data-choice="${custody}"]`);
  await adjust(p, "press-copy", 1);
  await action(p, "field-step", "[data-step=collect-copy]");
  assert.equal((await snapshot(p)).player.handsOccupied, true);
  await close(p);
  const f = LEDGER_FLOW["black-ledger"];
  const dest = custody === "sealed-courier" ? f.courier : f.notice;
  await go(p, { x: dest.position[0], z: dest.position[1] + 1.3 });
  await p.waitForTimeout(700);
  await p.keyboard.press("KeyE");
  await action(p, "ledger-deliver");
  await done(p, "ledger-copy");
  await close(p);
  const receiver = custody === "sealed-courier" ? f.courier : f.notice.witness;
  await go(p, { x: receiver.position[0], z: receiver.position[1] + 1.3 });
  await p.keyboard.press("KeyE");
  await action(p, "ledger-clearance");
  await action(p, "ledger-confirm");
  assert.ok((await snapshot(p)).ledgerFlow.status.receipt);
  await extract(p, custody === "notice-copy" ? "public" : undefined);
}
export async function prepareNight(p) {
  let profile = (await snapshot(p)).profile;
  if ((profile.supplies?.medicine || 0) === 3) return;
  const costs = [50, 80, 120];
  await action(p, "supplies");
  while ((profile.supplies?.medicine || 0) < 3) {
    const level = profile.supplies?.medicine || 0,
      wallet = profile.wallet;
    assert.ok(
      wallet >= costs[level],
      "earned funds cover the chosen medicine build",
    );
    await action(p, "buy-supply", "[data-id=medicine]");
    await p.waitForTimeout(550);
    profile = (await snapshot(p)).profile;
    assert.equal(profile.supplies.medicine, level + 1);
    assert.equal(profile.wallet, wallet - costs[level]);
  }
  await action(p, "hub");
  console.log(
    "Night build: three medicine upgrades purchased with earned funds",
  );
}

export async function completeNight(
  p,
  route = "west-ford",
  { onEscort, onwardProbe, stopAfterProbe = false } = {},
) {
  // Read the two west-bank records and plan the route while nearby.
  // Collect/present papers before the brace (which requires them) and escort;
  // avoid a second long exposed crossing of the same field.
  await clues(p, ["night-order", "night-route"]);
  await open(p, "night-route-plan");
  await inspect(p, "read-water");
  await adjust(p, "point-route", route === "west-ford" ? -1 : 1);
  await choose(p, route);
  await done(p, "night-route-plan");
  await close(p);
  await clues(p, ["night-papers"]);
  await go(p, [12, -4]);
  await p.keyboard.press("KeyE");
  await action(p, "night-papers", "[data-reason=expired-order-and-civilians]");
  await action(p, "night-close");
  assert.equal((await snapshot(p)).nightFlow.status.clearance, true);
  console.log("Night: efficient west-bank preparation, then legal passage");
  await open(p, "night-brace", { x: 5, z: 6.3 });
  await action(p, "field-seat", "[data-step=seat-brace]");
  assert.ok(
    !(await snapshot(p)).field.state.progress["night-brace"]?.includes(
      "seat-brace",
    ),
  );
  await adjust(p, "seat-brace", 1);
  await action(p, "field-seat", "[data-step=seat-brace]");
  await action(p, "field-step", "[data-step=test-load]");
  await mode(p, "playing");
  await go(p, [5, 5], 0.1);
  await mode(p, "field");
  await choose(p, "diagonal-brace");
  await done(p, "night-brace");
  await close(p);
  await open(p, "night-escort", { x: 13, z: -7.8 });
  await action(p, "field-step", "[data-step=group-follows]");
  const originalFamilyIds = (await snapshot(p)).nightFlow.party.members
    .map((m) => m.id)
    .sort();
  if (onEscort) {
    await onEscort(p);
    if (stopAfterProbe) return;
  }
  for (
    let i = 0;
    i < NIGHT_FLOW["long-night"].routes[route].waypoints.length;
    i++
  ) {
    const point = NIGHT_FLOW["long-night"].routes[route].waypoints[i];
    await go(p, point, 1.5);
    const legStart = i
      ? NIGHT_FLOW["long-night"].routes[route].waypoints[i - 1]
      : point;
    await waitForProgress(
      p,
      (d, { index }) => !d.field.traversal || d.field.traversal.index > index,
      {
        args: { index: i, point },
        label: `escort ${route} leg ${i + 1}`,
        escort: true,
        simulationBudget:
          Math.hypot(point[0] - legStart[0], point[1] - legStart[1]) / 2.4 + 20,
        wallWatchdog: 600000,
        progress: (d, { point }) =>
          d.nightFlow.party.members.reduce(
            (n, m) =>
              n +
              Math.hypot(m.position[0] - point[0], m.position[1] - point[1]),
            0,
          ),
      },
    );
    const checkpoint = await snapshot(p);
    assert.deepEqual(
      checkpoint.nightFlow.party.members.map((m) => m.id).sort(),
      originalFamilyIds,
    );
    if (checkpoint.field.traversal && checkpoint.field.traversal.index > i) {
      // Real game advancement within its legitimate radius can precede the
      // driver's precise target. Finishing that old target must release input.
      await walk(p, { x: point[0], z: point[1] }, 1.5);
      const returned = await snapshot(p);
      assert.ok(
        returned.challenge.activeSeconds - checkpoint.challenge.activeSeconds <
          1,
        "completed escort point returns promptly instead of waiting on the old target",
      );
    }
    console.log(`Escort checkpoint ${i + 1}`);
    if (i === 1) {
      await p.keyboard.press("Escape");
      await mode(p, "paused");
      await action(p, "resume");
      assert.equal((await snapshot(p)).nightFlow.party.members.length, 3);
      await p.keyboard.press("KeyE");
      assert.equal((await snapshot(p)).field.traversal.paused, true);
      await p.waitForFunction(
        () => dustDiagnostics().nightFlow.status.paused === true,
      );
      await p.keyboard.press("KeyE");
      await action(p, "night-follow");
      assert.equal((await snapshot(p)).field.traversal.paused, false);
      await p.waitForFunction(
        () => dustDiagnostics().nightFlow.status.paused === false,
      );
      assert.equal((await snapshot(p)).nightFlow.party.members.length, 3);
    }
  }
  await mode(p, "field");
  // The route sheet opens within 3m; the final count has its original 2.3m
  // physical interaction range. Step beside the actual middle family member
  // before confirming, with no change to anyone's position or arrival rules.
  const arrived = (await snapshot(p)).nightFlow.party.members[1].position;
  await action(p, "field-close");
  await go(p, { x: arrived[0], z: arrived[1] - 0.6 }, 0.05);
  await interact(p, "field");
  assert.equal((await snapshot(p)).field.active, "night-escort");
  await action(p, "field-step", "[data-step=group-safe]");
  if ((await snapshot(p)).mode === "playing") {
    await go(p, NIGHT_FLOW["long-night"].arrival.position, 0.5);
    await mode(p, "field");
  }
  await choose(p, "count-three");
  await done(p, "night-escort");
  await close(p);
  const atReceipt = await snapshot(p),
    receipt = NIGHT_FLOW["long-night"].arrival;
  if (
    Math.hypot(
      atReceipt.player.x - receipt.position[0],
      atReceipt.player.z - receipt.position[1],
    ) >
    receipt.playerRadius - 0.1
  )
    await go(p, receipt.position, 0.8);
  await p.keyboard.press("KeyE");
  await action(p, "night-receipt");
  assert.ok((await snapshot(p)).nightFlow.status.receipt);
  assert.deepEqual(
    (await snapshot(p)).nightFlow.party.members.map((m) => m.id).sort(),
    originalFamilyIds,
  );
  if (onwardProbe) {
    await completeOnward(p, undefined, {
      onEscort: onwardProbe,
      stopAfterProbe: true,
    });
    return;
  }
  await extract(p, route === "east-ridge" ? "east-ridge" : undefined);
}
export async function completePact(p, siding = "negotiation-siding") {
  await clues(p, ["pact-wages"]);
  await open(p, "pact-feed", { x: -12, z: 5.6 });
  await inspect(p, "trace-feeds");
  await adjust(p, "disconnect-military", -1);
  await choose(p, "military-only");
  await done(p, "pact-feed");
  await close(p);
  await clues(p, ["pact-shares"]);
  await open(p, "pact-lights", { x: -5, z: 13.6 });
  await adjust(p, "inspect-battery", 1);
  if (siding === "negotiation-siding") {
    await choose(p, "darken-approach");
    await action(p, "field-step", "[data-step=remove-battery]");
    await choose(p, "darken-approach");
  } else {
    await choose(p, "preserve-battery");
    await adjust(p, "seal-battery", -1);
    await choose(p, "preserve-battery");
  }
  await done(p, "pact-lights");
  await close(p);
  await clues(p, ["pact-train"]);
  await open(p, "pact-cart", { x: 11, z: 14.4 });
  await action(p, "pact-siding", `[data-choice="${siding}"]`);
  await adjust(p, "release-brake", -1);
  await action(p, "field-step", "[data-step=push-cart]");
  assert.equal((await snapshot(p)).field.traversal, null);
  assert.match(await p.locator("#overlay").innerText(), /後退半步/);
  await close(p);
  await open(p, "pact-cart", { x: 11, z: 15.3 }, 0.05);
  const grip = await snapshot(p);
  await action(p, "field-step", "[data-step=push-cart]");
  const attached = await snapshot(p);
  assert.equal(attached.field.traversal?.type, "push");
  assert.ok(
    Math.abs(
      attached.field.traversal.offset.x -
        (grip.pactFlow.cart.worldPosition[0] - grip.player.x),
    ) < 1e-6,
  );
  assert.ok(
    Math.abs(
      attached.field.traversal.offset.z -
        (grip.pactFlow.cart.worldPosition[2] - grip.player.z),
    ) < 1e-6,
  );
  if ((await snapshot(p)).profile.equipment.item === "smoke")
    await p.keyboard.press("KeyF");
  const route = PACT_FLOW["dawn-pact"].bays[siding].route;
  for (let i = 0; i < route.length; i++) {
    const d = await snapshot(p),
      offset = d.field.traversal?.offset || { x: 0, z: 0 };
    await go(p, { x: route[i][0] - offset.x, z: route[i][1] - offset.z }, 0.1);
    await waitForProgress(
      p,
      traversalPassed,
      {
        args: i,
        label: `cargo checkpoint ${i + 1}`,
        simulationBudget: 30,
        wallWatchdog: 600000,
      },
    );
    console.log(`Cart checkpoint ${i + 1}`);
    if (i === 1) {
      const beforeRelease = await snapshot(p);
      await p.keyboard.press("KeyE");
      assert.equal((await snapshot(p)).field.traversal.paused, true);
      await p.keyboard.press("KeyE");
      const reacquired = await snapshot(p);
      assert.equal(reacquired.field.traversal.paused, false);
      assert.equal(
        reacquired.field.traversal.index,
        beforeRelease.field.traversal.index,
      );
      assert.equal(
        reacquired.pactFlow.cart.entityId,
        beforeRelease.pactFlow.cart.entityId,
      );
    }
  }
  await mode(p, "field");
  await action(p, "field-step", "[data-step=park-cart]");
  await choose(p, "brake-in-siding");
  await done(p, "pact-cart");
  await close(p);
  const stock = (await snapshot(p)).pactFlow.status.cart.stock;
  assert.equal(stock.available + stock.issued + stock.cover, 24);
  await go(p, [7.5, 3.4]);
  await p.keyboard.press("KeyE");
  await action(p, "pact-clearance", "[data-reason=safe-departure-and-hearing]");
  await action(p, "pact-close");
  await completeOnward(
    p,
    siding === "assault-siding" ? "road-reserve" : undefined,
  );
  assert.equal(
    (await snapshot(p)).pactFlow.status.deed.carrier,
    "deed-desk",
    "audit precedes final deed handoff",
  );
  await go(p, [7.5, 3.4]);
  await p.keyboard.press("KeyE");
  await action(p, "pact-handoff");
  assert.ok((await snapshot(p)).pactFlow.status.receipt);
  await extract(p);
}
export async function prematureExtraction(p) {
  await p.keyboard.press("KeyE");
  const d = await snapshot(p);
  if (d.mission === "long-night") {
    // The arrival desk shares this exit and intentionally gets first refusal.
    await mode(p, "parley");
    await action(p, "night-receipt");
    assert.match(await p.locator("#overlay").innerText(), /先完成原三工作/);
    assert.equal((await snapshot(p)).nightFlow.status.receipt, null);
    await action(p, "night-close");
  } else {
    await mode(p, "withdraw");
    assert.match(await p.locator("#overlay").innerText(), /目標尚未完成/);
    await action(p, "back-playing");
  }
  await mode(p, "playing");
  assert.equal((await snapshot(p)).secured, false);
}

export const campaignFunctions = [
  completeMail,
  completeWater,
  completeSignal,
  completeLedger,
  completeNight,
  completePact,
];

async function releaseCombatButtons(p) {
  try {
    await p.mouse.up({ button: "left" });
  } finally {
    await p.mouse.up({ button: "right" });
  }
}

export async function defeatGuards(p) {
  for (const id of (await snapshot(p)).enemies.map((e) => e.id)) {
    const distanceFrom = (d, point) =>
      Math.hypot(d.player.x - point.x, d.player.z - point.z);
    const triedFlanks = new Set();
    let noDamageBursts = 0;
    let aimBlocked = false;
    async function observe() {
      const d = await snapshot(p);
      assert.equal(d.mode, "playing");
      const enemy = d.enemies.find((e) => e.id === id);
      const action = decideCombatAction({
        targetAlive: enemy.hp > 0,
        ammo: d.player.ammo,
        reserve: d.player.reserve,
        lineClear: enemy.shotLineClear && !aimBlocked,
        noDamageBursts,
        distance: distanceFrom(d, enemy),
      });
      if (action === "fail-empty") {
        throw Error(
          `Could not physically defeat ${id}: magazine and reserve empty; ${JSON.stringify(
            {
              enemy,
              player: d.player,
              stats: d.stats,
              activeSeconds: d.challenge.activeSeconds,
            },
          )}`,
        );
      }
      return { d, enemy, action };
    }

    for (let attempt = 0; attempt < 35; attempt++) {
      let { d, enemy, action } = await observe();
      if (action === "skip-dead") break;
      if (
        d.player.hp < 60 &&
        d.stats.itemsUsed === 0 &&
        ["medkit", "smoke"].includes(d.profile.activeRun?.item)
      ) {
        await p.keyboard.press("KeyF");
        ({ d, enemy, action } = await observe());
        if (action === "skip-dead") break;
      }
      if (action === "flank") {
        await releaseCombatButtons(p);
        const candidates = flankCandidates(enemy, d.colliders)
          .filter((point) => !triedFlanks.has(point.index))
          .sort((a, b) => distanceFrom(d, a) - distanceFrom(d, b));
        const point = candidates[0];
        assert.ok(
          point,
          `Could not physically defeat ${id}: no untried collision-clear flank; ${JSON.stringify({ enemy, player: d.player, triedFlanks: [...triedFlanks] })}`,
        );
        triedFlanks.add(point.index);
        try {
          await walk(p, point, 0);
        } catch (error) {
          if (!(error instanceof NoReachableRouteError)) throw error;
          continue;
        }
        noDamageBursts = 0;
        aimBlocked = false;
        continue;
      }
      if (action === "reload") {
        await p.keyboard.press("KeyR");
        await p.waitForFunction(
          () => dustDiagnostics().player.reload <= 0,
          null,
          { timeout: 15000 },
        );
        continue;
      }

      let before;
      try {
        await releaseSteeringMouse(p);
        await p.mouse.move(enemy.screen.x, enemy.screen.y);
        await p.mouse.down({ button: "right" });
        await p.waitForTimeout(80);
        const aimed = await observe();
        if (aimed.action !== "fire") {
          aimBlocked = aimed.action === "flank";
          continue;
        }
        await p.mouse.move(aimed.enemy.screen.x, aimed.enemy.screen.y);
        before = aimed;
        await p.mouse.down({ button: "left" });
        await p.waitForTimeout(240);
      } finally {
        await releaseCombatButtons(p);
      }
      const after = await observe();
      if (after.enemy.hp < before.enemy.hp) {
        noDamageBursts = 0;
        triedFlanks.clear();
      } else if (after.d.stats.shots > before.d.stats.shots) {
        noDamageBursts++;
      }
    }
    assert.equal(
      (await observe()).action,
      "skip-dead",
      `Could not physically defeat ${id}`,
    );
  }
  assert.ok((await snapshot(p)).enemies.every((e) => e.hp <= 0));
}

async function captureWork(p, label) {
  const dir = process.env.DUST_EVIDENCE_DIR;
  if (!dir) return;
  const original = p.viewportSize();
  for (const viewport of [
    { width: 1280, height: 720 },
    { width: 1920, height: 1080 },
  ]) {
    await p.setViewportSize(viewport);
    await p.waitForTimeout(150);
    const box = await p.locator(".panel").boundingBox();
    assert.ok(
      box.x >= 0 &&
        box.x + box.width <= viewport.width + 1 &&
        box.height <= viewport.height + 1,
    );
    assert.ok(
      (await snapshot(p)).render.bufferWidth >= Math.min(viewport.width, 1280),
    );
    await p.screenshot({ path: `${dir}/${label}-${viewport.width}.png` });
  }
  await p.setViewportSize(original);
  if (label === "signal-earth") {
    const before = await p.locator(".panel").evaluate((n) => {
      n.scrollTop = Math.min(100, n.scrollHeight - n.clientHeight);
      return n.scrollTop;
    });
    await p.evaluate(() => window.dispatchEvent(new Event("blur")));
    await mode(p, "paused");
    await p.evaluate(() => window.dispatchEvent(new Event("focus")));
    await action(p, "help");
    await p.keyboard.press("Escape");
    await mode(p, "paused");
    await action(p, "settings");
    await p.keyboard.press("Escape");
    await mode(p, "paused");
    assert.equal((await snapshot(p)).audio.active, false);
    await action(p, "resume");
    await mode(p, "field");
    assert.equal(
      await p.locator(".panel").evaluate((n) => n.scrollTop),
      before,
    );
  }
}
