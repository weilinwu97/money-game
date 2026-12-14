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
      async function reach() {
        await next();
        await next();
        await click("#buy");
        await click("#confirm");
        for (let i = 0; i < 4; i++) await click("#hold");
        await choose();
        assert.match(await p.locator(".quote").innerText(), /100 位模拟投资者/);
      }
      await reach();
      await choose();
      assert.match(await p.locator(".quote").first().innerText(), /12,000/);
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
      await p.evaluate(() => (Math.random = () => 0));
      await reach();
      await click(".stack button:nth-child(2)");
      await click("#keep");
      for (let i = 0; i < 3; i++) await click("#hold");
      assert.match(await p.locator("article").innerText(), /15,250/);
      await click("#rewind");
      await choose();
      assert.match(await p.locator("article").innerText(), /上次结算 .*15,250/);
      assert.doesNotMatch(
        await p.evaluate(() => localStorage.getItem("money-v1")),
        /15,250|12,000/,
      );
      await click("#logo");
      await next();
      await p.fill("#target", "9000");
      await next();
      assert.ok(await p.locator("#target:invalid").count());
      await p.fill("#target", "11000");
      await next();
      await click("#buy");
      await p.locator("#allocation").press("End");
      await click("#confirm");
      await choose();
      await click(".stack button:nth-child(2)");
      await p.fill("#higher", "11500");
      await click("#raise .primary");
      await click("#hold");
      await click(".stack button:nth-child(3)");
      for (let i = 0; i < 5; i++) await click("#hold");
      assert.match(await p.locator("article").innerText(), /锁定资金 .*11,000/);
      assert.deepEqual(errors, []);
      console.log(width, "passed");
      await p.close();
    }
  } finally {
    await browser.close();
  }
})();
