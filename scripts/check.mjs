import { chromium } from "playwright-core";
import { preview } from "vite";
const host = await preview({
  preview: { host: "127.0.0.1", port: 4188, strictPort: true },
});
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const errors = [];
  for (const width of [375, 768, 1440]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: "reduce",
    });
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("http://127.0.0.1:4188" + host.config.base);
    await page.waitForSelector("h1");
    await page.evaluate(() => document.fonts.ready);
    for (const theme of ["dark", "light"]) {
      if (theme === "light")
        await page
          .locator('[data-theme-button],button:text-is("Shrine")')
          .first()
          .click();
      await page.waitForTimeout(100);
      const ok = await page.evaluate(
        (t) =>
          document.documentElement.scrollWidth <= innerWidth &&
          (document.documentElement.dataset.theme || "dark") === t,
        theme,
      );
      if (!ok) errors.push(width + theme);
      await page.screenshot({
        path: "/tmp/" + width + theme + ".png",
        fullPage: true,
      });
    }
    await page.close();
  }
  if (errors.length) throw Error(errors.join(","));
  console.log("Both themes passed at 375, 768, 1440");
} finally {
  await browser.close();
  host.httpServer.close();
}
