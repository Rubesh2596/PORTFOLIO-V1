import { chromium } from "playwright-core";
import assert from "node:assert/strict";
for (const channel of ["chrome", "msedge"]) {
  const browser = await chromium.launch({ channel });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("http://127.0.0.1:4317/");
    const toggle = page.locator(".theme-switch");
    await toggle.click();
    await page.reload();
    await page.waitForSelector('html[data-theme="day"] .theme-switch');
    for (const width of [1360, 1024, 850, 721, 390, 320]) {
      await page.setViewportSize({ width, height: 840 });
      await page.waitForTimeout(100);
      assert.ok(
        await page.evaluate(
          () =>
            document.querySelector(".bar").scrollWidth <= innerWidth &&
            document.documentElement.scrollWidth <= innerWidth,
        ),
        String(width),
      );
      if (width === 390 || width === 1360) {
        for (const id of [
          "home",
          "work",
          "experience",
          "skills",
          "github",
          "about",
          "contact",
        ]) {
          await page.evaluate(
            (id) =>
              document
                .getElementById(id)
                .scrollIntoView({ behavior: "instant" }),
            id,
          );
          if (id === "github") {
            await page.waitForSelector(".git-list a");
            assert.ok(
              (
                await page
                  .locator(".git-list a span:first-child")
                  .first()
                  .boundingBox()
              ).width > 100,
            );
          }
          if (channel === "chrome" && width === 390)
            await page.screenshot({ path: "day-" + id + ".jpg" });
          await toggle.click();
          assert.equal(
            await page.locator("html").getAttribute("data-theme"),
            "night",
          );
          await toggle.click();
        }
      }
    }
    await toggle.click();
    await page.reload();
    await page.waitForSelector('html[data-theme="night"] .theme-switch');
    assert.deepEqual(errors, []);
    console.log(channel, "theme checks passed");
  } finally {
    await browser.close();
  }
}
