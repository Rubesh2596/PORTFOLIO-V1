import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath:
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
});
try {
  for (let width of [1360, 390]) {
    const page = await browser.newPage({
      viewport: { width, height: 850 },
      reducedMotion: "no-preference",
    });
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("http://127.0.0.1:4317/");
    await page.waitForSelector(".outer");
    await page.waitForTimeout(1500);
    await page.screenshot({ path: "motion" + width + ".jpg" });
    const angle = () =>
      page.evaluate(
        () => getComputedStyle(document.querySelector(".outer")).rotate,
      );
    const a = await angle();
    await page.waitForFunction(() =>
      document.querySelector(".tag").textContent.includes("React"),
    );
    await page.waitForFunction(previous => getComputedStyle(document.querySelector(".outer")).rotate !== previous, a);
    for (const id of [
      "work",
      "experience",
      "skills",
      "about",
      "contact",
      "work",
      "home",
    ]) {
      await page.evaluate(
        (k) =>
          document.getElementById(k).scrollIntoView({ behavior: "instant" }),
        id,
      );
      await page.waitForFunction(
        (k) =>
          document
            .getElementById(k)
            .getAnimations({ subtree: true })
            .some((a) => k === "skills" || !a.animationName),
        id,
      );
    }
    await page.click(".motion-toggle");
    assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
    await page.click(".motion-toggle");
    await page.waitForFunction(() => document.getAnimations().length > 3);
    assert.deepEqual(errors, []);
    console.log(width, "motion passed");
  }
} finally {
  await browser.close();
}

