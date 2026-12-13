import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome", headless: true });
const url = process.env.TEST_URL ?? "http://127.0.0.1:5173/";
const errors = [];
try {
  for (const width of [320, 375, 768, 1440]) {
    const p = await b.newPage({
      viewport: { width, height: 860 },
      reducedMotion: width === 1440 ? "no-preference" : "reduce",
      hasTouch: width === 375,
    });
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(4000);
    const click = async (s) => p.locator(s).first().click();
    await p.goto(url);
    await p.waitForSelector(".fight");
    await click(".options button");
    await click("[data-theme-button]");
    await p.waitForSelector('[data-theme="light"]');
    await p.waitForTimeout(550);
    await click(".commands .primary");
    await p.keyboard.down("d");
    await p.waitForTimeout(1450);
    await p.keyboard.up("d");
    await p.keyboard.down("j");
    await p.waitForTimeout(950);
    await p.keyboard.up("j");
    assert.ok(
      Number(
        await p
          .locator('[aria-label="Boss health"]')
          .getAttribute("aria-valuenow"),
      ) < 1000,
    );
    await p.keyboard.press("Escape");
    await p.getByText("Paused", { exact: true }).waitFor();
    await click("nav button:nth-child(2)");
    await click(".classes button:nth-child(2)");
    await click(".branches button:last-child");
    await click('#stage2 button:text-is("ML")');
    assert.equal(await p.locator(".quest").count(), 1);
    await click(".quest");
    await p.waitForSelector("dialog[open] .flow");
    await p.waitForTimeout(350);
    await p.screenshot({ path: "/tmp/modal" + width + ".png" });
    await p.keyboard.press("Escape");
    await click('[data-cell="3"]');
    await p.keyboard.press("ArrowDown");
    await p.keyboard.press("Space");
    assert.equal(
      await p.locator('[data-cell="17"]').getAttribute("aria-pressed"),
      "true",
    );
    await click(".trial .primary");
    await p.waitForSelector('.scores button:has-text("Cost 21")', {
      timeout: 6000,
    });
    await click(".shelf button");
    await p.locator('.note strong:text-is("Atomic Habits")').waitFor();
    await click(".save>button");
    await click('.save button:has-text("Send a message")');
    await click('button:has-text("Copy email")');
    await p.locator(".save [role=status]:not(:empty)").waitFor();
    for (const state of ["worst", "empty", "one", "1000"]) {
      await p.goto(url + "?data=" + state + "#stage2");
      await p.waitForSelector(".quests");
      assert.equal(
        await p.locator(".quest").count(),
        { worst: 4, empty: 0, one: 1, 1000: 12 }[state],
      );
      if (state === "worst")
        await p.evaluate(
          () => (document.documentElement.style.fontSize = "200%"),
        );
      await p.evaluate(() => document.fonts.ready);
      if (
        !(await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ))
      )
        console.log(
          "overflow",
          width,
          state,
          await p.evaluate(() =>
            [...document.querySelectorAll("body *")]
              .filter((x) => x.getBoundingClientRect().right > innerWidth + 1)
              .slice(0, 12)
              .map((x) => x.className || x.tagName),
          ),
        );
    }
    console.log(width, "journey passed");
    await p.close();
  }
  const p = await b.newPage();
  await p.route("**/sprites/**", (r) => r.abort());
  await p.goto(url);
  await p.waitForTimeout(900);
  await p.screenshot({ path: "/tmp/absence.png" });
  assert.ok(
    await p.evaluate(
      () =>
        document
          .querySelector(".fight")
          .getContext("2d")
          .getImageData(0, 0, 640, 360)
          .data.filter((v) => v).length > 10000,
    ),
  );
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
