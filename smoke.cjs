const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || undefined,
  });
  try {
    for (const width of [360, 1280]) {
      const p = await browser.newPage({ viewport: { width, height: 850 } });
      p.setDefaultTimeout(2500);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      await p.goto(process.env.URL || "http://127.0.0.1:4173");
      if (process.env.SNAP)
        await p.screenshot({ path: "../" + width + ".png", fullPage: true });
      async function click(s) {
        await p.locator(s).first().click();
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
      }
      const choose = () => click(".choice");
      const next = () => click(".primary");
      await next();
      await choose();
      await choose();
      await choose();
      await next();
      for (let i = 0; i < 3; i++) {
        await choose();
        await choose();
      }
      await next();
      await choose();
      await click("#jump");
      await click("#end");
      await next();
      await choose();
      await choose();
      assert.equal(await p.locator(".dots i").count(), 100);
      await next();
      await choose();
      await click("#buy");
      await choose();
      await click("#end");
      await next();
      assert.equal(await p.locator("#notes .note").count(), 5);
      await p.reload();
      assert.equal(await p.locator("#journal b").innerText(), "5");
      for (const [random, expected] of [
        [0, "1.875"],
        [0.99, "260"],
      ]) {
        await p.evaluate((r) => (Math.random = () => r), random);
        await next();
        await choose();
        await choose();
        for (let n = 0; n < 5; n++) await click(".choice:nth-child(2)");
        assert.ok(
          (await p.locator("article p").first().innerText()).includes(
            "最终留下 " + expected + " 万",
          ),
        );
        await click("#logo");
        assert.equal(await p.locator("#journal b").innerText(), "5");
      }
      assert.deepEqual(errors, []);
      console.log(width, "passed");
      await p.close();
    }
  } finally {
    await browser.close();
  }
})();
