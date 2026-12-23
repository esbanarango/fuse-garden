import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
try {
  const page = await browser.newPage({ hasTouch: true });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const sockets = [];
  page.on("websocket", (socket) => sockets.push(socket.url()));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await page.goto(process.env.GAME_URL || "http://localhost:3000/");
  const expectText = (id, value) =>
    page.waitForFunction(
      ([id, v]) => document.getElementById(id)?.textContent === v,
      [id, value],
      { timeout: 5000 },
    );
  await expectText("level", "01");
  await page.locator("#start").click();
  await expectText("goal", "Buds left · 1");
  const press = async (key) => {
    await page.keyboard.press(key);
    await page.waitForTimeout(210);
  };
  await press("Space");
  await press("ArrowRight");
  await press("ArrowDown");
  await expectText("goal", "Gate open!");
  await page.waitForTimeout(450);
  await press("ArrowDown");
  await press("ArrowLeft");
  await expectText("level", "02");
  await press("p");
  await expectText("goal", "Paused");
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
