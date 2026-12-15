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
      async function reach(fund = 0) {
        await next();
        await click("#fund" + fund);
        await click("#start");
        await click("#go");
        await click("#plan");
        await click("#wish0");
        await click("#out");
        assert.equal(await p.locator(".plot polyline").count(), 2);
      }
      await reach();
      await click("#out");
      assert.equal(await p.locator("output").innerText(), "+$800");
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
      await p.evaluate(() => (Math.random = () => 0.3));
      await reach();
      await click("#go");
      await click("#lock");
      await p.locator("#mix").press("End");
      await click("#apply");
      await click("#go");
      assert.match(await p.locator("h2").innerText(), /已留出 .*800/);
      assert.match(await p.locator("output").innerText(), /−/);
      await click("#rewind");
      await click("#out");
      assert.equal(await p.locator("output").innerText(), "+$800");
      await click("#logo");
      await reach(1);
      assert.match(await p.locator("article").innerText(), /8,000/);
      await click("#go");
      await click("summary");
      await p.locator("#add").press("End");
      await click("#apply");
      await click("#adjust");
      assert.equal(await p.locator("#add").count(), 0);
      await click("#back");
      await click("#out");
      await click("#rewind");
      await click("#out");
      assert.equal(await p.locator("output").innerText(), "+$1,600");
      await p.reload();
      await next();
      await p.fill("#cash", "0");
      await click("#start");
      assert.equal(await p.locator("#cash:invalid").count(), 1);
      await p.fill("#cash", "500");
      await p.locator("#size").press("End");
      await click("#start");
      await click("#out");
      await click("#wish0");
      await click("#out");
      assert.equal(await p.locator("output").innerText(), "+$50");
      assert.deepEqual(errors, []);
      console.log(width, "passed");
      await p.close();
    }
  } finally {
    await browser.close();
  }
})();
