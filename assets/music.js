// Original eight-bar garden tune. Each step is a sixteenth note at 120 BPM.
export const rate = 24000;
const bars = [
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
  start: [0.085, 60, 67, 76, 79, 84],
  step: [0.026, 68, 56],
  stride: [0.026, 72, 60],
  pop: [0.045, 64, 76, 83, 88],
  plant: [0.045, 59, 47, 38],
  blast: [0.048, 45, 39, 32, 30, 28, 25, 23],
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
function compose(data, gate, bonus) {
  const beat = bonus ? 0.0875 : gate ? 0.1 : 0.125;
  for (let i = 0; i < 128; i++) {
    const [root, ...notes] = gate
      ? gateBars[Math.floor(i / 16) % 4]
      : bars[bonus ? (Math.floor(i / 16) * 3 + 2) % 8 : Math.floor(i / 16)];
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
        0.085,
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
      rate * (name === "bonus" ? 11.2 : gate ? 12.8 : 16),
    );
    compose(data, gate, name === "bonus");
    // Roll off the hard upper harmonics and leave air between phrases.
    for (let i = 1; i < data.length; i++)
      data[i] = 0.46 * data[i] + 0.54 * data[i - 1];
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
        foot ? 0.115 : 0.24,
        name === "blast" || foot ? "bass" : "pulse",
      );
  });
  if (name === "blast") {
    noise(data, 0, 0.064, 0.31, 2);
    noise(data, 0.022, 0.31, 0.38, 9);
  }
  return data;
}

export function soundChip() {
  let context, master, track, theme, musicGain;
  const buffers = new Map();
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
      ["death", "clear", "blast", "pop", "bloom"].includes(name)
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
    source.start();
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
