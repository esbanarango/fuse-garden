import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
try {
  const page = await browser.newPage({ hasTouch: true });
  // Observe the real sound graph without replacing its output or timing.
  await page.addInitScript(() => {
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (destination, ...args) {
      if (destination === this.context.destination) {
        const meter = this.context.createAnalyser();
        meter.fftSize = 512;
        connect.call(this, meter);
        window.audible = () => {
          const data = new Float32Array(meter.fftSize);
          meter.getFloatTimeDomainData(data);
          return data.some((x) => Math.abs(x) > 0.001);
        };
      }
      return connect.call(this, destination, ...args);
    };
    window.loops = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.loop) window.loops.push(this.buffer.duration);
      return start.apply(this, args);
    };
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const sockets = [];
  page.on("websocket", (socket) => sockets.push(socket.url()));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const startTime = Date.now();
  await page.clock.install({ time: new Date(startTime) });
  await page.goto(process.env.GAME_URL || "http://localhost:3000/");
  const expectText = (id, value) =>
    page.waitForFunction(
      ([id, v]) => document.getElementById(id)?.textContent === v,
      [id, value],
      { timeout: 5000 },
    );
  await expectText("level", "01");
  // Fix the patrol phase while sending normal keys through the page.
  await page.clock.pauseAt(new Date(startTime + 60000));
  await page.keyboard.press("Enter");
  const keys = {
    r: "ArrowRight",
    l: "ArrowLeft",
    u: "ArrowUp",
    d: "ArrowDown",
    b: "Space",
  };
  async function play(sequence) {
    for (const key of sequence) {
      if (key !== ".") await page.keyboard.press(keys[key]);
      await page.clock.runFor(200);
    }
  }
  const checkGoal = async (text) =>
    assert.equal(await page.locator("#goal").textContent(), text);
  await play("r");
  await checkGoal("Enemies: 2 · Exit hidden");
  await play("bld.........urrr");
  await checkGoal("Enemies: 2 · Exit locked");
  assert.equal(await page.locator("#level").textContent(), "01");
  // Break through the center row, then trap the hunter below it.
  await play("lddddbuul........rddbuul........");
  await checkGoal("Enemies: 1 · Exit locked");
  // Time the blast for the red patrol's return, then walk back to the gate.
  await play("rddrrrr............blll.........");
  await checkGoal("Exit open!");
  await play("luuuur");
  await page.clock.resume();
  const press = async (key) => {
    await page.keyboard.press(key);
    await page.waitForTimeout(210);
  };
  await page.waitForFunction(() => window.audible?.(), null, { timeout: 5000 });
  await press("m");
  await expectText("sound", "♫ Sound off");
  assert.equal(await page.evaluate(() => window.audible()), false);
  await page.locator("#sound").click();
  await page.waitForFunction(() => window.audible(), null, { timeout: 5000 });
  await expectText("level", "02");
  await press("p");
  await expectText("goal", "Paused");
  await page.waitForFunction(() => !window.audible(), null, { timeout: 5000 });
  assert.deepEqual(
    await page.evaluate(() => window.loops.map(Math.round)),
    [16, 13, 16],
  );
  await press("r");
  await expectText("level", "01");
  await expectText("score", "000000");
  await page.setViewportSize({ width: 375, height: 720 });
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.locator("#start").tap();
  await page.locator("#bomb").click();
  await expectText("lives", "♥♥");
  if (process.env.STATIC_SITE) assert.deepEqual(sockets, []);
  assert.deepEqual(errors, []);
  console.log("Browser passed");
} finally {
  await browser.close();
}
