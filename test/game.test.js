import test from "node:test";
import assert from "node:assert/strict";
import { game, step, plant, move, exitState } from "../assets/game.js";
function ticks(g, n) {
  while (n--) step(g);
}
test("bomb blocks return and a blast reveals a locked exit", () => {
  const g = game();
  move(g, 1);
  ticks(g, 8);
  plant(g);
  plant(g);
  assert.equal(g.bombs.length, 1);
  move(g, -1);
  ticks(g, 8);
  move(g, 1);
  assert.equal(g.pos, 16);
  move(g, 15);
  ticks(g, 91);
  assert(g.blocks.has(g.exit));
  step(g);
  assert(!g.blocks.has(g.exit));
  ticks(g, 20);
  move(g, -15);
  ticks(g, 8);
  for (let i = 0; i < 3; i++) {
    move(g, 1);
    ticks(g, 8);
  }
  assert.equal(g.pos, g.exit);
  assert.equal(g.level, 1);
  assert.equal(g.enemies.length, 2);
});
test("every plot requires both objectives in either order, then entering the exit", () => {
  for (let level = 1; level <= 6; level++)
    for (const exitFirst of [true, false]) {
      const g = game(level);
      assert(g.blocks.has(g.exit));
      assert(![49, 76].includes(g.exit));
      const reveal = () => g.blocks.delete(g.exit);
      const defeat = () => {
        for (const enemy of g.enemies) g.fire.set(enemy.pos, 2);
      };
      if (exitFirst) reveal();
      else defeat();
      step(g);
      assert.equal(g.level, level);
      assert.equal(g.status, "Play");
      assert.equal(exitState(g), exitFirst ? "locked" : "hidden");
      if (exitFirst) defeat();
      else reveal();
      step(g);
      assert.equal(g.level, level);
      assert.equal(g.enemies.length, 0);
      assert.equal(exitState(g), "open");
      g.pos = g.exit;
      step(g);
      if (level === 6) assert.equal(g.status, "In bloom");
      else {
        assert.equal(g.level, level + 1);
        assert(g.blocks.has(g.exit));
        assert(g.enemies.length > 0);
      }
    }
});
test("losing a life restores the cover and enemies", () => {
  const g = game();
  g.blocks.delete(g.exit);
  g.enemies = [];
  g.time = 1;
  step(g);
  assert(g.blocks.has(g.exit));
  assert.equal(g.enemies.length, 2);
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
  g.blocks.delete(g.exit);
  g.pos = g.exit;
  g.items.set(g.pos, "range");
  step(g);
  assert.equal(g.range, 3);
  g.items.set(g.pos, "capacity");
  step(g);
  assert.equal(g.capacity, 2);
  assert.equal(g.status, "Play");
  g.enemies = [];
  step(g);
  assert.equal(g.status, "In bloom");
});
test("every plot has passable starts and accessible targets after clearing bricks", () => {
  for (let level = 1; level <= 6; level++) {
    const g = game(level),
      reachable = new Set([g.pos]);
    for (const p of reachable)
      for (const d of [1, -1, 15, -15])
        if (!g.walls.has(p + d)) reachable.add(p + d);
    assert(reachable.has(g.exit));
    for (const p of [...g.enemies.map((e) => e.pos), 16, 17, 32]) {
      assert(reachable.has(p), "plot " + level + " at " + p);
      assert(!g.blocks.has(p));
    }
  }
});
test("cleared bricks reveal real upgrades and flames defeat pests", () => {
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
