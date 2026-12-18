import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath:
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
});
try {
  const p = await b.newPage({ reducedMotion: "no-preference" }),
    errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto("http://127.0.0.1:4317/");
  await p.waitForSelector(".pointer-trail", { state: "attached" });
  const ink = () =>
    p.evaluate(() =>
      document
        .querySelector(".pointer-trail")
        .getContext("2d")
        .getImageData(0, 0, innerWidth, innerHeight)
        .data.some((v) => v),
    );
  await p.mouse.move(100, 250);
  await p.mouse.move(600, 370, { steps: 18 });
  await p.waitForTimeout(35);
  assert(await ink());
  await p.waitForTimeout(650);
  assert(!(await ink()));
  await p.mouse.click(60, 300);
  await p.waitForTimeout(60);
  assert(await ink());
  await p.evaluate(() =>
    document.querySelector("#work").scrollIntoView({ behavior: "instant" }),
  );
  const rect = await p.locator(".scene").boundingBox();
  await p.mouse.move(rect.x + 80, rect.y + 110);
  assert(
    await p
      .locator(".scene")
      .evaluate((e) => parseFloat(e.style.getPropertyValue("--ry")) < 0),
  );
  await p.mouse.move(rect.x + rect.width - 80, rect.y + 110);
  assert(
    await p
      .locator(".scene")
      .evaluate((e) => parseFloat(e.style.getPropertyValue("--ry")) > 0),
  );
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.mouse.move(300, 500, { steps: 6 });
  await p.waitForTimeout(100);
  assert(!(await ink()));
  assert.deepEqual(errors, []);
  console.log("Trail, fade, click, tilt and reduced motion passed");
} finally {
  await b.close();
}
