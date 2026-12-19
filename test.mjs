import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath:
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
});
try {
  const p = await b.newPage({ reducedMotion: "reduce" }),
    errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(4000);
  for (let width of [1360, 390]) {
    await p.setViewportSize({ width, height: width === 390 ? 844 : 850 });
    await p.goto("http://127.0.0.1:4317/");
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(350);
    assert.equal(await p.locator("main section").count(), 7);
    await p.screenshot({ path: width === 390 ? "mobile.jpg" : "desktop.jpg" });
    await p.click("#mode");
    await p.waitForSelector(".points");
    await p.click("#mode");
    await p.click(".primary");
    await p.waitForSelector('nav a[href="#work"][aria-current]', {
      state: "attached",
    });
    await p.screenshot({ path: "work" + width + ".jpg" });
    await p.click('button[aria-label="Next project"]');
    await p.click(".switches button:last-child");
    assert.match(await p.locator(".mock").innerText(), /Leave requests/);
    await p.click('button[aria-label="Previous project"]');
    for (let i = 0; i < 6; i++) {
      await p.locator("summary").nth(i).click();
      assert(
        await p
          .locator("details")
          .nth(i)
          .evaluate((d) => d.open),
      );
      if (i === 4) {
        const video = p.locator(".focus-demo video");
        await video.evaluate((v) => v.play());
        await p.waitForFunction(
          () => document.querySelector(".focus-demo video")?.currentTime > 0.25,
        );
        assert.ok(
          await video.evaluate(
            (v) => v.videoWidth === 960 && v.videoHeight === 540,
          ),
        );
      }
      await p.click(".switches button:last-child");
      if (i === 4) assert.equal(await p.locator(".focus-demo li").count(), 4);
      assert.equal(
        await p
          .locator(".switches button:last-child")
          .getAttribute("aria-pressed"),
        "true",
      );
    }
    assert.equal(await p.locator("details[open]").count(), 1);
    await p.click('button[aria-label="Next project"]');
    assert.equal(
      await p
        .locator("details")
        .first()
        .evaluate((d) => d.open),
      true,
    );
    await p.click('button[aria-label="Previous project"]');
    await p.waitForSelector(".game-demo .launch-game");
    for (let name of [
      "experience",
      "skills",
      "github",
      "about",
      "contact",
      "home",
    ]) {
      if (width === 390) await p.click(".menu");
      await p.click('nav a[href="#' + name + '"]');
      await p.waitForFunction(
        (n) =>
          Math.abs(
            document.getElementById(n).getBoundingClientRect().top -
              document.querySelector("header").offsetHeight,
          ) < 2,
        name,
      );
    }
    assert(
      await p.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          [...document.querySelectorAll("section")].every(
            (s) =>
              s.offsetWidth === innerWidth &&
              s.offsetHeight >=
                innerHeight - document.querySelector("header").offsetHeight,
          ),
      ),
    );
    await p.mouse.move(180, 400);
    await p.mouse.wheel(0, 900);
    await p.waitForSelector('nav a[href="#work"][aria-current]', {
      state: "attached",
    });
    console.log("Full-width panels and scrolling passed", width);
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
