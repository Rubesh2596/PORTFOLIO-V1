import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({ viewport: { width: 1180, height: 740 } });
  p.setDefaultTimeout(14000);
  const errors = [];
  p.on("pageerror", (e) => {
    console.log(e.message);
    errors.push(e.message);
  });
  await p.goto(
    (process.argv[2] || "http://127.0.0.1:4317/") + "breakwater/index.html",
  );
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  await click("Training ground");
  await click("Ready up");
  await p.waitForSelector("section");
  await p.waitForTimeout(2200);
  console.log(await p.locator("header").innerText());
  if (!process.argv[2])
    await p.screenshot({ path: "public/breakwater/preview.jpeg", quality: 93 });
  await p.mouse.down();
  await p.waitForFunction(
    () => Number(document.querySelector("strong")?.textContent) < 30,
  );
  await p.mouse.up();
  await p.keyboard.press("Escape");
  await click("Leave match");
  await click("Single player");
  await click("Ready up");
  await p.waitForFunction(() =>
    document.querySelector("footer")?.textContent.match(/AR (?!50)/),
  );
  console.log("Solo damage", await p.locator("footer").innerText());
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
