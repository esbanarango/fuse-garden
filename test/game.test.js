import test from "node:test";
import assert from "node:assert/strict";
import { game, step, plant, move } from "../assets/game.js";
function ticks(g, n) {
  while (n--) step(g);
}
test("bomb blocks return, flowers wake, stage advances", () => {
  const g = game();
  plant(g);
  plant(g);
  assert.equal(g.bombs.length, 1);
  move(g, 1);
  ticks(g, 8);
  move(g, -1);
  assert.equal(g.pos, 17);
  move(g, 15);
  ticks(g, 91);
  assert.equal(g.flowers.size, 1);
  step(g);
  assert.equal(g.flowers.size, 0);
  ticks(g, 25);
  move(g, 15);
  ticks(g, 8);
  move(g, -1);
  ticks(g, 8);
  assert.equal(g.level, 2);
  assert.ok(g.score > 0);
});
test("walls stop fire and adjacent bombs chain", () => {
  const g = game();
  g.range = 5;
  g.capacity = 2;
  plant(g);
  g.pos = 17;
  plant(g);
  g.bombs[1].time = 200;
  g.pos = 47;
  g.walls.add(32);
  g.blocks.add(19);
  ticks(g, 100);
  assert.equal(g.bombs.length, 0);
  assert(!g.blocks.has(19));
  assert(!g.fire.has(20));
  assert(!g.fire.has(32));
});
test("timeout, contact and self blast end run", () => {
  const g = game();
  g.time = 1;
  step(g);
  assert.equal(g.lives, 2);
  g.enemies[0].pos = g.pos;
  step(g);
  assert.equal(g.lives, 1);
  plant(g);
  ticks(g, 100);
  assert.equal(g.status, "Game over");
});
test("upgrade types, gate lock and victory", () => {
  const g = game(6);
  g.pos = g.exit;
  g.items.set(g.pos, "range");
  step(g);
  assert.equal(g.range, 3);
  g.items.set(g.pos, "capacity");
  step(g);
  assert.equal(g.capacity, 2);
  g.flowers.clear();
  step(g);
  assert.equal(g.status, "In bloom");
});
test("every plot has passable starts and accessible targets after clearing crates", () => {
  for (let level = 1; level <= 6; level++) {
    const g = game(level),
      reachable = new Set([g.pos]);
    for (const p of reachable)
      for (const d of [1, -1, 15, -15])
        if (!g.walls.has(p + d)) reachable.add(p + d);
    for (const p of [
      g.exit,
      ...g.flowers,
      ...g.enemies.map((e) => e.pos),
      16,
      17,
      32,
    ]) {
      assert(reachable.has(p), "plot " + level + " at " + p);
      assert(!g.blocks.has(p));
    }
  }
});
test("cleared crates reveal real upgrades and flames defeat pests", () => {
  const g = game();
  g.pos = 48;
  plant(g);
  g.pos = 16;
  g.enemies = [{ pos: 47, dir: 1 }];
  g.bombs[0].time = 1;
  step(g);
  assert.equal(g.items.get(49), "range");
  assert.equal(g.enemies.length, 0);
  ticks(g, 20);
  g.pos = 49;
  step(g);
  assert.equal(g.range, 3);
});
