export const W = 25,
  H = 11,
  view = 15,
  size = 24;
export const tile = (x, y) => y * W + x;
export const directions = [1, -1, W, -W];
const entry = [
  "...#..#.#...#",
  "....#........",
  "...#..#.#...#",
  "..........#..",
  "#........#.#.",
  "#.#.....#....",
  "#...#.......#",
  "#...........#",
  "#....#.##..#.",
];
const exits = [
  [4, 1],
  [19, 5],
  [8, 3],
  [21, 9],
  [7, 6],
  [16, 3],
];
const roster = [
  [12, 7, "bug"],
  [3, 7, "hunter"],
  [17, 7, "runner"],
  [21, 3, "moth"],
  [9, 3, "runner"],
  [15, 9, "hunter"],
  [23, 7, "bug"],
  [11, 1, "moth"],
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
        level === 1 && x <= 13 ? entry[y - 1][x - 1] === "#" : seed % 100 < 26;
      if (brick && !(x <= 3 && y <= 3)) blocks.add(i);
    }
  }
  if (level === 1 && !bonus) {
    for (let x = 11; x <= 18; x++) blocks.delete(tile(x, 5));
    blocks.delete(tile(17, 6));
    blocks.add(tile(15, 7));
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
    for (const [x, y, key] of [
      [4, 3, "range"],
      [1, 5, "capacity"],
      [10, 5, "remote"],
      [6, 1, "speed"],
      [13, 3, "shield"],
    ]) {
      drops.set(tile(x, y), key);
      blocks.add(tile(x, y));
    }
  }
  const enemies = roster.slice(0, bonus ? 8 : level + 2).map(([x, y, kind]) => {
    const pos = tile(x, y);
    blocks.delete(pos);
    return { pos, kind, dir: -1 };
  });
  return {
    level,
    bonus,
    walls,
    blocks,
    exit,
    drops,
    enemies,
    items: new Map(),
    fire: new Map(),
    bombs: [],
    pos: tile(1, 1),
    dir: 0,
    time: bonus ? 1000 : 9000,
    lives: 3,
    range: 2,
    capacity: 1,
    remote: false,
    speed: false,
    shield: false,
    grace: 0,
    score: 0,
    status: "Play",
    cool: 0,
    stride: 7,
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
  return g.enemies.length ? "locked" : "open";
}
function open(g, p, fly = false) {
  return (
    !g.walls.has(p) &&
    (fly || !g.blocks.has(p)) &&
    !g.bombs.some((b) => b.pos === p)
  );
}
export function move(g, d) {
  if (
    g.status !== "Play" ||
    g.cool ||
    !directions.includes(d) ||
    !open(g, g.pos + d)
  )
    return;
  g.dir = d;
  g.pos += d;
  g.stride = g.speed ? 5 : 7;
  g.cool = g.stride;
}
export function plant(g) {
  if (g.status === "Play" && g.bombs.length < g.capacity && open(g, g.pos))
    g.bombs.push({ pos: g.pos, time: g.remote ? null : 100 });
}
export function detonate(g) {
  if (g.status !== "Play" || !g.remote) return;
  const bomb = g.bombs.find((b) => b.time === null);
  if (bomb) bomb.time = 1;
}
function blast(g, b) {
  g.bombs.splice(g.bombs.indexOf(b), 1);
  g.fire.set(b.pos, 18);
  for (const d of directions)
    for (let i = 1; i <= g.range; i++) {
      const p = b.pos + d * i;
      if (g.walls.has(p)) break;
      g.fire.set(p, 18);
      if (g.blocks.delete(p)) {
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
function patrol(g, e) {
  const choices = directions.filter((d) =>
    open(g, e.pos + d, e.kind === "moth"),
  );
  if (!choices.length) return;
  const distance = (p) =>
    Math.abs((p % W) - (g.pos % W)) +
    Math.abs(Math.floor(p / W) - Math.floor(g.pos / W));
  if (e.kind === "hunter" || e.kind === "moth")
    choices.sort((a, b) => distance(e.pos + a) - distance(e.pos + b));
  else if (choices.includes(e.dir)) choices.unshift(e.dir);
  else if (choices.length > 1 && choices[0] === -e.dir) choices.shift();
  e.dir = choices[0];
  e.pos += e.dir;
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
    g.score += g.bonus ? 300 : 100;
    return false;
  });
}
function hurt(g) {
  if (g.bonus || g.grace) return false;
  if (!g.fire.has(g.pos) && !g.enemies.some((e) => e.pos === g.pos))
    return false;
  if (!g.shield) return true;
  g.shield = false;
  g.grace = 75;
  return false;
}
function finish(g) {
  if (g.bonus) {
    if (!g.enemies.length) g.lives++;
    if (!g.enemies.length || !g.time) transition(g);
  } else if (g.pos === g.exit && exitState(g) === "open") {
    g.score += Math.ceil(g.time / 50) * 5;
    if (g.level === 6) g.status = "In bloom";
    else transition(g);
  }
}
export function step(g, d) {
  if (g.status !== "Play") return;
  g.age++;
  g.time--;
  g.grace = Math.max(0, g.grace - 1);
  g.cool = Math.max(0, g.cool - 1);
  move(g, d);
  for (const [p, t] of g.fire)
    t === 1 ? g.fire.delete(p) : g.fire.set(p, t - 1);
  for (const b of [...g.bombs])
    if (b.time !== null && --b.time <= 0 && g.bombs.includes(b)) blast(g, b);
  burn(g);
  if ((!g.time && !g.bonus) || hurt(g)) return transition(g, true);
  for (const e of g.enemies) {
    const period =
      e.kind === "runner" ? 14 : e.kind === "moth" ? 33 : 29 - g.level * 2;
    if (g.age % period === 0) patrol(g, e);
  }
  burn(g);
  if (hurt(g)) return transition(g, true);
  const item = g.items.get(g.pos);
  if (item) {
    g[item] = typeof g[item] === "boolean" ? true : Math.min(5, g[item] + 1);
    g.items.delete(g.pos);
    g.score += 50;
  }
  finish(g);
}
