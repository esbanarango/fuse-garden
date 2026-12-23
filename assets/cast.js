import { W } from "./game.js";

export const palette = {
  k: "#100c20",
  w: "#fffafa",
  g: "#64ec54",
  d: "#007850",
  y: "#ffda42",
  o: "#fc8630",
  c: "#fd8171",
  f: "#ffd49c",
  b: "#3470fc",
  r: "#ff4438",
  p: "#b47cff",
  v: "#6230ac",
  a: "#50eeff",
};
// One 12 by 13 frame. Keep the feet anchored at the base of the tile.
// A folded sunflower hat with a crimson ribbon and swept brim.
const cap = [
  "....kkkk....",
  "...kwwwyk...",
  "..kwwwwyyk..",
  ".rrkrrrrrk..",
  "koywwwwyyook",
];
const front = [...cap, "..kkffffkk..", "..kfkffkfk..", "...kffffk..."];
const back = [...cap, "..kooooook..", "..koorrook..", "...kkrrkk..."];
const side = [
  "....kkkk....",
  "...kwwwyk...",
  "..kwwwwyyk..",
  ".rrkrrrrrk..",
  ".koywwwwyyyk",
  "..kooofffk..",
  "..kooffkfk..",
  "...kkffffk..",
];
const boots = [
  ["...kbkkbk...", "..kookkook.."],
  ["..kookkbk...", "..kkkkkook.."],
  ["...kbkkook..", "..kookkkkk.."],
];
const mirror = (rows) => rows.map((row) => [...row].reverse().join(""));
export function hero(dir, phase) {
  if (Math.abs(dir) === 1) {
    const rows = [
      [
        "..krrrwwk...",
        ".kyybwwbk...",
        ".kyybbwwk...",
        "...kbbbk....",
        "...kkoook...",
      ],
      [
        ".rrkrrwwk...",
        "..kyybbkwwk.",
        ".kwybbbbkk..",
        "..kbbkkbok..",
        ".kook..kkok.",
      ],
      [
        "..krrrwwk...",
        ".kyywwbbk...",
        "..kwwbbbk...",
        ".kookkbbk...",
        "..kk.kook...",
      ],
      [
        "..rrrrrrk...",
        ".kyybbwwk...",
        "..kybbbwk...",
        "...kobbbk...",
        "....kkook...",
      ],
      [
        "rrkrrrrwk...",
        "..kywbbbk...",
        "..kwwbbbk...",
        "...kbbkok...",
        "...kookk....",
      ],
    ][phase];
    const head = phase ? side.map((row) => "." + row.slice(0, 11)) : side;
    if (phase === 1 || phase === 2) {
      rows[0] = ".rrrrrrwk...";
      rows[phase === 1 ? 1 : 2] = "rr" + rows[phase === 1 ? 1 : 2].slice(2);
    }
    const frame = [...head, ...rows];
    return dir < 0 ? mirror(frame) : frame;
  }
  const shirt =
    dir === -W
      ? ["..kwrrrwk...", "..kbyyyybk..", "..kbyyyybk.."]
      : ["...krrrrk...", "..kwbyybwk..", "..kwbbbbwk.."];
  if (phase === 1) {
    shirt[1] = ".kww" + shirt[1].slice(4, 8) + "bk..";
    shirt[2] = "..kk" + shirt[2].slice(4, 8) + "wwk.";
  }
  if (phase === 2) {
    shirt[1] = "..kb" + shirt[1].slice(4, 8) + "wwk.";
    shirt[2] = ".kww" + shirt[2].slice(4, 8) + "kk..";
  }
  const head = [...(dir === -W ? back : front)];
  if (phase >= 3) {
    const passing = [...shirt, "...kbbbk....", "...kookk...."];
    passing[2] = "..kwbbbbkk..";
    return [...head, ...(phase === 3 ? passing : mirror(passing))];
  }
  if (phase) head[4] = phase === 1 ? "oywwwwyyyook" : "koyyywwwwyyo";
  return [...head, ...shirt, ...boots[phase]];
}
const bugs = {
  pod: [
    "...gg..gg...",
    "...kdggdk...",
    "..kkkcckkk..",
    ".kcwwccccrk.",
    "kcwcccccccrk",
    "kccckcckccck",
    "kycckcckccyk",
    "krccccccccrk",
    ".krckkkkcrk.",
    "..krrrrrrk..",
    "...kkcckk...",
    ".....kk.....",
  ],

  bug: [
    "..k......k..",
    "...kkkkkk...",
    "..krrkkrrk..",
    ".krwwrrwrrk.",
    "krwkrrrrkwrk",
    "krrrkkkkrrrk",
    "krkkwwwwkkrk",
    "krkwkwwkwkrk",
    ".kkwkwwkwkk.",
    "..kkwwwwkk..",
    "...kkkkkk...",
    "..kk....kk..",
  ],
  hunter: [
    ".....kk.....",
    "....kppk....",
    "...kpvvpk...",
    "..kpkvvkpk..",
    ".kpppkkpppk.",
    "kppppppppppk",
    "kvkkppppkkvk",
    "kvwwkkkkwwvk",
    "kvwkyyyykwvk",
    ".kvkwwwwkvk.",
    "..kvvvvvvk..",
    ".kkk....kkk.",
  ],
  runner: [
    ".k........k.",
    ".kyk....kyk.",
    ".koykkkkyok.",
    "..kyyyyyyk..",
    ".kykyyykyyk.",
    "kykwwkwwkyyk",
    "koywkkwkkyok",
    ".koyyyyyyok.",
    "..kookkook..",
    "...kkkkkk...",
    "..kyk..kyk..",
    ".kkk....kkk.",
  ],
  moth: [
    ".kk......kk.",
    "kwwkk..kkwwk",
    "kwabkkkkbawk",
    "kabbkwwkbbak",
    "kwabkkkkbawk",
    ".kwkwkkwkwk.",
    "..kakwwkak..",
    ".kwbkbbkbwk.",
    "kwabkwwkbawk",
    "kwwkkbbkkwwk",
    ".kk..kk..kk.",
    "............",
  ],
};
export function pest(kind, phase, dir = 0) {
  const rows = [...bugs[kind]];
  if (kind === "pod" && Math.abs(dir) === 1) {
    rows[5] = "kcccckcckcck";
    rows[6] = "kyccckcckcyk";
    if (dir < 0) {
      rows[5] = mirror([rows[5]])[0];
      rows[6] = mirror([rows[6]])[0];
    }
  }
  if (kind === "hunter" && Math.abs(dir) === 1) {
    rows[8] = "kvwwkyyykwvk";
    if (dir < 0) rows[8] = mirror([rows[8]])[0];
  }
  if (kind === "bug" && Math.abs(dir) === 1) {
    rows[7] = "krkwwkwwkkwk";
    if (dir < 0) rows[7] = mirror([rows[7]])[0];
  }
  if (kind === "runner" && dir < 0) return mirror(pest(kind, phase, 1));
  if (!phase) return rows;
  switch (kind) {
    case "pod":
      rows[0] = "..gg....gg..";
      rows[1] = "...ggkkgg...";
      rows[8] = ".krcccccrrk.";
      rows[9] = "..krrkkrrk..";
      rows[10] = "..kkkyykkk..";
      rows[11] = "...kk..kk...";
      break;
    case "bug":
      rows[3] = ".krrwrrrwrk.";
      rows[10] = ".kkkkkkkkk..";
      rows[0] = "...k....k...";
      rows[11] = "...kk..kk...";
      break;
    case "hunter":
      rows[0] = "...kk..kk...";
      rows[1] = "...kppppk...";
      rows[9] = ".kvkkyykkvk.";
      rows[10] = ".kkvvvvvvkk.";
      rows[11] = "...kk..kk...";
      break;
    case "runner":
      rows[10] = ".kyyk..kyyk.";
      rows[11] = "kkk......kkk";
      break;
    case "moth":
      return rows.map((row) => ".." + row.slice(2, 10) + "..");
  }
  return rows;
}
