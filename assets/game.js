export const directions = [1, -1, 15, -15];
export function game(level = 1) {
  const walls = new Set(),
    blocks = new Set();
  const exit = [19, 80, 53, 121, 97, 41][level - 1];
  let seed = level * 755;
  for (let i = 0; i < 165; i++) {
    const x = i % 15,
      y = Math.floor(i / 15);
    seed = (seed * 16807) % 2147483647;
    if (
      !x ||
      x === 14 ||
      !y ||
      y === 10 ||
      (x % 2 === 0 && y % 2 === 0 && i !== 32)
    )
      walls.add(i);
    else if (
      seed % 100 < 28 &&
      ![16, 17, 31, 32, 46, 47, 48, 117, 116, 108, 107, 27, 26, 18].includes(i)
    )
      blocks.add(i);
  }
  blocks.add(exit);
  blocks.add(49);
  blocks.add(76);
  const enemies = [117, 108, 27, 73, 114, 56]
    .slice(0, level + 1)
    .map((pos, i) => ({ pos, dir: -1, hunt: i % 2 === 1 }));
  for (const e of enemies) blocks.delete(e.pos);
  return {
    level,
    walls,
    blocks,
    exit,
    enemies,
    items: new Map(),
    fire: new Map(),
    bombs: [],
    pos: 16,
    time: 6000,
    lives: 3,
    range: 2,
    capacity: 1,
    score: 0,
    status: "Play",
    cool: 0,
    age: 0,
  };
}
export function exitState(g) {
  if (g.blocks.has(g.exit)) return "hidden";
  return g.enemies.length ? "locked" : "open";
}
function open(g, p) {
  return (
    !g.walls.has(p) && !g.blocks.has(p) && !g.bombs.some((b) => b.pos === p)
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
  g.cool = 7;
}
export function plant(g) {
  if (g.status === "Play" && g.bombs.length < g.capacity && open(g, g.pos))
    g.bombs.push({ pos: g.pos, time: 100 });
}
function blast(g, b) {
  g.bombs.splice(g.bombs.indexOf(b), 1);
  g.fire.set(b.pos, 18);
  for (const d of directions) {
    for (let i = 1; i <= g.range; i++) {
      const p = b.pos + d * i;
      if (g.walls.has(p)) break;
      g.fire.set(p, 18);
      if (g.blocks.delete(p)) {
        g.score += 10;
        if (p === 49 || p === 76)
          g.items.set(p, p === 49 ? "range" : "capacity");
        break;
      }
      const other = g.bombs.find((v) => v.pos === p);
      if (other) {
        blast(g, other);
        break;
      }
    }
  }
}
function patrol(g, e) {
  const choices = directions.filter((d) => open(g, e.pos + d));
  if (!choices.length) return;
  const distance = (p) =>
    Math.abs((p % 15) - (g.pos % 15)) +
    Math.abs(Math.floor(p / 15) - Math.floor(g.pos / 15));
  if (e.hunt) choices.sort((a, b) => distance(e.pos + a) - distance(e.pos + b));
  else if (choices.includes(e.dir)) choices.unshift(e.dir);
  else if (choices.length > 1 && choices[0] === -e.dir) choices.shift();
  e.dir = choices[0];
  e.pos += e.dir;
}
function restart(g, advance) {
  const { lives, score, capacity, range, level } = g;
  Object.assign(g, game(level + Number(advance)), {
    lives: lives - Number(!advance),
    score,
    capacity,
    range,
  });
  if (!g.lives) g.status = "Game over";
}
export function step(g, d) {
  if (g.status !== "Play") return;
  g.age++;
  g.time--;
  g.cool = Math.max(0, g.cool - 1);
  move(g, d);
  for (const [p, t] of g.fire)
    t === 1 ? g.fire.delete(p) : g.fire.set(p, t - 1);
  for (const b of [...g.bombs])
    if (--b.time <= 0 && g.bombs.includes(b)) blast(g, b);
  const hit = () => g.enemies.some((e) => e.pos === g.pos);
  const burn = () => {
    g.enemies = g.enemies.filter((e) => {
      if (!g.fire.has(e.pos)) return true;
      g.score += 100;
      return false;
    });
  };
  burn();
  if (!g.time || hit() || g.fire.has(g.pos)) return restart(g, false);
  if (g.age % (29 - g.level * 2) === 0) g.enemies.forEach((e) => patrol(g, e));
  burn();
  if (hit()) return restart(g, false);
  const item = g.items.get(g.pos);
  if (item) {
    g[item] = Math.min(5, g[item] + 1);
    g.items.delete(g.pos);
    g.score += 50;
  }
  if (g.pos === g.exit && exitState(g) === "open") {
    g.score += Math.ceil(g.time / 50) * 5;
    if (g.level === 6) g.status = "In bloom";
    else restart(g, true);
  }
}
