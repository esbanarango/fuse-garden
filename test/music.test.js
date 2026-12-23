import test from "node:test";
import assert from "node:assert/strict";
import { render, rate } from "../assets/music.js";

test("music and cues have headroom, changing samples and silent endpoints", () => {
  for (const name of [
    "music",
    "gate",
    "bonus",
    "start",
    "plant",
    "remote",
    "shield",
    "step",
    "stride",
    "blast",
    "pop",
    "bloom",
    "alarm",
    "death",
    "clear",
    "win",
    "over",
    "item",
  ]) {
    const data = render(name);
    assert(data.length >= rate * (name === "music" ? 12 : 0.05));
    assert(data.every((x) => Math.abs(x) < 1));
    assert(data.some((x) => x > 0.05));
    assert(data.some((x) => x < -0.05));
    assert(Math.abs(data[0]) + Math.abs(data.at(-1)) < 0.01);
  }
});
test("main score leaves a rest before the second phrase", () => {
  const samples = render("music");
  assert.equal(samples.length, rate * 15);
  assert(
    samples.slice(rate * 3.6, rate * 3.74).every((x) => Math.abs(x) < 0.0001),
  );
});
