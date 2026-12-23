export const W = 29,
  H = 13,
  view = 15,
  size = 24;
export const tile = (x, y) => y * W + x;
export const directions = [1, -1, W, -W];
const entry = [
  "...#....#....",
  "......#......",
  "...#.......#.",
  "..........#..",
  "#........#...",
  "..#.....#....",
  "......#.....#",
  "..........#..",
  "..#..#..#....",
];
const exits = [
  [25, 5],
  [19, 5],
  [8, 3],
  [21, 9],
  [7, 6],
  [16, 3],
];
const starts = [
  [12, 7],
  [3, 7],
  [17, 7],
  [5, 4],
  [9, 4],
  [23, 6],
  [21, 3],
  [9, 3],
];
const species = ["pod", "bug", "hunter", "runner", "moth"];
const groups = [
  [0, 0, 0, 0, 0, 0],
  [1, 0, 1, 0, 0, 1],
  [1, 2, 2, 0, 0, 1],
  [1, 2, 3, 0, 2, 3],
  [1, 2, 3, 0, 2, 3, 4],
  [1, 2, 3, 0, 2, 3, 4, 4],
];
function terrain(level, bonus) {
  const walls = new Set(),
    blocks = new Set();
  let seed = level * 755;
  for (let i = 0; i < W * H; i++) {
    const x = i % W,
      y = Math.floor(i / W);
    seed = (seed * 16807) % 2147483647;
    if (
      !x ||
      x === W - 1 ||
      !y ||
      y === H - 1 ||
      (!(x % 2) && !(y % 2) && i !== tile(2, 2))
    )
      walls.add(i);
    else if (!bonus) {
      const brick =
        level === 1 && x <= 13 && y <= entry.length
          ? entry[y - 1][x - 1] === "#"
          : seed % 100 < 21;
      if (brick && !(x <= 3 && y <= 3)) blocks.add(i);
    }
  }
  if (level === 1 && !bonus) {
    for (let x = 11; x <= 24; x++) blocks.delete(tile(x, 5));
    // Break the long eastbound sprint into smaller loops with multiple breach points.
    for (const [x, y] of [
      [12, 1],
      [13, 2],
      [14, 3],
      [14, 5],
      [15, 6],
      [16, 7],
      [16, 9],
      [15, 10],
    ])
      blocks.add(tile(x, y));
    blocks.add(tile(20, 5));
    blocks.add(tile(7, 5));
    blocks.delete(tile(17, 8));
    blocks.delete(tile(17, 9));
    for (const x of [7, 13, 19, 25])
      for (let y = 8; y <= 11; y++) blocks.delete(tile(x, y));
    for (let x = 2; x < 27; x++) if (x % 7) blocks.delete(tile(x, 11));
    blocks.delete(tile(17, 6));
    blocks.delete(tile(18, 7));
    blocks.add(tile(14, 11));
    blocks.add(tile(19, 7));
  }
  return { walls, blocks };
}
export function game(level = 1, bonus = false) {
  const { walls, blocks } = terrain(level, bonus);
  const exit = bonus ? null : tile(...exits[level - 1]);
  const drops = new Map();
  if (!bonus) {
    blocks.add(exit);
    for (const [x, y, key] of level === 1
      ? [[10, 5, "range"]]
      : [
          [4, 3, level === 2 ? "remote" : "range"],
          [1, 5, "capacity"],
          [10, 5, level === 2 ? "range" : "remote"],
          [6, 1, "speed"],
          [13, 3, "shield"],
        ]) {
      drops.set(tile(x, y), key);
      blocks.add(tile(x, y));
    }
  }
  const group = groups[level - 1];
  const enemies = starts
    .slice(0, bonus ? 8 : group.length)
    .map(([x, y], index) => {
      const kind = species[group[index % group.length]];
      const pos = tile(x, y);
      blocks.delete(pos);
      if (y % 2 === 0) {
        blocks.delete(pos - W);
        blocks.delete(pos + W);
      }
      return { pos, kind, home: pos, dir: y % 2 === 0 ? W : -1 };
    });
  return {
    level,
    bonus,
    walls,
    blocks,
    exit,
    alarm: false,
    drops,
    enemies,
    items: new Map(),
    fire: new Map(),
    pops: [],
    rubble: [],
    bombs: [],
    pos: tile(1, 1),
    dir: 0,
    time: bonus ? 1000 : 9000,
    lives: 3,
    range: 1,
    capacity: 1,
    remote: false,
    speed: false,
    shield: false,
    grace: 0,
    score: 0,
    status: "Play",
    cool: 0,
    stride: 14,
    planted: 0,
    age: 0,
  };
}
export function camera(g) {
  const column = (g.pos % W) - ((g.dir % W) * g.cool) / g.stride;
  return Math.round(
    Math.max(0, Math.min(W - view, column - Math.floor(view / 2))) * size,
  );
}
export function exitState(g) {
  if (g.bonus) return "bonus";
  if (g.blocks.has(g.exit)) return "hidden";
  return g.enemies.length || g.alarm ? "locked" : "open";
}
function open(g, p, fly = false) {
  return (
    !g.walls.has(p) &&
    (fly || !g.blocks.has(p)) &&
    !g.bombs.some((b) => b.pos === p)
  );
}
export function move(g, d) {
  if (g.status !== "Play" || !directions.includes(d) || !open(g, g.pos + d))
    return;
  if (g.cool) {
    if (d !== -g.dir) return;
    g.pos += d;
    g.dir = d;
    g.cool = g.stride - g.cool;
    return;
  }
  g.dir = d;
  g.pos += d;
  g.stride = g.speed ? 10 : 14;
  g.cool = g.stride;
}
function underfoot(g) {
  return g.cool > g.stride / 2 ? g.pos - g.dir : g.pos;
}
export function plant(g) {
  const pos = underfoot(g);
  if (g.status === "Play" && g.bombs.length < g.capacity && open(g, pos)) {
    g.bombs.push({ pos, time: g.remote ? null : 120 });
    g.planted = 7;
  }
}
export function detonate(g) {
  if (g.status !== "Play" || !g.remote) return;
  const bomb = g.bombs.find((b) => b.time === null);
  if (bomb) bomb.time = 1;
}
function ignite(g, pos) {
  // Only a fresh hit on a previously uncovered door calls reinforcements.
  if (pos === g.exit && !g.blocks.has(pos) && !g.fire.has(pos)) g.alarm = true;
  g.fire.set(pos, 23);
}
function releaseWave(g) {
  if (!g.alarm || g.fire.has(g.exit)) return;
  g.alarm = false;
  const kind = species[Math.min(g.level, species.length - 1)];
  for (let i = 0; i < 6; i++) {
    g.enemies.push({
      pos: g.exit,
      home: g.exit,
      kind,
      dir: directions[i % 4],
      offset: i * 5,
      turns: i % 2,
    });
  }
}
function blast(g, b) {
  g.bombs.splice(g.bombs.indexOf(b), 1);
  ignite(g, b.pos);
  for (const d of directions)
    for (let i = 1; i <= g.range; i++) {
      const p = b.pos + d * i;
      if (g.walls.has(p)) break;
      ignite(g, p);
      if (g.blocks.delete(p)) {
        g.rubble.push({ pos: p, age: 0 });
        g.score += 10;
        if (g.drops.has(p)) g.items.set(p, g.drops.get(p));
        break;
      }
      const other = g.bombs.find((v) => v.pos === p);
      if (other) {
        blast(g, other);
        break;
      }
    }
}
function chooseTurn(g, e) {
  const choices = directions.filter((d) =>
    open(g, e.pos + d, e.kind === "moth"),
  );
  if (e.kind === "pod" && choices.length > 1) {
    // Each pod has its own turn sequence, independent of other casualties.
    const forward = choices.filter((d) => d !== -e.dir);
    if (forward.length === 1) return forward[0];
    e.seed = ((e.seed ?? e.home) * 48271) % 2147483647;
    return forward[e.seed % forward.length];
  }
  if (!choices.length) return 0;
  const distance = (p) =>
    Math.abs((p % W) - (g.pos % W)) +
    Math.abs(Math.floor(p / W) - Math.floor(g.pos / W));
  // Hunters track nearby footsteps. Farther away they keep patrolling.
  if (e.kind === "hunter") e.alert = distance(e.pos) <= 5;
  if (e.kind === "bug" && choices.length > 2) {
    e.turns = (e.turns ?? 0) + 1;
    if (e.turns % 2 === 0)
      return choices.find((d) => Math.abs(d) !== Math.abs(e.dir));
  }
  if (e.alert || e.kind === "moth")
    choices.sort((a, b) => distance(e.pos + a) - distance(e.pos + b));
  else if (choices.includes(e.dir)) choices.unshift(e.dir);
  else if (choices.length > 1 && choices[0] === -e.dir) choices.shift();
  return choices[0];
}
// Plan at tile centers, transfer occupancy at the boundary halfway through a stride.
function patrol(g, e) {
  const period =
    e.kind === "pod"
      ? e.home % W === 9
        ? 34
        : 31
      : e.kind === "runner"
        ? 14
        : e.kind === "moth"
          ? 33
          : 29 - g.level * 2;
  const half = Math.floor(period / 2);
  const phase = (g.age + half + (e.offset ?? 0)) % period;
  if (phase === 0) e.next = chooseTurn(g, e);
  if (!e.next) return;
  if (phase === half) {
    if (open(g, e.pos + e.next, e.kind === "moth")) {
      e.dir = e.next;
      e.pos += e.dir;
    } else e.next = -e.next;
  }
  const fraction =
    phase < half ? phase / half : (phase - period) / (period - half);
  const offset = Math.round((fraction * size) / 2);
  e.dx = (e.next % W) * offset;
  e.dy = Math.trunc(e.next / W) * offset;
  if (phase === period - 1) e.dx = e.dy = 0;
}
function transition(g, death = false) {
  const { lives, score, capacity, range, level, speed, remote, shield } = g;
  const bonus = !death && !g.bonus && level % 2 === 1;
  Object.assign(g, game(death || bonus ? level : level + 1, bonus), {
    lives: lives - Number(death),
    score,
    capacity,
    range,
    speed,
    remote,
    shield,
  });
  if (!g.lives) g.status = "Game over";
}
function burn(g) {
  g.enemies = g.enemies.filter((e) => {
    if (!g.fire.has(e.pos)) return true;
    g.pops.push({ pos: e.pos, age: 0, kind: e.kind, dir: e.dir });
    g.score += g.bonus ? 300 : 100;
    return false;
  });
}
function hurt(g) {
  if (g.bonus || g.grace) return false;
  const progress = g.cool / g.stride;
  const x = ((g.pos % W) - (g.dir % W) * progress) * size;
  const y = (Math.floor(g.pos / W) - Math.trunc(g.dir / W) * progress) * size;
  const touches = (e) =>
    Math.abs((e.pos % W) * size + (e.dx || 0) - x) < 15 &&
    Math.abs(Math.floor(e.pos / W) * size + (e.dy || 0) - y) < 15;
  const center = underfoot(g);
  if (!g.fire.has(center) && !g.enemies.some(touches)) return false;
  if (!g.shield) return true;
  g.shield = false;
  g.grace = 75;
  return false;
}
function finish(g) {
  if (g.bonus) {
    if (!g.enemies.length) g.lives++;
    if (!g.enemies.length || !g.time) transition(g);
  } else if (!g.cool && g.pos === g.exit && exitState(g) === "open") {
    g.score += Math.ceil(g.time / 50) * 5;
    if (g.level === 6) g.status = "In bloom";
    else transition(g);
  }
}
function walk(g, d) {
  if (g.cool) {
    // Coast into a nearby center on release. Short taps still travel a few pixels.
    if (d === 0 && g.cool > 3 && g.cool <= g.stride - 3) return;
    const origin = g.pos - g.dir;
    if (
      d &&
      Math.abs(d) !== Math.abs(g.dir) &&
      g.cool > g.stride / 2 &&
      open(g, origin + d) &&
      open(g, origin)
    )
      move(g, -g.dir);
    if (g.cool) g.cool--;
  }
  if (g.pos !== g.exit || exitState(g) !== "open") move(g, d);
}
export function step(g, d) {
  if (g.status !== "Play") return;
  g.age++;
  if (g.planted) g.planted--;
  g.pops = g.pops.filter((p) => ++p.age < 23);
  g.rubble = g.rubble.filter((p) => ++p.age < 16);
  g.time--;
  g.grace = Math.max(0, g.grace - 1);
  const previousCool = g.cool;
  walk(g, d);
  g.walking = previousCool !== g.cool;
  for (const [p, t] of g.fire)
    t === 1 ? g.fire.delete(p) : g.fire.set(p, t - 1);
  for (const b of [...g.bombs])
    if (b.time !== null && --b.time <= 0 && g.bombs.includes(b)) blast(g, b);
  releaseWave(g);
  burn(g);
  if ((!g.time && !g.bonus) || hurt(g)) return transition(g, true);
  for (const e of g.enemies) patrol(g, e);
  burn(g);
  if (hurt(g)) return transition(g, true);
  const item = g.items.get(underfoot(g));
  if (item) {
    g[item] = typeof g[item] === "boolean" ? true : Math.min(5, g[item] + 1);
    g.items.delete(underfoot(g));
    g.score += 50;
  }
  finish(g);
}
