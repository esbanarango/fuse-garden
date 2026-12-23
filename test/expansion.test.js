import test from "node:test";
import assert from "node:assert/strict";
import {
  game,
  step,
  plant,
  move,
  detonate,
  tile,
  W,
  camera,
  directions,
  exitState,
} from "../assets/game.js";
function tick(g, n) {
  for (let i = 0; i < n; i++) step(g);
}
function take(g, item) {
  g.items.set(g.pos, item);
  step(g);
}
test("camera follows movement between edges", () => {
  const g = game();
  assert.equal(camera(g), 0);
  g.pos = tile(8, 5);
  g.blocks.delete(g.pos);
  move(g, 1);
  assert.equal(camera(g), 0);
  step(g);
  assert(camera(g) > 0 && camera(g) < 24);
  g.pos = tile(W - 2, 5);
  assert.equal(camera(g), (W - 16) * 24);
});
test("remote waits, fires in order and still chains", () => {
  const g = game();
  plant(g);
  detonate(g);
  step(g);
  assert.equal(g.bombs[0].time, 119);
  g.bombs = [];
  take(g, "remote");
  take(g, "capacity");
  plant(g);
  g.pos = tile(3, 3);
  plant(g);
  g.pos = tile(2, 2);
  tick(g, 150);
  assert.equal(g.bombs.length, 2);
  detonate(g);
  step(g);
  assert.equal(g.bombs.length, 1);
  assert(g.fire.has(tile(1, 1)));
  g.pos = tile(2, 3);
  plant(g);
  g.pos = tile(2, 2);
  detonate(g);
  step(g);
  assert.equal(g.bombs.length, 0);
});
test("boots speed movement, shield absorbs a hit and covers lingering flames", () => {
  const g = game();
  take(g, "speed");
  move(g, 1);
  assert(g.cool === 10);
  tick(g, 10);
  take(g, "shield");
  g.fire.set(g.pos, 18);
  tick(g, 20);
  assert.equal(g.lives, 3);
  assert(!g.shield);
  tick(g, 90);
  g.fire.set(g.pos, 18);
  step(g);
  assert.equal(g.lives, 2);
});
test("each main plot has reachable drops, enemies and exit after blasting", () => {
  for (let i = 1; i <= 6; i++) {
    const g = game(i),
      seen = new Set([g.pos]);
    for (const p of seen)
      for (const d of directions) if (!g.walls.has(p + d)) seen.add(p + d);
    assert.equal(g.drops.size, i === 1 ? 1 : 5);
    for (const p of g.drops.keys()) {
      assert(seen.has(p) && g.blocks.has(p));
      assert.notEqual(p, g.exit);
    }
    assert(g.enemies.length >= i + 2);
    for (const e of g.enemies) assert(seen.has(e.pos) && !g.blocks.has(e.pos));
  }
});
test("bonus rounds preserve gear, allow contact and advance without life loss", () => {
  for (const level of [1, 3, 5]) {
    const g = game(level);
    take(g, "remote");
    g.enemies = [];
    g.blocks.delete(g.exit);
    g.pos = g.exit;
    step(g);
    assert(g.bonus);
    assert.equal(g.time, 1000);
    g.enemies[0].pos = g.pos;
    step(g);
    assert.equal(g.lives, 3);
    g.fire.set(g.pos, 15);
    step(g);
    assert.equal(g.lives, 3);
    const score = g.score;
    g.time = 1;
    step(g);
    assert.equal(g.level, level + 1);
    assert(!g.bonus);
    assert(g.remote);
    assert.equal(g.score, score);
  }
});
test("a bonus sweep earns an extra life", () => {
  const g = game(1, true);
  for (const e of g.enemies) g.fire.set(e.pos, 10);
  step(g);
  assert.equal(g.level, 2);
  assert.equal(g.lives, 4);
});
test("runners move first and moths can cross a brick that blocks a hunter", () => {
  const g = game(2);
  g.blocks.add(tile(2, 1));
  g.enemies = [
    { kind: "runner", pos: tile(2, 3), dir: 1 },
    { kind: "moth", pos: tile(3, 1), dir: -1 },
    { kind: "hunter", pos: tile(3, 1), dir: -1 },
  ];
  tick(g, 14);
  assert.equal(g.enemies[0].pos, tile(3, 3));
  assert.equal(g.enemies[1].pos, tile(3, 1));
  tick(g, 19);
  assert.equal(g.enemies[1].pos, tile(2, 1));
  assert.notEqual(g.enemies[2].pos, tile(2, 1));
});
test("walking takes 280ms and beetles traverse the corridor between decisions", () => {
  const g = game(),
    e = g.enemies[0];
  e.kind = "bug";
  move(g, 1);
  assert.equal(g.cool, 14);
  tick(g, 20);
  assert(e.dx < 0 && e.dx > -12);
  const x = e.dx;
  g.status = "Paused";
  step(g);
  assert.equal(e.dx, x);
  g.status = "Play";
  tick(g, 8);
  assert(e.dx > 0 && e.dx <= 12);
  g.fire.set(e.pos, 5);
  step(g);
  assert.equal(g.pops.length, 1);
  tick(g, 25);
  assert.equal(g.pops.length, 0);
});
test("contact follows the visible crossing, with no hit at the start of a move", () => {
  const g = game();
  g.enemies = [{ kind: "bug", pos: tile(2, 1), dir: 1 }];
  move(g, 1);
  tick(g, 4);
  assert.equal(g.lives, 3);
  tick(g, 3);
  assert.equal(g.lives, 2);
});
test("a newly planted bomb turns a beetle back before it crosses", () => {
  const g = game(),
    e = g.enemies[0];
  e.kind = "bug";
  tick(g, 20);
  const start = e.pos;
  g.bombs.push({ pos: start - 1, time: null });
  tick(g, 8);
  assert.equal(e.pos, start);
  assert(e.dx < 0);
  tick(g, 12);
  assert.equal(e.dx, 0);
});
test("opening garden has four visible pests and an exit beyond the first screen", () => {
  const g = game();
  assert(g.exit % W > 15 && g.blocks.has(g.exit));
  assert.equal(g.enemies.filter((e) => e.pos % W < 16).length, 4);
  assert.equal(g.enemies.length, 6);
});
test("reversing mid-step preserves coordinates and bombs fall underfoot", () => {
  const g = game();
  g.pos = tile(8, 5);
  move(g, 1);
  tick(g, 4);
  const x = camera(g);
  move(g, -1);
  assert.equal(camera(g), x);
  assert.equal(g.dir, -1);
  tick(g, 4);
  assert.equal(g.cool, 0);
  move(g, 1);
  tick(g, 2);
  plant(g);
  assert.equal(g.bombs[0].pos, tile(8, 5));
  move(g, -1);
  assert.equal(g.dir, 1);
});
test("seed pods roam through turns beyond the spawn corridor", () => {
  const g = game(),
    pod = g.enemies.find((e) => e.kind === "pod");
  g.grace = 1300;
  const columns = new Set();
  for (let i = 0; i < 1200; i++) {
    step(g);
    columns.add(pod.pos % W);
    assert(!g.walls.has(pod.pos) && !g.blocks.has(pod.pos));
  }
  assert(columns.size >= 4);
});
test("release stops between centers and a turn finds the nearer open lane", () => {
  const g = game();
  move(g, 1);
  tick(g, 5);
  const before = g.cool;
  for (let i = 0; i < 10; i++) step(g, 0);
  assert.equal(g.cool, before);
  for (let i = 0; i < 10; i++) step(g, W);
  assert.equal(g.dir, W);
  assert.equal(g.pos, tile(1, 2));
});
test("starter blast reaches one cell after 120 ticks and fades after 23", () => {
  const g = game();
  plant(g);
  g.pos = tile(3, 3);
  tick(g, 119);
  assert(!g.fire.size);
  step(g);
  assert.equal(g.fire.size, 3);
  tick(g, 23);
  assert(!g.fire.size);
});
test("opening garden teaches timed bombs before the radio arrives", () => {
  const g = game();
  assert.deepEqual([...g.drops.values()], ["range"]);
  assert([...g.drops.keys()][0] % W >= 9);
  assert.equal(game(2).drops.get(tile(4, 3)), "remote");
  const seen = new Set([g.pos]);
  for (const p of seen)
    for (const d of directions)
      if (!g.walls.has(p + d) && !g.blocks.has(p + d)) seen.add(p + d);
  assert(!seen.has(tile(21, 5)));
});
test("hunter commits to a corridor outside its detection radius", () => {
  const g = game();
  g.blocks.clear();
  const e = { kind: "hunter", pos: tile(11, 7), dir: 1 };
  g.enemies = [e];
  tick(g, 14);
  assert.equal(e.next, 1);
  assert.equal(e.alert, false);
  g.pos = tile(11, 5);
  tick(g, 27);
  assert.equal(e.next, -1);
  assert.equal(e.alert, true);
});
test("main plots introduce one species at a time and bonus rounds respect the roster", () => {
  const groups = ["pod", "bug", "hunter", "runner", "moth"];
  for (let n = 1; n <= 6; n++) {
    const g = game(n);
    const species = new Set(g.enemies.map((e) => e.kind));
    assert.deepEqual(species, new Set(groups.slice(0, n)));
    assert.equal(g.enemies.length, [6, 6, 6, 6, 7, 8][n - 1]);
    assert(game(n, true).enemies.every((e) => species.has(e.kind)));
  }
});
test("uncovering the gate is safe, hitting it again summons a single wave", () => {
  const g = game();
  g.enemies = [];
  const hit = () => {
    g.bombs.push({ pos: g.exit - 1, time: 1 });
    step(g);
  };
  hit();
  tick(g, 24);
  assert.equal(exitState(g), "open");
  hit();
  assert.equal(exitState(g), "locked");
  tick(g, 10);
  hit();
  tick(g, 23);
  assert.equal(g.enemies.length, 6);
  assert(g.enemies.every((e) => e.kind === "bug"));
  tick(g, 70);
  assert(new Set(g.enemies.map((e) => e.pos)).size > 1);
  for (const e of g.enemies) g.fire.set(e.pos, 2);
  step(g);
  assert.equal(exitState(g), "open");
});
