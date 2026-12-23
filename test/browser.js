import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
run: try {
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
    x: "x",
  };
  async function play(sequence) {
    for (const key of sequence) {
      if ("rlud".includes(key)) {
        await page.keyboard.down(keys[key]);
        await page.clock.runFor(240);
        await page.keyboard.up(keys[key]);
        await page.clock.runFor(80);
      } else {
        if (key !== ".") await page.keyboard.press(keys[key]);
        await page.clock.runFor(320);
      }
    }
  }
  const checkGoal = async (text) =>
    assert.equal(await page.locator("#goal").textContent(), text);
  await play("r");
  const screen = await page.locator("canvas").boundingBox();
  assert(Math.abs(screen.width / screen.height - 8 / 7) < 0.001);
  assert.deepEqual(
    await page
      .locator("canvas")
      .evaluate((c) => [
        c.width,
        c.height,
        ...c.getContext("2d").getImageData(0, 0, 1, 1).data,
      ]),
    [384, 348, 173, 173, 173, 255],
  );
  // A stationary pod occupies 21 columns within its lane. The field surrounds it.
  assert.deepEqual(
    await page.locator("canvas").evaluate((c) => {
      const ctx = c.getContext("2d");
      const lane = ctx.getImageData(120, 126, 24, 30).data;
      const columns = new Set();
      for (let i = 0; i < lane.length; i += 4)
        if (lane[i] !== 55 || lane[i + 1] !== 133 || lane[i + 2] !== 0)
          columns.add((i / 4) % 24);
      return [columns.size, ...ctx.getImageData(35, 109, 1, 1).data];
    }),
    [21, 55, 133, 0, 255],
  );
  await checkGoal("Enemies: 6 · Exit hidden");
  // Pick up range with timed bombs, then break into the far half.
  await play("rdubddddrr.buurrrrrurblrrlurrdddbuurrddlbluu");
  await checkGoal("Enemies: 4 · Exit hidden");
  assert.equal(await page.locator("#tools").textContent(), "Range 2 · Bombs 1");
  await play("r..lblllddddldbu.ul.uurrrbrrrrrdrburrrrrlbruurrrrrrrrbdddrdl");
  const radarStart = () =>
    page.locator("canvas").evaluate((c) => {
      const pixels = c.getContext("2d").getImageData(76, 330, 232, 1).data;
      for (let i = 0; i < 232; i++) if (pixels[i * 4] === 69) return i;
      return -1;
    });
  assert.equal(await radarStart(), 104);
  await play("rrbdd");
  await checkGoal("Enemies: 1 · Exit hidden");
  await play("rrur..");
  await checkGoal("Exit open!");
  if (process.env.TEST_ALARM) {
    await play("bddddll.");
    await checkGoal("Exit hit! Reinforcements incoming");
    await play("..");
    await checkGoal("Enemies: 6 · Exit locked");
    assert.deepEqual(errors, []);
    console.log("Exit wave passed");
    break run;
  }
  await play("u");
  assert.equal(await radarStart(), 0);
  await checkGoal("Bonus · Invincible · 8 left");
  await page.clock.runFor(20000);
  await checkGoal("Enemies: 6 · Exit hidden");
  await play("rrddblluu.....rrddrblluu");
  assert.match(await page.locator("#tools").textContent(), /Remote/);
  assert.equal(await page.locator("#fire").isEnabled(), true);
  await page.locator("#fire").tap();
  await page.clock.runFor(400);
  assert.equal(await page.locator("#fire").isEnabled(), false);
  assert.equal(await page.locator("#lives").textContent(), "♥♥♥");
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
    [15, 13, 11, 15],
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
