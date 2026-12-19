import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ reducedMotion: "reduce" });
  const url = "https://rubesh2596.github.io/PORTFOLIO-V1/";
  const events = [],
    errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(15000);
  if (!process.argv[2])
    await p.context().route(url + "**", async (r) => {
      const path =
        new URL(r.request().url()).pathname.slice("/PORTFOLIO-V1/".length) ||
        "index.html";
      await r.fulfill({ path: "docs/" + path });
    });
  await p.route("https://abacus.jasoncameron.dev/hit/**", (r) => {
    events.push(r.request().url().split("/").pop());
    return r.fulfill({
      json: { value: 1 },
      headers: { "Access-Control-Allow-Origin": "*" },
    });
  });
  await p.goto(url + "?demo=6");
  await p.locator(".resume").click();
  await p.locator("summary").last().click();
  await p.waitForSelector(".launch-game");
  await p.waitForFunction(
    () => document.querySelector(".game-demo img")?.naturalWidth > 0,
  );
  const popup = p.waitForEvent("popup");
  await p.click(".launch-game");
  const game = await popup;
  await game
    .getByRole("button", { name: "Single player", exact: true })
    .waitFor();
  await game.close();
  await p.click("#metrics-choice");
  await p.locator("summary").first().click();
  await p.waitForTimeout(300);
  console.log(events);
  assert.deepEqual(events.sort(), [
    "breakwater",
    "browsers",
    "game-launch",
    "resume-download",
    "visits",
  ]);
  await p.goto(url + "analytics.html");
  await p.waitForSelector("button:enabled");
  const counts = await p.locator("b").allTextContents();
  console.log(counts, errors);
  assert.equal(counts.length, 10);
  assert.ok(counts.every((n) => /^\d+$/.test(n)));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}

