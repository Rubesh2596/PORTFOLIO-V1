import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath:
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
});
try {
  for (let width of [1360, 390]) {
    const p = await b.newPage({
      viewport: { width, height: 850 },
      hasTouch: width === 390,
    });
    p.setDefaultTimeout(5000);
    await p.goto("http://127.0.0.1:4317/");
    await p.waitForSelector(".cursor-launch");
    const click = async (l) => (width === 390 ? l.tap() : l.click());
    const launch = p.locator(".cursor-launch");
    for (const name of [
      "Ember",
      "Pixel",
      "Orbit",
      "Spark",
      "Rocket",
      "System",
      "Orbit",
    ]) {
      await click(launch);
      await click(p.getByRole("button", { name, exact: true }));
      assert.equal(await p.locator("html").getAttribute("data-cursor"), name);
      if (width === 1360)
        for (const selector of [
          "h1",
          "nav a",
          "#work summary",
          "#skills .tech",
          "#copy",
        ]) {
          assert.equal(
            await p
              .locator(selector)
              .first()
              .evaluate((el) =>
                getComputedStyle(el).cursor.includes("data:image/svg+xml"),
              ),
            name !== "System",
          );
        }
    }
    await p.reload();
    await p.waitForSelector("html[data-cursor=Orbit]");
    await click(launch);
    await p.waitForTimeout(1450);
    await p.screenshot({ path: "cursor" + width + ".jpg" });
    await p.keyboard.press("Escape");
    assert(await p.locator("#cursor-options").isHidden());
    if (width === 1360) {
      await p.mouse.move(350, 370);
      assert(
        await p
          .locator(".cursor-halo")
          .evaluate((el) => getComputedStyle(el).display === "block"),
      );
    } else assert(await p.locator(".cursor-halo").isHidden());
    console.log("Cursor checks passed", width);
  }
} finally {
  await b.close();
}
