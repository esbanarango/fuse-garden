import { Socket } from "../deps/phoenix/priv/static/phoenix.mjs";
import { LiveSocket } from "../deps/phoenix_live_view/priv/static/phoenix_live_view.esm.js";
import { game, move, plant, step } from "./game.js";
import { painter } from "./art.js";

function mount(root) {
  const $ = (id) => root.querySelector("#" + id);
  const draw = painter(root.querySelector("canvas"));
  const events = new AbortController();
  const on = (target, name, fn) =>
    target.addEventListener(name, fn, { signal: events.signal });
  let g = game(),
    held = 0,
    muted = false,
    audio,
    frame,
    prev = performance.now(),
    lag = 0;
  g.status = "Title";
  function tone(freq, end, duration = 0.13) {
    if (!audio || muted) return;
    const voice = audio.createOscillator(),
      gain = audio.createGain(),
      t = audio.currentTime;
    voice.type = "square";
    voice.frequency.value = freq;
    voice.frequency.exponentialRampToValueAtTime(end, t + duration);
    gain.gain.value = 0.045;
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    voice.connect(gain).connect(audio.destination);
    voice.start();
    voice.stop(t + duration);
  }
  function action(key) {
    if (window.AudioContext && !audio) audio = new AudioContext();
    if (key === "m") {
      muted = !muted;
      tone(450, 900);
      return;
    }
    if (key === "r") {
      g = game();
      g.status = "Title";
      held = 0;
      return;
    }
    if (key === "p" && g.status === "Play") {
      g.status = "Paused";
      held = 0;
      return;
    }
    if (
      (key === "p" && g.status === "Paused") ||
      (key === "Enter" && g.status !== "Play")
    ) {
      if (g.status === "Paused") g.status = "Play";
      else g = game();
      tone(320, 960, 0.25);
      return;
    }
    if (g.status !== "Play") return;
    if (key === " ") {
      const n = g.bombs.length;
      plant(g);
      if (g.bombs.length > n) tone(580, 210);
    }
    if (typeof key === "number") {
      held = key;
      move(g, key);
    }
  }
  const keys = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowDown: 15,
    ArrowUp: -15,
    a: -1,
    d: 1,
    s: 15,
    w: -15,
  };
  on(window, "keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const key = keys[e.key] ?? e.key;
    if (
      typeof key === "number" ||
      [" ", "p", "m", "r", "Enter"].includes(key)
    ) {
      if (e.key === "Enter" && e.target.matches("button:focus-visible")) return;
      e.preventDefault();
      if (!e.repeat) action(key);
    }
  });
  on(window, "keyup", (e) => {
    if (keys[e.key] === held) held = 0;
  });
  on(window, "blur", () => {
    held = 0;
    if (g.status === "Play") g.status = "Paused";
  });
  for (const btn of root.querySelectorAll("[data-d]")) {
    on(btn, "pointerdown", (e) => {
      btn.setPointerCapture(e.pointerId);
      action(Number(btn.dataset.d));
    });
    on(btn, "lostpointercapture", () => {
      if (held === Number(btn.dataset.d)) held = 0;
    });
  }
  for (const [id, key] of Object.entries({
    start: "Enter",
    reset: "r",
    pause: "p",
    sound: "m",
    bomb: " ",
  }))
    on($(id), "click", () => action(key));
  function tick() {
    const { level, lives, score } = g,
      n = g.bombs.length;
    step(g, held);
    if (g.lives !== lives) {
      held = 0;
      tone(330, 48, 0.5);
    } else if (g.level !== level) {
      held = 0;
      tone(330, 1320, 0.5);
    } else if (g.bombs.length < n) tone(145, 30, 0.25);
    else if (g.score > score) tone(450, 870);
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
    draw(g, t);
    show("level", String(g.level).padStart(2, "0"));
    show("score", String(g.score).padStart(6, "0"));
    show("time", Math.ceil(g.time / 50));
    show("lives", "♥".repeat(g.lives));
    show("sound", muted ? "♫ Sound off" : "♫ Sound on");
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
        ? "Blast the pink buds, then reach the gate."
        : g.status !== "Play"
          ? g.status
          : g.flowers.size
            ? "Buds left · " + g.flowers.size
            : "Gate open!",
    );
    show(
      "tools",
      g.status === "Title" ? "" : "Range " + g.range + " · Bombs " + g.capacity,
    );
    frame = requestAnimationFrame(update);
  }
  frame = requestAnimationFrame(update);
  return () => {
    events.abort();
    cancelAnimationFrame(frame);
    audio?.close();
  };
}
new LiveSocket("/live", Socket, {
  params: {
    _csrf_token: document.querySelector("meta[name=csrf-token]").content,
  },
  hooks: {
    Arcade: {
      mounted() {
        this.stop = mount(this.el);
      },
      destroyed() {
        this.stop();
      },
    },
  },
}).connect();
