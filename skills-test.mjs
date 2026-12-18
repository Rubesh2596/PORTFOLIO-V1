import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath:
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
});
try {
  for (let width of [1360, 390]) {
    const p = await b.newPage({
      viewport: { width, height: width === 390 ? 844 : 850 },
      reducedMotion: width === 390 ? "reduce" : "no-preference",
    });
    p.setDefaultTimeout(4000);
    await p.goto("http://127.0.0.1:4317/#skills");
    await p.waitForSelector("#skills.revealed");
    await p.waitForTimeout(2350);
    const tile = p.locator(".tech").first(),
      box = await tile.boundingBox();
    await p.mouse.move(box.x + box.width * 0.76, box.y + box.height * 0.5);
    await p.waitForTimeout(450);
    const offset = () =>
      tile.evaluate((el) => parseFloat(el.style.getPropertyValue("--dx")) || 0);
    assert.equal((await offset()) > 0, width === 1360);
    if (width === 1360) {
      assert(
        await tile.evaluate(
          (el) =>
            parseFloat(getComputedStyle(el.querySelector("svg")).translate) > 0,
        ),
      );
      await p.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.5);
      await p.waitForTimeout(120);
      assert((await offset()) < 0);
      await p.mouse.move(0, 0);
      await p.waitForTimeout(500);
      assert.equal(await offset(), 0);
    }

    await p.screenshot({ path: "skills" + width + ".jpg" });
    assert.equal(await p.locator(".tech svg").count(), 45);
    assert(
      await p.evaluate(() =>
        [...document.querySelectorAll(".tech svg")].every(
          (s) => s.getBBox().width > 0,
        ),
      ),
    );
    assert.equal(
      await p.evaluate(
        () =>
          document.querySelectorAll(".tech span").length === 45 &&
          [...document.querySelectorAll(".tech span")].every(
            (s) => s.getAnimations().length > 0,
          ),
      ),
      width !== 390,
    );
    for (let filter of await p.locator(".categories button").all()) {
      await filter.click();
      await p.locator(".tech").first().click();
      assert.equal(
        await p.locator(".skill-info span").textContent(),
        await p.locator(".tech").first().textContent(),
      );
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    console.log("Skills passed", width);
  }
} finally {
  await b.close();
}
