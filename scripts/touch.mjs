import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { preview } from "vite";

const live = process.env.TEST_URL;
const host = live
  ? null
  : await preview({
      preview: { host: "127.0.0.1", port: 4191, strictPort: true },
    });
const url = live ?? "http://127.0.0.1:4191" + host.config.base;
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
try {
  for (const [width, height] of [
    [375, 667],
    [390, 844],
    [844, 390],
    [768, 1024],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: true,
      isMobile: true,
      reducedMotion: width === 390 ? "no-preference" : "reduce",
    });
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(5000);
    // Observe the virtual foot position without adding hooks to production code.
    await page.addInitScript(() => {
      const proto = CanvasRenderingContext2D.prototype,
        draw = proto.drawImage;
      proto.drawImage = function (image, ...args) {
        if (
          image.src?.endsWith("/hero-sheet.png") &&
          this.canvas.matches(".fight")
        )
          window.heroX = this.getTransform().e;
        return draw.call(this, image, ...args);
      };
    });
    await page.goto(url);
    await page.waitForFunction(() => window.heroX === 153);
    const cdp = await page.context().newCDPSession(page);
    const send = (type, ...touchPoints) =>
      cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
    const control = (a) => page.locator('.touch [aria-label="' + a + '"]');
    async function point(a, id) {
      const box = await control(a).boundingBox();
      assert.ok(
        box && box.y + box.height <= height + 1,
        a + " outside " + width + "×" + height,
      );
      return { id, x: box.x + box.width / 2, y: box.y + box.height / 2 };
    }
    if (width === 375) await page.locator("[data-theme-button]").tap();
    await page.locator(".commands .primary").tap();
    await page.locator(".alert").waitFor();
    await page.waitForTimeout(150);
    const right = await point("right", 1),
      left = await point("left", 1),
      slash = await point("slash", 2);
    const x = () => page.evaluate(() => window.heroX);
    const hp = () =>
      page
        .locator('[aria-label="Boss health"]')
        .getAttribute("aria-valuenow")
        .then(Number);
    const menu = (locator) =>
      locator.evaluate((el) =>
        el.dispatchEvent(
          new MouseEvent("contextmenu", { bubbles: true, cancelable: true }),
        ),
      );
    assert.equal(await menu(control("right")), false);
    assert.equal(await menu(page.locator(".tree p").first()), true);
    assert.equal(
      await control("right").evaluate((el) => getComputedStyle(el).userSelect),
      "none",
    );
    assert.notEqual(
      await page
        .locator(".tree p")
        .first()
        .evaluate((el) => getComputedStyle(el).userSelect),
      "none",
    );
    await send("touchStart", right);
    await page.waitForFunction(() => window.heroX >= 192);
    await send("touchMove", { ...right, y: right.y - 52 });
    await page.waitForFunction(() => window.heroX >= 237);
    await send("touchEnd");
    await page.waitForTimeout(60);
    const stopped = await x();
    await page.waitForTimeout(130);
    assert.equal(await x(), stopped);
    await send("touchStart", left);
    await page.waitForFunction((s) => window.heroX < s - 18, stopped);
    await send("touchCancel");
    await page.waitForTimeout(60);
    const cancelled = await x();
    await page.waitForTimeout(160);
    assert.equal(await x(), cancelled);
    await send("touchStart", right, slash);
    await page.waitForFunction(() => window.heroX >= 420);
    await page.waitForFunction(
      () =>
        Number(
          document
            .querySelector('[aria-label="Boss health"]')
            .getAttribute("aria-valuenow"),
        ) <= 972,
    );
    await send("touchEnd");
    assert.equal(await page.evaluate(() => getSelection().toString()), "");
    await page.waitForTimeout(600);
    const after = await hp();
    await page.waitForTimeout(550);
    assert.equal(await hp(), after);
    for (let i = 0; i < 6; i++) await control("slash").tap();
    assert.equal(await page.evaluate(() => getSelection().toString()), "");
    await send("touchStart", left);
    await page.waitForFunction(() => window.heroX < 395);
    await page.evaluate(() => window.dispatchEvent(new Event("blur")));
    await page.getByText("Paused", { exact: true }).waitFor();
    await send("touchEnd");
    await page.locator(".commands .primary").tap();
    await page.waitForTimeout(100);
    const resumed = await x();
    await page.waitForTimeout(150);
    assert.equal(await x(), resumed);
    await page.locator("#stage1").evaluate((el) => el.scrollIntoView());
    const scroll = await page.evaluate(() => scrollY);
    await send("touchStart", { id: 1, x: width / 2, y: height * 0.8 });
    for (let i = 1; i <= 6; i++)
      await send("touchMove", {
        id: 1,
        x: width / 2,
        y: height * (0.8 - 0.06 * i),
      });
    await send("touchEnd");
    await page.waitForFunction((y) => scrollY > y + 10, scroll);
    console.log(width, height, "touch passed");
    await page.close();
  }
  const desktop = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  desktop.on("pageerror", (e) => errors.push(e.message));
  await desktop.goto(url);
  await desktop.locator(".commands .primary").click();
  await desktop.keyboard.down("d");
  await desktop.waitForTimeout(1450);
  await desktop.keyboard.up("d");
  await desktop.locator(".fight").click();
  await desktop.waitForFunction(
    () =>
      Number(
        document
          .querySelector('[aria-label="Boss health"]')
          .getAttribute("aria-valuenow"),
      ) < 1000,
    null,
    { timeout: 3000 },
  );
  console.log("Keyboard approach and mouse slash passed");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  host?.httpServer.close();
}
