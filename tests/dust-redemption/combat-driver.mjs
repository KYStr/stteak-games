export function decideCombatAction({
  targetAlive,
  ammo,
  reserve,
  lineClear,
  noDamageBursts,
  distance,
}) {
  if (!targetAlive) return "skip-dead";
  if (ammo + reserve === 0) return "fail-empty";
  if (!lineClear || noDamageBursts >= 2 || distance > 7) return "flank";
  if (ammo === 0) return "reload";
  return "fire";
}

// Match the player's box clearance and keep points within walk's route bounds.
export function flankCandidates(target, colliders) {
  const clearance = 0.34;
  const clamp = (value) => Math.max(-22.5, Math.min(22.5, value));
  return Array.from({ length: 8 }, (_, index) => {
    const angle = (index * Math.PI) / 4;
    return {
      index,
      x: clamp(target.x + Math.cos(angle) * 3.2),
      z: clamp(target.z + Math.sin(angle) * 3.2),
    };
  }).filter(
    ({ x, z }, index, points) =>
      points.findIndex((p) => p.x === x && p.z === z) === index &&
      !colliders.some(
        (box) =>
          x >= box.min.x - clearance &&
          x <= box.max.x + clearance &&
          z >= box.min.z - clearance &&
          z <= box.max.z + clearance,
      ),
  );
}
