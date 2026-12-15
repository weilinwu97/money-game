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
      const skip = (ms) =>
        p.evaluate(async (ms) => {
          window.now += ms;
          await new Promise(requestAnimationFrame);
        }, ms);
      await p.evaluate(() => {
        window.now = performance.now();
        performance.now = () => window.now;
        Math.random = () => 0.99;
      });
      async function checkReading() {
        const reading = p.locator("#chapter-note p");
        assert.equal(await reading.isVisible(), true);
        const text = await reading.innerText();
        assert.match(text, /攀比.*财富目标.*自由、声誉和幸福.*足够/);
        assert.doesNotMatch(text, /挖|黄金|背包|矿|？/);
      }
      const retry = async (roll) => {
        await p.evaluate((r) => {
          Math.random = () => r;
        }, roll);
        await click("#again");
        await p.evaluate(() => {
          Math.random = () => 0.99;
        });
      };
      await click("#dig");
      const sun = () => p.locator("#sun").getAttribute("transform");
      const start = await sun();
      assert.equal(await p.locator("#timer, #eta, #daylight").count(), 0);
      await click("#pause");
      await skip(36000);
      assert.equal(await sun(), start);
      await click("#pause");
      await skip(30001);
      await skip(800);
      assert.equal(await p.locator("#fear").getAttribute("opacity"), "1");
      assert.equal(
        await p.locator(".eyes").first().getAttribute("opacity"),
        "1",
      );
      await skip(900);
      assert.equal(await p.locator("#load").innerText(), "0 kg");
      assert.equal(await p.locator("#valley > #bag").count(), 1);
      await skip(2000);
      assert.match(await p.locator("#result").innerText(), /遗失 5 kg/);
      assert.equal(await p.locator("#journal b").innerText(), "0");
      await checkReading();
      await retry(0);
      await click("#dig");
      await skip(24000);
      assert.notEqual(await sun(), start);
      assert.doesNotMatch(
        await p.locator("#playfield").innerText(),
        /秒|快出发|来不及|赶不上/,
      );
      await click("#leave");
      await skip(6000);
      await skip(3500);
      assert.match(await p.locator("#result").innerText(), /带回 0 kg/);
      await retry(0.999);
      await click("#dig");
      await skip(24000);
      await click("#leave");
      await skip(6000);
      assert.match(await p.locator("#result").innerText(), /带回 5 kg/);
      await retry(7 / 12);
      await click("#dig");
      await click("#leave");
      await skip(1500);
      const turnAt = await p.locator("#miner").getAttribute("transform");
      const sunsetAt = await sun();
      await click("#leave");
      await skip(1500);
      await click("#leave");
      const baselineSun = await sun();
      await click("#fast");
      await click("#pause");
      await skip(5000);
      assert.equal(await sun(), baselineSun);
      await click("#pause");
      await skip(500);
      assert.equal(await p.locator("#miner").getAttribute("transform"), turnAt);
      await click("#leave");
      await skip(500);
      assert.equal(await p.locator("#fast").isVisible(), false);
      await click("#leave");
      assert.equal(await p.locator("#fast").innerText(), "快进 ×3");
      await click("#fast");
      await skip(500);
      await click("#fast");
      assert.equal(await p.locator("#leave").innerText(), "返回金矿");
      await click("#leave");
      await skip(750);
      assert.notEqual(
        await p.locator("#miner").getAttribute("transform"),
        turnAt,
      );
      assert.match(await p.locator("#hint").innerText(), /返回金矿/);
      await skip(750);
      assert.equal(await p.locator("#dig").innerText(), "挖黄金");
      assert.equal(await p.locator("#load").innerText(), "5 kg");
      await click("#dig");
      await click("#leave");
      await skip(8300);
      assert.match(await p.locator("#result").innerText(), /带回 10 kg/);
      await checkReading();
      await retry(7 / 12);
      await click("#dig");
      await skip(26000);
      await click("#leave");
      await skip(3000);
      await click("#leave");
      await skip(1000);
      await skip(3500);
      assert.match(await p.locator("#result").innerText(), /带回 0 kg/);
      await retry(7 / 12);
      await click("#dig");
      await click("#leave");
      await click("#fast");
      await skip(500);
      assert.equal(await sun(), sunsetAt);
      assert.equal(await p.locator("#miner").getAttribute("transform"), turnAt);
      await skip(1600);
      assert.match(await p.locator("#result").innerText(), /带回 5 kg/);
      await retry(7 / 12);
      await click("#dig");
      await skip(23900);
      await click("#leave");
      await click("#fast");
      await skip(2100);
      assert.match(await p.locator("#result").innerText(), /带回 5 kg/);
      await retry(7 / 12);
      await click("#dig");
      await skip(1000);
      await click("#dig");
      await skip(21000);
      await click("#leave");
      await skip(1000);
      await click("#dig");
      await skip(9000);
      assert.match(await p.locator("#result").innerText(), /丢弃 5 kg/);
      assert.match(await p.locator("#result").innerText(), /带回 5 kg/);
      await checkReading();
      await click("#result .primary");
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
      assert.deepEqual(errors, []);
      console.log(width, "passed");
      await p.close();
    }
  } finally {
    await browser.close();
  }
})();
