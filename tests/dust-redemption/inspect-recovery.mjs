// The mail-seal part can be offset 0.43 m horizontally and 0.58 m vertically.
// The conservative 3D bound is sqrt((gap + 0.43)^2 + 0.58^2): about 1.82 m
// at a 1.3 m gap, inside the 2.2 m limit, and 2.57 m at B5co's 2.07 m gap.
export const SAFE_INSPECT_GAP = 1.3;
export const INSPECT_RING_RADIUS = 1;
const MAX_INSPECT_ATTEMPTS = 3;

export function anchorGap(player, anchor) {
  return Math.hypot(player.x - anchor.x, player.z - anchor.z);
}

export function needsInspectReposition(player, anchor) {
  return anchorGap(player, anchor) > SAFE_INSPECT_GAP;
}

export function inspectRepositionDecision({ hp, healingAvailable, exposed, gap }) {
  if (hp < 25 && !healingAvailable && exposed) {
    return gap <= 1.6 ? "inspect-in-place" : "refuse";
  }
  return "reposition";
}

export function inspectRecovery(refusal, attempt) {
  if (attempt >= MAX_INSPECT_ATTEMPTS) return "stop";
  if (/距離太遠/.test(refusal)) return "reposition";
  if (/背面/.test(refusal)) return "rotate";
  return "stop";
}

export function inspectRingPoints(anchor, player) {
  const bearing = Math.atan2(player.z - anchor.z, player.x - anchor.x);
  return Array.from({ length: 8 }, (_, index) => {
    const angle = index * Math.PI / 4;
    return {
      point: {
        x: anchor.x + INSPECT_RING_RADIUS * Math.cos(angle),
        z: anchor.z + INSPECT_RING_RADIUS * Math.sin(angle),
      },
      angularGap: Math.abs(Math.atan2(Math.sin(angle - bearing), Math.cos(angle - bearing))),
    };
  }).sort((a, b) => a.angularGap - b.angularGap).map(({ point }) => point);
}

export async function approachInspectAnchor({ anchor, player, walkTo }) {
  let gap = anchorGap(player, anchor);
  player = await walkTo(anchor, INSPECT_RING_RADIUS);
  let nextGap = anchorGap(player, anchor);
  if (nextGap < gap && nextGap <= SAFE_INSPECT_GAP) return true;

  for (const point of inspectRingPoints(anchor, player)) {
    gap = nextGap;
    player = await walkTo(point, 0.2);
    nextGap = anchorGap(player, anchor);
    if (nextGap < gap && nextGap <= SAFE_INSPECT_GAP) return true;
  }
  return false;
}
