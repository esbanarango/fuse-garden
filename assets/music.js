// Original eight-bar garden tune. Each step is a sixteenth note at 128 BPM.
export const rate = 24000;
const bonusBars = [
  [48, 76, 79, 81, 0, 79, 76, 72, 74],
  [43, 71, 74, 79, 83, 81, 79, 74, 0],
  [45, 72, 76, 81, 84, 83, 81, 76, 79],
  [41, 77, 76, 72, 69, 71, 74, 79, 0],
  [48, 76, 79, 84, 0, 83, 79, 76, 72],
  [40, 71, 76, 79, 83, 86, 83, 79, 0],
  [41, 81, 84, 81, 77, 76, 74, 72, 69],
  [43, 71, 74, 79, 81, 83, 86, 79, 0],
];
const gateBars = [
  [45, 81, 0, 76, 79, 81, 84, 83, 0],
  [41, 81, 0, 77, 72, 76, 77, 79, 0],
  [43, 79, 83, 86, 0, 83, 79, 74, 76],
  [40, 80, 83, 88, 0, 86, 83, 80, 0],
];
const cues = {
  start: [0.075, 62, 69, 74, 0, 78, 76, 81, 81],
  remote: [0.035, 81, 0, 88, 0, 81],
  shield: [0.035, 91, 86, 82, 78, 74, 70, 65, 60],
  step: [0.015, 70, 74, 61, 49],
  stride: [0.015, 67, 71, 58, 46],
  pop: [0.035, 72, 84, 79, 91, 0, 86],
  plant: [0.02, 47, 59, 71, 64, 52, 40, 35],
  blast: [0.038, 59, 50, 43, 38, 35, 32, 29, 26, 25, 24, 23, 22],
  alarm: [0.065, 83, 71, 0, 83, 71, 0, 78, 66],
  bloom: [0.07, 76, 84, 88, 91],
  death: [0.105, 74, 71, 66, 60, 53, 48],
  clear: [0.09, 67, 72, 76, 79, 0, 84, 88],
  win: [0.12, 72, 76, 79, 84, 83, 81, 79, 76, 77, 81, 84, 89, 88, 84, 0, 84],
  over: [0.18, 64, 60, 57, 52, 0, 55, 48, 36],
  item: [0.065, 84, 88, 91],
};
function wave(phase, shape) {
  if (shape === "bass") return Math.floor(Math.abs(phase - 0.5) * 32) / 8 - 1;
  if (shape === "thin") return phase < 0.125 ? 1 : -1 / 7;
  if (shape === "lead") return phase < 0.25 ? 1 : -1 / 3;
  return phase < 0.5 ? 1 : -1;
}
// Sprout March. Each pair is a pitch and its length in sixteenth notes.
// The second pulse answers the lead in the gaps.
const march = [
  [50, [78, 1, 81, 1, 86, 2, 0, 1, 81, 1, 78, 2, 76, 2, 0, 1, 74, 1, 78, 4]],
  [45, [73, 2, 76, 1, 0, 1, 81, 2, 83, 1, 81, 1, 76, 3, 73, 1, 74, 2, 0, 2]],
  [47, [78, 1, 83, 1, 86, 2, 0, 1, 83, 1, 78, 2, 81, 2, 0, 1, 78, 1, 83, 4]],
  [43, [79, 2, 78, 2, 76, 1, 74, 1, 71, 2, 0, 2, 74, 2, 79, 2, 0, 2]],
  [50, [86, 1, 81, 1, 78, 2, 0, 1, 81, 1, 86, 2, 88, 2, 0, 1, 86, 1, 81, 4]],
  [42, [85, 2, 81, 2, 78, 3, 73, 1, 78, 2, 76, 2, 73, 2, 0, 2]],
  [43, [79, 2, 83, 1, 0, 1, 86, 2, 83, 2, 79, 3, 78, 1, 76, 2, 74, 2]],
  [45, [73, 2, 76, 1, 81, 1, 85, 3, 81, 1, 0, 2, 76, 2, 73, 2, 0, 2]],
];
function marchTheme(data) {
  const beat = 60 / 128 / 4;
  march.forEach(([root, melody], bar) => {
    let tick = bar * 16;
    for (let j = 0; j < melody.length; j += 2) {
      const pitch = melody[j],
        span = melody[j + 1];
      if (pitch)
        note(
          data,
          tick * beat,
          pitch - 12,
          beat * (span === 1 ? 0.77 : Math.min(1.65, span - 0.6)),
          0.26,
          span === 1 ? "thin" : "lead",
        );
      else if (span >= 2 && tick % 16 < 14)
        note(data, tick * beat, root + 19, beat * 0.65, 0.08, "pulse");
      tick += span;
    }
    for (let i = 0; i < 4; i++) {
      const t = (16 * bar + i * 4) * beat;
      note(
        data,
        t,
        root + [0, 7, 12, 7][i] - 12,
        beat * (i % 2 ? 1.05 : 1.85),
        0.112,
        "bass",
      );
      if (i !== 3)
        note(
          data,
          t + 2 * beat,
          root + [12, 19, 24][i],
          beat * 0.76,
          0.097,
          "pulse",
        );
      noise(
        data,
        t,
        i % 2 ? 0.068 : 0.028,
        i % 2 ? 0.074 : 0.041,
        i % 2 ? 5 : 2,
      );
    }
  });
}
function compose(data, gate, bonus) {
  if (!gate && !bonus) return marchTheme(data);
  const beat = bonus ? 0.0875 : gate ? 0.1 : 0.125;
  for (let i = 0; i < 128; i++) {
    const [root, ...notes] = gate
      ? gateBars[Math.floor(i / 16) % 4]
      : bonusBars[(Math.floor(i / 16) * 3 + 2) % 8];
    const time = i * beat;
    const lead = notes[Math.floor((i % 16) / 2) ^ (bonus ? 3 : 0)];
    if (i % 2 === 0 && lead)
      note(
        data,
        time,
        lead,
        beat * (i % 8 === 0 ? 1.8 : 1.25),
        0.235,
        gate || i % 8 === 6 ? "thin" : "lead",
      );
    if (i % 4 === 3 || (gate && i % 4 === 1))
      note(
        data,
        time,
        root + 12 + [0, 7, 12, 7][Math.floor(i / 4) % 4],
        beat * 0.68,
        0.097,
        "pulse",
      );
    if (i % 2 === 0)
      note(
        data,
        time,
        root - 12 + [0, 12, 7, 12][(i / 2) % 4],
        beat * 1.43,
        0.115,
        "bass",
      );
    if (i % 4 === 0)
      noise(
        data,
        time,
        i % 8 === 4 ? 0.085 : 0.032,
        i % 8 === 4 ? 0.075 : 0.035,
        3,
      );
  }
}
function note(data, start, pitch, duration, volume, shape) {
  const length = Math.round(rate * duration);
  // Oscillator periods are integer divisions of the NTSC CPU clock.
  const clock = 1789773 / (shape === "bass" ? 32 : 16);
  const target = 440 * 2 ** ((pitch - 69) / 12);
  const frequency = clock / Math.round(clock / target);
  for (let i = 0; i < length; i++) {
    const frame = Math.floor((60 * i) / rate);
    const level = shape === "bass" ? 15 : Math.max(4, 15 - frame);
    const env = (level / 15) * Math.min(1, i / 12, (length - i - 1) / 40);
    data[Math.round(start * rate) + i] +=
      volume * env * wave(((i * frequency) / rate) % 1, shape);
  }
}
function noise(data, start, duration, volume, period) {
  let seed = 1,
    sample = 0;
  const n = Math.round(duration * rate);
  for (let i = 0; i < n; i++) {
    if (i % period === 0) {
      const feedback = (seed ^ (seed >> 1)) & 1;
      seed = (seed >> 1) | (feedback << 14);
      sample = seed % 2 ? 1 : -1;
    }
    data[Math.round(start * rate) + i] +=
      sample * volume * Math.min(i / 20, 1) * (1 - i / n) ** 2;
  }
}
export function render(name) {
  if (name === "music" || name === "gate" || name === "bonus") {
    const gate = name === "gate";
    const data = new Float32Array(
      rate * (name === "bonus" ? 11.2 : gate ? 12.8 : 15),
    );
    compose(data, gate, name === "bonus");
    // Roll off the hard upper harmonics and leave air between phrases.
    for (let i = 1; i < data.length; i++)
      data[i] = 0.31 * data[i] + 0.69 * data[i - 1];
    return data;
  }
  const foot = name === "step" || name === "stride";
  const [duration, ...notes] = cues[name];
  const data = new Float32Array(Math.round(rate * duration * notes.length));
  notes.forEach((p, i) => {
    if (p)
      note(
        data,
        i * duration,
        p,
        duration * 0.92,
        foot ? 0.125 : 0.215,
        name === "blast" || foot || name === "plant"
          ? "bass"
          : name === "remote"
            ? "lead"
            : "pulse",
      );
  });
  if (foot) noise(data, 0, 0.024, 0.095, 4);
  if (name === "plant") noise(data, 0, 0.04, 0.18, 8);
  if (name === "blast") {
    noise(data, 0, 0.09, 0.44, 2);
    noise(data, 0.045, 0.14, 0.33, 6);
    noise(data, 0.21, 0.16, 0.19, 9);
    noise(data, 0.133, 0.31, 0.32, 14);
  }
  // Smooth the upper harmonics of the effects as well as the music.
  for (let i = 1; i < data.length; i++)
    data[i] = 0.32 * data[i] + 0.68 * data[i - 1];
  return data;
}

export function soundChip() {
  let context, master, track, theme, musicGain;
  const buffers = new Map();
  let introEnd = 0;
  function play(name, loop = false) {
    if (!context) return;
    if (!buffers.has(name)) {
      const samples = render(name);
      const buffer = context.createBuffer(1, samples.length, rate);
      buffer.copyToChannel(samples, 0);
      buffers.set(name, buffer);
    }
    const source = context.createBufferSource();
    source.buffer = buffers.get(name);
    source.loop = loop;
    const volume = context.createGain();
    volume.gain.value = loop ? 0.48 : 0.72;
    if (loop) musicGain = volume.gain;
    else if (
      musicGain &&
      ["death", "clear", "blast", "pop", "bloom", "alarm"].includes(name)
    ) {
      const now = context.currentTime;
      musicGain.cancelScheduledValues(now);
      musicGain.setValueAtTime(
        name === "death" || name === "clear" ? 0 : 0.14,
        now,
      );
      musicGain.setValueAtTime(0.48, now + source.buffer.duration);
    }
    source.connect(volume).connect(master);
    if (name === "start" || name === "clear" || name === "bloom")
      introEnd = context.currentTime + source.buffer.duration;
    source.start(loop ? Math.max(context.currentTime, introEnd) : 0);
    return source;
  }
  return {
    unlock() {
      if (!window.AudioContext) return;
      if (!context) {
        context = new AudioContext();
        master = context.createGain();
        master.gain.value = 0.42;
        master.connect(context.destination);
      }
      if (context.state === "suspended") context.resume();
    },
    mute(value) {
      if (master) master.gain.value = value ? 0 : 0.42;
    },
    cue: play,
    music(name) {
      if (name === theme) return;
      track?.stop();
      theme = name;
      track = name ? play(name, true) : null;
    },
    close() {
      context?.close();
    },
  };
}
