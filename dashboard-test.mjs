import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1360, 390]) {
    const p = await b.newPage({
      viewport: { width, height: 850 },
      reducedMotion: "no-preference",
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(14000);
    if (width === 390)
      await p.route("https://api.github.com/**", (r) => r.abort());
    await p.goto("http://127.0.0.1:4317/#github");
    await p.waitForFunction(() =>
      /Live|unavailable/.test(
        document.querySelector("#github output").textContent,
      ),
    );
    console.log(
      width,
      await p.locator("#github output").innerText(),
      await p.locator(".git-count").innerText(),
    );
    assert.equal(await p.locator(".git-list a").count(), 5);
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    const menu = p.locator('[aria-controls="mochi-menu"]');
    await menu.click();
    await p.selectOption("#coat", "Ginger");
    await p.selectOption("#pet-size", "Small");
    await p.screenshot({ path: "github" + width + ".jpg" });
    await p.click('[data-game="feed"]');
    await p.waitForSelector('#mochi[data-state="feed"]');
    await p.waitForSelector(".pet-toy", { state: "hidden" });
    await menu.click();
    await p.click('[data-game="ball"]');
    await p.waitForSelector('#mochi[data-state="chase"]');
    const x = (await p.locator("#mochi").boundingBox()).x;
    await p.waitForTimeout(850);
    assert.ok(Math.abs((await p.locator("#mochi").boundingBox()).x - x) > 10);
    await menu.click();
    await p.click('[data-game="pet"]');
    await p.waitForSelector("#mochi.happy");
    await p.reload();
    await p.waitForSelector("#mochi");
    assert.equal(await p.inputValue("#coat"), "Ginger");
    assert.equal(await p.inputValue("#pet-size"), "Small");
    assert.deepEqual(errors, []);
    console.log(width, "passed");
    await p.close();
  }
} finally {
  await b.close();
}
