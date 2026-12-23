import { W } from "./game.js";

export const palette = {
  k: "#100c20",
  w: "#fffafa",
  g: "#64ec54",
  d: "#007850",
  y: "#ffda42",
  o: "#fc8630",
  f: "#ffd49c",
  b: "#3470fc",
  r: "#ff4438",
  p: "#b47cff",
  v: "#6230ac",
  a: "#50eeff",
};
// One 12 by 13 frame. Keep the feet anchored at the base of the tile.
const cap = [
  "......ggg...",
  "...kddggk...",
  "..kgwwgggk..",
  "..kggggggk..",
  ".kddddddddk.",
];
const front = [...cap, "..kfkffkfk..", "..kfkffkfk..", "...kffffk..."];
const back = [...cap, "..kooooook..", "..kooyyook..", "...kkkkkk..."];
const side = [
  "....ggg.....",
  "..kddgk.....",
  ".kgwwggk....",
  ".kggggggk...",
  ".kddddddddk.",
  "..kooffkk...",
  "..kooffffk..",
  "...kkfffk...",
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
    ][phase];
    const frame = [...side, ...rows];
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
  return [...(dir === -W ? back : front), ...shirt, ...boots[phase]];
}
const bugs = {
  pod: [
    "...gg..gg...",
    "....kggk....",
    "..kkkookkk..",
    ".kowooooook.",
    "koowoooooook",
    "koookookoook",
    "kyookookooyk",
    "kyoooooooyyk",
    ".kyykkkkyyk.",
    "..kyyyyyyk..",
    "...kkookk...",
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
export function pest(kind, phase) {
  const rows = [...bugs[kind]];
  if (!phase) return rows;
  switch (kind) {
    case "pod":
      rows[0] = "..gg....gg..";
      rows[1] = "...ggkkgg...";
      rows[8] = ".kyyoooyyyk.";
      rows[9] = "..kyykkyyk..";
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
