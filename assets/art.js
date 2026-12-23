import { exitState, camera, W, H, directions, size, view } from "./game.js";
const ink = "#080810",
  cream = "#ffffff",
  gold = "#ffce31",
  coral = "#ff5038";
const sprites = {
  gardener: [
    "......ggg..",
    "..gg.ggg...",
    "...ogoo....",
    "..oyyyyo...",
    ".oyyyyyyo..",
    "ooooooooooo",
    ".kwwwwwwwk.",
    ".kwkkwkkwk.",
    "..kwwwwwk..",
    ".wbbbybbbw.",
    "..kbbbbbk..",
    "..kkk.kkk..",
  ],
  bud: [
    ".....w.....",
    "...wwwww...",
    "..wpppppw..",
    ".wppwwwppw.",
    ".wpwwywwpw.",
    ".wppwwwppw.",
    "..wpppppw..",
    "...wwwww...",
    ".ggggk.ggg.",
    "...ggkgg...",
    ".....k.....",
  ],
  bug: [
    "..k.....k..",
    "...k...k...",
    "..rrrrrrr..",
    ".rrwrrrrrr.",
    ".rrrrrrrrr.",
    "krrkkkkkrrk",
    "krrkwkwkrrk",
    ".rrkkkkkrr.",
    "..kkkkkkk..",
    ".kk.....kk.",
  ],
  runner: [
    "..k.....k..",
    ".kyk...kyk.",
    ".kyyyyyyyk.",
    "kkyykykyykk",
    "kykkkkkkkyk",
    ".kkwkkkwkk.",
    "..kyyyyyk..",
    ".kyyyyyyyk.",
    "..kkkkkkk..",
    ".kk.....kk.",
  ],
  moth: [
    ".w.......w.",
    "wbw.k.k.wbw",
    "wbbwkkkwbbw",
    ".wwkwkwkww.",
    ".bbkkkkkbb.",
    "wbbbwkwbbbw",
    "wbww.k.wwbw",
    ".w...k...w.",
  ],
  remote: [
    "....w..",
    "...w...",
    "..w....",
    ".wwwww.",
    ".w...w.",
    ".w.w.w.",
    ".wwwww.",
  ],
  speed: [
    "...ww..",
    "..ww...",
    "..w....",
    ".wwwww.",
    "....w..",
    "...w...",
    "..w....",
  ],
  shield: [
    "...w...",
    ".wwwww.",
    ".w...w.",
    ".w...w.",
    ".w...w.",
    "..w.w..",
    "...w...",
  ],
  bomb: [
    ".......y.y.",
    "........r..",
    ".....kk..y.",
    "...kkkkk...",
    "..kwwkkkk..",
    ".kkwkkkkkk.",
    ".kkkkkkkkk.",
    ".kkkkkkkbk.",
    "..kkkbbbk..",
    "...kkkkk...",
  ],
  gate: [
    "...kkkkk...",
    "..kyyyyyk..",
    ".kykkkkkyk.",
    ".kykkkkkyk.",
    ".kykkkkkyk.",
    ".kykkkkkyk.",
    ".kykkkkkyk.",
    ".kykkkkkyk.",
    ".kykkkkkyk.",
    "kyyyyyyyyyk",
  ],
  plus: [
    "....www....",
    "....www....",
    "..wwwwwww..",
    "..wwwwwww..",
    "....www....",
    "....www....",
  ],
};
const logo = {
  F: [31, 31, 24, 30, 24, 24, 24],
  U: [27, 27, 27, 27, 27, 31, 14],
  S: [15, 31, 24, 14, 3, 31, 30],
  E: [31, 31, 24, 30, 24, 31, 31],
  G: [15, 31, 24, 27, 27, 31, 15],
  A: [14, 31, 27, 31, 31, 27, 27],
  R: [30, 31, 27, 30, 28, 30, 27],
  D: [30, 31, 27, 27, 27, 31, 30],
  N: [17, 25, 29, 31, 23, 19, 17],
};
const font = {
  0: "69999996",
  1: "26e22227",
  2: "6991248f",
  3: "e1161196",
  4: "13599f11",
  5: "f88e1196",
  6: "688e9996",
  7: "f1122444",
  8: "69969996",
  9: "69971116",
  T: "f6666666",
  H: "999f9999",
  F: "f888e888",
  U: "99999996",
  S: "7888611e",
  E: "f888e88f",
  G: "7888b997",
  A: "6999f999",
  R: "e999ea99",
  D: "e999999e",
  N: "99ddbb99",
  P: "e999e888",
  O: "69999996",
  V: "99999966",
  M: "9fff9999",
  I: "e444444e",
  B: "e999e99e",
  L: "8888888f",
  " ": "00000000",
};
export function painter(canvas) {
  canvas.width = 360;
  canvas.height = 300;
  const c = canvas.getContext("2d");
  function rect(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function sprite(key, x, y, s = 2, alt = false, stride = 0, facing = 0) {
    const colors = {
      k: ink,
      y: gold,
      w: cream,
      r: alt ? "#b57bea" : coral,
      o: "#e48030",
      b: "#548ffb",
      g: "#53de59",
      p: "#fe86ae",
    };
    sprites[key].forEach((row, j) =>
      [...row].forEach((v, i) => {
        if (key === "gardener" && j === 7) {
          if (facing === -W) v = ".kbbbbbbbk."[i];
          if (Math.abs(facing) === 1)
            v = ".kbbwwwkwk."[facing === 1 ? i : 10 - i];
        }
        if (v === ".") return;
        if (key === "moth" && stride && (i < 2 || i > 8)) return;
        const foot = j === sprites[key].length - 1 && stride;
        const lift =
          foot && key === "gardener" && i < 5 === (stride === 1) ? 1 : 0;
        const dx = foot ? (i < 5 ? -1 : 1) * stride : 0;
        rect(x + (i + dx) * s, y + (j - lift) * s, s, s, colors[v]);
      }),
    );
  }
  function word(text, y, s, color) {
    for (const [off, pad, tint] of [
      [3, 2, ink],
      [0, 2, ink],
      [0, 0, color],
    ]) {
      [...text].forEach((ch, i) =>
        [...font[ch]].forEach((v, j) => {
          for (let a = 0; a < 4; a++)
            if (parseInt(v, 16) & (8 >> a))
              rect(
                180 - ((text.length * 5 - 1) * s) / 2 + (5 * i + a) * s - pad,
                y + j * s - pad + off,
                s + 2 * pad,
                s + 2 * pad,
                tint,
              );
        }),
      );
    }
  }
  function lettering(text, top, scale, colors) {
    const left = 180 - ((text.length * 6 - 1) * scale) / 2;
    for (const [dy, pad, tint] of [
      [6, 3, ink],
      [3, 2, "#a62a38"],
      [0, 2, ink],
      [0, 0, null],
    ]) {
      for (const [i, ch] of [...text].entries())
        logo[ch].forEach((row, j) => {
          for (let k = 0; k < 5; k++)
            if (row & (16 >> k)) {
              const x = left + (6 * i + k) * scale,
                y = top + j * scale + dy;
              rect(
                x - pad,
                y - pad,
                scale + pad * 2,
                scale + pad * 2,
                tint || colors[j],
              );
              if (!tint && !(logo[ch][j - 1] & (16 >> k)))
                rect(x, y, scale, 2, cream);
            }
        });
    }
  }
  function spark(x, y, size, color) {
    rect(x - size, y, size * 2 + 2, 2, color);
    rect(x, y - size, 2, size * 2 + 2, color);
  }
  const gray = "#a8a8a8",
    shadow = "#535353";
  function brick(x, y) {
    rect(x, y, 24, 24, ink);
    for (let row = 0; row < 3; row++) {
      const top = y + 8 * row;
      const seam = row === 1 ? 6 : 18;
      rect(x, top, 24, 7, gray);
      rect(x, top, 24, 1, cream);
      rect(x, top + 5, 24, 2, shadow);
      rect(x + seam - 2, top, 2, 7, ink);
      rect(x + seam, top, 1, 5, cream);
    }
  }
  function hud(g) {
    rect(0, 0, 360, 36, gray);
    function label(x, text, color = cream) {
      for (const [off, tint] of [
        [2, ink],
        [0, color],
      ]) {
        for (const [i, ch] of [...text].entries())
          for (const [j, bits] of [...font[ch]].entries())
            for (let k = 0; k < 4; k++)
              if (parseInt(bits, 16) & (8 >> k))
                rect(x + 11 * i + 2 * k + off, 9 + 2 * j + off, 2, 2, tint);
      }
    }
    const time = Math.ceil(g.time / 50);
    label(
      10,
      "TIME " + String(time).padStart(3, "0"),
      time <= 10 ? gold : cream,
    );
    label(121, String(g.score).padStart(6, "0"));
    label(209, g.bonus ? "BONUS" : "P " + String(g.level).padStart(2, "0"));
    label(280, "LIFE " + g.lives);
  }
  function title(t) {
    rect(0, 0, 360, 264, ink);
    for (let i = 0; i < 56; i++) {
      const x = (i * 137 + 13) % 360,
        y = (i * i * 31 + 7 * i + 11) % 200;
      const bright = (Math.floor(t / 260) + i) % 7 === 0;
      spark(x, y, bright ? 2 : 0, bright ? cream : "#515ca8");
    }
    for (let j = 0; j < 4; j++)
      rect(
        0,
        151 + j * 19,
        360,
        19,
        ["#101344", "#182668", "#3441a3", "#5764c0"][j],
      );
    for (let x = 0; x < 360; x += 4) {
      const y =
        4 * Math.round(48 + 5 * Math.sin(x / 28) + 3 * Math.cos(x / 12));
      rect(x, y, 4, 240 - y, "#23307a");
      const bush =
        4 * Math.round(54 + 2 * Math.sin(x / 9) + 2 * Math.sin(x / 20));
      rect(x, bush, 4, 240 - bush, "#005449");
      rect(x, bush, 4, 4, "#2dab51");
    }
    lettering("FUSE", -12, 10, [
      cream,
      "#ffe477",
      gold,
      "#ffa121",
      "#ff7628",
      coral,
      "#ec3038",
    ]);
    lettering("GARDEN", 80, 8, [
      cream,
      cream,
      "#d9faff",
      "#99ebff",
      "#55caff",
      "#4394ff",
      "#4570ed",
    ]);
    for (const x of [34, 324])
      spark(x, 25, Math.floor(t / 220) % 2 ? 4 : 6, gold);
    for (let x = 0; x < 360; x += 24) brick(x, 240);
    rect(0, 236, 360, 4, "#85ea65");
    for (const x of [5, 34, 300, 331]) sprite("bud", x, 215);
    sprite("gardener", 71, 188, 4, false, Math.floor(t / 145) % 2);
    sprite("bug", 250, 206 + Math.round(Math.sin(t / 135)) * 2, 3);
    sprite("bomb", 165, 207, 3);
    spark(190, 207, (Math.floor(t / 110) % 3) + 1, gold);
  }
  function stone(x, y) {
    rect(x, y, 24, 24, ink);
    rect(x, y, 23, 21, shadow);
    rect(x, y, 21, 19, cream);
    rect(x + 2, y + 2, 19, 17, gray);
    rect(x + 1, y + 1, 1, 1, gray);
    rect(x + 21, y + 19, 1, 1, gray);
  }
  const itemColors = {
    range: coral,
    capacity: "#386ad0",
    remote: "#038d9c",
    speed: "#e48a13",
    shield: "#9238c5",
  };
  function radar(g, left) {
    const start = 80,
      width = 8;
    const mark = (pos, color, height) =>
      rect(start + (pos % W) * width + 2, 251 - height / 2, 4, height, color);
    rect(start - 3, 244, W * width + 6, 14, ink);
    rect(start + (left / size) * width, 246, view * width, 10, "#455581");
    for (const enemy of g.enemies) mark(enemy.pos, coral, 4);
    if (!g.bonus && !g.blocks.has(g.exit)) mark(g.exit, gold, 8);
    mark(g.pos, cream, 6);
  }
  function flame(g, p, n) {
    const x = (p % W) * 24,
      y = Math.floor(p / W) * 24;
    const size = Math.min(10, n + 2, 21 - n);
    for (const [r, color] of [
      [size, coral],
      [size - 2, gold],
      [size - 4, cream],
    ]) {
      if (r < 1) continue;
      rect(x + 12 - r, y + 12 - r, 2 * r, 2 * r, color);
      for (const d of directions) {
        if (!g.fire.has(p + d)) continue;
        const h = d % W !== 0;
        rect(
          x + 12 + (h ? (d < 0 ? -12 : 0) : -r),
          y + 12 + (h ? -r : d < 0 ? -12 : 0),
          h ? 12 : 2 * r,
          h ? 2 * r : 12,
          color,
        );
      }
    }
    for (let i = 0; i < 4; i++)
      rect(x + ((n * 3 + i * 13) % 23), y + ((n * 5 + i * 7) % 23), 2, 2, gold);
  }
  function particles(g) {
    for (const { pos, age } of g.rubble) {
      for (let i = 0; i < 6; i++) {
        const x = (pos % W) * 24 + 10 + (i % 2 ? 1 : -1) * (age + i);
        const y =
          Math.floor(pos / W) * 24 +
          11 +
          Math.round((age * (age - 10 - i)) / 4);
        rect(x, y, 4, 3, i % 3 ? gray : cream);
      }
    }
    for (const { pos, age } of g.pops) {
      const x = (pos % W) * 24 + 12,
        y = Math.floor(pos / W) * 24 + 11;
      for (let i = 0; i < 8; i++) {
        const theta = (i * Math.PI) / 4,
          r = 4 + age * 0.85;
        spark(
          x + r * Math.cos(theta),
          y + r * Math.sin(theta),
          age < 10 ? 2 : 0,
          i % 2 ? gold : cream,
        );
      }
    }
  }
  function board(g) {
    const t = g.age * 20;
    const left = camera(g);
    c.save();
    hud(g);
    c.translate(-left, 36);
    for (let p = 0; p < W * H; p++) {
      const x = (p % W) * 24,
        y = Math.floor(p / W) * 24;
      if (x + size <= left || x >= left + view * size) continue;
      rect(x, y, 24, 24, g.bonus ? "#2948a4" : "#478800");
      if (g.walls.has(p)) stone(x, y);
      else if (g.blocks.has(p)) brick(x, y);
      else {
        if (g.bonus) {
          if (p % 3 === 0) spark(x + 11, y + 11, 1, "#5773db");
        }
      }
      if (p === g.exit && exitState(g) !== "hidden") {
        sprite("gate", x + 1, y + 2);
        if (exitState(g) === "locked") rect(x + 4, y + 12, 15, 4, coral);
        else spark(x + 11, y + 11, 2 + (Math.floor(t / 170) % 3), cream);
      }
      if (g.items.has(p)) {
        const key = g.items.get(p);
        rect(x + 1, y + 1, 22, 22, ink);
        rect(x + 3, y + 3, 18, 18, itemColors[key]);
        if (key === "range" || key === "capacity") sprite("plus", x + 1, y + 6);
        else sprite(key, x + 5, y + 5);
      }
    }
    for (const e of g.enemies)
      sprite(
        e.kind === "runner" || e.kind === "moth" ? e.kind : "bug",
        (e.pos % W) * 24 + 1 + (e.dx || 0),
        Math.floor(e.pos / W) * 24 +
          3 +
          (e.dy || 0) +
          (Math.floor(t / 140) % 2),
        2,
        e.kind === "hunter",
        Math.floor(t / 160) % 2 ? -1 : 0,
      );
    for (const b of g.bombs) {
      const x = (b.pos % W) * 24,
        y = Math.floor(b.pos / W) * 24;
      const pulse =
        b.time !== null && Math.floor(b.time / (b.time < 36 ? 3 : 9)) % 2;
      if (pulse) {
        rect(x + 2, y + 10, 20, 9, ink);
        rect(x + 6, y + 6, 12, 16, ink);
      }
      sprite("bomb", x + 1, y + (pulse ? 1 : 2));
      if (b.time === null) rect(x + 9, y + 12, 6, 4, "#59efff");
      else
        spark(
          x + 17,
          y + 3,
          1 + (Math.floor(b.time / (b.time < 30 ? 2 : 5)) % 3),
          b.time < 30 ? coral : gold,
        );
    }
    for (const [p, n] of g.fire) flame(g, p, n);
    particles(g);
    const offset = (24 * g.cool) / g.stride;
    sprite(
      "gardener",
      (g.pos % W) * 24 + 1 - (g.dir % W || 0) * offset,
      Math.floor(g.pos / W) * 24 -
        (g.cool > 2 && g.cool < g.stride - 2 ? 1 : 0) -
        Math.trunc((g.dir || 0) / W) * offset,
      2,
      false,
      g.cool > 2 && g.cool < g.stride - 2 ? (g.pos % 2 ? 1 : -1) : 0,
      g.dir,
    );
    if (g.shield || g.grace || g.bonus) {
      const x = (g.pos % W) * 24 - (g.dir % W) * offset;
      const y = Math.floor(g.pos / W) * 24 - Math.trunc(g.dir / W) * offset;
      if (!g.grace || g.grace % 10 < 6)
        for (const i of [0, 21])
          for (const j of [0, 21]) rect(x + i, y + j, 3, 3, "#8ffaff");
    }
    c.restore();
    c.save();
    c.translate(0, 36);
    radar(g, left);
    if (g.status !== "Play") {
      rect(0, 0, 360, 264, "#191936b8");
      word(g.status.toUpperCase(), 92, 6, gold);
    }
    c.restore();
  }
  return (g, t) => {
    if (g.status !== "Title") return board(g, t);
    c.save();
    rect(0, 0, 360, 300, ink);
    c.translate(0, 36);
    title(t);
    c.restore();
  };
}
