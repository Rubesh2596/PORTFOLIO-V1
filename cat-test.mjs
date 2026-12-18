import { preview } from "vite";
const server = process.argv[2]
  ? null
  : await preview({ preview: { host: "127.0.0.1", port: 4192 } });
const url = process.argv[2] || server.resolvedUrls.local[0];

import { chromium } from "playwright-core";
import assert from "node:assert/strict";
try {
  await Promise.all(
    [
      "C:/Program Files/Google/Chrome/Application/chrome.exe",
      "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    ].map(async (executablePath) => {
      const browser = await chromium.launch({ executablePath });
      try {
        await Promise.all(
          ["reduce", "no-preference"].map(async (reducedMotion) => {
            const p = await browser.newPage({
              viewport: {
                width: reducedMotion === "reduce" ? 1360 : 390,
                height: 850,
              },
              reducedMotion,
            });
            p.setDefaultTimeout(20000);
            const errors = [];
            p.on("pageerror", (e) => errors.push(e.message));
            await p.goto(url);
            const pet = p.locator("#mochi"),
              toggle = p.locator(".cat-option");
            if (reducedMotion === "reduce") {
              await toggle.click();
              await p.reload();
            }
            await pet.waitFor();
            const a = await pet.boundingBox();
            await p.waitForTimeout(1500);
            const b = await pet.boundingBox();
            assert.ok(Math.abs(b.x - a.x) > 18);
            for (const section of ["work", "contact", "home"]) {
              await p.evaluate(
                (id) =>
                  document
                    .getElementById(id)
                    .scrollIntoView({ behavior: "instant" }),
                section,
              );
              await p.waitForTimeout(600);
              const r = await pet.boundingBox();
              assert.ok(
                section === "home" ? r.y >= 850 : r.y + r.height <= 0,
                JSON.stringify({ section, r }),
              );
              await p.waitForFunction(
                () =>
                  document.querySelector("#mochi").dataset.perch ===
                  "returning",
              );
              const samples = await pet.evaluate(async (el) => {
                const rows = [];
                while (el.dataset.perch === "returning") {
                  const r = el.getBoundingClientRect();
                  rows.push([r.x, r.y, el.dataset.pose]);
                  await new Promise(requestAnimationFrame);
                }
                return rows;
              });
              assert.ok(samples.length > 5);
              assert.ok(new Set(samples.map((a) => a[2])).size >= 4);
              const end = await pet.boundingBox();
              assert.ok(end.y >= 0 && end.y + end.height <= 851);
              assert.ok(
                section === "home"
                  ? samples[0][1] > end.y
                  : samples[0][1] < end.y,
              );
              await p.waitForTimeout(1200);
              assert.equal(await pet.getAttribute("data-state"), "sit");
            }
            await toggle.click();
            await pet.waitFor({ state: "hidden" });
            await toggle.click();
            await pet.waitFor();
            assert.deepEqual(errors, []);
            console.log(executablePath, reducedMotion, "passed");
          }),
        );
      } finally {
        await browser.close();
      }
    }),
  );
} finally {
  await server?.close();
}
