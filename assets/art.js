const ink = "#24223f",
  cream = "#fff8cf",
  gold = "#ffd352",
  coral = "#ff634f";
const sprites = {
  gardener: [
    "......ggg..",
    "..gg.ggg...",
    "...ggg.....",
    "...ooo.....",
    "..oyyyyoo..",
    ".oyyyyyyyo.",
    "ooooooooooo",
    "..kkkkkkk..",
    "..kwkkkwk..",
    "...kkkkk...",
    "..wbbbbbw..",
    "...kk.kk...",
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
const font = {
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
  const c = canvas.getContext("2d");
  function rect(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function sprite(key, x, y, s = 2, alt = false) {
    const colors = {
      k: ink,
      y: gold,
      w: cream,
      r: alt ? "#b57bea" : coral,
      o: "#e48030",
      b: "#548ffb",
      g: "#238357",
      p: "#fe86ae",
    };
    sprites[key].forEach((row, j) =>
      [...row].forEach((v, i) => {
        if (v !== ".") rect(x + i * s, y + j * s, s, s, colors[v]);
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
  function title(t) {
    rect(0, 0, 360, 264, "#79d9ed");
    for (let i = 0; i < 7; i++) {
      const x = ((i * 61 + t / 85) % 420) - 40,
        y = (i % 3) * 23 + 16;
      rect(x, y, 38, 6, cream);
      rect(x + 7, y - 6, 20, 6, cream);
      rect(x + 13, y - 10, 10, 4, cream);
    }
    for (let layer = 0; layer < 2; layer++)
      for (let x = 0; x < 360; x += 4) {
        const y =
          4 *
          Math.round(
            36 +
              layer * 7 +
              6 * Math.sin(x / 32 + layer * 3) +
              3 * Math.cos(x / 17),
          );
        rect(x, y, 4, 264 - y, layer ? "#4caf83" : "#65c4aa");
      }
    rect(0, 217, 360, 47, "#27634c");
    rect(0, 217, 360, 7, "#b8e868");
    for (let i = 0; i < 36; i++)
      rect(i * 10, 226 + (i % 4) * 7, 6, 3, "#398760");
    for (const x of [9, 39, 294, 327]) sprite("bud", x, 197);
    sprite("gardener", 72, 169 + Math.round(Math.sin(t / 200)) * 2, 4);
    sprite("bomb", 254, 184, 3);
    word("FUSE", 20, 8, gold);
    word("GARDEN", 99, 7, cream);
  }
  function board(g, t) {
    for (let p = 0; p < 165; p++) {
      const x = (p % 15) * 24,
        y = Math.floor(p / 15) * 24;
      rect(x, y, 24, 24, p % 2 ? "#83be64" : "#8bc969");
      rect(x + 4, y + 6, 3, 2, "#71af59");
      rect(x + 7, y + 4, 2, 3, "#71af59");
      if (g.walls.has(p)) {
        rect(x, y, 24, 24, "#28564e");
        rect(x + 1, y, 22, 19, "#317461");
        rect(x + 2, y, 20, 15, "#459260");
        rect(x + 4, y + 2, 8, 3, "#70b75a");
        rect(x + 12, y + 7, 6, 3, "#5caa64");
      } else if (g.blocks.has(p)) {
        rect(x + 1, y + 1, 22, 23, "#673c39");
        rect(x + 2, y + 1, 20, 19, "#bd6742");
        for (let i = 0; i < 3; i++) {
          rect(x + 3, y + 2 + i * 6, 18, 4, "#ed9956");
          rect(x + 4, y + 2 + i * 6, 12, 1, "#ffd481");
        }
      }
      if (p === g.exit) {
        sprite("gate", x + 1, y + 2);
        if (g.flowers.size) rect(x + 4, y + 12, 15, 4, coral);
      }
      if (g.flowers.has(p))
        sprite("bud", x + 1, y + 2 + Math.round(Math.sin(t / 220)));
      if (g.items.has(p)) {
        rect(
          x + 2,
          y + 2,
          20,
          20,
          g.items.get(p) === "range" ? coral : "#386ad0",
        );
        sprite("plus", x + 1, y + 6);
      }
    }
    for (const e of g.enemies)
      sprite(
        "bug",
        (e.pos % 15) * 24 + 1,
        Math.floor(e.pos / 15) * 24 + 3 + Math.round(Math.sin(t / 120)),
        2,
        e.hunt,
      );
    for (const b of g.bombs)
      sprite("bomb", (b.pos % 15) * 24 + 1, Math.floor(b.pos / 15) * 24 + 2);
    for (const [p, n] of g.fire) {
      const x = (p % 15) * 24,
        y = Math.floor(p / 15) * 24;
      rect(x, y, 24, 24, coral);
      rect(x + 2, y + 2, 20, 20, gold);
      rect(x + 12 - n / 2, y + 12 - n / 2, n, n, cream);
    }
    const offset = (24 * g.cool) / 7;
    sprite(
      "gardener",
      (g.pos % 15) * 24 + 1 - (g.dir % 15 || 0) * offset,
      Math.floor(g.pos / 15) * 24 -
        (g.cool % 3) -
        Math.trunc((g.dir || 0) / 15) * offset,
    );
    if (g.status !== "Play") {
      rect(0, 0, 360, 264, "#191936b8");
      word(g.status.toUpperCase(), 92, 6, gold);
    }
  }
  return (g, t) => (g.status === "Title" ? title(t) : board(g, t));
}
