import test from "node:test";
import assert from "node:assert/strict";
import { hero, pest, palette } from "../assets/cast.js";
import { W, directions } from "../assets/game.js";
function check(rows, height) {
  assert.equal(rows.length, height);
  for (const row of rows) {
    assert.equal(row.length, 12, row);
    for (const ch of row) assert(ch === "." || Object.hasOwn(palette, ch), ch);
  }
  return rows.join("");
}
test("the gardener has four facings and alternating strides", () => {
  const frames = new Set();
  for (const dir of directions)
    for (const phase of [0, 1, 2]) frames.add(check(hero(dir, phase), 13));
  assert.equal(frames.size, 12);
  assert.deepEqual(hero(0, 0), hero(W, 0));
});
test("every pest has a distinct silhouette and animation", () => {
  const shapes = new Set();
  for (const kind of ["bug", "hunter", "runner", "moth", "pod"]) {
    const a = check(pest(kind, 0), 12);
    assert.notEqual(a, check(pest(kind, 1), 12));
    shapes.add(a.replace(/[^.]/g, "#"));
  }
  assert.equal(shapes.size, 5);
});
test("each facing has distinct passing and extended poses", () => {
  for (const dir of directions)
    assert.equal(
      new Set([0, 1, 2, 3, 4].map((i) => check(hero(dir, i), 13))).size,
      5,
    );
});
test("ground enemies face into their horizontal turns", () => {
  for (const kind of ["hunter", "bug", "runner", "pod"])
    for (const phase of [0, 1])
      assert.notEqual(
        check(pest(kind, phase, -1), 12),
        check(pest(kind, phase, 1), 12),
      );
});
test("pods have a dedicated coral fill without recoloring boots", () => {
  assert.equal(palette.c, "#fd8171");
  assert(pest("pod", 0).join("").includes("c"));
  assert(!hero(W, 0).join("").includes("c"));
});
