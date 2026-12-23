import { hero, pest, palette } from "./cast.js";
import { exitState, camera, W, H, directions, size, view } from "./game.js";
const ink = "#080810",
  cream = "#ffffff",
  gold = "#ffce31",
  coral = "#ff5038";
const sprites = {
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
  canvas.width = view * size;
  canvas.height = H * size + 36;
  const c = canvas.getContext("2d");
  function rect(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  }
  // Round shared column boundaries to keep narrow sprites crisp at every camera offset.
  function pixels(rows, x, y, s = 2, width = rows[0].length * s) {
    const pitch = width / rows[0].length;
    const left = Math.round(x + (rows[0].length * s - width) / 2);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const color = palette[row[i]];
        if (color) {
          const edge = Math.round(i * pitch);
          rect(
            left + edge,
            y + j * s,
            Math.round((i + 1) * pitch) - edge,
            s,
            color,
          );
        }
      }
    });
  }
  function sprite(key, x, y, s = 2) {
    pixels(sprites[key], x, y, s);
  }
  function actor(kind, x, y, t, s = 2, dir = 0, alert = false) {
    const beat = { pod: 155, runner: 85, moth: 95, hunter: 180, bug: 135 }[
      kind
    ];
    const phase = Math.floor(t / beat) % 2;
    const bob =
      kind === "pod" || kind === "moth"
        ? Math.round(2 - 2 * Math.cos(t / 110))
        : 2 * phase;
    const rows = pest(kind, phase, dir);
    if (alert) {
      rows[0] = "....kyyk....";
      rows[1] = "...kywwyk...";
      rows[2] = "...koyyok...";
    }
    if (kind === "pod" && bob < 1) {
      rows.splice(2, 1);
      rows[1] = "..ggkkkkgg..";
      pixels(rows, x, y + s, s, s * 10.5);
    } else pixels(rows, x, y - bob, s, s * 10.5);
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
                canvas.width / 2 -
                  ((text.length * 5 - 1) * s) / 2 +
                  (5 * i + a) * s -
                  pad,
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
    const left = canvas.width / 2 - ((text.length * 6 - 1) * scale) / 2;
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
  const gray = "#adadad",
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
    rect(0, 0, canvas.width, 36, gray);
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
    label(129, String(g.score).padStart(6, "0"));
    label(225, g.bonus ? "BONUS" : "P " + String(g.level).padStart(2, "0"));
    label(304, "LIFE " + g.lives);
  }
  function title(t) {
    rect(0, 0, canvas.width, 264, ink);
    for (let i = 0; i < 56; i++) {
      const x = (i * 137 + 13) % canvas.width,
        y = ((i * i * 31 + 7 * i + 11) % 250) - 64;
      const bright = (Math.floor(t / 260) + i) % 7 === 0;
      spark(x, y, bright ? 2 : 0, bright ? cream : "#515ca8");
    }
    for (let j = 0; j < 4; j++)
      rect(
        0,
        151 + j * 19,
        canvas.width,
        19,
        ["#101344", "#182668", "#3441a3", "#5764c0"][j],
      );
    for (let x = 0; x < canvas.width; x += 4) {
      const y =
        4 * Math.round(48 + 5 * Math.sin(x / 28) + 3 * Math.cos(x / 12));
      rect(x, y, 4, 240 - y, "#23307a");
      const bush =
        4 * Math.round(54 + 2 * Math.sin(x / 9) + 2 * Math.sin(x / 20));
      rect(x, bush, 4, 240 - bush, "#005449");
      rect(x, bush, 4, 4, "#2dab51");
    }
    lettering("FUSE", -54, 10, [
      cream,
      "#ffe477",
      gold,
      "#ffa121",
      "#ff7628",
      coral,
      "#ec3038",
    ]);
    lettering("GARDEN", 38, 8, [
      cream,
      cream,
      "#d9faff",
      "#99ebff",
      "#55caff",
      "#4394ff",
      "#4570ed",
    ]);
    for (const x of [34, canvas.width - 36])
      spark(x, -17, Math.floor(t / 220) % 2 ? 4 : 6, gold);
    for (let x = 0; x < canvas.width; x += 24) brick(x, 240);
    rect(0, 236, canvas.width, 4, "#85ea65");
    for (const x of [5, 34, canvas.width - 60, canvas.width - 29])
      sprite("bud", x, 215);
    pixels(hero(1, [3, 1, 4, 2][Math.floor(t / 95) % 4]), 84, 197, 3, 27);
    actor("pod", 262, 200, t, 3);
    sprite("bomb", 177, 207, 3);
    spark(202, 207, (Math.floor(t / 110) % 3) + 1, gold);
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
    const start = (canvas.width - W * 8) / 2,
      width = 8;
    const mark = (pos, color, height) =>
      rect(
        start + (pos % W) * width + 2,
        H * size - 13 - height / 2,
        4,
        height,
        color,
      );
    rect(start - 3, H * size - 20, W * width + 6, 14, ink);
    rect(
      start + (left / size) * width,
      H * size - 18,
      view * width,
      10,
      "#455581",
    );
    for (const enemy of g.enemies) mark(enemy.pos, coral, 4);
    if (!g.bonus && !g.blocks.has(g.exit)) mark(g.exit, gold, 8);
    mark(g.pos, cream, 6);
  }
  function flame(g, p, n) {
    const x = (p % W) * 24,
      y = Math.floor(p / W) * 24;
    // Paint in two-pixel strips. Stagger the edges of each tongue of fire.
    const heat = Math.min(10, n + 1, 26 - n);
    const flicker = Math.floor(n / 2);
    for (const [layer, color] of [
      [0, coral],
      [2, gold],
      [4, cream],
    ]) {
      for (let i = -12; i < 12; i += 2) {
        const jitter = (((i + 12) * 7 + flicker * 3 + p) % 5) - 2;
        const radius = heat - layer + jitter;
        const end = Math.abs(i + 1);
        const round = Math.max(0, radius - Math.floor((end * end) / 15));
        const arm = Math.max(0, radius - 2);
        const width = g.fire.has(p + (i < 0 ? -W : W))
          ? Math.max(round, arm)
          : round;
        const height = g.fire.has(p + (i < 0 ? -1 : 1))
          ? Math.max(round, arm)
          : round;
        rect(x + 12 - width, y + 12 + i, 2 * width, 2, color);
        rect(x + 12 + i, y + 12 - height, 2, 2 * height, color);
      }
    }
  }
  function particles(g) {
    for (const { pos, age } of g.rubble) {
      for (let band = 0; band < 3; band++) {
        const w = 24 - 2 * Math.max(0, age - band);
        if (w <= 0) continue;
        const bx = (pos % W) * 24 + (band % 2 ? 24 - w : 0),
          by = Math.floor(pos / W) * 24 + band * 8;
        rect(bx, by, w, 5, age % 4 < 2 ? coral : gold);
        rect(bx, by, w, 2, cream);
      }
      for (let i = 0; i < 6; i++) {
        const x = (pos % W) * 24 + 10 + (i % 2 ? 1 : -1) * (age + i);
        const y =
          Math.floor(pos / W) * 24 +
          11 +
          Math.round((age * (age - 10 - i)) / 4);
        rect(x, y, 4, 3, i % 3 ? gray : cream);
      }
    }
    for (const { pos, age, kind, dir } of g.pops) {
      const x = (pos % W) * 24 + 12,
        y = Math.floor(pos / W) * 24 + 11;
      if (age < 9) {
        const rows = pest(kind, 1, dir);
        const squashed = rows
          .filter((_, i) => i % 3 !== 0)
          .map((row) => (age % 4 < 2 ? row.replace(/[^.k]/g, "w") : row));
        pixels(squashed, x - 12, y - 5 + age, 2, 21);
      }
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
      rect(x, y, 24, 24, g.bonus ? "#2948a4" : "#378500");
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
      actor(
        e.kind,
        (e.pos % W) * 24 + (e.dx || 0),
        Math.floor(e.pos / W) * 24 + (e.dy || 0),
        t + e.home * 13,
        2,
        e.next || e.dir,
        e.alert,
      );
    for (const b of g.bombs) {
      const x = (b.pos % W) * 24,
        y = Math.floor(b.pos / W) * 24;
      const pulse =
        b.time !== null && Math.floor(b.time / (b.time < 36 ? 3 : 9)) % 2;
      if (pulse) {
        rect(x, y + 9, 24, 10, ink);
        rect(x + 3, y + 6, 18, 16, ink);
        rect(x + 6, y + 4, 12, 20, ink);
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
    const phase = !g.walking
      ? 0
      : [3, 1, 1, 4, 2, 2][Math.floor(6 * (1 - g.cool / g.stride)) % 6];
    const pose = hero(g.dir, phase);
    if (!g.walking && g.age % 170 >= 164 && (!g.dir || g.dir === W))
      pose[6] = "..kffffffk..";
    // Compress the torso on placement and stretch on the passing step.
    const crouch = g.planted > 0 && !g.walking;
    if (crouch) pose.splice(9, 1);
    pixels(
      pose,
      (g.pos % W) * 24 - (g.dir % W) * offset,
      Math.floor(g.pos / W) * 24 -
        2 -
        (crouch ? -2 : phase >= 3 ? 2 : 0) -
        Math.trunc(g.dir / W) * offset,
      2,
      19,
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
      rect(0, 0, canvas.width, H * size, "#191936b8");
      word(g.status.toUpperCase(), 92, 6, gold);
    }
    c.restore();
  }
  return (g, t) => {
    if (g.status !== "Title") return board(g, t);
    c.save();
    rect(0, 0, canvas.width, canvas.height, ink);
    c.translate(0, canvas.height - 264);
    title(t);
    c.restore();
  };
}
