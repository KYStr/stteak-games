import {
  ProgressClock,
  EscortWait,
  escortFollowers,
  escortPace,
  escortPaceScale,
  isTrailingFollower,
  WaypointProgress,
  WalkTrace,
  canIntervene,
  canRetryInteraction,
  canReplanWalk,
  canHoldCoverPause,
  coverExposure,
  coverRouteDecision,
  preferCoverRoute,
  arrivalInteractDecision,
  arrivalInteractRetryDecision,
  interactApproachDecision,
  interactionApproachRadius,
  arrivalSupplyDue,
  cluePromptWaitDecision,
  interactionRetreatDecision,
  supplyThresholdMet,
  postFieldCoverDecision,
  coverWaypoints,
  nearbyCoverWaypoints,
  interactionCoverPoint,
  interactionCoverReachable,
  enemyTelegraphsClear,
  nearestPathPoint,
  shouldPauseForDamage,
  arrivalBeforeDeath,
  arrivalLatchAccepted,
  promptApproachInRange,
  walkReplanDecision,
  initialPlanRedispatchDecision,
  boundedPromise,
  isTargetClosedError,
  gamePageCandidates,
  interactReconnectDecision,
  overlayClickDecision,
  pageSupplyDue,
  controllerHeartbeatDue,
  pageTraceStalled,
  telegraphCoverDue,
  pressureWatchdogDue,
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
  openWalkRefusalDecision,
  keyboardAssistDecision,
  pressureWatchdogSuppressed,
  stuckDecision,
  slideDirection,
  recoverySteeringTarget,
  backtrackPoint,
  recoveryInflationHalfExtent,
  recoveryVerificationDecision,
  pursuitSteering,
  shouldFallbackPageSteering,
  steeringDecision,
  subdividePath,
  updatePollInterval,
} from "./progress-clock.mjs";
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { planTacticalPath } from "../../games/dust-redemption/enemy-tactics.js";
import { moveCircle } from "../../games/dust-redemption/physics.js";
import { tetherPosition } from "../../games/dust-redemption/cargo-tether.js";
export const port = Number(process.env.DUST_PORT ?? 8102);
assert.ok(
  Number.isInteger(port) && port >= 1 && port <= 65535,
  "DUST_PORT must be an integer 1–65535",
);
export const url =
  process.env.DUST_CDP_URL && process.env.DUST_BASE_URL
    ? `${process.env.DUST_BASE_URL.replace(/\/+$/, "")}/`
    : `http://127.0.0.1:${port}/games/dust-redemption/`;
const fullSnapshots = new WeakMap();
const touchPads = new WeakMap();
const pageReplacements = new WeakMap();
const reconnectBrowsers = new WeakMap();

export function currentPage(page) {
  while (pageReplacements.has(page)) page = pageReplacements.get(page);
  return page;
}

export async function disconnectReplacementBrowsers(page) {
  for (let next = pageReplacements.get(page); next; next = pageReplacements.get(next)) {
    const browser = reconnectBrowsers.get(next);
    if (browser?.isConnected()) await browser.close();
  }
}

export async function snapshot(p) {
  p = currentPage(p);
  const state = await p.evaluate(() => dustDiagnostics());
  fullSnapshots.set(p, state);
  return state;
}

// Playwright runs this self-contained function with an undefined argument.
// Passing diagnostics explicitly lets unit tests exercise the same projection.
export async function pageKeyboardBurst({ keys, maxSimSeconds, maxDisplacement }) {
  if (typeof dustDiagnostics !== "function") return null;
  const initial = dustDiagnostics();
  if (!initial?.player) return null;
  const before = { x: initial.player.x, z: initial.player.z };
  const startSim = initial.challenge?.activeSeconds;
  if (!Number.isFinite(startSim) || initial.mode !== "playing") return null;
  const dispatch = (type, key) => window.dispatchEvent(
    new KeyboardEvent(type, { code: key, key, bubbles: true, cancelable: true }),
  );
  let frame, timer, frames = 0;
  try {
    for (const key of keys) dispatch("keydown", key);
    const deadline = performance.now() + 500;
    while (true) {
      const advanced = await new Promise((resolve) => {
        frame = requestAnimationFrame(() => {
          clearTimeout(timer);
          resolve(true);
        });
        timer = setTimeout(() => {
          cancelAnimationFrame(frame);
          resolve(false);
        }, Math.max(0, deadline - performance.now()));
      });
      if (advanced) frames++;
      const state = dustDiagnostics();
      if (!state?.player) return null;
      const after = { x: state.player.x, z: state.player.z };
      const simDelta = state.challenge?.activeSeconds - startSim;
      const displacement = Math.hypot(after.x - before.x, after.z - before.z);
      if (!Number.isFinite(simDelta)) return null;
      const timedOut = !advanced || performance.now() >= deadline;
      if (timedOut || state.mode !== "playing" ||
          (simDelta > 0.001 && (simDelta >= maxSimSeconds || displacement >= maxDisplacement))) {
        return {
          before, after, startSim, simDelta, displacement, mode: state.mode, frames,
          stalled: !frames || simDelta <= 0.001 ||
            (timedOut && simDelta < maxSimSeconds && displacement < maxDisplacement),
        };
      }
    }
  } finally {
    for (const key of keys) dispatch("keyup", key);
  }
}

export function pageKeyboardFocus() {
  document.activeElement?.blur?.();
  document.querySelector("canvas")?.focus?.();
  window.focus?.();
  const active = document.activeElement;
  return {
    activeTag: active?.tagName ?? null,
    focused: document.hasFocus() && !active?.matches("input, textarea, select, button, [contenteditable]:not([contenteditable=false])"),
  };
}

export function movementFieldsOf(d = dustDiagnostics()) {
  const { mode, player, camera, challenge, stats, profile, field, nightFlow } =
    d;
  const traversal = field?.traversal,
    onward = field?.onward;
  return {
    mode,
    player: player
      ? {
          x: player.x,
          z: player.z,
          hp: player.hp,
        }
      : null,
    camera,
    ...(d.enemies && {
      enemies: d.enemies.map(({ state, windup }) => ({ state, windup })),
    }),
    challenge: challenge ? { activeSeconds: challenge.activeSeconds } : null,
    stats: { itemsUsed: stats.itemsUsed },
    profile: profile
      ? {
          equipment: { item: profile.equipment?.item },
          supplies: { medicine: profile.supplies?.medicine },
          ...(profile.inventory && { inventory: { medkit: profile.inventory.medkit } }),
        }
      : null,
    field: {
      active: field?.active,
      traversal: traversal
        ? {
            type: traversal.type,
            index: traversal.index,
            route: traversal.route,
          }
        : null,
      onward: onward
        ? {
            following: onward.following,
            members: onward.following
              ? onward.members?.map(({ id, state, position }) => ({
                  ...(id !== undefined && { id }),
                  ...(state !== undefined && { state }),
                  position,
                }))
              : undefined,
          }
        : null,
      state: {
        progress: { "night-escort": field?.state?.progress?.["night-escort"] },
      },
    },
    nightFlow: nightFlow?.party
      ? {
          party: {
            members:
              nightFlow.party.members?.map(({ id, state, position }) => ({
                ...(id !== undefined && { id }),
                state,
                position,
              })) ?? [],
          },
        }
      : null,
  };
}
export async function movementSnapshot(p) {
  p = currentPage(p);
  const state = await p.evaluate(movementFieldsOf);
  const full = fullSnapshots.get(p);
  if (full) {
    fullSnapshots.set(p, {
      ...full,
      mode: state.mode,
      player: state.player ? { ...full.player, ...state.player } : null,
      challenge: state.challenge ? { ...full.challenge, ...state.challenge } : null,
    });
  }
  return state;
}
export function completedEscortWaypoint(d, target) {
  const traversal = d.field?.traversal;
  if (
    traversal?.type !== "escort" ||
    !Array.isArray(traversal.route) ||
    !Number.isInteger(traversal.index) ||
    traversal.index <= 0
  )
    return false;
  return traversal.route.some(
    (point, index) =>
      index < traversal.index &&
      Math.hypot(point[0] - target.x, point[1] - target.z) <= 0.01,
  );
}
export function needsSupply(d, guardZone = false) {
  return d.stats?.itemsUsed === 0 &&
    supplyThresholdMet(d.player.hp, d.profile?.equipment?.item === "medkit",
      guardZone || supplyThreatened(d.enemies));
}

function supplyAvailable(d) {
  const { medkit, item, itemsUsed } = supplyTraceFields(d);
  return itemsUsed === 0 && (item !== "medkit" || medkit > 0);
}

export function interactionThreatEvidence(enemies = []) {
  return {
    exposed: enemies.some((enemy) => enemy.hp > 0 && enemy.shotLineClear === true),
    telegraph: enemies.some((enemy) => enemy.hp > 0 && enemy.windup > 0),
  };
}

function supplyThreatened(enemies) {
  const { exposed, telegraph } = interactionThreatEvidence(enemies);
  return exposed || telegraph;
}

export function supplyTraceFields(d) {
  return {
    itemsUsed: d.stats?.itemsUsed ?? null,
    medicine: d.profile?.supplies?.medicine ?? null,
    medkit: d.profile?.inventory?.medkit ?? null,
    item: d.profile?.equipment?.item ?? null,
    healCharges: d.fieldEffects?.healCharges ?? null,
  };
}

export function supplyAppliedFrame({ hp, itemsUsed }, d = dustDiagnostics()) {
  if (d.player?.hp > hp || d.stats?.itemsUsed > itemsUsed) return true;
  return d.mode === "dead" || d.player?.hp <= 0 ? "dead" : false;
}

export function interactionStateFrame(
  { promptTitle, interactionId, blur = false } = {},
  d = dustDiagnostics(),
) {
  const focus = document.activeElement?.tagName;
  if (blur) document.activeElement?.blur?.();
  const prompt = document.querySelector("#context")?.textContent?.trim() ?? "";
  return {
    mode: d.mode,
    mission: d.mission,
    onward: d.field?.onward?.index,
    hp: d.player?.hp,
    simTime: d.challenge?.activeSeconds,
    pos: d.player && { x: d.player.x, z: d.player.z },
    focus,
    prompt,
    matched: promptTitle === undefined ||
      (promptTitle === null ? prompt.length > 0 : prompt.replace(/^E\s+/, "") === promptTitle),
    interactionId,
    supplies: {
      itemsUsed: d.stats?.itemsUsed,
      medicine: d.profile?.supplies?.medicine,
      medkit: d.profile?.inventory?.medkit,
      item: d.profile?.equipment?.item,
      healCharges: d.fieldEffects?.healCharges,
    },
  };
}

function blurActiveElement() {
  document.activeElement?.blur?.();
}

export function supplyModeReadyFrame(startSim) {
  const d = dustDiagnostics();
  return d.mode === "playing" || d.mode === "dead" || d.player?.hp <= 0 ||
    d.challenge?.activeSeconds - startSim >= 2;
}

// Only a live planning read for walk-start supply carries this marker.
const freshWalkSupplyFocus = Symbol("freshWalkSupplyFocus");

function knownSupplyBefore(known) {
  const { player, mode, mission, field, challenge, stats, profile, fieldEffects,
    [freshWalkSupplyFocus]: focus, walkPrompt } = known ?? {};
  const supplies = {
    itemsUsed: stats?.itemsUsed,
    medicine: profile?.supplies?.medicine,
    medkit: profile?.inventory?.medkit,
    item: profile?.equipment?.item,
    healCharges: fieldEffects?.healCharges,
  };
  // Body and canvas already accept game keys. Other focus targets need the blur.
  if (mode !== "playing" || !(player?.hp > 0) || supplies.itemsUsed !== 0 ||
      (supplies.item === "medkit" && !(supplies.medkit > 0)) ||
      !["BODY", "CANVAS"].includes(focus) ||
      [mission, field?.onward?.index, challenge?.activeSeconds, player.x, player.z,
        walkPrompt, ...Object.values(supplies)].includes(undefined)) return;
  return {
    mode, mission, onward: field.onward.index, hp: player.hp, simTime: challenge.activeSeconds,
    pos: { x: player.x, z: player.z }, focus, prompt: walkPrompt.trim(), matched: true,
    interactionId: undefined, supplies,
  };
}

async function pressSupply(p, known) {
  p = currentPage(p);
  let before = knownSupplyBefore(known) ?? await p.evaluate(interactionStateFrame, { blur: true });
  const initialMode = before.mode;
  const skipped = (pressOutcome) => ({ applied: false, state: before, initialMode, pressOutcome });
  if (before.mode !== "playing" && before.mode !== "dead" &&
      before.hp > 0 && before.hp < 35 && before.supplies.itemsUsed === 0 &&
      before.supplies.item === "medkit" && before.supplies.medkit > 0) {
    try {
      const ready = await p.waitForFunction(supplyModeReadyFrame, before.simTime,
        { polling: "raf", timeout: 1500 });
      await ready.dispose();
    } catch (error) {
      if (error.name !== "TimeoutError") throw error;
    }
    before = await p.evaluate(interactionStateFrame, { blur: true });
  }
  if (before.mode === "dead" || before.hp <= 0) return skipped("dead-before-press");
  if (before.supplies.itemsUsed !== 0) return skipped("already-used-before-press");
  if (before.mode !== "playing") return skipped("mode-not-playing");
  if (before.supplies.item === "medkit" && !(before.supplies.medkit > 0))
    return skipped("medkit-missing-before-press");
  await p.keyboard.press("KeyF");
  let applied = false;
  try {
    const result = await p.waitForFunction(
      supplyAppliedFrame, { hp: before.hp, itemsUsed: before.supplies.itemsUsed },
      { polling: "raf", timeout: 5000 },
    );
    try {
      applied = (await result.jsonValue()) === true;
    } finally {
      await result.dispose();
    }
  } catch (error) {
    if (error.name !== "TimeoutError") throw error;
  }
  const state = await p.evaluate(interactionStateFrame);
  const traces = campaignTraces(p);
  traces.poll.append(traces.nextId, [{
    ...before,
    event: "supplyUse",
    applied,
    suppliesAfter: state.supplies,
  }]);
  return { applied, state, initialMode, pressOutcome: applied ? "applied" : "pressed-unconfirmed" };
}

export async function useSupplyIfNeeded(p, guardZone = false, known, movingFirst = false) {
  p = currentPage(p);
  const d = known ?? (await snapshot(p));
  const hp = d.player?.hp;
  const { medkit, item } = supplyTraceFields(d);
  const due = supplyThresholdMet(hp, item === "medkit", guardZone || supplyThreatened(d.enemies));
  const available = supplyAvailable(d);
  const traces = campaignTraces(p);
  const press = due && available && !movingFirst ? await pressSupply(p, known) : undefined;
  const row = {
    simTime: d.challenge?.activeSeconds,
    hp,
    pos: d.player && { x: d.player.x, z: d.player.z },
    ...(d.enemies && interactionThreatEvidence(d.enemies)),
    due, available, statsItemsUsed: d.stats?.itemsUsed ?? null, mode: d.mode ?? null,
    pressOutcome: press?.pressOutcome ?? (!due ? "not-due" : !available ? "unavailable" : "deferred-to-movement"),
    ...(press && { pressInitialMode: press.initialMode, pressFinalMode: press.state.mode,
      pressFinalStatsItemsUsed: press.state.supplies.itemsUsed }),
  };
  const applied = press?.applied ?? false;
  if (due && (!available || (press && !applied)))
    traces.poll.append(traces.nextId, [{
      ...row, event: "supplyUnavailable", supplies: supplyTraceFields(d),
    }]);
  traces.poll.append(traces.nextId, [{
    ...row, event: "supplyDecision", medkit, guardZone, applied,
  }]);
  return applied;
}

export function planCoverHop({ player, enemies, colliders }) {
  if (!(player?.hp > 0)) return null;
  const origin = { x: player.x, z: player.z };
  const point = interactionCoverPoint(player, origin, enemies?.filter((enemy) => enemy.hp > 0), colliders, true);
  return point && { origin, point };
}

export async function coverHopIfExposed(p, plannedCover) {
  p = currentPage(p);
  const d = await snapshot(p);
  const { player, enemies, colliders } = d;
  const { hp, x, z } = player;
  const pos = { x, z };
  const evidence = interactionThreatEvidence(enemies);
  const plannedPoint = plannedCover?.point;
  const usePlanned = hp > 0 && plannedPoint &&
    x === plannedCover.origin.x && z === plannedCover.origin.z &&
    coverWaypoints([plannedPoint], enemies?.filter((enemy) => enemy.hp > 0), colliders).length > 0 &&
    interactionCoverReachable(player, plannedPoint, colliders);
  const coverPoint = usePlanned ? plannedPoint : planCoverHop(d)?.point ?? null;
  const atCover = Boolean(coverPoint && Math.hypot(x - coverPoint.x, z - coverPoint.z) <= 0.06);
  const available = supplyAvailable(d);
  const decision = postFieldCoverDecision({ hp, ...evidence, coverPoint, atCover, supplyAvailable: available });
  const traces = campaignTraces(p);
  traces.poll.append(traces.nextId, [{
    event: "coverHop", simTime: d.challenge?.activeSeconds, hp, pos,
    ...evidence, coverPoint, atCover, supplyAvailable: available, decision,
    precomputed: Boolean(usePlanned),
  }]);
  if (decision === "cover") await walk(p, coverPoint, 0.06);
  if (decision === "supply") await useSupplyIfNeeded(p, true, d);
  return decision;
}

export function trailingFollowers(d, target) {
  return escortFollowers(d).some((follower) =>
    isTrailingFollower(follower, d.player, target));
}

export function escortTraceFields(followers, decision = {}) {
  const {
    escortAction = "continue", waitReason = "none", recoveryCount = 0,
    paceScale = null, followerDistance = null,
  } = decision;
  return { followers, escortAction, waitReason, recoveryCount, paceScale, followerDistance };
}
export function progressWaitFrame(config) {
  // Playwright passes the same argument object on each poll in this page.
  const d = dustDiagnostics();
  if (!config.runtime) {
    const { sources, options, args } = config;
    const compile = (source) => source && eval(`(${source})`);
    const Clock = compile(sources.clock);
    const predicate = compile(sources.predicate);
    const progress = compile(sources.progress);
    const stallEligible = compile(sources.stallEligible);
    const validate = compile(sources.validate);
    const mission = d.mission;
    const familyIds = options.escort
      ? JSON.stringify(d.nightFlow.party.members.map((m) => m.id).sort())
      : null;
    const clock = new Clock({
      ...options,
      progress: progress && ((state) => progress(state, args)),
      stallEligible: stallEligible
        ? (state) => stallEligible(state, args)
        : options.escort
          ? (state) => state.nightFlow.party.members.every((m) =>
              Math.hypot(
                m.position[0] - state.player.x,
                m.position[1] - state.player.z,
              ) <= 6,
            )
          : undefined,
      valid(state) {
        if (state.mission !== mission)
          throw Error(`${options.label}: wrong mission`);
        if (!["playing", "field"].includes(state.mode))
          throw Error(`${options.label}: unexpected modal ${state.mode}`);
        if (options.escort) {
          const members = state.nightFlow?.party.members;
          if (members?.length !== 3)
            throw Error(`${options.label}: missing family member`);
          if (JSON.stringify(members.map((m) => m.id).sort()) !== familyIds)
            throw Error(`${options.label}: family member identities changed`);
        }
        validate?.(state, args);
      },
    });
    config.runtime = { clock, predicate };
  }
  const { clock, predicate } = config.runtime;
  clock.observe(d);
  return predicate(d, config.args);
}

// Callbacks run in the page and receive captured values through args.
export async function waitForProgress(page, predicate, options = {}) {
  page = currentPage(page);
  const { args, progress, stallEligible, valid, ...clockOptions } = options;
  const { wallWatchdog } = new ProgressClock(clockOptions);
  const result = await page.waitForFunction(progressWaitFrame, {
    args,
    options: clockOptions,
    sources: {
      clock: ProgressClock.toString(),
      predicate: predicate.toString(),
      progress: progress?.toString(),
      stallEligible: stallEligible?.toString(),
      validate: valid?.toString(),
    },
  }, { polling: "raf", timeout: wallWatchdog + 1000 });
  await result.dispose();
}

export function traversalPassed(d, index) {
  return !d.field.traversal || d.field.traversal.index > index;
}

export function interactionMode(expected, d = dustDiagnostics()) {
  return expected.includes(d.mode) && d.mode;
}

// Keep this in sync with interactionWaitDecision for Playwright serialization.
export function interactionWaitFrame(
  { expected, referenceHp, allowSupply = true, watchdogState = false, exposed, telegraph, coverAvailable, startSimTime },
  d = dustDiagnostics(),
) {
  if (d.mode === "dead" || d.player?.hp <= 0) return "dead";
  if (expected.includes(d.mode)) return d.mode;
  const drop = referenceHp - d.player?.hp;
  if (d.challenge?.activeSeconds - startSimTime >= 3 || drop >= 15 ||
      (drop >= 10 && (exposed || telegraph) && (coverAvailable || watchdogState))) {
    if (!watchdogState) return "watchdog";
    const { x, z, hp } = d.player;
    return { reason: "watchdog", state: {
      mode: d.mode, hp, pos: { x, z }, simTime: d.challenge?.activeSeconds,
    } };
  }
  if (allowSupply && d.mode === "playing" && d.player?.hp < 35 && d.stats?.itemsUsed === 0)
    return "supply";
  return drop >= 10 ? "hp-drop" : false;
}

const steeringMouseHeld = new WeakMap();
const steeringSessions = new WeakMap();

// Keep the decision in sync with overlayWaitDecision for Playwright serialization.
export function overlayWaitFrame({ selector, referenceHp, expectedMode }, d = dustDiagnostics()) {
  if (d.mode === "dead" || d.player?.hp <= 0) return "dead";
  if (referenceHp - d.player?.hp >= 15) return "watchdog";
  if (expectedMode !== undefined && d.mode !== expectedMode) return false;
  const overlay = document.querySelector("#overlay");
  if (!overlay || overlay.classList.contains("hidden")) return false;
  const visible = (el) => {
    const { width, height } = el.getBoundingClientRect();
    const { visibility, display } = getComputedStyle(el);
    return width > 0 && height > 0 && visibility === "visible" && display !== "none";
  };
  if (!visible(overlay)) return false;
  for (const el of document.querySelectorAll(selector)) {
    if (visible(el) && !el.matches(":disabled") &&
        !el.closest('[aria-disabled="true"]')) return "ready";
  }
  return false;
}

// Keep this frame self-contained for Playwright serialization.
export function overlayDomSummaryFrame({ selector }) {
  const d = dustDiagnostics();
  const boundedText = (value, limit = 120) => value?.slice(0, limit) ?? null;
  const details = (el) => {
    const { width, height } = el.getBoundingClientRect();
    const { visibility, display } = getComputedStyle(el);
    return { width, height, visibility, display };
  };
  const control = (el) => {
    const { width, height, visibility, display } = details(el);
    const visible = width > 0 && height > 0 && visibility === "visible" && display !== "none";
    const disabled = el.matches(":disabled") || Boolean(el.closest('[aria-disabled="true"]'));
    return { disabled, visible, enabled: visible && !disabled };
  };
  const overlay = document.querySelector("#overlay");
  const active = document.activeElement;
  const matches = document.querySelectorAll(selector);
  const target = { selector: boundedText(selector, 500), count: matches.length, visible: 0, enabled: 0 };
  for (const el of matches) {
    const { visible, enabled } = control(el);
    target.visible += Number(visible);
    target.enabled += Number(enabled);
  }
  const actions = [];
  if (overlay) {
    for (const el of overlay.querySelectorAll("[data-action]")) {
      actions.push({
        action: boundedText(el.getAttribute("data-action")), id: boundedText(el.id), ...control(el),
      });
      if (actions.length === 80) break;
    }
  }
  return {
    mode: boundedText(d.mode), hp: d.player?.hp ?? null,
    overlay: overlay ? {
      hidden: overlay.classList.contains("hidden"),
      className: boundedText(overlay.getAttribute("class"), 200),
      ...details(overlay),
    } : null,
    target, actions,
    activeElement: {
      tag: boundedText(active?.tagName),
      action: boundedText(active?.getAttribute("data-action")),
      id: boundedText(active?.id),
    },
  };
}

// Keep this frame self-contained for Playwright serialization.
export function overlayClickFrame({ selector, activate = true }) {
  const state = {
    clicked: false, reason: "no-visible-enabled-control",
    width: 0, height: 0, point: null, unobstructed: false, outerHTML: "",
  };
  const visible = (el, { width, height }) =>
    width > 0 && height > 0 && getComputedStyle(el).visibility === "visible";
  for (const el of document.querySelectorAll(selector)) {
    if (!visible(el, el.getBoundingClientRect()) ||
        el.matches(":disabled") ||
        el.closest('[aria-disabled="true"]')) continue;
    el.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
    const rect = el.getBoundingClientRect();
    const { left, top, width, height } = rect;
    Object.assign(state, { width, height, outerHTML: el.outerHTML.slice(0, 500) });
    if (!visible(el, rect)) {
      state.reason = "hidden-after-scroll";
      return state;
    }
    state.point = { x: left + width / 2, y: top + height / 2 };
    const hit = document.elementFromPoint(state.point.x, state.point.y);
    state.unobstructed = hit === el || el.contains(hit);
    state.reason = state.unobstructed ? "ready" : "obstructed";
    if (activate && state.unobstructed) {
      el.focus({ preventScroll: true });
      el.click();
      state.clicked = true;
      state.reason = "clicked";
    }
    return state;
  }
  return state;
}

export async function responsivenessProbe(p) {
  const start = performance.now();
  const value = await boundedPromise(p.evaluate(() => 1 + 1), 3000).catch(() => null);
  return { ok: value === 2, elapsedMs: performance.now() - start, value: value ?? null };
}

async function pressSteeringMouse(p, point, cancelled) {
  const context = p.context?.();
  if (typeof context?.newCDPSession === "function") {
    let pending = steeringSessions.get(p);
    if (!pending) {
      pending = context.newCDPSession(p);
      steeringSessions.set(p, pending);
    }
    let session;
    try {
      session = await pending;
    } catch (error) {
      steeringSessions.delete(p);
      throw error;
    }
    await session.send("Input.dispatchMouseEvent", { type: "mouseMoved", ...point });
    if (cancelled()) return;
    steeringMouseHeld.set(p, { session, point });
    await session.send("Input.dispatchMouseEvent", {
      type: "mousePressed", ...point, button: "left", buttons: 1, clickCount: 1,
    });
    return "cdp";
  }
  await p.mouse.move(point.x, point.y);
  if (cancelled()) return;
  steeringMouseHeld.set(p, { point });
  await p.mouse.down();
  return "playwright-mouse";
}

export async function releaseSteeringMouse(p) {
  p = currentPage(p);
  const held = steeringMouseHeld.get(p);
  if (!held) return;
  if (held.session) {
    await held.session.send("Input.dispatchMouseEvent", {
      type: "mouseReleased", ...held.point, button: "left", buttons: 0, clickCount: 1,
    });
  } else {
    await p.mouse.up();
  }
  steeringMouseHeld.delete(p);
}

const errorText = (error) => String(error).slice(0, 500);

async function captureOverlayDomSummary(p, selector) {
  try {
    return await boundedPromise(p.evaluate(overlayDomSummaryFrame, { selector }), 10000) ?? null;
  } catch (error) {
    return errorText(error);
  }
}

function overlayConfig(selector, referenceHp, expectedMode) {
  return { selector, referenceHp, ...(expectedMode === undefined ? {} : { expectedMode }) };
}

function failOverlay(selector, reason, expectedMode) {
  const mode = expectedMode === undefined ? "" : ` (expected mode ${expectedMode})`;
  assert.fail(`Overlay control ${selector}${mode}: ${reason}`);
}

async function failOverlayWithDom(p, selector, reason, expectedMode) {
  const dom = await captureOverlayDomSummary(p, selector);
  failOverlay(selector, `${reason}: ${JSON.stringify({ dom }).slice(0, 3000)}`, expectedMode);
}

export async function waitForOverlayReady(
  p, selector, { expectedMode, referenceHp, timeout = 30000 } = {},
) {
  if (referenceHp === undefined) referenceHp = (await p.evaluate(interactionStateFrame)).hp;
  const reason = await waitForInteraction(
    p, overlayConfig(selector, referenceHp, expectedMode), overlayWaitFrame, timeout,
  );
  if (reason === "ready") return;
  await failOverlayWithDom(p, selector, reason, expectedMode);
}

export async function click(p, selector, {
  anchor, retryKey, expectedMode, readyTimeout = 30000, attemptTimeout = 10000,
  evaluateTimeout = 10000,
} = {}) {
  p = currentPage(p);
  const failed = (reason) => failOverlay(selector, reason, expectedMode);
  let referenceHp;
  for (let attempt = 1; ; attempt++) {
    const before = await p.evaluate(interactionStateFrame);
    referenceHp = before.hp;
    const reason = await waitForInteraction(
      p, overlayConfig(selector, referenceHp, expectedMode), overlayWaitFrame, readyTimeout,
    );
    if (reason === "ready") break;
    if (reason === "dead") failed(reason);

    const state = reason === "timeout"
      ? await boundedPromise(p.evaluate(interactionStateFrame), evaluateTimeout).catch(() => null)
      : await p.evaluate(interactionStateFrame);
    if (!state) await failOverlayWithDom(p, selector, reason, expectedMode);
    if (state.mode === "dead" || state.hp <= 0) failed("dead");
    const traces = walkTraces.get(p);
    traces?.poll.append(traces.nextId, [{
      ...state, event: "overlayWatchdog", selector, reason, attempt,
      drop: before.hp - state.hp,
    }]);
    if (state.mode === "playing" && state.hp < 35 &&
        state.supplies.itemsUsed === 0 && state.supplies.item) {
      const { state: after } = await pressSupply(p);
      if (after.mode === "dead" || after.hp <= 0) failed("dead");
    }
    if (!anchor || !retryKey || !canRetryInteraction(attempt)) {
      if (reason === "timeout") await failOverlayWithDom(p, selector, reason, expectedMode);
      failed(reason);
    }
    await walk(p, anchor);
    await p.evaluate(blurActiveElement);
    await p.keyboard.press(retryKey);
  }

  // B5az resolved a visible title hub button before locator.evaluate stalled
  // under Lane 2 CDP/SwiftShader. Page evaluation succeeded before the stall,
  // and the failure snapshot succeeded afterward.
  await releaseSteeringMouse(p);
  const evaluateClick = (activate) =>
    boundedPromise(p.evaluate(overlayClickFrame, { selector, activate }), evaluateTimeout);
  const attempts = [];
  let fallbackError;
  for (let attempt = 1; attempt <= 3; attempt++) {
    const reason = await waitForInteraction(
      p, overlayConfig(selector, referenceHp, expectedMode), overlayWaitFrame, attemptTimeout,
    );
    if (reason === "dead" || reason === "watchdog") failed(reason);
    const result = reason === "ready"
      ? await evaluateClick(true).catch((error) => ({ reason: errorText(error) }))
      : { reason };
    const decision = overlayClickDecision(attempt, result);
    if (decision === "clicked") return;
    attempts.push(result ?? { reason: "evaluate-timeout" });
    if (decision === "fallback") {
      try {
        await p.locator(selector).filter({ visible: true }).first().click({
          force: true, timeout: attemptTimeout,
        });
        return;
      } catch (error) {
        fallbackError = errorText(error);
      }
    }
  }

  const [dom, control, interaction] = await Promise.all([
    captureOverlayDomSummary(p, selector),
    evaluateClick(false).catch((error) => ({ reason: errorText(error) })),
    boundedPromise(p.evaluate(interactionStateFrame), evaluateTimeout).catch(() => null),
  ]);
  const summary = { dom, control: control ?? null, interaction: interaction ?? null, fallbackError, attempts };
  const traces = walkTraces.get(p);
  traces?.poll.append(traces.nextId, [{
    ...interaction, event: "overlayClickFailure", selector, summary,
  }]);
  failed(JSON.stringify(summary).slice(0, 3000));
}
export async function action(p, a, extra = "", options) {
  await click(p, `#overlay [data-action="${a}"]:not(:disabled)${extra}`, options);
}
export async function mode(p, expected) {
  p = currentPage(p);
  const result = await p.waitForFunction(
    interactionWaitFrame,
    { expected: [expected], allowSupply: false },
    { polling: "raf", timeout: 180000 },
  );
  try {
    assert.equal(await result.jsonValue(), expected);
  } finally {
    await result.dispose();
  }
}
async function waitForInteraction(p, config, frame = interactionWaitFrame, timeout = 15000) {
  try {
    const result = await p.waitForFunction(
      frame, config, { polling: "raf", timeout },
    );
    try {
      return await result.jsonValue();
    } finally {
      await result.dispose();
    }
  } catch (error) {
    if (error.name !== "TimeoutError") throw error;
    return "timeout";
  }
}

export function cluePromptWaitFrame({ start, expected, promptTitle, interactionId, readSource, decisionSource }) {
  const read = eval(`(${readSource})`);
  const decide = eval(`(${decisionSource})`);
  const state = read({ promptTitle, interactionId });
  const reason = decide(state, start, expected);
  if (!reason) return false;
  if (reason === "matched") document.activeElement?.blur?.();
  return { reason, state };
}

export function interactionRetreatFrame(config) {
  const steer = typeof window === "undefined" ? undefined : window.__dustSteer;
  if (typeof dustDiagnostics !== "function") return { reason: "no-steer", state: undefined };
  const { mode, player, challenge } = dustDiagnostics();
  const simTime = challenge?.activeSeconds;
  const pos = player && { x: player.x, z: player.z };
  const state = { mode, hp: player?.hp, pos, simTime };
  const runtime = config.runtime ??= { phase: "retreat", startedSim: simTime };
  const decide = eval(`(${config.decisionSource})`);
  const reason = decide(state, runtime, config);
  if (reason === "steer-cover" || reason === "steer-anchor") {
    if (typeof steer?.setPath !== "function") return { reason: "no-steer", state };
    const point = reason === "steer-cover" ? config.coverPoint : config.anchor;
    const command = steer.setPath({
      walkId: steer.walkId, route: [pos, point], target: point, arrivalTol: 0.06,
      pushing: false, coverPoints: [], expectInteraction: undefined, guardZone: false,
      reinstall: true, commandedAtSim: simTime,
    }, false);
    if (command?.captured === false) {
      steer.stop?.("no-steer");
      return { reason: "no-steer", state };
    }
    if (reason === "steer-anchor") runtime.phase = "approach";
    runtime.steered = true;
    return false;
  }
  if (!reason) return false;
  if (runtime.steered) steer?.stop?.(reason);
  return { reason, state };
}

const pageIsClosed = (page) => page.isClosed?.() === true;

function normalizedInteractionState(state) {
  return {
    mode: state?.mode ?? null,
    mission: state?.mission ?? null,
    onward: state?.field?.onward?.index ?? state?.onward ?? null,
    hp: state?.player?.hp ?? state?.hp ?? null,
  };
}

async function cdpTargetSummary(endpoint) {
  if (!endpoint) return null;
  try {
    const address = new URL(endpoint);
    if (address.protocol === "ws:") address.protocol = "http:";
    if (address.protocol === "wss:") address.protocol = "https:";
    const response = await fetch(new URL("/json/list", address), {
      signal: AbortSignal.timeout(1000),
    });
    if (!response.ok) return null;
    const targets = await response.json();
    return targets.slice(0, 8).map(({ id, type, url }) => ({
      id: String(id).slice(0, 80),
      type: String(type).slice(0, 40),
      url: String(url).slice(0, 240),
    }));
  } catch {
    return null;
  }
}

async function reacquireInteractionPage(page, before, modes, trace, evidence, read) {
  const context = page.context?.();
  const browser = context?.browser?.();
  const descriptors = new Map();
  const collect = (contexts) => {
    for (const candidate of contexts.flatMap((context) => context.pages?.() ?? [])) {
      const resolved = currentPage(candidate);
      if (descriptors.has(resolved)) continue;
      descriptors.set(resolved, { page: resolved, url: resolved.url?.(), closed: pageIsClosed(resolved) });
    }
    evidence.candidates = [...descriptors.values()].slice(0, 8).map(({ url, closed }) => ({
      url: url?.slice(0, 240) ?? null, closed,
    }));
    return gamePageCandidates([...descriptors.values()], url);
  };

  let connected;
  let candidates = collect(browser?.isConnected?.() === false
    ? []
    : [...new Set([...(context ? [context] : []), ...(browser?.contexts?.() ?? [])])]);
  const endpoint = process.env.DUST_CDP_URL;
  if (!candidates.length && endpoint) {
    try {
      const override = process.env.DUST_PLAYWRIGHT_MODULE;
      const { chromium } = await import(override
        ? pathToFileURL(resolve(override)).href
        : new URL("../../games/dust-redemption/node_modules/playwright/index.mjs", import.meta.url).href);
      for (let attempt = 1; attempt <= 2 && !candidates.length; attempt++) {
        trace("reconnectAttempt", before, { source: "cdp", attempt });
        try {
          connected = await chromium.connectOverCDP(endpoint, { timeout: 2000 });
          candidates = collect(connected.contexts());
          if (!candidates.length) await boundedPromise(connected.close(), 1000);
        } catch (error) {
          evidence.cdpError = errorText(error);
        }
      }
    } catch (error) {
      evidence.cdpError = errorText(error);
    }
  }

  const deadline = performance.now() + 4000;
  for (const candidate of candidates) {
    const remaining = deadline - performance.now();
    if (remaining <= 0) break;
    let after = null;
    let state;
    let full;
    let decision = "unavailable";
    try {
      full = await boundedPromise(candidate.page.evaluate(() => dustDiagnostics()), Math.min(remaining, 1000));
      if (full) {
        after = normalizedInteractionState(full);
        decision = interactReconnectDecision(before, after, modes);
        if (decision === "retry") {
          state = await boundedPromise(read(true, candidate.page), Math.min(1000, Math.max(0, deadline - performance.now())));
          decision = state ? interactReconnectDecision(before, normalizedInteractionState(state), modes) : "unavailable";
          if (state) after = normalizedInteractionState(state);
        }
      }
    } catch (error) {
      decision = "unavailable";
      evidence.verificationError = errorText(error);
    }
    evidence.after = after;
    trace("stateVerification", after, { decision, before, url: candidate.url.slice(0, 240) });
    if ((decision !== "arrived" && decision !== "retry") || pageIsClosed(candidate.page)) continue;
    const replacement = candidate.page;
    if (replacement !== page) pageReplacements.set(page, replacement);
    if (connected && replacement !== page) reconnectBrowsers.set(replacement, connected);
    walkTraces.set(replacement, walkTraces.get(page));
    fullSnapshots.set(replacement, full);
    trace("reconnectResult", after, { decision });
    return { page: replacement, state, decision, after };
  }
  if (connected?.isConnected()) await boundedPromise(connected.close(), 1000).catch(() => {});
  evidence.reason = candidates.length ? "no-state-match" : "no-game-page";
  trace("reconnectResult", evidence.after, { reason: evidence.reason });
}

export async function interact(p, expected, options = {}) {
  p = currentPage(p);
  const modes = Array.isArray(expected) ? expected : [expected];
  const assertExpected = (actual) => {
    if (modes.length === 1) assert.equal(actual, modes[0]);
    else assert.ok(modes.includes(actual), `Expected ${modes.join(" or ")}, got ${actual}`);
  };
  const checkAlive = (state) => {
    if (state.mode === "dead" || state.hp <= 0) assertExpected("dead");
  };
  const traces = campaignTraces(p);
  const trace = (event, state, details = {}) => {
    traces.poll.append(traces.nextId, [{ ...state, event, ...details }]);
  };
  const {
    target, resolveTarget, radius = 0.05, interactionId, expectInteraction, interactionTarget,
    interactionRadius = expectInteraction?.interactionRadius ?? 1.6,
  } = options;
  let { promptTitle } = options;
  const approach = async (point) => {
    const walkRadius = Math.max(radius, 0.06);
    const expectedInteraction = {
      id: interactionId ?? expectInteraction?.id, modes,
      promptTitles: [], interactionRadius, autoFire: false, requireAnchor: true,
    };
    try {
      return await walk(p, point, {
        radius: Math.min(walkRadius, interactionApproachRadius(interactionRadius)),
        expectInteraction: expectedInteraction,
      });
    } catch (error) {
      if (!(error instanceof NoReachableRouteError)) throw error;
      return walk(p, point, {
        radius: Math.min(walkRadius, interactionRadius),
        expectInteraction: expectedInteraction,
      });
    }
  };
  const read = (blur = false, page = p) =>
    page.evaluate(interactionStateFrame, { promptTitle, interactionId, blur });
  const requireOpenPage = () => {
    if (pageIsClosed(p)) throw Error("Target page has been closed");
  };
  let lifecycle;
  const recover = async (error, state, phase) => {
    if (!isTargetClosedError(error)) throw error;
    const before = normalizedInteractionState(state);
    trace("pageClosed", before, { phase, error: errorText(error) });
    if (!lifecycle) {
      if (promptTitle === undefined) promptTitle = state?.prompt?.replace(/^E\s+/, "") || null;
      lifecycle = { before, after: null, candidates: [], endpointPresent: Boolean(process.env.DUST_CDP_URL) };
      trace("reconnectAttempt", before, { source: "existing" });
      let result;
      try {
        result = await reacquireInteractionPage(p, before, modes, trace, lifecycle, read);
      } catch (reconnectError) {
        lifecycle.reason = "reconnect-error";
        lifecycle.reconnectError = errorText(reconnectError);
        trace("reconnectResult", lifecycle.after, { reason: lifecycle.reason });
      }
      if (result) {
        p = result.page;
        return result;
      }
    } else {
      lifecycle.reason = "replacement-closed";
      trace("reconnectResult", before, { reason: lifecycle.reason });
    }
    lifecycle.targets = await cdpTargetSummary(process.env.DUST_CDP_URL);
    const failure = new Error(`Interaction page lifecycle failure: ${JSON.stringify(lifecycle)}`, { cause: error });
    attachCampaignWalkTraces(p, failure);
    throw failure;
  };

  let retreatCount = 0;
  let allowSupply = true;
  let anchor = target;
  let coverAnchor;
  let verifiedCover = null;
  let evidence = interactionThreatEvidence();
  for (let attempt = 1; ; attempt++) {
    let state;
    try {
      requireOpenPage();
      state = await read(true);
    } catch (error) {
      const result = await recover(error, fullSnapshots.get(p), "read");
      if (result.decision === "arrived") return result.after.mode;
      state = result.state;
    }
    checkAlive(state);
    if (modes.includes(state.mode)) return state.mode;
    if (resolveTarget && (attempt > 1 || !anchor || !state.matched)) anchor = await resolveTarget();
    const decideApproach = (phase) => {
      const gap = (point) => point && (state.pos
        ? Math.hypot(state.pos.x - point.x, state.pos.z - point.z) : Infinity);
      const gaps = { anchorGap: gap(anchor), targetGap: gap(interactionTarget ?? anchor) };
      const decision = interactApproachDecision({ ...gaps, matched: state.matched, radius, interactionRadius });
      if (anchor || interactionTarget) {
        trace("interactionApproach", state, { attempt, phase, decision, ...gaps, radius, interactionRadius });
      }
      return decision;
    };
    const approachDecision = decideApproach("arrival");
    if (options.promptTitle !== undefined) trace("interactionPrompt", state, { attempt });
    if (anchor && (approachDecision === "approach" || (!state.matched && resolveTarget))) {
      await approach(anchor);
      state = await read(true);
      checkAlive(state);
      if (modes.includes(state.mode)) return state.mode;
      trace("interactionPrompt", state, { attempt });
    }
    if ((target || resolveTarget) && anchor &&
        (anchor.x !== coverAnchor?.x || anchor.z !== coverAnchor?.z)) {
      const d = await snapshot(p);
      checkAlive({ mode: d.mode, hp: d.player?.hp });
      if (modes.includes(d.mode)) return d.mode;
      evidence = interactionThreatEvidence(d.enemies);
      verifiedCover = interactionCoverPoint(
        d.player, anchor, d.enemies?.filter((enemy) => enemy.hp > 0), d.colliders,
      );
      coverAnchor = { x: anchor.x, z: anchor.z };
    }

    let reason;
    let modeWatchdogState;
    let referenceHp = state.hp;
    const waitingForPrompt = !state.matched;
    if (waitingForPrompt) {
      const ready = await waitForInteraction(p, {
        start: { hp: state.hp, simTime: state.simTime }, expected: modes, promptTitle, interactionId,
        readSource: interactionStateFrame.toString(), decisionSource: cluePromptWaitDecision.toString(),
      }, cluePromptWaitFrame, 2500);
      reason = ready === "timeout" ? "watchdog" : ready.reason;
      state = ready.state ?? await read();
      if (reason === "matched") trace("interactionPrompt", state, { attempt });
    }
    const promptAborted = waitingForPrompt && reason === "watchdog";
    const promptReady = !waitingForPrompt || reason === "matched";
    if (promptReady && arrivalSupplyDue({ hp: state.hp, ...state.supplies, allowSupply })) {
      allowSupply = false;
      await pressSupply(p);
    }
    if (promptReady) {
      if (anchor || interactionTarget || promptTitle !== undefined || !allowSupply) state = await read(true);
      checkAlive(state);
      if (modes.includes(state.mode)) return state.mode;
      reason = decideApproach("before-press");
    }
    if (reason === "press") {
      referenceHp = state.hp;
      const startSimTime = state.simTime;
      try {
        requireOpenPage();
        await p.keyboard.press("KeyE");
      } catch (error) {
        const result = await recover(error, state, "press");
        if (result.decision === "arrived") return result.after.mode;
        attempt--;
        continue;
      }
      const waitForMode = () => waitForInteraction(p, {
        expected: modes, referenceHp, startSimTime, allowSupply, ...evidence, coverAvailable: Boolean(verifiedCover),
        ...(verifiedCover && { watchdogState: true }),
      });
      let result = await waitForMode();
      reason = result.reason ?? result;
      if (reason === "supply") {
        state = (await pressSupply(p)).state;
        checkAlive(state);
        allowSupply = false;
        referenceHp = state.hp;
        result = await waitForMode();
        reason = result.reason ?? result;
      }
      modeWatchdogState = result.state;
      state = modeWatchdogState ?? state;
    }
    if (reason === "dead") assertExpected("dead");
    if (modes.includes(reason)) return reason;

    if (!promptAborted && !modeWatchdogState) state = await read();
    checkAlive(state);
    if (modes.includes(state.mode)) return state.mode;
    trace("interactionRetry", state, { attempt, reason });
    if (reason === "watchdog") {
      const phase = promptAborted ? "prompt" : "mode";
      const drop = referenceHp - state.hp;
      trace("interactionAbort", state, { ...evidence, drop, coverPoint: verifiedCover, retreatCount, phase });
      if (verifiedCover && canRetryInteraction(attempt) && retreatCount < 3) {
        const retreat = await waitForInteraction(p, {
          expected: modes, coverPoint: verifiedCover, anchor, radius,
          decisionSource: interactionRetreatDecision.toString(),
        }, interactionRetreatFrame, 30000);
        if (retreat.reason === "returned") {
          retreatCount++;
          trace("interactionWatchdog", state, {
            ...evidence, drop, coverPoint: verifiedCover, retreatCount, phase, retreatMode: "page",
          });
          continue;
        }
        if (retreat.reason === "dead" || modes.includes(retreat.reason)) {
          trace("interactionWatchdog", state, {
            ...evidence, drop, coverPoint: verifiedCover, retreatCount, phase, retreatMode: "page",
          });
          checkAlive(retreat.state);
          return retreat.reason;
        }
      }
      const coverPoint = canRetryInteraction(attempt) && retreatCount < 2 ? verifiedCover : null;
      if (coverPoint) retreatCount++;
      trace("interactionWatchdog", state, {
        ...evidence, drop, coverPoint, retreatCount,
        ...(coverPoint && { retreatMode: "walk" }),
        ...(promptAborted && { phase: "prompt" }),
      });
      if (coverPoint) {
        await walk(p, coverPoint, radius);
        state = await read();
        checkAlive(state);
      }
      if (canRetryInteraction(attempt) && allowSupply && state.hp < 35 && state.supplies?.itemsUsed === 0) {
        checkAlive((await pressSupply(p)).state);
        allowSupply = false;
      }
    }
    if (!canRetryInteraction(attempt)) {
      assert.ok(!promptAborted,
        `Expected interaction prompt ${JSON.stringify(promptTitle)}, got ${JSON.stringify(state.prompt)}`);
      assertExpected(state.mode);
    }
  }
}
export function fieldStepReadyFrame(step) {
  const d = dustDiagnostics();
  if (d.field?.state?.progress?.[d.field.active]?.includes(step)) return true;
  const el = document.querySelector(`#overlay [data-step="${step}"]`);
  return Boolean(el && !el.disabled);
}

export async function waitForFieldStep(p, step) {
  const result = await p.waitForFunction(
    fieldStepReadyFrame, step, { polling: "raf", timeout: 15000 },
  );
  await result.dispose();
}

export async function start(p) {
  await p.goto(url);
  await mode(p, "title");
  await action(p, "hub");
  await action(p, "brief");
  await action(p, "deploy");
  await mode(p, "playing");
}
function reachedSheet(d, target) {
  if (d.mode !== "field" || d.field?.traversal) return false;
  const gap = Math.hypot(d.player.x - target.x, d.player.z - target.z);
  if (gap < 2) return true;
  // Escort completion opens its real sheet within the authored 3m arrival
  // threshold. All three identities must have arrived; this never accepts an
  // arbitrary interruption or changes their/player positions.
  return (
    gap < 3.1 &&
    d.field.active === "night-escort" &&
    d.field.state.progress["night-escort"]?.includes("group-checkpoints") &&
    d.nightFlow?.party.members.length === 3 &&
    d.nightFlow.party.members.every((m) => m.state === "safe")
  );
}
export class NoReachableRouteError extends Error {}

export function pageSteeringInstall({
  walkId,
  route,
  target,
  arrivalTol,
  pushing,
  steeringSource,
  stuckSource,
  slideSource,
  recoveryVerificationSource,
  tickMs,
  coverExposureSource,
  coverPauseSource,
  telegraphsClearSource,
  escortFollowersSource,
  escortPaceSource,
  escortPaceScaleSource,
  escortTraceSource,
  pressureWatchdogSource,
  controllerHeartbeatSource,
  telegraphCoverSource,
  reinstall,
  pageSupplySource,
  escortDecision,
  recoveryRoute,
  coverPoints,
  checkTouch,
  commandedAtSim,
  expectInteraction,
  arrivalInteractSource,
  arrivalInteractRetrySource,
  promptApproachSource,
  guardZone,
}) {
  if (checkTouch && !document.body.classList.contains("touch"))
    return { active: false, reason: "keyboard" };
  const pad = document.querySelector("#move-pad");
  if (!pad || typeof dustDiagnostics !== "function")
    return {
      active: false,
      reason: pad ? "missing diagnostics" : "missing move pad",
    };

  const command = {
    walkId, route, target, arrivalTol, pushing, escortDecision, recoveryRoute,
    coverPoints, expectInteraction, guardZone, reinstall, commandedAtSim,
  };
  if (window.__dustSteer) return window.__dustSteer.setPath(command, false, true);

  const decide = eval(`(${steeringSource})`);
  const decideStuck = stuckSource && eval(`(${stuckSource})`);
  const verifyRecovery = recoveryVerificationSource && eval(`(${recoveryVerificationSource})`);
  const tangent = slideSource && eval(`(${slideSource})`);
  const isExposed = eval(`(${coverExposureSource})`);
  const canHold = eval(`(${coverPauseSource})`);
  const aimClear = eval(`(${telegraphsClearSource})`);
  const followersOf = escortFollowersSource && eval(`(${escortFollowersSource})`);
  const escortPaceScale = escortPaceScaleSource && eval(`(${escortPaceScaleSource})`);
  const paceFor = escortPaceSource && eval(`(${escortPaceSource})`);
  const traceEscort = escortTraceSource && eval(`(${escortTraceSource})`);
  const watchdogDue = pressureWatchdogSource && eval(`(${pressureWatchdogSource})`);
  const heartbeatDue = controllerHeartbeatSource && eval(`(${controllerHeartbeatSource})`);
  const telegraphDue = telegraphCoverSource && eval(`(${telegraphCoverSource})`);
  const supplyDue = pageSupplySource && eval(`(${pageSupplySource})`);

  const decideArrival = arrivalInteractSource && eval(`(${arrivalInteractSource})`);
  const decideArrivalRetry = arrivalInteractRetrySource && eval(`(${arrivalInteractRetrySource})`);
  const promptInRange = promptApproachSource && eval(`(${promptApproachSource})`);

  function pressKey(code, key) {
    const keys = { code, key, bubbles: true, cancelable: true };
    window.dispatchEvent(new KeyboardEvent("keydown", keys));
    window.dispatchEvent(new KeyboardEvent("keyup", keys));
  }

  function finishArrival(diagnostics) {
    if (diagnostics.mode === "dead" || diagnostics.player.hp <= 0) {
      state.stop("death");
      return;
    }
    const expected = state.expectInteraction;
    if (expected && decideArrival) {
      const { mode, player, challenge, enemies } = diagnostics;
      const simTime = challenge.activeSeconds;
      const context = document.querySelector("#context");
      const prompt = context?.textContent ?? "";
      const gap = expected.anchor && Math.hypot(expected.anchor.x - player.x, expected.anchor.z - player.z);
      const elapsed = simTime - state.arrivalLatch.simTime;
      const matched = decideArrival(expected, prompt, 0) === "fire";
      const decision = gap > expected.interactionRadius ? "fallback" : decideArrival(
        expected, prompt, elapsed, mode,
      );
      const evidence = {
        simTime, hp: player.hp, prompt, id: expected.id, expectedModes: expected.modes,
        gap, radius: expected.radius, interactionRadius: expected.interactionRadius,
      };
      if (expected.modes.includes(mode) && state.interactStarted) {
        state.trace.push({ event: "arrivalInteract", ...evidence, decision: "success", actualMode: mode });
      } else if (!state.interactStarted && decision === "wait") {
        return;
      } else if (!state.interactStarted && decision === "fire") {
        state.interactStarted = true;
        pressKey("KeyE", "e");
        const actualMode = dustDiagnostics().mode;
        state.trace.push({ event: "arrivalInteract", ...evidence, decision, actualMode });
        if (!expected.modes.includes(actualMode)) return;
      } else if (mode === "playing" && (matched || state.interactStarted) && decideArrivalRetry) {
        state.interactStarted = true;
        const attempt = ++state.interactRetries;
        const telegraph = aimClear ? !aimClear(enemies) : false;
        const method = decideArrivalRetry({
          attempt, elapsed, mode, matched, gap, radius: expected.radius,
          hp: player.hp, exposed: isExposed?.(enemies), telegraph,
        });
        const row = { ...evidence, method, attempt, modeBefore: mode, telegraph };
        if (method === "fail" || method === "cover") {
          state.trace.push({ event: "arrivalInteractExhausted", ...row, modeAfter: mode });
          state.stop("interact-fallback");
          return;
        }
        if (method === "reposition") {
          state.interactReposition = row;
          state.arrivalLatch = null;
          return;
        }
        if (method === "dom" && typeof context?.click === "function") context.click();
        else pressKey("KeyE", "e");
        const modeAfter = dustDiagnostics().mode;
        state.trace.push({ event: "arrivalInteractRetry", ...row, modeAfter });
        if (!expected.modes.includes(modeAfter)) return;
      } else {
        state.trace.push({ event: "arrivalInteract", ...evidence, decision, actualMode: mode });
        if (state.interactStarted) {
          state.stop(mode === "playing" ? "interact-fallback" : "mode");
          return;
        }
      }
    }
    state.arrived = true;
    state.stop("arrived");
  }

  function escortFields(diagnostics) {
    const followers = followersOf?.(diagnostics) ?? [];
    if (followers.length || state.escortDecision)
      return traceEscort(followers, state.escortDecision);
  }

  function coverSample(diagnostics) {
    const { player, challenge, enemies } = diagnostics;
    return {
      simTime: challenge.activeSeconds,
      hp: player.hp,
      exposed: isExposed(enemies),
      x: player.x,
      z: player.z,
      ...escortFields(diagnostics),
    };
  }

  function endCoverPause(sample) {
    state.coverPause = null;
    state.trace.push({ event: "coverPauseEnd", ...sample });
  }
  const state = {
    active: false,
    pointerId: null,
    pointerType: "mouse",
    lastPointerId: null,
    lastPointerType: "mouse",
    setPath(command, installed, continueWalk = false) {
      const { player, challenge } = dustDiagnostics();
      const sample = {
        simTime: challenge.activeSeconds,
        hp: player.hp,
        pos: { x: player.x, z: player.z },
      };
      // Retreat commands keep the walk ID but start a fresh route.
      const sameWalk = continueWalk && command.walkId != null && command.walkId === state.walkId;
      const reusePath = command.reinstall && sameWalk;
      Object.assign(state, {
        active: true,
        path: reusePath ? state.path : command.recoveryRoute ?? command.route,
        target: reusePath ? state.target : command.recoveryRoute?.at(-1) ?? command.target,
        arrivalTol: command.arrivalTol,
        pushing: command.pushing,
        trace: reusePath ? state.trace : [],
        lastTickWallMs: Date.now(),
        commandedAtSim: command.commandedAtSim ?? sample.simTime,
        watchdogDue: false,
        walkId: command.walkId,
        interactionRetreat: !continueWalk,
        supplyUsed: command.walkId != null && command.walkId === state.walkId && state.supplyUsed,
        lastSim: null,
        ema: null,
        stopReason: null,
        arrived: false,
        arrivalLatch: null,
        interactStarted: false,
        interactRetries: 0,
        interactReposition: null,
        expectInteraction: command.expectInteraction,
        guardZone: Boolean(command.guardZone || (sameWalk && state.guardZone)),
        telegraphCoverDue: Boolean(sameWalk && state.telegraphCoverDue),
        telegraphCoverRouted: Boolean(sameWalk && state.telegraphCoverRouted),
        paused: command.escortDecision?.escortAction === "wait",
        escortDecision: command.escortDecision,
        coverPause: null,
        routeFull: reusePath ? state.routeFull : command.route,
        coverPoints: reusePath ? state.coverPoints : command.coverPoints ?? [],
        referenceHp: sameWalk ? state.referenceHp : player.hp,
        damageReplans: sameWalk ? state.damageReplans : 0,
        paceCapped: false,
        ticks: 0,
        pressuredTicks: sameWalk && state.recoveryVerification ? state.pressuredTicks : 0,
        lastGap: null,
        stuckAnchor: null,
        slide: reusePath ? state.slide : null,
        stuckPoint: sameWalk ? state.stuckPoint : null,
        stuckExhausted: Boolean(sameWalk && state.stuckExhausted),
        stuckRecoveries: sameWalk ? state.stuckRecoveries : 0,
        damageCoverDue: Boolean(sameWalk && state.damageCoverDue),
        recoveryStage: sameWalk ? state.recoveryStage : 0,
        recoveryDue: sameWalk ? state.recoveryDue : null,
        recoveryVerification: sameWalk ? state.recoveryVerification : null,
        recoveryDisplacement: sameWalk ? state.recoveryDisplacement : null,
      });
      if (installed || command.reinstall) restartTickTimer();
      reacquireCapture(sample.simTime);
      if (state.pointerId !== null) tick();
      return { active: true, installed, captured: state.pointerId !== null, ...sample };
    },
    startCoverPause() {
      const diagnostics = dustDiagnostics();
      const sample = coverSample(diagnostics);
      if (!state.active || diagnostics.mode !== "playing" || !canHold(sample))
        return false;
      state.stuckAnchor = state.slide = null;
      state.coverPause = sample;
      state.trace.push({ event: "coverPauseStart", ...sample });
      dispatch("pointermove");
      return true;
    },
    replan(path, reason) {
      state.trace.push({ event: "replan", ...coverSample(dustDiagnostics()), reason });
      state.stuckAnchor = state.slide = null;
      state.path = path;
      state.target = path.at(-1);
    },
    stop(reason) {
      if (!state.active) return;
      state.active = false;
      state.stuckAnchor = state.slide = null;
      state.stopReason = reason;
      try {
        if (state.coverPause) endCoverPause(coverSample(dustDiagnostics()));
      } finally {
        try {
          dispatch("pointermove");
        } catch {
          state.stopReason = "error";
        }
      }
    },
  };

  function capture(event) {
    if (!event.isTrusted) return;
    state.lastPointerId = event.pointerId;
    state.lastPointerType = event.pointerType;
    if (!pad.hasPointerCapture(event.pointerId)) return;
    state.pointerId = event.pointerId;
    state.pointerType = event.pointerType;
    if (state.active) tick();
  }

  function release(event) {
    if (event.pointerId === state.pointerId && !pad.hasPointerCapture(event.pointerId))
      state.pointerId = null;
  }

  function reacquireCapture(simTime) {
    if (state.pointerId !== null && pad.hasPointerCapture(state.pointerId)) return;
    state.pointerId = null;
    const { lastPointerId, lastPointerType } = state;
    if (lastPointerId === null) return;
    // Reinitialize the game's pad listener as well as native capture.
    try {
      if (typeof PointerEvent === "function")
        dispatch("pointerdown", 0, 0, lastPointerId, lastPointerType);
      if (!pad.hasPointerCapture(lastPointerId)) pad.setPointerCapture?.(lastPointerId);
    } catch {
      // The browser may have already ended this pointer.
    }
    if (!pad.hasPointerCapture(lastPointerId)) return;
    state.pointerId = lastPointerId;
    state.pointerType = lastPointerType;
    state.trace.push({ event: "captureReacquired", simTime, pointerId: lastPointerId });
  }

  function endPointer(event) {
    if (!event.isTrusted || event.pointerId !== state.lastPointerId) return;
    state.lastPointerId = null;
    state.pointerId = null;
  }

  function dispatch(type, x = 0, y = 0, pointerId = state.pointerId,
    pointerType = state.pointerType) {
    if (pointerId === null) return;
    const rect = pad.getBoundingClientRect();
    pad.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        pointerId,
        pointerType,
        clientX: rect.left + rect.width / 2 + x * rect.width * 0.38,
        clientY: rect.top + rect.height / 2 + y * rect.height * 0.38,
        buttons: 1,
        isPrimary: true,
      }),
    );
  }

  function routeToNearestCover(player, reason) {
    let point = state.coverPoints[0];
    for (const candidate of state.coverPoints)
      if (Math.hypot(candidate.x - player.x, candidate.z - player.z) <
          Math.hypot(point.x - player.x, point.z - player.z))
        point = candidate;
    state.replan([
      { x: player.x, z: player.z },
      ...state.routeFull.slice(point.routeIndex),
    ], reason);
    return point;
  }

  function recordRecovery(kind, stage, displacement, decision, pos, simTime) {
    const verified = decision === "verified";
    const sample = { kind, stage, displacement, decision, verified, pos, simTime };
    state.recoveryDisplacement = sample;
    state.trace.push({ event: "recoveryDisplacement", ...sample });
    state.recoveryDue = verified ? null : {
      kind, stage, reason: decision, displacement, pos, simTime,
    };
    state.stuckPoint = verified ? null : pos;
    state.stuckAnchor = null;
    state.slide = null;
  }

  function finishSlide(player, simTime, gap) {
    const pos = { x: player.x, z: player.z };
    const displacement = Math.hypot(pos.x - state.slide.pos.x, pos.z - state.slide.pos.z);
    state.trace.push({
      event: "slide", action: "end", simTime, hp: player.hp, pos, gap, displacement,
    });
    recordRecovery("slide", state.recoveryStage, displacement,
      displacement > 0.3 ? "verified" : "no-displacement", pos, simTime);
  }

  function updateRecoveryVerification(player, simTime) {
    if (!state.recoveryVerification || !verifyRecovery) return false;
    const { kind, stage } = state.recoveryVerification;
    const pos = { x: player.x, z: player.z };
    const { decision, displacement } = verifyRecovery(state.recoveryVerification, {
      simTime, pos, pressuredTicks: state.pressuredTicks,
    });
    if (decision === "pending") return false;
    state.recoveryVerification = null;
    recordRecovery(kind, stage, displacement, decision, pos, simTime);
    return Boolean(state.recoveryDue);
  }

  function trackStuck(player, simTime, gap, pressure, segment) {
    const pos = { x: player.x, z: player.z };
    const anchor = state.stuckAnchor;
    if (!anchor || Math.hypot(pos.x - anchor.x, pos.z - anchor.z) >= 0.05)
      state.stuckAnchor = { ...pos, simTime };
    const stuck = decideStuck(state.stuckAnchor, pos, simTime, pressure, state.stuckRecoveries);
    if (!stuck) return;
    const sample = { simTime, hp: player.hp, pos, gap, recovery: state.stuckRecoveries };
    state.trace.push({ event: "stuck", ...sample });
    if (stuck === "exhausted") {
      state.stuckExhausted = true;
      state.stuckPoint = pos;
      return;
    }
    state.stuckRecoveries++;
    const direction = tangent?.(state.path, segment);
    state.slide = { pos, simTime, pressure, direction };
    state.trace.push({ event: "slide", action: "start", ...sample, direction });
    if (!direction) finishSlide(player, simTime, gap);
  }

  let tickTimer;
  function restartTickTimer() {
    if (tickTimer !== undefined) clearInterval(tickTimer);
    tickTimer = setInterval(tick, tickMs);
  }

  function tick() {
    if (!state.active) return;
    state.lastTickWallMs = Date.now();
    state.ticks++;
    try {
      const diagnostics = dustDiagnostics();
      const { mode, player, camera, challenge, field, enemies } = diagnostics;
      const simTime = challenge.activeSeconds;
      if (state.arrivalLatch) {
        finishArrival(diagnostics);
        return;
      }
      const expected = state.expectInteraction;
      const reposition = state.interactReposition;
      const repositionTarget = reposition && (expected.anchor ?? state.target);
      if (reposition) {
        const gap = Math.hypot(repositionTarget.x - player.x, repositionTarget.z - player.z);
        if (gap <= state.arrivalTol || simTime - reposition.simTime >= 1 ||
            mode !== "playing" || player.hp <= 0) {
          state.trace.push({ event: "arrivalInteractRetry", ...reposition, modeAfter: mode });
          state.interactReposition = null;
          state.arrivalLatch = { simTime, hp: player.hp, gap };
          dispatch("pointermove");
          finishArrival(diagnostics);
          return;
        }
      }
      if (!reposition && mode === "playing" && player.hp > 0 && expected?.anchor && promptInRange && decideArrival) {
        const gap = Math.hypot(expected.anchor.x - player.x, expected.anchor.z - player.z);
        const exposed = enemies?.some((enemy) => enemy.shotLineClear === true && (enemy.hp ?? 1) > 0);
        if (promptInRange({ ...expected, gap, hp: player.hp, exposed }) &&
            decideArrival(expected, document.querySelector("#context")?.textContent ?? "", 0, mode) === "fire") {
          state.arrivalLatch = { simTime, hp: player.hp, gap };
          finishArrival(diagnostics);
          return;
        }
      }
      if (mode === "playing" || mode === "town-walk") reacquireCapture(simTime);
      if (!state.interactionRetreat && !state.supplyUsed && supplyDue?.(diagnostics) &&
          typeof KeyboardEvent === "function" && typeof window.dispatchEvent === "function") {
        const supply = {
          event: "supplyUse", simTime, hp: player.hp, pos: { x: player.x, z: player.z },
          medkit: diagnostics.profile.inventory.medkit, itemsUsed: diagnostics.stats.itemsUsed,
        };
        state.supplyUsed = true;
        pressKey("KeyF", "f");
        const after = dustDiagnostics();
        const applied = after.player.hp > supply.hp || after.stats.itemsUsed > supply.itemsUsed;
        const decision = {
          ...supply, due: true, available: true, statsItemsUsed: supply.itemsUsed, mode,
          pressOutcome: applied ? "applied" : "pressed-unconfirmed",
        };
        state.trace.push(supply, {
          ...decision, event: "supplyDecision", guardZone: state.guardZone, applied,
        });
        if (!applied) state.trace.push({ ...decision, event: "supplyUnavailable" });
      }
      if (state.lastSim !== null && simTime > state.lastSim) {
        const delta = simTime - state.lastSim;
        state.ema = state.ema === null ? delta : 0.5 * (state.ema + delta);
      }
      state.lastSim = simTime;
      if (state.coverPause) {
        const sample = coverSample(diagnostics);
        if (!canHold(sample, state.coverPause) || aimClear(enemies))
          endCoverPause(sample);
        else state.coverPause.hp = sample.hp;
      }
      const gap = Math.hypot(state.target.x - player.x, state.target.z - player.z);
      if (mode === "playing" && !state.telegraphCoverDue &&
          telegraphDue?.(enemies, {
            guardZone: state.guardZone,
            alreadyRouted: state.telegraphCoverRouted,
            gap, hp: player.hp, referenceHp: state.referenceHp,
          })) {
        const sample = coverSample(diagnostics);
        if (state.coverPoints.length) {
          const point = routeToNearestCover(player, "telegraph");
          state.guardZone = true;
          state.telegraphCoverRouted = true;
          state.trace.push({
            event: "telegraphCover", action: "cover-route", ...sample, coverPoint: point,
          });
        } else {
          state.telegraphCoverDue = true;
          state.trace.push({ event: "telegraphCover", action: "replan-due", ...sample });
        }
      }
      // Damage handling runs page-side so a slow monitor poll cannot leave
      // the player exposed while the driver is still fetching a snapshot.
      if (!state.coverPause && state.damageReplans < 2 &&
          state.referenceHp - player.hp >= 20 && mode === "playing") {
        const sample = coverSample(diagnostics);
        state.referenceHp = player.hp;
        state.damageReplans++;
        if (canHold(sample)) {
          state.stuckAnchor = state.slide = null;
          state.coverPause = sample;
          state.trace.push({ event: "coverPauseStart", ...sample });
          state.trace.push({ event: "damageCover", action: "pause", ...sample });
          dispatch("pointermove");
        } else if (state.coverPoints.length) {
          const point = routeToNearestCover(player, "damage");
          state.trace.push({
            event: "damageCover", action: "cover-route", ...sample,
            coverPoint: point,
          });
        } else {
          state.damageCoverDue = true;
          state.trace.push({ event: "damageCover", action: "no-route-fallback", ...sample });
        }
      }
      if (state.slide && simTime - state.slide.simTime >= 3)
        finishSlide(player, simTime, gap);
      const followers = followersOf?.(diagnostics) ?? [];
      const { scale: paceScale, distance: followerDistance } =
        paceFor?.(followers, player, state.target) ?? { scale: 1, distance: null };
      const escortAction = state.escortDecision?.escortAction;
      const recovering = escortAction === "backtrack" || escortAction === "circle";
      if (paceScale === 1) state.paceCapped = false;
      state.lastGap = gap;
      let pressure = 0;
      let stopReason;
      let nearest;
      try {
        if (mode === "dead" || player.hp <= 0) {
          stopReason = "death";
        } else if (!state.paused && !state.coverPause && !recovering &&
            !reposition && gap <= state.arrivalTol && player.hp > 0) {
          state.stuckAnchor = state.slide = null;
          state.arrivalLatch = { simTime, hp: player.hp, gap };
          state.trace.push({
            event: "arrivalLatch", ...state.arrivalLatch,
            pos: { x: player.x, z: player.z },
          });
          dispatch("pointermove");
          finishArrival(diagnostics);
        } else if (mode === "error") {
          stopReason = "error";
        } else if (mode !== "playing" && mode !== "town-walk") {
          stopReason = "mode";
        } else if (state.paused || state.coverPause) {
          dispatch("pointermove");
        } else {
          const decision = decide(
            reposition ? [player, repositionTarget] : state.path,
            player,
            Math.max(0.12, state.ema ?? 0.48),
            state.pushing || field?.traversal?.type === "push",
          );
          nearest = decision.nearest;
          let dx = decision.lookahead.x - player.x;
          let dz = decision.lookahead.z - player.z;
          let length = Math.hypot(dx, dz);
          if ((length > 0 || state.slide) && state.pointerId !== null) {
            const capPace = !recovering && escortAction !== "wait";
            pressure = decision.pressure * (capPace ? paceScale : 1);
            if (capPace && paceScale < 1 && !state.paceCapped) {
              state.paceCapped = true;
              state.trace.push({
                event: "paceCap", simTime, hp: player.hp, x: player.x, z: player.z,
                paceScale, followerDistance,
              });
            }
            if (!reposition && decideStuck && !state.slide && pressure > 0.5 &&
                !state.stuckPoint && !state.damageCoverDue && !state.recoveryVerification)
              trackStuck(player, simTime, gap, pressure, nearest.segment);
            if (state.slide?.direction) {
              ({ x: dx, z: dz } = state.slide.direction);
              length = 1;
              pressure = state.slide.pressure;
            }
            if (state.stuckPoint) pressure = 0;
            const angle = Math.PI / 4 + (camera * Math.PI) / 2;
            dispatch(
              "pointermove",
              ((dx * Math.cos(angle) - dz * Math.sin(angle)) / length) * pressure,
              ((dx * Math.sin(angle) + dz * Math.cos(angle)) / length) * pressure,
            );
            if (pressure > 0) state.pressuredTicks++;
          } else {
            dispatch("pointermove");
          }
        }
      } finally {
        if (updateRecoveryVerification(player, simTime)) {
          dispatch("pointermove");
          pressure = 0;
        }
        if (pressure <= 0.5) state.stuckAnchor = null;
        state.watchdogDue = watchdogDue?.(state.commandedAtSim, simTime, state.pressuredTicks) ?? false;
        state.trace.push({
          simTime,
          gap,
          pressure,
          hp: player.hp,
          mode,
          x: player.x,
          z: player.z,
          crossTrack: nearest?.distance ?? null,
          remainingDistance: nearest?.remainingDistance,
          ...(followers.length || state.escortDecision
            ? traceEscort(followers, state.escortDecision)
            : undefined),
          paceScale,
          followerDistance,
        });
        if (state.trace.length > 2000)
          state.trace.splice(0, state.trace.length - 2000);
      }
      if (stopReason) state.stop(stopReason);
    } catch {
      state.stop("error");
    }
  }

  window.__dustSteer = state;
  // The game's pad listener runs first and establishes native capture.
  pad.addEventListener("pointerdown", capture);
  pad.addEventListener("lostpointercapture", release);
  window.addEventListener?.("pointerup", endPointer, true);
  window.addEventListener?.("pointercancel", endPointer, true);
  setInterval(() => {
    if (!heartbeatDue?.(state.lastTickWallMs, Date.now(), state.active)) return;
    state.trace.push({ event: "controllerHeartbeatRestart", simTime: state.lastSim });
    restartTickTimer();
    tick();
  }, 100);
  return state.setPath(command, true, true);
}

export function pageSteeringStop(reason) {
  const state = window.__dustSteer;
  if (!state) return null;
  state.stop(reason);
  const { stopReason, arrived, arrivalLatch, trace, pointerId, ticks } = state;
  return { stopReason, arrived, arrivalLatch, trace, pointerId, ticks };
}

export function pageSteeringMonitorReady(wait) {
  wait.started ??= performance.now();
  const state = window.__dustSteer;
  if (!state?.active) return true;
  if (!state.arrivalLatch && (state.watchdogDue || state.stuckPoint || state.damageCoverDue || state.recoveryDue)) return true;
  if (!state.arrivalLatch && performance.now() - wait.started >= wait.interval) return true;
  if (state.arrivalLatch && !wait.ackPending) return false;
  const d = typeof dustDiagnostics === "function" ? dustDiagnostics() : undefined;
  const simTime = d?.challenge?.activeSeconds;
  const elapsed = Number.isFinite(simTime) && Number.isFinite(wait.commandedAtSim)
    ? simTime - wait.commandedAtSim : 0;
  if (wait.ackPending && elapsed >= 2) return true;
  if (state.arrivalLatch) return false;
  // Wake the monitor as soon as the pressure watchdog is due or the player
  // takes meaningful damage, instead of waiting out the fixed interval.
  if (state.pressuredTicks === 0 && elapsed >= 1.5)
    return true;
  return Number.isFinite(wait.referenceHp) &&
    wait.referenceHp - d?.player?.hp >= 10;
}

export function pageCaptureSurfaceStatus() {
  const mode = typeof dustDiagnostics === "function" ? dustDiagnostics().mode : null;
  const canvas = document.querySelector("#world");
  const pad = document.querySelector("#move-pad");
  function visible(element, rect) {
    if (!element || !rect || rect.width <= 0 || rect.height <= 0) return false;
    const style = getComputedStyle(element);
    return style.visibility === "visible" && style.display !== "none" && Number(style.opacity) !== 0;
  }
  const rect = pad?.getBoundingClientRect();
  const padVisible = visible(pad, rect);
  const point = padVisible ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : null;
  const hit = point && document.elementFromPoint(point.x, point.y);
  const controller = window.__dustSteer;
  return {
    mode,
    canvasVisible: visible(canvas, canvas?.getBoundingClientRect()),
    padVisible,
    padRect: rect ? { x: rect.left, y: rect.top, width: rect.width, height: rect.height } : null,
    point,
    padHit: Boolean(hit && (hit === pad || pad.contains(hit))),
    element: hit ? (hit.id ? `#${hit.id}` : hit.tagName.toLowerCase()) : null,
    pointerId: controller?.pointerId ?? null,
    ticks: controller?.ticks ?? null,
    stopReason: controller?.stopReason ?? (controller ? null : "missing"),
  };
}

export function pageSteeringStatus() {
  const diagnostics = typeof dustDiagnostics === "function" ? dustDiagnostics() : undefined;
  const {
    ticks, pressuredTicks, pointerId, stopReason, arrived, arrivalLatch, lastGap, coverPause,
    damageReplans, referenceHp, watchdogDue, lastSim, lastTickWallMs, telegraphCoverDue,
    stuckPoint, stuckExhausted, stuckRecoveries, slide, damageCoverDue,
    recoveryDue, recoveryStage, recoveryDisplacement, recoveryVerification,
    interactReposition, trace,
  } = window.__dustSteer ?? { stopReason: "missing" };
  return {
    ticks, pressuredTicks, pointerId, stopReason, arrived,
    arrivalLatch: arrived ? arrivalLatch : null,
    arrivalPending: !stopReason && Boolean((arrivalLatch && !arrived) || interactReposition),
    arrivalInteractExhausted: stopReason ? trace?.findLast((row) => row.event === "arrivalInteractExhausted") : undefined,
    lastGap,
    coverPaused: Boolean(coverPause),
    damageReplans: damageReplans ?? 0,
    damageReferenceHp: referenceHp ?? null,
    watchdogDue: Boolean(watchdogDue),
    mode: diagnostics?.mode,
    simTime: diagnostics?.challenge?.activeSeconds ?? lastSim,
    lastTickWallMs,
    tickAgeMs: Number.isFinite(lastTickWallMs) ? Date.now() - lastTickWallMs : null,
    telegraphCoverDue: Boolean(telegraphCoverDue),
    stuckDue: Boolean(stuckPoint),
    stuckPoint, stuckExhausted, stuckRecoveries,
    sliding: Boolean(slide),
    recoveryDue, recoveryStage, recoveryDisplacement,
    recoveryVerifying: Boolean(recoveryVerification),
    damageCoverDue: Boolean(damageCoverDue),
  };
}

export function pageSteeringSetPaused(paused) {
  const state = window.__dustSteer;
  if (state?.active) {
    state.paused = paused;
    if (paused) state.stuckAnchor = state.slide = null;
  }
}

export function pageSteeringSetEscort({ decision, route, interaction }) {
  const state = window.__dustSteer;
  if (!state?.active || state.arrivalLatch) return;
  state.escortDecision = decision;
  state.paused = decision.escortAction === "wait";
  if (state.paused) state.stuckAnchor = state.slide = null;
  if (route) state.replan(route);
  if (interaction) {
    state.expectInteraction = interaction.expected;
    if (interaction.coverFallback) state.coverPoints = [];
  }
}

export function pageSteeringStartCoverPause() {
  return window.__dustSteer.startCoverPause();
}

export function pageSteeringReplan(command) {
  const state = window.__dustSteer;
  // Keyboard fallback can consume a pending telegraph after page steering stops.
  if (!state || state.arrivalLatch ||
      (!state.active && !(command.keyboardFallback && state.telegraphCoverDue))) return;
  state.replan(Array.isArray(command) ? command : command.route);
  if (!Array.isArray(command)) {
    state.expectInteraction = command.expected;
    if (command.coverPoints) {
      state.routeFull = command.route;
      state.coverPoints = command.coverPoints;
    }
    if (command.coverFallback) state.coverPoints = [];
    if (command.recoveryStage !== undefined) {
      const { player, challenge } = dustDiagnostics();
      state.recoveryStage = command.recoveryStage;
      state.recoveryDue = null;
      state.recoveryVerification = {
        kind: "replan", stage: command.recoveryStage,
        startedSim: challenge.activeSeconds,
        startPos: { x: player.x, z: player.z },
        startPressuredTicks: state.pressuredTicks,
      };
      state.trace.push({
        event: "recoveryVerification", action: "start", ...state.recoveryVerification,
        simTime: challenge.activeSeconds, pos: state.recoveryVerification.startPos,
        stuckPoint: command.stuckPoint,
      });
    }
  }
  state.stuckPoint = null;
  state.stuckExhausted = false;
  state.damageCoverDue = false;
  state.telegraphCoverDue = false;
  state.telegraphCoverRouted = true;
  state.guardZone = true;
}

const walkTraces = new WeakMap();

export function attachCampaignWalkTraces(page, error) {
  page = currentPage(page);
  const traces = walkTraces.get(page);
  if (traces?.poll.rows.length) error.campaignPollTrace = traces.poll.rows.slice();
  if (traces?.page.rows.length) error.campaignPageTrace = traces.page.rows.slice();
}

function walkPlanningFrame(walkId) {
  const state = globalThis.__dustSteer;
  return {
    ...dustDiagnostics(),
    walkArrivalLatch: state?.walkId === walkId ? state.arrivalLatch : null,
    walkPrompt: document.querySelector("#context")?.textContent ?? "",
    walkSupplyFocus: document.activeElement?.tagName,
  };
}

function finitePoint(point) {
  return Number.isFinite(point?.x) && Number.isFinite(point?.z);
}

function fieldHealInReach(d) {
  const { player, fieldEffects } = d;
  const position = fieldEffects?.healPosition;
  // Live healPosition is an array [x, z] (field-system.js delivers
  // position: [...entry.task.position]; game.js reads [0]/[1]); accept the
  // {x, z} object form too. Game uses strict < 2.4 (nearby()).
  const px = Array.isArray(position) ? position[0] : position?.x;
  const pz = Array.isArray(position) ? position[1] : position?.z;
  return d.mode === "playing" && player?.hp > 0 && player.hp <= 25 &&
    fieldEffects?.healCharges > 0 && Number.isFinite(px) && Number.isFinite(pz) &&
    Math.hypot(player.x - px, player.z - pz) < 2.4;
}

export function fieldHealMoveKeys(player, target, camera = 0) {
  if (!finitePoint(player) || !finitePoint(target)) return null;
  const keys = keyboardKeysForVector(target.x - player.x, target.z - player.z, camera, 0);
  return keys.length ? keys : null;
}

function startFieldHealMove(p, keys, state, target, traces, walkId) {
  const startedWallMs = Date.now();
  let holdWallMs;
  const elapsed = () => holdWallMs ?? Date.now() - startedWallMs;
  const presses = keys.map(async (key) => p.keyboard.down(key));
  const ready = Promise.allSettled(presses);
  let released;
  const stop = (reason) => {
    if (released) return released;
    clearTimeout(timer);
    holdWallMs = elapsed();
    released = Promise.allSettled(presses.map(async (press, index) => {
      await press;
      await p.keyboard.up(keys[index]);
    })).then((results) => {
      traces.page.append(walkId, [{
        event: "fieldHealMove",
        reason: results.some(({ status }) => status === "rejected") ? "error" : reason,
        simTime: state.challenge?.activeSeconds, hp: state.player.hp, keys,
        gap: Math.hypot(target.x - state.player.x, target.z - state.player.z),
        holdWallMs,
      }]);
    });
    return released;
  };
  const timer = setTimeout(() => void stop("wall-cap"), 1000);
  return { ready, stop, elapsed };
}

function fieldHealAppliedFrame({ hp, healCharges }, d = dustDiagnostics()) {
  if (d.player?.hp > hp || d.fieldEffects?.healCharges < healCharges) return true;
  return d.mode === "dead" || d.player?.hp <= 0 ? "dead" : false;
}

export function tetherCargoPosition(field, player, reach = 1.8) {
  if (!Array.isArray(field?.tasks) || !finitePoint(player) ||
      !Number.isFinite(reach) || reach <= 0) return null;
  let nearest = null;
  let nearestDistance = Infinity;
  for (const task of field.tasks) {
    const cargo = task?.cargo;
    if (!finitePoint(cargo)) continue;
    const distance = Math.hypot(cargo.x - player.x, cargo.z - player.z);
    if (distance <= reach + 0.2 && distance < nearestDistance) {
      nearest = { x: cargo.x, z: cargo.z };
      nearestDistance = distance;
    }
  }
  return nearest;
}

export function tetherDetourPoint(options) {
  const {
    player, cargo, tangent, colliders, reach = 1.8, carryOffset = { x: 0, z: -0.7 },
  } = options ?? {};
  if (!finitePoint(player) || !finitePoint(cargo) || !finitePoint(tangent) ||
      !finitePoint(carryOffset) || !Number.isFinite(reach) || reach <= 0 ||
      !Array.isArray(colliders) || !colliders.length ||
      Array.from(colliders).some((box) => !finitePoint(box?.min) || !finitePoint(box?.max) ||
        box.min.x > box.max.x || box.min.z > box.max.z)) return null;
  const tangentLength = Math.hypot(tangent.x, tangent.z);
  if (!tangentLength || !Number.isFinite(tangentLength)) return null;
  const cargoDx = cargo.x - player.x, cargoDz = cargo.z - player.z;
  const cargoDistance = Math.hypot(cargoDx, cargoDz);
  if (!Number.isFinite(cargoDistance)) return null;
  const toCargo = { x: cargoDx / (cargoDistance || 1), z: cargoDz / (cargoDistance || 1) };

  const playerStep = (from, carried, heading) => {
    const proposed = { x: from.x + heading.x * 0.05, z: from.z + heading.z * 0.05 };
    const limited = tetherPosition(from, proposed, carried, reach);
    return moveCircle(from, limited.x - from.x, limited.z - from.z, colliders, 0.34, 23);
  };
  const followCargo = (carrier, carried) => {
    const dx = carrier.x + carryOffset.x - carried.x;
    const dz = carrier.z + carryOffset.z - carried.z;
    const distance = Math.hypot(dx, dz);
    if (distance <= 0.001) return carried;
    const scale = Math.min(distance, 0.10) / distance;
    return moveCircle(carried, dx * scale, dz * scale, colliders, 0.25, 23);
  };
  // Sustained progress is measured along the blocked tangent, not a fixed
  // compass direction: a northbound walk pins on the same tether geometry.
  const along = { x: tangent.x / tangentLength, z: tangent.z / tangentLength };
  function checkSustained(from, carried) {
    let progress = 0;
    for (let step = 0; step < 40; step++) {
      const moved = playerStep(from, carried, along);
      const dx = (moved.x - from.x) * along.x + (moved.z - from.z) * along.z;
      if (dx < 0.01) break;
      progress += dx;
      from = moved;
      carried = followCargo(from, carried);
      if (progress >= 0.5) break;
    }
    return progress;
  }

  let best = null;
  for (const { side, perp } of [
    { side: "left", perp: { x: -tangent.z, z: tangent.x } },
    { side: "right", perp: { x: tangent.z, z: -tangent.x } },
  ]) {
    const dx = perp.x + toCargo.x, dz = perp.z + toCargo.z;
    const length = Math.hypot(dx, dz);
    const heading = length < 1e-6 ? toCargo : { x: dx / length, z: dz / length };
    let point = player, carried = cargo, travelled = 0;
    for (let step = 0; step < 40; step++) {
      const moved = playerStep(point, carried, heading);
      const distance = Math.hypot(moved.x - point.x, moved.z - point.z);
      if (distance < 1e-9) break;
      travelled += distance;
      point = moved;
      carried = followCargo(point, carried);
      const probe = moveCircle(carried, along.x * 0.05, along.z * 0.05, colliders, 0.25, 23);
      if (Math.hypot(probe.x - carried.x, probe.z - carried.z) >= 0.04 && travelled >= 0.5) {
        const sustained = checkSustained(point, carried);
        if (sustained >= 0.5 && (!best || travelled < best.travelled)) {
          best = { point, side, travelled, sustained };
        }
        break;
      }
    }
  }
  return best;
}

function planWalk(d, target, radius, {
  coverOnly = false, coverPoints = [], inflateAround, inflateHalfExtent = 0.9, fromPoint,
} = {}) {
  // The attached cart moves with input. Keep its real collider in the game;
  // omit that one moving body only from this driver's static route search.
  const from = fromPoint ? { ...d.player, x: fromPoint.x, z: fromPoint.z } : d.player;
  const realColliders =
    d.field?.traversal?.type === "push"
      ? d.colliders.filter((b) => b.kind !== "pact-cart")
      : d.colliders;
  const halfExtent = inflateHalfExtent;
  const planningColliders = inflateAround ? [...realColliders, {
    kind: "stuck-recovery",
    min: { x: inflateAround.x - halfExtent, y: 0, z: inflateAround.z - halfExtent },
    max: { x: inflateAround.x + halfExtent, y: 2, z: inflateAround.z + halfExtent },
  }] : realColliders;
  const plan = (from, to, radius, colliders = planningColliders, maxDistance = 120) =>
    planTacticalPath({ from, to, colliders, radius, bounds: 22.5, maxDistance });
  function planAroundStuckPoint(to, radius) {
    const direct = plan(from, to, radius);
    if (direct || !inflateAround) return direct;
    const clearance = halfExtent + radius + 0.12;
    if (Math.abs(from.x - inflateAround.x) >= clearance ||
        Math.abs(from.z - inflateAround.z) >= clearance) return null;
    // A player inside the synthetic box needs a clear exit through the real
    // geometry before the inflated route search can begin.
    const exits = [-1, 0, 1].flatMap((x) => [-1, 0, 1]
      .filter((z) => x || z)
      .map((z) => ({
        x: x ? inflateAround.x + x * clearance : from.x,
        z: z ? inflateAround.z + z * clearance : from.z,
      })));
    let best = null, bestDistance = Infinity;
    const goalX = to.x - from.x, goalZ = to.z - from.z;
    const goalDistance = Math.hypot(goalX, goalZ);
    for (const exit of exits) {
      const dx = exit.x - from.x, dz = exit.z - from.z;
      const exitDistance = Math.hypot(dx, dz);
      // Leaving straight toward the goal can recreate the blocked approach.
      if (dx * goalX + dz * goalZ > 0.9 * exitDistance * goalDistance) continue;
      const approach = plan(from, exit, radius, realColliders);
      if (approach?.length !== 2) continue;
      const onward = plan(exit, to, radius, planningColliders, 120 - exitDistance);
      if (!onward) continue;
      const candidate = [...approach, ...onward.slice(1)];
      const distance = candidate.slice(1).reduce((sum, point, index) =>
        sum + Math.hypot(point.x - candidate[index].x, point.z - candidate[index].z), 0);
      if (distance < bestDistance) {
        best = candidate;
        bestDistance = distance;
      }
    }
    return best;
  }
  const nearestFirst = (a, b) =>
    Math.hypot(a.x - from.x, a.z - from.z) - Math.hypot(b.x - from.x, b.z - from.z);
  const ring = (ringRadius) => Array.from({ length: 24 }, (_, i) => ({
    x: target.x + Math.cos((i * Math.PI) / 12) * ringRadius,
    z: target.z + Math.sin((i * Math.PI) / 12) * ringRadius,
  }));
  const threats = coverOnly ? d.enemies?.filter((enemy) => (enemy.hp ?? 1) > 0) : undefined;
  const candidates = coverOnly ? [
    ...coverWaypoints(coverPoints, threats, d.colliders),
    ...nearbyCoverWaypoints(from, threats, d.colliders),
  ].sort(nearestFirst) : [
    target,
    ...(radius === 0 ? [] : ring(radius)),
  ];
  let path = null;
  let pathRadius;
  const bodyRadii = [d.player.handsOccupied ? 0.8 : 0.45, 0.4, 0.34];
  const attempts = coverOnly
    ? candidates.flatMap((to) => bodyRadii.map((bodyRadius) => ({ to, bodyRadius })))
    : bodyRadii.flatMap((bodyRadius) => candidates.map((to) => ({ to, bodyRadius })));
  if (!coverOnly && radius > 0) {
    // Exhaust the base ring at every body radius before widening the search.
    const expanded = [...ring(radius + 0.25), ...ring(radius + 0.5)];
    attempts.push(...bodyRadii.flatMap((bodyRadius) => expanded.map((to) => ({ to, bodyRadius }))));
  }
  for (const { to, bodyRadius } of attempts) {
    const candidate = planAroundStuckPoint(to, bodyRadius);
    if (!candidate) continue;
    path = candidate;
    pathRadius = bodyRadius;
    break;
  }
  if (!path) {
    throw new NoReachableRouteError(
      `No reachable route to ${JSON.stringify(target)}`,
    );
  }
  if (coverOnly) return {
    path, coverRoute: { routed: true, reason: "unreachable-anchor", waypoint: path.at(-1) },
  };
  const decision = coverRouteDecision(path, d.enemies, d.colliders);
  const coverRoute = { routed: false, reason: decision.reason };
  if (!decision.useCover) return { path, coverRoute };

  const coverSafety = { hp: from.hp, supplyAvailable: supplyAvailable(d) };
  const critical = from.hp > 0 && from.hp < 25 && !coverSafety.supplyAvailable;
  const end = path.at(-1);
  const clearance = pathRadius + 0.22;
  const corners = planningColliders.flatMap((box) => {
    if (box.min.y > 1.35 || box.max.y < 1.35) return [];
    return [box.min.x - clearance, box.max.x + clearance].flatMap((x) =>
      [box.min.z - clearance, box.max.z + clearance].map((z) => ({ x, z })));
  }).filter((point) => nearestPathPoint(path, point).distance <= 5);
  const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const covered = coverWaypoints(corners, decision.threats, d.colliders)
    .sort((a, b) => (distance(from, a) + distance(a, end)) -
      (distance(from, b) + distance(b, end)));
  let bestExposure = decision.exposedDistance;
  coverRoute.reason = "no-lower-exposure-route";
  for (const { x, z } of critical ? covered : covered.slice(0, 8)) {
    const waypoint = { x, z };
    const approach = plan(from, waypoint, pathRadius);
    const onward = approach && plan(waypoint, end, pathRadius);
    if (!onward) continue;
    const candidate = [...approach, ...onward.slice(1)];
    const exposure = decision.exposure(candidate);
    if (!preferCoverRoute(exposure, bestExposure, coverSafety)) continue;
    path = candidate;
    bestExposure = exposure;
    Object.assign(coverRoute, { routed: true, reason: decision.reason, waypoint });
    if (bestExposure === 0) break;
  }
  return { path, coverRoute };
}

function campaignTraces(p) {
  let traces = walkTraces.get(p);
  if (!traces) {
    traces = { nextId: 0, poll: new WalkTrace(), page: new WalkTrace() };
    walkTraces.set(p, traces);
  }
  return traces;
}

export async function walk(p, target, radius = 1.6, replans = 0, onSample) {
  p = currentPage(p);
  const { expectInteraction } = typeof radius === "object" ? radius : {};
  if (typeof radius === "object") ({ radius = 1.6 } = radius);
  const traces = campaignTraces(p);
  const walkId = ++traces.nextId;
  try {
    return await walkRoute(
      p, target, radius, replans, onSample, traces, walkId, new EscortWait(), undefined, expectInteraction,
    );
  } catch (error) {
    attachCampaignWalkTraces(p, error);
    throw error;
  }
}

export function walkStartRow(d, target) {
  const followers = escortFollowers(d);
  return {
    event: "walkStart",
    simTime: d.challenge?.activeSeconds,
    hp: d.player?.hp ?? null,
    pos: d.player ? { x: d.player.x, z: d.player.z } : null,
    target: { x: target.x, z: target.z },
    supplies: supplyTraceFields(d),
    ...(followers.length && escortTraceFields(followers)),
  };
}

async function walkRoute(
  p, target, radius, replans, onSample, traces, walkId, escortWait, referenceHp, expectInteraction,
) {
  const fieldHealMove = {};
  try {
    return await runWalkRoute(
      p, target, radius, replans, onSample, traces, walkId, escortWait, referenceHp,
      expectInteraction, fieldHealMove,
    );
  } finally {
    await fieldHealMove.hold?.stop("walk-ended");
  }
}

async function runWalkRoute(
  p, target, radius, replans, onSample, traces, walkId, escortWait, referenceHp,
  expectInteraction, fieldHealMove,
) {
  const wallMs = Date.now();
  const cached = fullSnapshots.get(p);
  let pad = touchPads.get(p);
  const useCache =
    !expectInteraction && replans === 0 && pad?.touch !== false && cached?.mode === "playing" &&
    cached.player && Array.isArray(cached.colliders);
  const readPlanningState = async (forSupply = false) => {
    const state = await p.evaluate(walkPlanningFrame, walkId);
    const { walkArrivalLatch, walkPrompt, walkSupplyFocus, ...baseState } = state;
    fullSnapshots.set(p, baseState);
    return { ...baseState, walkArrivalLatch, walkPrompt, ...(forSupply && { [freshWalkSupplyFocus]: walkSupplyFocus }) };
  };
  let d = useCache
    ? { ...cached, walkArrivalLatch: null, walkPrompt: "" }
    : await readPlanningState(true);
  const startRow = { ...walkStartRow(d, target), wallMs };
  const startThreat = interactionThreatEvidence(d.enemies);
  const startSupplyAvailable = supplyAvailable(d);
  const criticalHpBypass = d.player?.hp > 0 && d.player.hp <= 25 &&
    !startSupplyAvailable && (startThreat.exposed || startThreat.telegraph);
  traces.poll.append(walkId, [startRow]);
  // B5dz: walk 60 started exposed at hp 11 with 23.4 m to go and died
  // during prewarm. Refuse before dispatch when neither form of healing is available.
  const startSupplies = supplyTraceFields(d);
  const startHealingAvailable =
    (startSupplies.itemsUsed === 0 && startSupplies.medkit > 0) || startSupplies.healCharges > 0;
  const startGap = d.player ? Math.hypot(d.player.x - target.x, d.player.z - target.z) : null;
  if (openWalkRefusalDecision({
    hp: d.player?.hp, healingAvailable: startHealingAvailable,
    exposed: startThreat.exposed || startThreat.telegraph, gap: startGap,
    expectInteraction: Boolean(expectInteraction),
  }) === "refuse") {
    const refused = {
      ...startRow, event: "walkRefused", reason: "critical-hp-no-supply",
      gap: startGap, healingAvailable: startHealingAvailable, ...startThreat,
    };
    traces.poll.append(walkId, [refused]);
    traces.page.append(walkId, [startRow, refused]);
    throw new Error(
      `Refused open walk at critical hp ${d.player?.hp} with no supply (gap ${startGap} m, exposed)`,
    );
  }
  if (useCache && fieldHealInReach(d)) d = await readPlanningState(true);
  if (fieldHealInReach(d) && d.walkPrompt?.includes("保留淨水")) {
    const before = { hp: d.player.hp, healCharges: d.fieldEffects.healCharges };
    const keys = fieldHealMoveKeys(d.player, target, d.camera);
    await p.keyboard.press("KeyE");
    if (keys) {
      // CDP keyboard input can displace the player while the planning read
      // waits on Runtime.evaluate. Keep moving through the page command dispatch.
      fieldHealMove.hold = startFieldHealMove(p, keys, d, target, traces, walkId);
      await fieldHealMove.hold.ready;
    } else {
      try {
        const result = await p.waitForFunction(fieldHealAppliedFrame, before,
          { polling: "raf", timeout: 5000 });
        await result.dispose();
      } catch (error) {
        if (error.name !== "TimeoutError") throw error;
      }
    }
    d = await readPlanningState(true);
    traces.poll.append(walkId, [{
      event: "fieldHealUse", simTime: d.challenge?.activeSeconds,
      hpBefore: before.hp, hpAfter: d.player?.hp,
      healChargesBefore: before.healCharges, healChargesAfter: d.fieldEffects?.healCharges,
      keys: keys ?? [], moveHoldWallMs: fieldHealMove.hold?.elapsed() ?? 0,
    }]);
  }
  const anchorGap = (state) => Math.hypot(state.player.x - target.x, state.player.z - target.z);
  const interactionRadius = expectInteraction?.interactionRadius ?? 1.6;
  const planningDecision = (state, unreachable = false, ignorePrompt = false) => {
    const decision = walkReplanDecision({
      hp: state.player?.hp, mode: state.mode, latch: state.walkArrivalLatch,
      expected: expectInteraction, prompt: state.walkPrompt,
      gap: state.player ? anchorGap(state) : undefined, radius, interactionRadius, unreachable, ignorePrompt,
      exposed: state.enemies?.some((enemy) => enemy.shotLineClear === true && (enemy.hp ?? 1) > 0),
    });
    assert.notEqual(decision, "dead", "Walking interrupted: dead");
    return decision;
  };
  const tracePlanning = (event, state, reason, details = {}) => {
    traces.poll.append(walkId, [{
      event, reason, simTime: state.challenge?.activeSeconds, hp: state.player?.hp,
      pos: state.player, target,
      gap: state.player ? anchorGap(state) : undefined,
      radius, interactionRadius,
      prompt: state.walkPrompt ?? "",
      promptIdentity: expectInteraction?.id ?? null,
      expectedPromptTitles: expectInteraction?.promptTitles ?? [],
      decision: "plan",
      callSite: "planToAnchor",
      planId: walkId,
      supersedingPlanId: null,
      traversalIndex: state.field?.traversal?.index ?? null,
      traversalType: state.field?.traversal?.type ?? null,
      latch: state.walkArrivalLatch ?? null,
      cacheUsed: useCache,
      ...details,
    }]);
  };
  const planToAnchor = async (
    state, reason, coverPoints, approachEnd = target, recovery, promptBypass = false,
  ) => {
    const decision = planningDecision(state, false, promptBypass);
    if (decision !== "plan") {
      tracePlanning("walkPlanCancelled", state, reason, { decision });
      return { state, outcome: "complete", decision };
    }
    if (reason === "telegraph" && !telegraphCoverDue([], {
      pending: true, hp: state.player.hp, referenceHp,
      gap: Math.hypot(state.player.x - approachEnd.x, state.player.z - approachEnd.z),
    })) {
      tracePlanning("telegraphCover", state, reason, { action: "final-approach-suppressed" });
      return { state, outcome: "suppressed" };
    }
    const planningOptions = recovery && {
      inflateAround: recovery.stuckPoint,
      inflateHalfExtent: recoveryInflationHalfExtent(recovery.stage),
      fromPoint: recovery.backtrackPoint,
    };
    try {
      return { state, ...planWalk(state, target, radius, planningOptions) };
    } catch (error) {
      if (!(error instanceof NoReachableRouteError) || (!expectInteraction && !coverPoints)) throw error;
      // The page can reach the anchor while the synchronous route search runs.
      state = await readPlanningState();
      const fallback = planningDecision(state, true, promptBypass);
      if (fallback !== "cover") {
        tracePlanning("unreachableAnchorFallback", state, reason, { decision: fallback });
        return { state, outcome: "complete", decision: fallback };
      }
      try {
        const plan = planWalk(state, target, 0, { coverOnly: true, coverPoints, ...planningOptions });
        tracePlanning("unreachableAnchorFallback", state, reason, {
          decision: fallback, waypoint: plan.coverRoute.waypoint,
        });
        return { state, ...plan };
      } catch (coverError) {
        if (!(coverError instanceof NoReachableRouteError)) throw coverError;
        tracePlanning("unreachableAnchorFallback", state, reason, { decision: "no-reachable-cover" });
        throw error;
      }
    }
  };
  if (!useCache && completedEscortWaypoint(d, target)) {
    planningDecision(d);
    assert.equal(
      d.mode,
      "playing",
      "completed waypoint cannot hide a death or interruption",
    );
    return;
  }
  const monitorTimeoutMs = 1500;
  let commandGeneration = 0, capturePresses = 0;
  let prewarmCancelled = false;
  const boundedEvaluate = async (read, timeoutMs = monitorTimeoutMs) => {
    const started = Date.now();
    const value = await boundedPromise(p.evaluate(read), timeoutMs);
    const elapsedMs = Date.now() - started;
    return { value, elapsedMs, timeoutMs, timedOut: value === undefined };
  };
  const attemptCapture = async (phase, generation, monitorCycle, prewarmState) => {
    if (prewarmCancelled) return;
    const surfaceRead = await boundedEvaluate(pageCaptureSurfaceStatus);
    if (prewarmCancelled || generation !== commandGeneration) return;
    const surface = surfaceRead.value;
    const state = prewarmState ?? d;
    const reason = captureReadinessDecision(surface);
    const row = {
      event: "captureAttempt", phase, ...(monitorCycle === undefined ? {} : { monitorCycle }),
      mode: surface?.mode ?? state.mode ?? null, element: surface?.element ?? null,
      pointerId: surface?.pointerId ?? null, captured: false, inputMethod: null,
      canvasVisible: surface?.canvasVisible ?? false, padVisible: surface?.padVisible ?? false,
      padHit: surface?.padHit ?? false, point: surface?.point ?? null,
      padRect: surface?.padRect ?? null, stopReason: surface?.stopReason ?? null,
      surfaceElapsedMs: surfaceRead.elapsedMs, surfaceTimedOut: surfaceRead.timedOut,
      timeoutMs: surfaceRead.timeoutMs, reason, simTime: state.challenge.activeSeconds,
    };
    if (reason !== "ready") {
      traces.page.append(walkId, [row]);
      return row;
    }
    if (surface.stopReason === "missing") {
      row.reason = "controller-missing";
      traces.page.append(walkId, [row]);
      return row;
    }
    if (surface.pointerId == null) {
      await releaseSteeringMouse(p);
      if (prewarmCancelled || generation !== commandGeneration) return;
      capturePresses++;
      row.inputMethod = await pressSteeringMouse(p, surface.point, () => prewarmCancelled);
      if (prewarmCancelled) return;
    }
    const [statusRead, verifiedRead] = await Promise.all([
      boundedEvaluate(pageSteeringStatus),
      boundedEvaluate(pageCaptureSurfaceStatus),
    ]);
    if (prewarmCancelled) return;
    const verification = captureVerificationDecision({
      status: statusRead.value, surface: verifiedRead.value, mode: (prewarmState ?? d).mode,
    });
    row.mode = verification.mode;
    row.pointerId = verification.pointerId;
    row.captured = verification.captured;
    row.reason = verification.reason;
    row.statusElapsedMs = statusRead.elapsedMs;
    row.statusTimedOut = statusRead.timedOut;
    row.verifiedSurfaceElapsedMs = verifiedRead.elapsedMs;
    row.verifiedSurfaceTimedOut = verifiedRead.timedOut;
    row.verifiedElement = verifiedRead.value?.element ?? null;
    traces.page.append(walkId, [row]);
    return row;
  };
  const runPrewarm = async (state, boundedPrewarm) => {
    const prewarm = async (phase) => {
      const statusRead = await boundedEvaluate(pageSteeringStatus);
      if (prewarmCancelled) return;
      const status = statusRead.value;
      const decision = capturePrewarmDecision(status);
      traces.page.append(walkId, [{
        event: "capturePrewarm", phase, decision, pointerId: status?.pointerId ?? null,
        statusElapsedMs: statusRead.elapsedMs, statusTimedOut: statusRead.timedOut,
        timeoutMs: statusRead.timeoutMs,
        simTime: state.challenge.activeSeconds, hp: state.player.hp, pos: { x: state.player.x, z: state.player.z },
      }]);
      const outsideField = status?.mode != null && !["playing", "field"].includes(status.mode);
      return { decision, timedOut: statusRead.timedOut, outsideField, mode: status?.mode ?? null };
    };
    let prewarmStatus = await prewarm("initial");
    for (let reads = 1; !prewarmCancelled && !boundedPrewarm && reads < 3 &&
      prewarmStatus.decision === "install" && prewarmStatus.timedOut; reads++) {
      prewarmStatus = await prewarm("retry");
    }
    if (prewarmStatus?.mode === "dead") return { dead: true, mode: "dead", phase: "status" };
    if (!prewarmCancelled && !prewarmStatus.outsideField && prewarmStatus.decision === "press") {
      for (let attempts = 0; attempts < 3; attempts++) {
        const attempt = await attemptCapture("prewarm", commandGeneration, undefined, state);
        if (attempt?.mode === "dead") return { dead: true, mode: "dead", phase: "capture" };
        if (prewarmCancelled || boundedPrewarm ||
            !attempt || attempt.captured || attempt.inputMethod) break;
        const retryStatus = await prewarm("retry");
        if (retryStatus?.mode === "dead") return { dead: true, mode: "dead", phase: "status" };
        if (!retryStatus || retryStatus.outsideField) break;
        if (!["status-timeout", "canvas-hidden", "pad-hidden", "pad-obstructed", "mode"]
              .includes(attempt.reason)) break;
      }
    }
  };
  let prewarmPending;
  if (pad?.touch !== false) {
    traces.page.append(walkId, [startRow]);
    if (criticalHpBypass) traces.page.append(walkId, [{
      ...startRow, event: "criticalHpBoundedPrewarm",
      ...startThreat, supplyAvailable: startSupplyAvailable,
    }]);
    prewarmPending = runPrewarm(d, criticalHpBypass);
    prewarmPending.catch(() => {});
  }

  let path, coverRoute, from, route, walkCoverPoints;
  const moveBeforeSupply = () => coverRoute.reason === "no-lower-exposure-route" && d.player.hp < 25;
  let setupReady = false;
  try {
    referenceHp ??= d.player?.hp;
    let initialPlan;
    let promptBypass = false;
    for (let attempt = 0;; attempt++) {
      initialPlan = await planToAnchor(
        d, replans ? "retry" : "initial", replans ? [] : undefined, target, undefined, promptBypass,
      );
      if (!initialPlan.outcome) break;
      const redispatch = initialPlanRedispatchDecision({
        decision: initialPlan.decision,
        gap: initialPlan.state.player ? anchorGap(initialPlan.state) : undefined,
        radius,
        attempt,
      });
      if (redispatch === "complete") return;
      assert.equal(redispatch, "redispatch", "initial walk plan cancelled before dispatch");
      promptBypass = true;
      tracePlanning("walkPlanRedispatch", initialPlan.state, "initial", {
        decision: initialPlan.decision,
        attempt: attempt + 1,
        promptBypass,
      });
      d = await readPlanningState(true);
    }
    ({ path, coverRoute } = initialPlan);
    d = initialPlan.state;
    from = d.player;
    traces.poll.append(walkId, [{
      event: "coverRoute", simTime: d.challenge?.activeSeconds, hp: from.hp, ...coverRoute,
    }]);
    await useSupplyIfNeeded(p, coverRoute.routed, d, moveBeforeSupply());
    delete d[freshWalkSupplyFocus];
    if (!useCache && !pad) {
      const touch = await p.locator("body").evaluate((el) => el.classList.contains("touch"));
      touchPads.set(p, pad = { touch });
    }
    if (pad?.touch !== false) {
      route = [path[0], ...subdividePath(path)];
      walkCoverPoints = coverWaypoints(route, d.enemies, d.colliders);
      setupReady = true;
    }
  } finally {
    if (!setupReady && prewarmPending) {
      prewarmCancelled = true;
      await prewarmPending.catch(() => {});
      if (capturePresses) await releaseSteeringMouse(p).catch(() => {});
    }
  }
  if (pad?.touch !== false) {
    let retry = false, simCycleEMA, lastPollSim;
    const pollTrace = [];
    let pageInstalled = false, pageTrace, pageFallback = false;
    // The onward corner callback reads colliders, so onSample walks use full polls.
    const sample = onSample ? snapshot : movementSnapshot;
    let end = route.at(-1);
    let budgetRoute = route;
    let escortDecision;
    let recoveryRoute, recoveryKeyboard;
    const isCoverFallback = () => coverRoute.reason === "unreachable-anchor";
    const pageInteraction = () => !isCoverFallback() && expectInteraction &&
      expectInteraction.autoFire !== false
      ? { ...expectInteraction, anchor: target, radius, interactionRadius }
      : undefined;
    const pageRouteOptions = () => ({ expected: pageInteraction(), coverFallback: isCoverFallback() });
    const sendPageReplan = (route, coverPoints, recovery, keyboardFallback) => p.evaluate(pageSteeringReplan,
      coverPoints || expectInteraction || isCoverFallback() || recovery
        ? {
          route, ...pageRouteOptions(), coverPoints, ...(keyboardFallback && { keyboardFallback }),
          ...(recovery && { recoveryStage: recovery.stage, stuckPoint: recovery.stuckPoint }),
        } : route);
    const replanOriginal = async (reason, recovery) => {
      const planned = await planToAnchor(await readPlanningState(), reason, walkCoverPoints, end, recovery);
      if (planned.outcome === "suppressed") return planned.outcome;
      d = planned.state;
      if (planned.outcome) return planned.outcome;
      ({ path, coverRoute } = planned);
      route = recovery?.backtrackPoint
        ? [{ x: d.player.x, z: d.player.z }, recovery.backtrackPoint, ...subdividePath(path)]
        : [path[0], ...subdividePath(path)];
      end = route.at(-1);
    };
    const steerFor = (state, simCycleWorst) =>
      state.player && pursuitSteering(
        route, state.player, simCycleWorst, state.field?.traversal?.type === "push",
      );
    const poll = async (timeoutMs, isCurrent = () => true) => {
      const started = Date.now();
      const pending = sample(p);
      const state = await (timeoutMs === undefined ? pending : boundedPromise(pending, timeoutMs));
      if (state === undefined || !isCurrent()) return;
      const finished = Date.now(),
        sim = state.challenge?.activeSeconds;
      const lastSimCycle =
        lastPollSim == null || sim == null ? null : sim - lastPollSim;
      if (lastSimCycle !== null)
        simCycleEMA = updatePollInterval(simCycleEMA, lastSimCycle);
      // The initial neutral sample cannot measure the next input hold.
      // Bootstrap against the observed ~4.83s long cycle until sim feedback arrives.
      const simCycleWorst = Math.max(simCycleEMA ?? 5, lastSimCycle ?? 0);
      const steering = steerFor(state, simCycleWorst);
      const row = {
        simTime: sim,
        pos: state.player ? { x: state.player.x, z: state.player.z } : null,
        wallMs: finished - started,
        simGapBefore: lastSimCycle,
        simCycleEMA: simCycleEMA ?? null,
        simCycleWorst,
        lookahead: steering?.lookahead ?? null,
        crossTrack: steering?.nearest.distance ?? null,
        remainingDistance: steering?.nearest.remainingDistance ?? null,
        gap: steering?.distToArrival ?? null,
        hp: state.player?.hp ?? null,
        pressure: 0,
        nextPressure: 0,
      };
      const followers = escortFollowers(state);
      if (followers.length || escortDecision)
        Object.assign(row, escortTraceFields(followers, escortDecision));
      traces.poll.append(walkId, [row]);
      pollTrace.push(row);
      if (pollTrace.length > 200) pollTrace.shift();
      lastPollSim = sim;
      return { state, steering, followers };
    };
    const observeEscort = ({ followers, steering }) => {
      if (!followers.length && !escortDecision && !escortWait.recoveryCount)
        return;
      escortDecision = escortWait.observe({
        sim: d.challenge.activeSeconds,
        player: d.player,
        followers,
        target: route[steering.nearest.segment + 1],
      });
      const fields = escortTraceFields(followers, escortDecision);
      if (escortDecision.event) fields.event = escortDecision.event;
      Object.assign(pollTrace.at(-1), fields);
      Object.assign(traces.poll.rows.at(-1), fields);
      return escortDecision;
    };
    const withTrace = (error) => {
      if (!error.pollTrace) {
        error.pollTrace = pollTrace;
        error.message += `; pollTrace: ${JSON.stringify(pollTrace)}`;
      }
      if (pageTrace && !error.pageTrace) {
        error.pageTrace = pageTrace;
        error.message += `; pageTrace: ${JSON.stringify(pageTrace)}`;
      }
      if (pageFallback) error.pageSteeringFallback = true;
      return error;
    };
    const assertPlaying = (state, message) => {
      try {
        assert.equal(state.mode, "playing", message);
      } catch (error) {
        throw withTrace(error);
      }
    };
    const segmentBudget = () => {
      let budgetSegment = -1,
        clock;
      return (nearest, holdSegment = false) => {
        // Keep the existing per-segment budget, renewing only on forward progress.
        if (!clock || (!holdSegment && nearest.segment > budgetSegment)) {
          budgetSegment = nearest.segment;
          const waypoint = budgetRoute[budgetSegment + 1] ?? budgetRoute.at(-1);
          clock = new ProgressClock({
            label: "analog movement",
            simulationBudget:
              Math.hypot(waypoint.x - d.player.x, waypoint.z - d.player.z) /
                2.4 +
              30,
          });
        }
        return clock;
      };
    };
    const heldKeys = new Set();
    // B5dx: the in-flight ack-window pre-arm, if any. walkRoute joins it
    // in its finally (after stopPage bumps the generation, which ends the
    // pre-arm loop) so the walk never returns with keys still held.
    let ackPrearmPending;
    let keyGap = null;
    let keyboardMsPerMeter = 45;
    let lastKeyboardBurst = null;
    let keyboardCalibrated = false;
    let keyboardSectorOffset = 0;
    let keyboardRefocusPending = false;
    let keyboardRefocused = false;
    let playwrightKeyboard = false;
    let calibrationProbes = 0;
    const resetKeyboardCalibration = () => {
      keyboardCalibrated = false;
      calibrationProbes = 0;
    };
    const traceCalibration = (decision, fields, simTime = d.challenge?.activeSeconds) =>
      traces.page.append(walkId, [{
        event: "keyboardCalibration", decision, sectorOffset: keyboardSectorOffset, simTime, ...fields,
      }]);
    const calibrateKeyboard = (player = d.player, simTime = d.challenge?.activeSeconds) => {
      if (!lastKeyboardBurst || !player) return;
      const { pos, target, heldMs, calibration, pageBounded } = lastKeyboardBurst;
      lastKeyboardBurst = null;
      const observed = { dx: player.x - pos.x, dz: player.z - pos.z };
      if (!pageBounded) {
        keyboardMsPerMeter = updateKeyboardMsPerMeter(
          keyboardMsPerMeter, Math.hypot(observed.dx, observed.dz), heldMs,
        );
      }
      if (!calibration) return;
      const desired = { dx: target.x - pos.x, dz: target.z - pos.z };
      const { decision, sectorOffsetDelta, progress, displacement } = keyboardCalibrationDecision({
        desired, observed,
        gapBefore: Math.hypot(desired.dx, desired.dz),
        gapAfter: Math.hypot(target.x - player.x, target.z - player.z),
      });
      if (decision === "no-displacement" && !keyboardRefocused && calibrationProbes < 4) {
        keyboardRefocusPending = true;
        return;
      }
      if (decision === "recalibrate")
        keyboardSectorOffset = (keyboardSectorOffset + sectorOffsetDelta + 8) % 8;
      keyboardCalibrated = decision !== "recalibrate" || calibrationProbes >= 4;
      traceCalibration(decision, {
        progress, displacement,
        ...(decision === "recalibrate" && { sectorOffsetDelta, probeLimitReached: keyboardCalibrated }),
      }, simTime);
    };
    const traceKeys = (keys = [...heldKeys], simTime = d.challenge?.activeSeconds) => traces.page.append(walkId, [{
      event: "fallbackKeyState", simTime,
      gap: keyGap, keys, heldMs: lastKeyboardBurst?.heldMs ?? null,
      msPerMeter: keyboardMsPerMeter,
    }]);
    const releaseKeys = async () => {
      if (!heldKeys.size) return;
      const releases = await Promise.allSettled([...heldKeys].map(async (key) => {
        await p.keyboard.up(key);
        heldKeys.delete(key);
      }));
      traceKeys();
      const failed = releases.find((result) => result.status === "rejected");
      if (failed) throw failed.reason;
    };
    const refocusKeyboard = async () => {
      let focus = await p.evaluate(pageKeyboardFocus);
      if (!focus?.focused) {
        await p.bringToFront();
        focus = await p.evaluate(pageKeyboardFocus);
      }
      assert.equal(focus?.focused, true, "Movement keyboard focus could not be verified");
      return focus;
    };
    const keyBurstSampleTimeoutMs = 1500;
    const keyBurst = async (point, maxMs = 120, pace = 1, supply = false) => {
      const before = d.player;
      const startSim = d.challenge?.activeSeconds;
      const dx = point.x - d.player.x;
      const dz = point.z - d.player.z;
      keyGap = Math.hypot(dx, dz);
      const keys = pace > 0 ? keyboardKeysForVector(dx, dz, d.camera, keyboardSectorOffset) : [];
      const calibration = keys.length > 0 && !keyboardCalibrated;
      if (calibration && keyboardRefocusPending) {
        keyboardRefocusPending = false;
        keyboardRefocused = true;
        const focus = await refocusKeyboard();
        traceCalibration("refocus", { activeTag: focus?.activeTag, focused: focus?.focused });
      }
      if (calibration) calibrationProbes++;
      const heldMs = keys.length
        ? Math.max(8, keyboardBurstMs(keyGap, keyboardMsPerMeter, maxMs) * pace)
        : maxMs;
      lastKeyboardBurst = keys.length
        ? { pos: { x: d.player.x, z: d.player.z }, heldMs, target: { x: point.x, z: point.z }, calibration }
        : null;
      let burst;
      if (keys.length && !playwrightKeyboard) {
        try {
          burst = await p.evaluate(pageKeyboardBurst, {
            keys,
            maxSimSeconds: calibration ? 0.3 : Math.max(0.05, Math.min(0.6, keyGap / 5 * 0.8)) * pace,
            maxDisplacement: calibration ? 0.35 : Math.max(0.1, keyGap * 0.8),
          });
        } catch {
          // Fall back to Playwright input if the page burst is unavailable.
        }
      }
      const escalation = keys.length && !playwrightKeyboard
        ? keyboardBurstEscalation(burst, keyboardRefocused) : null;
      let burstEndSim;
      if (burst && !escalation) {
        const simTime = burst.startSim ?? startSim;
        burstEndSim = simTime + burst.simDelta;
        Object.assign(lastKeyboardBurst, {
          pos: burst.before ?? lastKeyboardBurst.pos, after: burst.after,
          heldMs: Math.round(burst.simDelta * 1000), pageBounded: true,
        });
        traceKeys(keys, simTime);
        traceKeys([], burstEndSim);
      } else if (!burst?.mode || burst.mode === "playing") {
        let holdMs = heldMs;
        if (escalation || calibration) {
          holdMs = Math.max(32, heldMs);
          lastKeyboardBurst.heldMs = holdMs;
        }
        if (escalation) {
          const focus = await refocusKeyboard();
          playwrightKeyboard = true;
          traces.page.append(walkId, [{
            event: "keyboardBurstEscalation", reason: escalation,
            simTime: startSim, simDelta: burst?.simDelta,
            frames: burst?.frames, stalled: burst?.stalled, displacement: burst?.displacement,
            activeTag: focus.activeTag, focused: focus.focused, heldMs: holdMs,
          }]);
        }
        try {
          for (const key of keys) {
            heldKeys.add(key);
            await p.keyboard.down(key);
          }
          if (heldKeys.size) traceKeys();
          await p.waitForTimeout(holdMs);
        } finally {
          await releaseKeys();
        }
      }
      d = expectInteraction ? await readPlanningState()
        : (await boundedPromise(sample(p), keyBurstSampleTimeoutMs)) ?? d;
      calibrateKeyboard(lastKeyboardBurst?.after ?? d.player,
        burstEndSim ?? d.challenge?.activeSeconds);
      const arrived = expectInteraction && planningDecision(d) !== "plan";
      if (!arrived && supply && moveBeforeSupply() && needsSupply(d)) await useSupplyIfNeeded(p, false, d);
      return {
        arrived,
        displacement: d.player ? Math.hypot(d.player.x - before.x, d.player.z - before.z) : 0,
      };
    };
    const retrace = async (nearest) => {
      const previous = route[nearest.segment];
      if (Math.hypot(previous.x - d.player.x, previous.z - d.player.z) > 0.05)
        await keyBurst(previous, 500);
    };
    let ackWallTimer;
    const stopPage = async (reason) => {
      commandGeneration++;
      clearTimeout(ackWallTimer);
      if (!pageInstalled) return;
      // The install was dispatched before this stop, even if its ack is pending.
      const stopped = await p.evaluate(pageSteeringStop, reason);
      pageInstalled = false;
      if (stopped?.trace) {
        traces.page.append(walkId, stopped.trace);
        pageTrace = [...(pageTrace ?? []), ...stopped.trace].slice(-200);
      }
      return stopped;
    };
    const runKeyboardSteering = async () => {
      const budgetFor = segmentBudget();
      let bestRemaining = Infinity,
        overshooting = false,
        neutralizedForOvershoot = false;
      let keyboardWaypointState;
      const pollKeyboard = () => Promise.all([
        poll(), criticalHpBypass ? undefined : boundedPromise(p.evaluate(pageSteeringStatus), 1500),
      ]);
      const keyboardRecoveryTarget = (lookahead) => {
        if (!recoveryKeyboard || !d.player) return null;
        const pos = { x: d.player.x, z: d.player.z };
        const displacement = Math.hypot(pos.x - recoveryKeyboard.startPos.x, pos.z - recoveryKeyboard.startPos.z);
        if (displacement > 0.3) {
          traces.page.append(walkId, [{
            event: "recoveryDisplacement", kind: "keyboard", stage: recoveryKeyboard.stage,
            decision: "verified", verified: true, displacement, pos,
            simTime: d.challenge.activeSeconds,
          }]);
          recoveryKeyboard = null;
          return null;
        }
        const point = recoverySteeringTarget(route, pos)
          ?? recoverySteeringTarget([lookahead], pos);
        if (!point) recoveryKeyboard = null;
        return point;
      };
      while (route.length > 1) {
        let [reading, status] = await pollKeyboard();
        d = reading.state;
        calibrateKeyboard();
        let recoveryTarget = keyboardRecoveryTarget(reading.steering?.lookahead);
        if (expectInteraction && planningDecision(d) !== "plan") return "complete";
        if (completedEscortWaypoint(d, target)) {
          assertPlaying(
            d,
            "completed waypoint cannot hide a death or interruption",
          );
          return "complete";
        }
        if (reachedSheet(d, target)) return "complete";
        assertPlaying(d);
        const resumed = onSample && (await onSample(d));
        if (resumed) {
          await releaseKeys();
          [reading, status] = await pollKeyboard();
          d = reading.state;
          calibrateKeyboard();
          recoveryTarget = keyboardRecoveryTarget(reading.steering?.lookahead);
          if (expectInteraction && planningDecision(d) !== "plan") return "complete";
          if (completedEscortWaypoint(d, target)) {
            assertPlaying(
              d,
              "completed waypoint cannot hide a death or interruption",
            );
            return "complete";
          }
          if (reachedSheet(d, target)) return "complete";
          assertPlaying(d);
        }
        if (!moveBeforeSupply() && needsSupply(d)) await useSupplyIfNeeded(p, false, d);
        const { nearest, lookahead, distToArrival } = reading.steering;
        const remaining = nearest.remainingDistance;
        const decision = observeEscort(reading);
        const action = decision?.escortAction;
        const escortRecovery = action === "backtrack" || action === "circle";
        const suspended = escortRecovery || action === "wait" || action === "resume";
        const clock = budgetFor(
          route === budgetRoute ? nearest : nearestPathPoint(budgetRoute, d.player),
          escortRecovery || action === "resume",
        );
        if (!suspended && distToArrival <= 0.06 && d.player.hp > 0) break;
        try {
          clock.observe(d);
        } catch (error) {
          throw withTrace(error);
        }
        const activeWaypoint = route[nearest.segment + 1] ?? route.at(-1);
        const waypointGap = Math.hypot(
          activeWaypoint.x - d.player.x, activeWaypoint.z - d.player.z,
        );
        const observation = suspended || resumed
          ? { decision: "hold", state: keyboardWaypointState }
          : keyboardWaypointObservation(keyboardWaypointState, {
            segment: nearest.segment, gap: waypointGap,
            simTime: d.challenge.activeSeconds, crossTrack: nearest.distance,
          });
        keyboardWaypointState = observation.state;
        const stalled = observation.decision === "stall";
        if (action === "wait") {
          await releaseKeys();
          await p.waitForTimeout(180);
          continue;
        }
        if (escortRecovery) {
          const [x, z] = decision.follower.position;
          const recoveryTarget = decision.circleTarget ?? { x, z };
          if ((await keyBurst(recoveryTarget)).arrived) return "complete";
          continue;
        }
        if (action === "resume") {
          await releaseKeys();
          if (await replanOriginal("keyboard-fallback-resume")) return "complete";
          bestRemaining = Infinity;
          overshooting = neutralizedForOvershoot = false;
          keyboardWaypointState = undefined;
          continue;
        }
        if (status?.telegraphCoverDue && canReplanWalk(replans)) {
          const outcome = await replanOriginal("telegraph");
          if (outcome === "complete") return outcome;
          if (outcome !== "suppressed") {
            walkCoverPoints = coverWaypoints(route, d.enemies, d.colliders);
            await sendPageReplan(route, walkCoverPoints, undefined, true);
            traces.page.append(walkId, [{
              event: "coverReplan", reason: "telegraph", simTime: d.challenge.activeSeconds,
              hp: d.player.hp, pos: { x: d.player.x, z: d.player.z },
            }]);
            replans++;
            bestRemaining = Infinity;
            overshooting = neutralizedForOvershoot = false;
            keyboardWaypointState = undefined;
            continue;
          }
        }
        if (observation.decision === "recalibrate") {
          await releaseKeys();
          traces.page.append(walkId, [{
            event: "keyboardRecovery", decision: "cross-track", crossTrack: nearest.distance,
            segment: nearest.segment, waypointGap, remainingDistance: remaining,
            simTime: d.challenge.activeSeconds, pos: { x: d.player.x, z: d.player.z },
          }]);
          resetKeyboardCalibration();
          keyboardWaypointState = undefined;
          if (canReplanWalk(replans)) {
            replans++;
            if (await replanOriginal("keyboard-cross-track")) return "complete";
            bestRemaining = Infinity;
            overshooting = neutralizedForOvershoot = false;
            continue;
          }
          if (!canReplanWalk(replans - 1))
            throw withTrace(Error("Keyboard movement exceeded the cross-track limit after retry"));
          await retrace(nearest);
          retry = true;
          break;
        }
        bestRemaining = Math.min(bestRemaining, remaining);
        const regressed = remaining > bestRemaining + 0.5;
        const recovering = neutralizedForOvershoot;
        neutralizedForOvershoot = regressed && !overshooting;
        overshooting = regressed;
        if (neutralizedForOvershoot) {
          await releaseKeys();
          continue;
        }
        if (stalled && !recovering) {
          await releaseKeys();
          traces.page.append(walkId, [{
            event: "keyboardRecovery", decision: "stall", segment: nearest.segment,
            waypoint: activeWaypoint, waypointGap, remainingDistance: remaining,
            simTime: d.challenge.activeSeconds, pos: { x: d.player.x, z: d.player.z },
          }]);
          if (!canReplanWalk(replans)) {
            const full = await snapshot(p);
            throw withTrace(
              Error(
                `Native movement stalled after replanning: ${JSON.stringify({ player: d.player, lookahead, target, colliders: full.colliders })}`,
              ),
            );
          }
          await retrace(nearest);
          retry = true;
          break;
        }
        let steeringTarget = recoveryTarget ??
          (nearest.distance > 0.5 ? lookahead : activeWaypoint);
        if (observation.decision === "oscillation") {
          await releaseKeys();
          resetKeyboardCalibration();
          const skipped = route[nearest.segment + 2] ?? activeWaypoint;
          traces.page.append(walkId, [{
            event: "keyboardRecovery", decision: "oscillation", segment: nearest.segment,
            waypoint: activeWaypoint, skippedWaypoint: skipped, waypointGap,
            remainingDistance: remaining, simTime: d.challenge.activeSeconds,
            pos: { x: d.player.x, z: d.player.z },
          }]);
          steeringTarget = skipped;
          keyboardWaypointState = {
            ...keyboardWaypointState, regressions: 0, bestGap: waypointGap,
            lastImprovementSim: d.challenge.activeSeconds,
          };
        }
        const burst = await keyBurst(steeringTarget, 120,
          recoveryTarget ? 1 : decision?.paceScale ?? 1, true);
        if (burst.arrived) return "complete";
      }
    };
    const runPageSteering = async () => {
      const arrivalTol = 0.06;
      const ackWallDeadlineMs = 1500;
      let commandedAtSim, lastInterventionSim, recordedPressure;
      let ackOverdue, ackOverdueSignal, ackOverdueElapsedMs, lastFreshSampleWallMs;
      let firstMonitor = true, pageDamageSeen = 0;
      let recoveryBacktrack;
      let lastStuckPoint, identicalStuckCount = 0;
      let detourSidesTried = new Set();
      let ack, captureInput, capturePending, captureFailure;
      let captureCycle = 0, captureReinstalled = false;
      let captureAttempts = 0, captureStatusTimeouts = 0;
      let readinessDeadline;
      const startCapture = (phase, generation, monitorCycle) => {
        if (captureInput) return captureInput;
        captureAttempts++;
        const pending = attemptCapture(phase, generation, monitorCycle).then(async (attempt) => {
          if (generation !== commandGeneration || !attempt) return;
          if (attempt.captured || attempt.reason === "arrival") {
            capturePending = false;
            captureStatusTimeouts = 0;
          } else if (!captureReinstalled && (attempt.reason === "controller-missing" ||
              (attempt.inputMethod && ack?.captured === false))) {
            captureReinstalled = true;
            await commandPath(true, true);
          } else if (attempt.reason === "status-timeout" && !attempt.inputMethod) {
            captureStatusTimeouts++;
            if (captureStatusTimeouts >= 6) {
              traces.page.append(walkId, [{
                event: "captureFailure", reason: attempt.reason, simTime: d.challenge.activeSeconds,
                statusTimeouts: captureStatusTimeouts,
              }]);
              markCaptureFailure();
            }
          } else if (capturePresses >= 3 || Date.now() >= readinessDeadline) {
            traces.page.append(walkId, [{
              event: "captureFailure", reason: attempt.reason, simTime: d.challenge.activeSeconds,
            }]);
            markCaptureFailure();
          }
        }).catch(() => {
          if (generation === commandGeneration) markCaptureFailure();
        }).finally(() => {
          if (captureInput === pending) captureInput = undefined;
        });
        captureInput = pending;
        return pending;
      };
      let signalCaptureFailure;
      const captureFailed = new Promise((resolve) => { signalCaptureFailure = resolve; });
      const markCaptureFailure = () => {
        captureFailure = true;
        signalCaptureFailure();
      };
      const recordFreshSample = (sample, generation) => {
        if (sample && generation === commandGeneration) lastFreshSampleWallMs = Date.now();
        return sample;
      };
      const checkSampleStall = () => {
        const wallElapsedMs = Date.now() - lastFreshSampleWallMs;
        if (!ackOverdue || ack || captureFailure || wallElapsedMs <= 2 * monitorTimeoutMs) return;
        traces.page.append(walkId, [{
          event: "ackStall", reason: "no-fresh-sample", wallElapsedMs,
        }]);
        markCaptureFailure();
      };
      let stallBaseline, reinstalledForStall = false;
      // B5dx: at critical hp, hold keyboard movement toward the first route
      // waypoint while the page-steering install ack is pending. The ack
      // itself is fast in wall time (255-840 ms across B5ds/B5du/B5dw) but
      // the sim runs ~5x wall, so the window costs 0.77-3.18 sim s standing
      // still — exactly the window guard windups resolve in (B5dw walk 35:
      // 25 hp in 1.77 sim s). Keyboard input goes through the CDP Input
      // domain, not the Runtime.evaluate queue the install ack waits on, so
      // it can move the player off the locked aim point during the wait.
      // Best-effort only: any failure is traced and the walk proceeds on
      // the normal page-steering path. Bounded to one hold per command, at
      // most 1000 ms wall (below the 1500 ms ack-overdue assist), and the
      // keys are shared through heldKeys so a concurrent keyboard fallback
      // can never double-release them; walkRoute joins the pre-arm before
      // the walk returns.
      const ackWindowPrearmWallCapMs = 1000;
      const prearmAckWindow = async (generation, commandSim, hp) => {
        const waypoint = route[1] ?? route.at(-1);
        const from = d.player;
        if (!waypoint || !from) return;
        const gap = Math.hypot(waypoint.x - from.x, waypoint.z - from.z);
        const keys = keyboardKeysForVector(
          waypoint.x - from.x, waypoint.z - from.z, d.camera, keyboardSectorOffset,
        );
        const startedWallMs = Date.now();
        let reason = "no-keys";
        // Share the walk's heldKeys bookkeeping with keyBurst/releaseKeys:
        // a watchdog fallback can start a keyBurst while these keys are
        // held, and every key must be released exactly once. Only take
        // ownership of keys this pre-arm pressed; release only keys still
        // in heldKeys (a concurrent releaseKeys may have freed them first).
        const owned = [];
        if (keys.length) {
          try {
            for (const key of keys) {
              if (heldKeys.has(key)) continue;
              await p.keyboard.down(key);
              heldKeys.add(key);
              owned.push(key);
            }
            reason = "ack-arrived";
            while (generation === commandGeneration && !ack &&
                Date.now() - startedWallMs < ackWindowPrearmWallCapMs) {
              await p.waitForTimeout(25);
            }
            if (!ack)
              reason = generation !== commandGeneration ? "superseded" : "wall-cap";
          } catch {
            reason = "error";
          } finally {
            await Promise.allSettled(owned.map(async (key) => {
              if (!heldKeys.has(key)) return;
              try {
                await p.keyboard.up(key);
              } finally {
                heldKeys.delete(key);
              }
            }));
          }
        }
        traces.page.append(walkId, [{
          event: "ackWindowPrearm", reason, simTime: commandSim, hp, keys, gap,
          holdWallMs: Date.now() - startedWallMs,
        }]);
      };
      const commandPath = async (reinstall = false, captureReinstall = false) => {
        stallBaseline = undefined;
        if (!reinstall) reinstalledForStall = false;
        commandedAtSim = d.challenge.activeSeconds;
        const config = {
          walkId,
          commandedAtSim,
          route,
          target: route.at(-1),
          arrivalTol,
          pushing: d.field?.traversal?.type === "push",
          steeringSource: steeringDecision.toString(),
          stuckSource: stuckDecision.toString(),
          slideSource: slideDirection.toString(),
          recoveryVerificationSource: recoveryVerificationDecision.toString(),
          coverExposureSource: coverExposure.toString(),
          coverPauseSource: canHoldCoverPause.toString(),
          telegraphsClearSource: enemyTelegraphsClear.toString(),
          escortFollowersSource: escortFollowers.toString(),
          escortPaceSource: escortPace.toString(),
          escortPaceScaleSource: escortPaceScale.toString(),
          escortTraceSource: escortTraceFields.toString(),
          reinstall,
          controllerHeartbeatSource: controllerHeartbeatDue.toString(),
          telegraphCoverSource: telegraphCoverDue.toString(),
          pressureWatchdogSource: pressureWatchdogDue.toString(),
          pageSupplySource: pageSupplyDue.toString(),
          arrivalInteractSource: arrivalInteractDecision.toString(),
          arrivalInteractRetrySource: arrivalInteractRetryDecision.toString(),
          promptApproachSource: promptApproachInRange.toString(),
          expectInteraction: pageInteraction(),
          guardZone: coverRoute.routed,
          escortDecision,
          recoveryRoute,
          coverPoints: walkCoverPoints,
          checkTouch: !pad,
          tickMs: 50,
        };
        const generation = ++commandGeneration;
        const commandSentWallMs = Date.now();
        lastFreshSampleWallMs = commandSentWallMs;
        ackOverdue = false;
        const commandSim = commandedAtSim;
        clearTimeout(ackWallTimer);
        ackOverdueSignal = new Promise((resolve) => {
          const checkWallLatency = () => {
            if (generation !== commandGeneration || ack || recordedPressure) return;
            const now = Date.now();
            const wallElapsedMs = now - commandSentWallMs;
            if (!ackWallLatencyDue(commandSentWallMs, now, Boolean(ack), recordedPressure, ackWallDeadlineMs)) {
              ackWallTimer = setTimeout(checkWallLatency, Math.min(ackWallDeadlineMs, ackWallDeadlineMs - wallElapsedMs));
              return;
            }
            ackOverdue = true;
            ackOverdueElapsedMs = wallElapsedMs;
            traces.page.append(walkId, [{
              event: "ackLatency", reason: "ack-wall-latency", simTime: commandSim,
              wallElapsedMs, dispatchQueueDelayMs: wallElapsedMs,
            }]);
            resolve({ ackOverdue: true });
          };
          ackWallTimer = setTimeout(checkWallLatency, ackWallDeadlineMs);
        });
        recordedPressure = false;
        ack = null;
        captureInput = undefined;
        capturePending = captureReinstall;
        if (!captureReinstall) {
          capturePresses = 0;
          captureStatusTimeouts = 0;
          captureReinstalled = false;
          readinessDeadline = Date.now() + 2 * monitorTimeoutMs;
        }
        pageInstalled = true;
        traces.page.append(walkId, [{
          event: "walkCommand",
          simTime: commandedAtSim,
          hp: d.player.hp,
          pos: { x: d.player.x, z: d.player.z },
          target: (recoveryRoute ?? route).at(-1),
          commandSentWallMs, commandAckWallMs: null,
        }]);
        const install = p.evaluate(pageSteeringInstall, config);
        const pending = boundedPromise(install, 2 * monitorTimeoutMs);
        if (fieldHealMove.hold) {
          // Join the drink hold before the ack pre-arm can press the same keys.
          void pending.catch(() => {});
          const hold = fieldHealMove.hold;
          await hold.stop("command-dispatched");
          fieldHealMove.hold = undefined;
        }
        // B5dx: do not stand still on the locked aim point while the ack
        // is pending at critical hp — pre-arm keyboard movement now, in
        // parallel with the install evaluate; the ack handler takes over
        // page steering when it resolves. The walk joins the pre-arm in
        // walkRoute's finally, so no keys are still held (and its trace
        // row is recorded) by the time the walk returns.
        if (ackWindowPrearmDecision({ hp: d.player?.hp }) === "prearm")
          ackPrearmPending = prearmAckWindow(generation, commandSim, d.player.hp);
        void pending.then((command) => {
          if (generation === commandGeneration) clearTimeout(ackWallTimer);
          if (!command) {
            if (generation === commandGeneration) {
              checkSampleStall();
              if (!captureFailure) markCaptureFailure();
            }
            return;
          }
          const commandAckWallMs = Date.now();
          const ackLatencyWallMs = commandAckWallMs - commandSentWallMs;
          const { simTime, hp, pos, installed, captured, active, reason } = command;
          traces.page.append(walkId, [{
            event: "walkCommandAck", simTime, hp, pos,
            commandSentWallMs, commandAckWallMs, ackLatencyWallMs,
            ackLatencySim: simTime - commandSim, dispatchQueueDelayMs: ackLatencyWallMs,
            installed: Boolean(installed), captured: Boolean(captured), active,
            ...(reason === undefined ? {} : { reason }),
          }]);
          if (installed)
            traces.page.append(walkId, [{ event: "controllerInstall", simTime, hp, pos }]);
          if (generation !== commandGeneration) return;
          ack = command;
          const abort = keyboardAssistAbortDecision({ ack });
          if (abort) {
            traces.page.append(walkId, [{ event: "captureFailure", reason: abort, simTime, hp, pos }]);
            markCaptureFailure();
            return;
          }
          if (!active || captured === true) {
            capturePending = false;
            return;
          }
          capturePending = true;
          if (!captureReinstall) {
            traces.page.append(walkId, [{ event: "captureRetry", simTime, hp, pos }]);
            void startCapture("command", generation);
          }
        }).catch((error) => {
          if (generation !== commandGeneration) return;
          clearTimeout(ackWallTimer);
          ack = { error };
          markCaptureFailure();
        });
      };
      const handleAck = async () => {
        if (captureFailure) {
          await stopPage("fallback");
          return "fallback";
        }
        if (ack && !ack.active) {
          pageInstalled = false;
          return ack.reason === "keyboard" ? "keyboard" : "fallback";
        }
      };
      const prewarmResult = await prewarmPending;
      if (prewarmResult?.dead) {
        traces.page.append(walkId, [{
          event: "prewarmDeath", reason: "death-mode-capture",
          simTime: d.challenge?.activeSeconds, hp: d.player?.hp,
          pos: d.player ? { x: d.player.x, z: d.player.z } : null,
          phase: prewarmResult.phase, mode: prewarmResult.mode,
        }]);
        throw new Error("Walking interrupted: dead during prewarm capture");
      }
      await commandPath();

      const assertArrivalInteraction = (status) => {
        const exhausted = status?.arrivalInteractExhausted ??
          status?.trace?.findLast((row) => row.event === "arrivalInteractExhausted");
        if (status?.stopReason !== "interact-fallback" && !exhausted) return;
        const error = Error("Page steering exhausted arrival interaction retries");
        if (exhausted) {
          error.arrivalInteract = exhausted;
          error.message += `; arrivalInteract: ${JSON.stringify(exhausted)}`;
        }
        throw error;
      };
      const checkArrivalLatch = async (status) => {
        status ??= await boundedPromise(p.evaluate(pageSteeringStatus), monitorTimeoutMs);
        assertArrivalInteraction(status);
        if (!arrivalLatchAccepted(status?.arrivalLatch)) return false;
        if (expectInteraction) planningDecision(await readPlanningState());
        assertArrivalInteraction(await stopPage("terminal"));
        return true;
      };

      let progress = new WaypointProgress();
      const budgetFor = segmentBudget();
      let monitorCycles = 0,
        steeringFrom = from;
      const fallbackForPressure = async (simTime, status) => {
        const fresh = await boundedPromise(p.evaluate(pageSteeringStatus), 50) ?? status;
        if (captureFailure) return handleAck();
        const recovered = pressureWatchdogSuppressed(ack?.captured, fresh?.pointerId, fresh?.pressuredTicks);
        traces.page.append(walkId, [{
          event: recovered ? "pressureWatchdogSuppressed" : "pressureWatchdog",
          simTime,
          hp: d.player.hp,
          pos: { x: d.player.x, z: d.player.z },
        }]);
        if (recovered) return null;
        await stopPage("watchdog");
        await releaseSteeringMouse(p);
        return "fallback";
      };
      const checkAckLatency = (generation, simTime) => {
        if (generation !== commandGeneration || captureFailure ||
            !ackLatencyFailureDue(commandedAtSim, simTime, Boolean(ack))) return;
        traces.page.append(walkId, [{
          event: "captureFailure", reason: "ack-latency", commandedAtSim, simTime,
        }]);
        markCaptureFailure();
      };
      const readMonitor = async () => {
        // Let already-resolved acks run without waiting for an outstanding install.
        await Promise.resolve();
        const cycle = ++captureCycle;
        if (captureInput) {
          await captureInput;
        } else if (ack?.active && capturePending) {
          await startCapture("monitor", commandGeneration, cycle);
        }
        const generation = commandGeneration;
        const attemptsBeforePoll = captureAttempts;
        let latestStatus = await boundedPromise(p.evaluate(pageSteeringStatus), monitorTimeoutMs);
        recordFreshSample(latestStatus, generation);
        if (latestStatus && await checkArrivalLatch(latestStatus)) return { result: "arrived" };
        const ackResult = await handleAck();
        if (ackResult) return { result: ackResult };
        checkAckLatency(generation, latestStatus?.simTime);
        if (latestStatus?.arrivalPending)
          return processMonitor(undefined, latestStatus, generation, attemptsBeforePoll);
        const movement = poll(monitorTimeoutMs, () => generation === commandGeneration).then((reading) => {
          checkAckLatency(generation, reading?.state.challenge?.activeSeconds);
          return recordFreshSample(reading, generation);
        });
        const statusRead = boundedPromise(p.evaluate(pageSteeringStatus), monitorTimeoutMs).then((status) => {
          recordFreshSample(status, generation);
          latestStatus = status ?? latestStatus;
          checkAckLatency(generation, status?.simTime);
          return latestStatus;
        });
        const arrival = statusRead.then(async (status) =>
          status && await checkArrivalLatch(status) ? { result: "arrived" } : null);
        const monitored = await Promise.race([
          Promise.all([movement, arrival]).then(([reading, result]) => result ?? [reading, latestStatus]),
          arrival.then((result) => result ?? new Promise(() => {})),
          captureFailed,
          ...(ackOverdueSignal ? [ackOverdueSignal] : []),
        ]);
        if (!monitored || captureFailure) return { result: await handleAck() };
        if (monitored.ackOverdue) {
          const watchdog = await handleMonitorWatchdog(latestStatus);
          return watchdog ?? monitored;
        }
        if (monitored.result) return monitored;
        return processMonitor(...monitored, generation, attemptsBeforePoll);
      };
      const recordPressure = (status) => {
        if (recordedPressure || !(status?.pressuredTicks > 0)) return;
        recordedPressure = true;
        traces.page.append(walkId, [{
          event: "firstPressure",
          simTime: d.challenge?.activeSeconds,
          hp: d.player?.hp ?? null,
          pos: d.player ? { x: d.player.x, z: d.player.z } : null,
          wallMs: Date.now(),
        }]);
      };
      const handleMonitorWatchdog = async (status) => {
        if (!capturePending && status?.watchdogDue && !status.stopReason &&
            !status.coverPaused && !status.recoveryVerifying &&
            !["wait", "backtrack", "circle"].includes(escortDecision?.escortAction)) {
          const result = await fallbackForPressure(status.simTime ?? d.challenge.activeSeconds, status);
          if (result) return { result };
        }
      };
      const processMonitor = async (reading, status, generation, attemptsBeforePoll) => {
        if (reading) d = reading.state;
        if (status && await checkArrivalLatch(status)) return { result: "arrived" };
        if (ack && !ack.active) return { result: await handleAck() };
        const lateAckResult = await handleAck();
        if (lateAckResult) return { result: lateAckResult };
        if (status?.arrivalPending) {
          const ready = p.waitForFunction(
            pageSteeringMonitorReady, { interval: 150, commandedAtSim, ackPending: !ack },
            { polling: "raf", timeout: monitorTimeoutMs },
          ).then((handle) => handle.dispose(), (error) => {
            if (error.name !== "TimeoutError") throw error;
          });
          await Promise.race([
            boundedPromise(ready, monitorTimeoutMs), captureFailed,
            ...(ackOverdueSignal ? [ackOverdueSignal] : []),
          ]);
          return {};
        }
        // The command can acknowledge and press while a monitor read is in flight.
        // Resample after capture before acting on pre-press movement or pointer data.
        if (generation !== commandGeneration) return {};
        if (captureAttempts !== attemptsBeforePoll && !status?.arrived &&
            (!status?.stopReason || status.stopReason === "missing")) return {};
        if (ack?.active && status && (!status.stopReason || status.stopReason === "missing")) {
          if (status.pointerId != null && !captureInput) capturePending = false;
          else if (status.pointerId == null) capturePending = true;
        }
        if (!status?.stopReason && (status?.recoveryDue || status?.stuckDue || status?.damageCoverDue)) {
          const due = status.recoveryDue;
          if (status.stuckExhausted && !due) {
            const full = await snapshot(p);
            throw Error(
              `Native movement stalled after replanning: ${JSON.stringify({ player: full.player, target, colliders: full.colliders })}`,
            );
          }
          let stage = due?.kind === "replan" ? due.stage + 1 : 0;
          const stuckPoint = due?.pos ?? status.stuckPoint;
          let recovery = due || status.stuckDue ? { stage, stuckPoint } : undefined;
          if ((due || status.stuckDue) && stuckPoint) {
            const distance = lastStuckPoint
              ? Math.hypot(stuckPoint.x - lastStuckPoint.x, stuckPoint.z - lastStuckPoint.z)
              : Infinity;
            if (distance <= 0.5) identicalStuckCount++;
            else if (distance > 2) {
              identicalStuckCount = 0;
              detourSidesTried = new Set();
            }
            lastStuckPoint = { ...stuckPoint };
            if (identicalStuckCount >= 1 && detourSidesTried.size < 2) {
              const full = await snapshot(p);
              const reach = full.field?.traversal?.type === "push" ? 2.6 : 1.8;
              const cargo = tetherCargoPosition(full.field, full.player, reach);
              if (cargo && full.colliders?.length && route?.length >= 2) {
                const nearest = nearestPathPoint(route, stuckPoint);
                const tangent = nearest && slideDirection(route, nearest.segment);
                const detour = tetherDetourPoint({
                  player: full.player, cargo, tangent, colliders: full.colliders, reach,
                });
                if (detour && !detourSidesTried.has(detour.side)) {
                  detourSidesTried.add(detour.side);
                  stage = 0;
                  recovery = {
                    stage, stuckPoint, backtrackPoint: detour.point, detour: true,
                    detourSide: detour.side, detourTravelled: detour.travelled,
                  };
                }
              }
            }
          }
          if (stage >= 2) {
            recoveryKeyboard = { stage: 2, startPos: stuckPoint, simTime: due.simTime };
            await stopPage("fallback");
            traces.page.append(walkId, [{
              event: "recoveryDisplacement", kind: "keyboard", stage: 2,
              decision: "fallback", verified: false, displacement: due.displacement,
              pos: stuckPoint, simTime: due.simTime, reason: due.reason,
            }]);
            return { result: "fallback" };
          }
          if (recovery?.stage === 0 && !recovery.detour) {
            recoveryBacktrack = backtrackPoint(route, stuckPoint);
          }
          if (stage === 1) {
            recovery.backtrackPoint = recoveryBacktrack ?? backtrackPoint(route, stuckPoint);
          }
          const reason = recovery ? "stuck" : "damage";
          if (status.damageReplans > pageDamageSeen) {
            replans += status.damageReplans - pageDamageSeen;
            pageDamageSeen = status.damageReplans;
            referenceHp = status.damageReferenceHp;
          }
          if (await replanOriginal(reason, recovery)) return { result: "complete" };
          recoveryRoute = undefined;
          walkCoverPoints = coverWaypoints(route, d.enemies, d.colliders);
          await sendPageReplan(route, walkCoverPoints, recovery);
          const evidence = {
            simTime: d.challenge.activeSeconds, hp: d.player.hp,
            pos: { x: d.player.x, z: d.player.z },
          };
          if (recovery) traces.page.append(walkId, [{
            event: "stuckReplan", ...evidence,
            stuckPoint, recovery: status.stuckRecoveries, stage,
            displacement: due?.displacement ?? 0,
            ...(stage === 1 && { backtrackPoint: recovery.backtrackPoint }),
            ...(recovery.detour && {
              detourPoint: recovery.backtrackPoint, detourSide: recovery.detourSide,
              detourTravelled: recovery.detourTravelled,
            }),
            inflationHalfExtent: recoveryInflationHalfExtent(stage),
          }]);
          if (status.damageCoverDue) traces.page.append(walkId, [{
            event: "coverReplan", reason, ...evidence,
          }]);
          firstMonitor = false;
          monitorCycles = 0;
          progress = new WaypointProgress();
          steeringFrom = d.player;
          return {};
        }
        if (Number.isFinite(status?.ticks) && Number.isFinite(status.simTime)) {
          if (stallBaseline && status.ticks > stallBaseline.ticks) reinstalledForStall = false;
          // Keep the first sample at this tick count across short monitor polls.
          if (status.ticks !== stallBaseline?.ticks) stallBaseline = status;
          if (!capturePending && !reinstalledForStall && !status.stopReason && !status.arrived &&
              d.mode === "playing" && pageTraceStalled(stallBaseline, status)) {
            traces.page.append(walkId, [{
              event: "controllerReinstall", simTime: status.simTime, ticks: status.ticks,
              hp: d.player.hp, pos: { x: d.player.x, z: d.player.z },
            }]);
            reinstalledForStall = true;
            await commandPath(true);
            monitorCycles = 0;
            progress = new WaypointProgress();
            steeringFrom = d.player;
            return {};
          }
        }
        if (!reading) return (await handleMonitorWatchdog(status)) ?? {};
        if (!status) return reading;
        recordPressure(status);
        const terminal =
          d.mode !== "playing" || status.arrived ||
          (status.stopReason && status.stopReason !== "missing");
        if (terminal) {
          const stopped = await stopPage("terminal");
          assertArrivalInteraction(stopped);
          if (expectInteraction) {
            d = await readPlanningState();
            if (planningDecision(d) !== "plan") return { result: "complete" };
          }
          if (arrivalLatchAccepted(stopped?.arrivalLatch) ||
              (!expectInteraction && arrivalBeforeDeath(stopped?.trace ?? [], arrivalTol)))
            return { result: "arrived" };
          if (d.mode === "playing" && status.stopReason === "death")
            d = await sample(p);
        }
        if (completedEscortWaypoint(d, target)) {
          assertPlaying(
            d,
            "completed waypoint cannot hide a death or interruption",
          );
          return { result: "complete" };
        }
        if (reachedSheet(d, target)) return { result: "complete" };
        assertPlaying(d);
        if (terminal)
          throw Error(`Page steering stopped: ${status.stopReason ?? "arrived"}`);
        if (firstMonitor) {
          firstMonitor = false;
          const liveArrival = !expectInteraction && reading.steering?.distToArrival <= arrivalTol &&
            d.player.hp > 0;
          if (!liveArrival && !status.telegraphCoverDue &&
              Math.hypot(d.player.x - from.x, d.player.z - from.z) > 0.5) {
            if (!onSample) {
              d = await snapshot(p);
              if (await checkArrivalLatch()) return { result: "arrived" };
            }
            if (completedEscortWaypoint(d, target)) {
              assertPlaying(d, "completed waypoint cannot hide a death or interruption");
              return { result: "complete" };
            }
            if (reachedSheet(d, target)) return { result: "complete" };
            if (!expectInteraction) assertPlaying(d);
            if (await replanOriginal("first-monitor")) return { result: "complete" };
            budgetRoute = route;
            steeringFrom = d.player;
            await sendPageReplan(recoveryRoute ?? route);
            reading.steering = steerFor(d, pollTrace.at(-1).simCycleWorst);
          }
        }
        return { ...reading, status };
      };
      const readSteering = async () => {
        const reading = await readMonitor();
        if (reading.result || (!reading.ackOverdue &&
            (reading.state || !ackOverdue || ack || recordedPressure))) return reading;

        const generation = commandGeneration;
        const { x, z } = d.player;
        ackOverdueSignal = undefined;
        traces.page.append(walkId, [{
          event: "keyboardAssist", reason: "ack-overdue-no-pressure",
          wallElapsedMs: ackOverdueElapsedMs,
        }]);
        const abortForExposure = async (previousHp, displacement) => {
          const hp = d.player?.hp;
          const reason = keyboardAssistAbortDecision({ hp, previousHp, displacement });
          if (!reason || d.mode !== "playing" || hp <= 0) return;
          traces.page.append(walkId, [{
            event: "keyboardAssistEnd", reason, hp, previousHp, displacement,
            simTime: d.challenge?.activeSeconds,
          }]);
          await stopPage("fallback");
          return { result: "exposure-fallback" };
        };
        let stalledBursts = 0;
        for (let i = 0; i < 60; i++) {
          const ackResult = await handleAck();
          if (ackResult) return { result: ackResult };
          if (generation !== commandGeneration) return {};

          const steering = steerFor(d, 5);
          if (steering.nearest.distance > 3) {
            await stopPage("fallback");
            return { result: "fallback" };
          }
          if (!moveBeforeSupply() && needsSupply(d)) await useSupplyIfNeeded(p, false, d);
          const before = d.player;
          const previousHp = before.hp;
          const beforeSim = d.challenge?.activeSeconds;
          const burst = await keyBurst(steering.lookahead);
          if (d.challenge?.activeSeconds > beforeSim) lastFreshSampleWallMs = Date.now();
          if (burst.arrived) return { result: "complete" };
          const burstAbort = await abortForExposure(previousHp, burst.displacement);
          if (burstAbort) return burstAbort;
          checkSampleStall();
          if (captureFailure) return { result: await handleAck() };
          stalledBursts = burst.displacement < 0.05 ? stalledBursts + 1 : 0;
          if (stalledBursts >= 3) {
            traces.page.append(walkId, [{
              event: "keyboardAssistStall", bursts: stalledBursts, displacement: burst.displacement,
              simTime: d.challenge?.activeSeconds,
            }]);
            await stopPage("fallback");
            return { result: "fallback" };
          }
          const attemptsBeforePoll = captureAttempts;
          const sample = await Promise.race([
            Promise.all([
              poll(monitorTimeoutMs, () => generation === commandGeneration)
                .then((reading) => recordFreshSample(reading, generation)),
              boundedPromise(p.evaluate(pageSteeringStatus), monitorTimeoutMs)
                .then((status) => recordFreshSample(status, generation)),
            ]),
            captureFailed,
          ]);
          checkSampleStall();
          if (!sample || captureFailure) return { result: await handleAck() };
          if (generation !== commandGeneration) return {};
          const [reading, status] = sample;
          if (reading) {
            d = reading.state;
            calibrateKeyboard();
          }
          if (d.mode !== "playing") {
            ackOverdue = false;
            return processMonitor(reading, status ?? {}, generation, attemptsBeforePoll);
          }
          checkAckLatency(generation, reading?.state.challenge?.activeSeconds);
          checkAckLatency(generation, status?.simTime);
          const lateAckResult = await handleAck();
          if (lateAckResult) return { result: lateAckResult };
          const sampleAbort = await abortForExposure(previousHp,
            Math.hypot(d.player.x - before.x, d.player.z - before.z));
          if (sampleAbort) return sampleAbort;
          if (!reading) {
            const watchdog = await handleMonitorWatchdog(status);
            if (watchdog) return watchdog;
          }

          const pressuredTicks = status?.pressuredTicks;
          const displacement = Math.hypot(d.player.x - x, d.player.z - z);
          if (keyboardAssistDecision({ ackOverdue, ackArrived: Boolean(ack), pressuredTicks, displacement }) === "switch-back") {
            recordPressure(status);
            traces.page.append(walkId, [{
              event: "keyboardAssistEnd",
              reason: pressuredTicks > 0 ? "page-pressure-verified" : "displacement-verified",
            }]);
            ackOverdue = false;
            return processMonitor(reading, status, generation, attemptsBeforePoll);
          }
        }
        await stopPage("fallback");
        return { result: "fallback" };
      };
      while (firstMonitor || route.length > 1) {
        let reading = await readSteering();
        if (reading.result) return reading.result;
        if (!reading.state) continue;
        const intervened = onSample && (await onSample(d));
        const simTime = d.challenge.activeSeconds;
        if (
          intervened &&
          canIntervene(simTime, commandedAtSim, lastInterventionSim)
        ) {
          lastInterventionSim = simTime;
          await stopPage("onsample");
          traces.page.append(walkId, [{
            event: "interventionStop",
            simTime,
            hp: d.player.hp,
            pos: { x: d.player.x, z: d.player.z },
          }]);
          await commandPath();
          monitorCycles = 0;
          reading = await readSteering();
          if (reading.result) return reading.result;
          if (!reading.state) continue;
        }
        if (d.profile?.equipment?.item !== "medkit" && needsSupply(d)) {
          await p.evaluate(blurActiveElement);
          await p.keyboard.press("KeyF");
        }

        const { steering, status } = reading;
        if (!status) continue;
        // Page-side damage handling already replanned; sync the monitor's
        // reference so it does not override the cover route with a replan.
        if (status.damageReplans > pageDamageSeen) {
          replans += status.damageReplans - pageDamageSeen;
          pageDamageSeen = status.damageReplans;
          referenceHp = status.damageReferenceHp;
        }
        const { nearest, lookahead, distToArrival } = steering;
        const previous = escortDecision;
        const decision = observeEscort(reading);
        const action = decision?.escortAction;
        const escortRecovery = action === "backtrack" || action === "circle";
        const resumed = action === "resume";
        const suspended = action === "wait" || escortRecovery || resumed;
        if (decision?.event) {
          traces.page.append(walkId, [{
            event: decision.event,
            simTime: d.challenge.activeSeconds,
            hp: d.player.hp,
            pos: { x: d.player.x, z: d.player.z },
            followerDistance: decision.followerDistance,
            escortAction: action,
          }]);
        }
        if (!expectInteraction && !suspended && distToArrival <= arrivalTol && d.player.hp > 0)
          return "arrived";
        const clock = budgetFor(
          route === budgetRoute ? nearest : nearestPathPoint(budgetRoute, d.player),
          escortRecovery || resumed,
        );
        clock.observe(d);
        let pageRoute, interaction;
        if (escortRecovery) {
          const [x, z] = decision.follower.position;
          const recoveryTarget = decision.circleTarget ?? { x, z };
          const last = recoveryRoute?.at(-1);
          if (recoveryTarget.x !== last?.x || recoveryTarget.z !== last?.z)
            pageRoute = recoveryRoute = [d.player, recoveryTarget];
        } else if (resumed || recoveryRoute) {
          if (await replanOriginal("escort-resume")) return "complete";
          pageRoute = route;
          recoveryRoute = undefined;
          if (expectInteraction || isCoverFallback()) interaction = pageRouteOptions();
        }
        if (
          pageRoute || action !== previous?.escortAction ||
          decision?.waitReason !== previous?.waitReason ||
          decision?.recoveryCount !== previous?.recoveryCount
        )
          await p.evaluate(pageSteeringSetEscort, { decision, route: pageRoute, interaction });

        if (status.telegraphCoverDue && canReplanWalk(replans)) {
          const outcome = await replanOriginal("telegraph");
          if (outcome === "complete") return outcome;
          if (outcome !== "suppressed") {
            await sendPageReplan(route);
            traces.page.append(walkId, [{
              event: "coverReplan", reason: "telegraph", simTime: d.challenge.activeSeconds,
              hp: d.player.hp, pos: { x: d.player.x, z: d.player.z },
            }]);
            replans++;
            monitorCycles = 0;
            progress = new WaypointProgress();
            steeringFrom = d.player;
            continue;
          }
        }

        if (shouldPauseForDamage(referenceHp, d.player.hp, replans)) {
          referenceHp = d.player.hp;
          replans++;
          if (await p.evaluate(pageSteeringStartCoverPause)) {
            // Page ticks release the pause independently of monitor round trips.
            while (true) {
              const coverReading = await readMonitor();
              if (coverReading.result) return coverReading.result;
              clock.observe(d);
              if (coverReading.status && !coverReading.status.coverPaused) break;
              await p.waitForTimeout(50);
            }
          }

          d = await snapshot(p);
          if (await checkArrivalLatch()) return "arrived";
          if (reachedSheet(d, target)) return "complete";
          if (!expectInteraction) assertPlaying(d);
          if (await replanOriginal("damage")) return "complete";
          assertPlaying(d);
          clock.observe(d);
          if (!escortRecovery) await sendPageReplan(route);
          monitorCycles = 0;
          progress = new WaypointProgress();
          steeringFrom = d.player;
          continue;
        }
        if (
          !capturePending && !suspended && !status.coverPaused && !status.recoveryVerifying &&
          previous?.escortAction !== "wait" && previous?.escortAction !== "backtrack" &&
          previous?.escortAction !== "circle" &&
          (status.watchdogDue ||
            pressureWatchdogDue(commandedAtSim, d.challenge?.activeSeconds, status.pressuredTicks ?? 0))
        ) {
          const fallback = await fallbackForPressure(
            (status.watchdogDue ? status.simTime : null) ?? d.challenge.activeSeconds,
            status,
          );
          if (fallback) return fallback;
          continue;
        }
        const stalled = progress.observe(
          Math.max(nearest.remainingDistance, distToArrival),
          d.challenge.activeSeconds,
          { suspended: suspended || intervened || status.sliding || status.recoveryVerifying },
        );
        const displacement = Math.hypot(
          d.player.x - steeringFrom.x,
          d.player.z - steeringFrom.z,
        );
        if (!suspended) monitorCycles++;
        if (
          !suspended && !status.sliding && !status.recoveryVerifying && ack &&
          shouldFallbackPageSteering({
            monitorCycles,
            displacement,
            pageTicks: status.ticks,
            pointerId: status.pointerId,
          })
        ) {
          await stopPage("fallback");
          await releaseSteeringMouse(p);
          return "fallback";
        }
        // Give neutral startup polls enough time to distinguish missing input
        // from a route stall.
        if (stalled && displacement >= 0.05) {
          await stopPage("stall");
          await releaseSteeringMouse(p);
          await releaseKeys();
          if (!canReplanWalk(replans)) {
            const full = await snapshot(p);
            throw Error(
              `Native movement stalled after replanning: ${JSON.stringify({ player: d.player, lookahead, target, colliders: full.colliders })}`,
            );
          }
          await retrace(nearest);
          return "retry";
        }
        const ready = p.waitForFunction(
          pageSteeringMonitorReady,
          { interval: suspended ? 180 : 1000, commandedAtSim, referenceHp, ackPending: !ack },
          { polling: "raf", timeout: monitorTimeoutMs },
        ).then((handle) => handle.dispose(), (error) => {
          if (error.name !== "TimeoutError") throw error;
        });
        await Promise.race([
          boundedPromise(ready, monitorTimeoutMs), captureFailed,
          ...(ackOverdueSignal ? [ackOverdueSignal] : []),
        ]);
      }
      return (await handleAck()) ?? "arrived";
    };
    let result;
    try {
      result = await runPageSteering();
      if (result === "complete") return;
      if (result === "fallback" || result === "exposure-fallback") {
        pageFallback = true;
        await releaseSteeringMouse(p);
        lastPollSim = simCycleEMA = undefined;
        if (result === "exposure-fallback") {
          if (await replanOriginal("keyboard-assist-exposure")) return;
          budgetRoute = route;
        }
        if (criticalHpBypass) traces.page.append(walkId, [{
          ...startRow, event: "criticalHpKeyboardBypass",
          ...startThreat, supplyAvailable: startSupplyAvailable,
        }]);
        if ((await runKeyboardSteering()) === "complete") return;
      }
      if (result === "retry") retry = true;
    } catch (error) {
      try {
        await stopPage("error");
        await releaseSteeringMouse(p);
      } catch {
        // Preserve the original failure if the page is no longer reachable.
      }
      throw withTrace(error);
    } finally {
      try {
        await stopPage("released");
      } finally {
        // Join the B5dx pre-arm before releasing keys: stopPage bumped
        // the generation, so the pre-arm loop has exited and its keys are
        // released and traced by the time this returns.
        if (ackPrearmPending) await ackPrearmPending.catch(() => {});
        try {
          await releaseKeys();
        } finally {
          if (pageFallback || retry) await releaseSteeringMouse(p);
        }
      }
    }
    const replan = async () => {
      try {
        return await walkRoute(
          p, target, radius, replans + 1, onSample, traces, walkId, escortWait,
          referenceHp, expectInteraction,
        );
      } catch (error) {
        throw withTrace(error);
      }
    };
    if (result === "keyboard") {
      touchPads.set(p, { touch: false });
      d = await (expectInteraction ? readPlanningState() : snapshot(p));
      if (completedEscortWaypoint(d, target)) {
        assertPlaying(d, "completed waypoint cannot hide a death or interruption");
        return;
      }
      const keyboardPlan = await planToAnchor(d, "keyboard", walkCoverPoints);
      if (keyboardPlan.outcome) return;
      ({ path, state: d } = keyboardPlan);
    } else {
      if (retry) return replan();
      const settled = await snapshot(p);
      if (expectInteraction) planningDecision(settled);
      if (
        settled.mode === "playing" &&
        !completedEscortWaypoint(settled, target) &&
        Math.hypot(settled.player.x - end.x, settled.player.z - end.z) > 0.3
      ) {
        if (!canReplanWalk(replans))
          throw withTrace(
            Error(
              `native stick release did not settle: ${JSON.stringify({ target, end, player: settled.player, replans })}`,
            ),
          );
        return replan();
      }
      return;
    }
  }
  if (fieldHealMove.hold) await fieldHealMove.hold.stop("keyboard-takeover");
  const keyboardRoute = [];
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i],
      n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.75);
    for (let j = 1; j <= n; j++)
      keyboardRoute.push({
        x: a.x + ((b.x - a.x) * j) / n,
        z: a.z + ((b.z - a.z) * j) / n,
      });
  }
  for (const waypoint of keyboardRoute) {
    const preciseArrival = expectInteraction?.requireAnchor && waypoint === keyboardRoute.at(-1);
    let tries = 0;
    const clock = new ProgressClock({
      label: "keyboard movement",
      simulationBudget:
        Math.hypot(waypoint.x - d.player.x, waypoint.z - d.player.z) / 2.4 + 30,
    });
    while (true) {
      d = await (expectInteraction ? readPlanningState() : snapshot(p));
      if (expectInteraction && planningDecision(d) !== "plan") return;
      const followers = escortFollowers(d);
      const waiting = followers.some((follower) =>
        isTrailingFollower(follower, d.player, waypoint));
      traces.poll.append(walkId, [{
        simTime: d.challenge?.activeSeconds,
        hp: d.player?.hp ?? null,
        gap: d.player ? Math.hypot(d.player.x - target.x, d.player.z - target.z) : null,
        pressure: 0,
        pos: d.player ? { x: d.player.x, z: d.player.z } : null,
        ...(followers.length && escortTraceFields(followers, waiting
          ? { escortAction: "wait", waitReason: "trailing-follower" }
          : undefined)),
      }]);
      if (completedEscortWaypoint(d, target)) {
        assert.equal(
          d.mode,
          "playing",
          "completed waypoint cannot hide a death or interruption",
        );
        return;
      }
      if (reachedSheet(d, target)) return;
      assert.equal(d.mode, "playing", `Walking interrupted: ${d.mode}`);
      if (onSample && (await onSample(d))) d = await snapshot(p);
      if (!moveBeforeSupply() && needsSupply(d)) await useSupplyIfNeeded(p, false, d);
      if (trailingFollowers(d, waypoint)) {
        clock.observe(d);
        await p.waitForTimeout(500);
        continue;
      }
      const dx = waypoint.x - d.player.x,
        dz = waypoint.z - d.player.z,
        gap = Math.hypot(dx, dz);
      if (preciseArrival ? gap <= radius : gap < 0.26 || (tries > 12 && gap < 0.6)) break;
      tries++;
      clock.observe(d);
      const a = Math.PI / 4 + (d.camera * Math.PI) / 2,
        x = dx * Math.cos(a) - dz * Math.sin(a),
        z = dx * Math.sin(a) + dz * Math.cos(a),
        angle = Math.atan2(z, x),
        sector = Math.round(angle / (Math.PI / 4));
      const sx = Math.round(Math.cos((sector * Math.PI) / 4)),
        sz = Math.round(Math.sin((sector * Math.PI) / 4));
      const held = [
        ...(sx ? [sx > 0 ? "KeyD" : "KeyA"] : []),
        ...(sz ? [sz > 0 ? "KeyS" : "KeyW"] : []),
      ];
      for (const k of held) await p.keyboard.down(k);
      try {
        if (moveBeforeSupply() && needsSupply(d)) await useSupplyIfNeeded(p, false, d);
        const minPulseMs = preciseArrival ? 1 : 35;
        await p.waitForTimeout(Math.max(minPulseMs, Math.min(130, (gap / 5) * 1000)));
      } finally {
        for (const k of held) await p.keyboard.up(k);
      }
    }
  }
}
