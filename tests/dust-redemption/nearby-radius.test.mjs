import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const source = readFileSync(
  new URL("../../games/dust-redemption/game.js", import.meta.url),
  "utf8",
);
const nearbyCode = source.slice(
  source.indexOf("function nearby() {"),
  source.indexOf("\nfunction applyFieldEffect"),
);
function fixture({
  clues = [],
  objectives = [],
  secured = false,
  flow = null,
  task = { id: "pact-cart", title: "original cart" },
  taskPosition = { x: 0, z: 0 },
} = {}) {
  const state = { x: 0, z: 2.4005 };
  const getNearby = new Function(
    "player",
    "mission",
    "clues",
    "objectives",
    "field",
    "missionSystem",
    "fieldEffects",
    "secured",
    "fieldInteractionAdapters",
    nearbyCode + ";return nearby;",
  )(
    { position: state },
    {},
    clues,
    objectives,
    {
      getNearby(p) {
        return Math.hypot(p.x - taskPosition.x, p.z - taskPosition.z) <= 2.6
          ? task
          : null;
      },
      taskPoint() {
        return taskPosition;
      },
    },
    {
      nearest() {
        return flow;
      },
    },
    { healCharges: 0 },
    secured,
    new WeakMap(),
  );
  return { getNearby, cart: task, state };
}
test("rear cart grips honor the authored 2.6m radius beyond the general 2.4m range", () => {
  const f = fixture(),
    first = f.getNearby();
  assert.equal(first.type, "field");
  assert.equal(first.task, f.cart);
  for (let i = 0; i < 240; i++)
    assert.equal(f.getNearby(), first, "reused task adapter");
  f.state.z = 2.61;
  assert.equal(f.getNearby(), null, "task radius remains authoritative");
});
test("the shared night arrival point prioritizes available onward work until secured", () => {
  const player = { x: -12.0231407413, z: 17.0700309577 };
  const task = { id: "night-rendezvous", onward: true };
  const taskPosition = { x: -12.0228642884, z: 16.0554039911 };
  const exit = { position: [player.x, player.z + 0.073755], type: "exit" };
  const exitDistance = Math.hypot(
    player.x - exit.position[0],
    player.z - exit.position[1],
  );
  assert.ok(Math.abs(exitDistance - 0.073755) < 1e-9);
  const taskDistance = Math.hypot(
    player.x - taskPosition.x,
    player.z - taskPosition.z,
  );
  assert.ok(Math.abs(taskDistance - 1.015) < 0.001);
  const arrival = { distance: exitDistance, type: "parley" };
  const options = { objectives: [exit], flow: arrival, task, taskPosition };

  const available = fixture(options);
  Object.assign(available.state, player);
  const first = available.getNearby();
  assert.equal(first.type, "field");
  assert.equal(first.task, task);
  assert.equal(available.getNearby(), first, "reused task adapter");

  const beforeReceipt = fixture({ ...options, task: null });
  Object.assign(beforeReceipt.state, player);
  assert.equal(beforeReceipt.getNearby(), arrival);

  const secured = fixture({ ...options, secured: true });
  Object.assign(secured.state, player);
  assert.equal(secured.getNearby(), exit);
});
test("clues and objectives keep the original range and nearest/exit precedence", () => {
  const clue = { position: [0, 0.2], read: false, type: "clue" };
  const f = fixture({ clues: [clue] });
  assert.equal(f.getNearby(), clue);
  clue.read = true;
  assert.equal(f.getNearby().task, f.cart);
  f.state.z = 4;
  assert.equal(f.getNearby(), null);
  const exit = { position: [0, 0.4], type: "exit" };
  const g = fixture({
    objectives: [exit],
    secured: true,
    flow: { distance: 0.1, type: "flow" },
  });
  assert.equal(g.getNearby(), exit, "secured exit keeps extraction precedence");
});
