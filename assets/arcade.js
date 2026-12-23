import { game, move, plant, step, exitState, W, detonate } from "./game.js";
import { painter } from "./art.js";

import { soundChip } from "./music.js";

export function mount(root) {
  const $ = (id) => root.querySelector("#" + id);
  const draw = painter(root.querySelector("canvas"));
  const events = new AbortController();
  const on = (target, name, fn) =>
    target.addEventListener(name, fn, { signal: events.signal });
  const held = new Map();
  // Keep even a press and release between animation frames responsive.
  let tap = 0,
    tapTicks = 0;
  function stopMoving() {
    held.clear();
    tapTicks = 0;
  }
  let g = game(),
    muted = false,
    audio = soundChip(),
    frame,
    prev = performance.now(),
    lag = 0;
  g.status = "Title";
  function action(key, source) {
    audio.unlock();
    if (key === "m") {
      muted = !muted;
      audio.mute(muted);
      return;
    }
    if (key === "r") {
      g = game();
      g.status = "Title";
      stopMoving();
      return;
    }
    if (key === "p" && g.status === "Play") {
      g.status = "Paused";
      stopMoving();
      return;
    }
    if (
      (key === "p" && g.status === "Paused") ||
      (key === "Enter" && g.status !== "Play")
    ) {
      if (g.status === "Paused") g.status = "Play";
      else {
        g = game();
        audio.cue("start");
      }
      return;
    }
    if (g.status !== "Play") return;
    if (key === "x") detonate(g);
    if (key === " ") {
      const n = g.bombs.length;
      plant(g);
      if (g.bombs.length > n) audio.cue(g.remote ? "remote" : "plant");
    }
    if (typeof key === "number") {
      held.set(source, key);
      tap = key;
      tapTicks = 3;
      move(g, key);
    }
  }
  const keys = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowDown: W,
    ArrowUp: -W,
    a: -1,
    d: 1,
    s: W,
    w: -W,
  };
  on(window, "keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const key = keys[e.key] ?? e.key;
    if (
      typeof key === "number" ||
      [" ", "x", "p", "m", "r", "Enter"].includes(key)
    ) {
      if (e.key === "Enter" && e.target.matches("button:focus-visible")) return;
      e.preventDefault();
      if (!e.repeat) action(key, e.key);
    }
  });
  on(window, "keyup", (e) => {
    held.delete(e.key);
  });
  on(window, "blur", () => {
    stopMoving();
    if (g.status === "Play") g.status = "Paused";
    audio.music(null);
  });
  for (const btn of root.querySelectorAll("[data-d]")) {
    on(btn, "pointerdown", (e) => {
      btn.setPointerCapture(e.pointerId);
      action(keys[btn.dataset.d], e.pointerId);
    });
    on(btn, "lostpointercapture", (e) => {
      held.delete(e.pointerId);
    });
  }
  for (const [id, key] of Object.entries({
    start: "Enter",
    reset: "r",
    pause: "p",
    sound: "m",
    bomb: " ",
    fire: "x",
  }))
    on($(id), "click", () => action(key));
  function footstep() {
    audio.cue(g.pos % 2 ? "step" : "stride");
  }
  function tick() {
    const previousCount = g.enemies.length,
      wasAlarm = g.alarm;
    const { level, lives, score, status, bonus, shield } = g,
      gate = exitState(g),
      n = g.bombs.length;
    const before = g.cool;
    step(g, [...held.values()].at(-1) ?? (tapTicks ? tap : 0));
    if (tapTicks) tapTicks--;
    if (g.lives < lives) {
      stopMoving();
      audio.cue(g.lives ? "death" : "over");
    } else if (g.level !== level || g.bonus !== bonus) {
      stopMoving();
      audio.cue("clear");
    } else if (status !== g.status && g.status === "In bloom") audio.cue("win");
    else {
      if (before > g.stride / 2 && g.cool <= g.stride / 2) footstep();
      if (g.bombs.length < n) audio.cue("blast");
      if (g.alarm && !wasAlarm) audio.cue("alarm");
      else if (shield && !g.shield) audio.cue("shield");
      else if (gate !== exitState(g)) audio.cue("bloom");
      else if (g.enemies.length < previousCount) audio.cue("pop");
      else if (g.score > score && g.bombs.length === n) audio.cue("item");
    }
  }
  function show(id, value) {
    if ($(id).textContent !== String(value)) $(id).textContent = value;
  }
  function update(t) {
    lag += Math.min(100, t - prev);
    prev = t;
    while (lag >= 20) {
      tick();
      lag -= 20;
    }
    audio.music(
      g.status === "Play"
        ? g.bonus
          ? "bonus"
          : g.enemies.length === 0 && !g.alarm
            ? "gate"
            : "music"
        : null,
    );
    draw(g, t);
    show("level", g.bonus ? "★" : String(g.level).padStart(2, "0"));
    show("score", String(g.score).padStart(6, "0"));
    show("time", Math.ceil(g.time / 50));
    show("lives", "♥".repeat(g.lives));
    show("sound", muted ? "♫ Sound off" : "♫ Sound on");
    $("fire").disabled =
      !g.remote || !g.bombs.some((b) => b.time === null) || g.status !== "Play";
    $("fire").classList.toggle("armed", !$("fire").disabled);
    $("start").hidden = g.status === "Play";
    show(
      "start",
      g.status === "Title"
        ? "▶ Start game"
        : g.status === "Paused"
          ? "▶ Resume"
          : "▶ Play again",
    );
    show(
      "goal",
      g.status === "Title"
        ? "Defeat all enemies. Blast bricks to find the exit."
        : g.status !== "Play"
          ? g.status
          : g.bonus
            ? "Bonus · Invincible · " + g.enemies.length + " left"
            : g.alarm
              ? "Exit hit! Reinforcements incoming"
              : exitState(g) === "open"
                ? "Exit open!"
                : "Enemies: " + g.enemies.length + " · Exit " + exitState(g),
    );
    show(
      "tools",
      g.status === "Title"
        ? ""
        : [
            "Range " + g.range,
            "Bombs " + g.capacity,
            g.speed && "Speed",
            g.shield && "Shield",
            g.remote && "Remote",
          ]
            .filter(Boolean)
            .join(" · "),
    );
    frame = requestAnimationFrame(update);
  }
  frame = requestAnimationFrame(update);
  return () => {
    events.abort();
    cancelAnimationFrame(frame);
    audio.close();
  };
}
