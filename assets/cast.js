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
const cap = [
  "......kgggk.",
  "..kggkdggk..",
  "...kddgkk...",
  "...kkkkkk...",
  "..kyyyyyyk..",
  ".kyywwyyyyk.",
  ".kooooooook.",
];
const front = [
  ...cap,
  "kyyyyyyyyyyk",
  "..kfkffkfk..",
  "..kfkffkfk..",
  "...kffffk...",
];
const back = [
  ...cap,
  "kyyyyyyyyyyk",
  "..kooooook..",
  "..kookkook..",
  "...kkkkkk...",
];
const side = [
  "....kggk....",
  ".kggkdgk....",
  "..kddkk.....",
  "..kkkkkk....",
  ".kyyyyyyk...",
  ".kywwyyyyk..",
  ".koooooook..",
  ".kyyyyyyyyyk",
  "..kooffkfk..",
  "..kooffkffk.",
  "...kkffffk..",
];
const boots = [
  ["..kbbkkbbk..", "..krrkkrrk.."],
  ["..krrkkbbk..", "......krrk.."],
  ["..kbbkkrrk..", "..krrk......"],
];
const mirror = (rows) => rows.map((row) => [...row].reverse().join(""));
export function hero(dir, phase) {
  if (Math.abs(dir) === 1) {
    const frame = [
      ...side,
      ...[
        [
          "..kgrrrrk...",
          ".kdgbbwwk...",
          "..kgbbwwk...",
          "...kbbbk....",
          "...krrrkk...",
        ],
        [
          "..kgrrrrk...",
          ".kdgbbbkwwk.",
          ".kggbbbkwwk.",
          "..kbbkbbbk..",
          ".krrk..krrk.",
        ],
        [
          "..kgrrrrk...",
          ".kdgwwbbk...",
          "..kwwwbbk...",
          "..kbbkbbk...",
          "..krrk.krrk.",
        ],
      ][phase],
    ];
    return dir < 0 ? mirror(frame) : frame;
  }
  const torso =
    dir === -W
      ? ["..kbggggbk..", ".kwkgyygkwk.", ".kwkggggkwk."]
      : ["..kbrrrrbk..", ".kwbybbybwk.", ".kwkbbbbkwk."];
  if (phase) torso[2] = phase === 1 ? "...kbbbbkwk." : ".kwkbbbbk...";
  return [...(dir === -W ? back : front), ...torso, ...boots[phase]];
}
const bugs = {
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
    case "bug":
      rows[0] = "...k....k...";
      rows[11] = "...kk..kk...";
      break;
    case "hunter":
      rows[0] = "...kk..kk...";
      rows[1] = "...kppppk...";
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
