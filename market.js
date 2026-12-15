// Each row is a pair of indexed portfolio values. Sample a complete path
// before any decisions so replaying a trade never changes market prices.
function marketPath() {
  const opening = [
    [100, 100],
    [103, 108],
    [102, 103],
    [107, 116],
    [110, 120],
    [116, 135],
    [122, 150],
    [119, 126],
    [128, 158],
    [135, 154],
    [140, 180],
  ];
  const tails = [
    [
      [146, 194],
      [144, 172],
      [150, 210],
      [155, 225],
      [158, 246],
      [150, 209],
      [162, 255],
      [168, 278],
    ],
    [
      [143, 190],
      [137, 145],
      [129, 106],
      [124, 85],
      [119, 76],
      [126, 103],
      [118, 81],
      [111, 65],
    ],
    [
      [132, 130],
      [140, 175],
      [135, 147],
      [143, 158],
      [141, 128],
      [148, 172],
      [142, 141],
      [146, 152],
    ],
    [
      [136, 151],
      [129, 114],
      [120, 82],
      [117, 72],
      [124, 115],
      [137, 170],
      [145, 194],
      [156, 222],
    ],
  ];
  return opening.concat(tails[Math.floor(Math.random() * tails.length)]);
}
function risk() {
  const el = (id) => document.getElementById(id);
  const names = ["均衡型", "进取型"],
    colors = ["#137058", "#c34b1c"];
  const money = (n) =>
    Math.abs(n).toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
  const signed = (n) => (n < 0 ? "−" : n > 0 ? "+" : "") + money(n);
  const cents = (n) => Math.round(n * 100) / 100;
  const screen = (html) =>
    show(
      `<section class="panel lab"><div class="row ribbon"><button onclick="home()">← 首页</button><small>03　/　再来一次就好</small></div><article>${html}</article></section>`,
    );
  const pair = (a, b) =>
    `<div class="duo"><button class="choice" id="out">${a}</button><button class="choice" id="go">${b}</button></div>`;
  const line = (values, color, animate = false) =>
    `<polyline points="${values}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" pathLength="1" class="${animate ? "trace" : ""}"/>`;
  screen(`<h1>拿多少试试看？</h1>
 <label>虚拟现金　$ <input id="cash" type="number" inputmode="numeric" min="100" max="10000000" value="10000" required></label>
 <output id="stake"></output><input type="range" id="size" aria-label="投入现金比例" min="5" step="5" value="20" max="100">
 <div class="duo">${names
   .map(
     (name, i) => `<button class="fund" aria-pressed="${!i}" id="fund${i}">
 <small>${i ? "Growth" : "Balanced"}</small><strong>${name}</strong>
 <svg viewBox="0 0 120 64" aria-hidden="true">${line(i ? "4,57 18,32 27,47 48,19 61,44 77,26 87,36 116,6" : "4,55 21,44 35,47 55,38 64,41 87,26 96,30 116,21", colors[i])}</svg>
 ${i ? "波动大 · 潜力高" : "波动小 · 增长适中"}</button>`,
   )
   .join("")}</div>
 <button class="primary" id="start">开始投资 →</button><small>虚拟行情 · 两种组合都可能亏损</small>`);
  let fund = 0;
  const cash = el("cash"),
    size = el("size");
  const stake = () => cents((cash.valueAsNumber * size.value) / 100);
  const refresh = () => {
    el("stake").textContent = cash.validity.valid
      ? money(stake())
      : "请输入 100 至 1000 万的整数";
  };
  cash.oninput = size.oninput = refresh;
  refresh();
  names.forEach(
    (_, i) =>
      (el("fund" + i).onclick = () => {
        fund = i;
        names.forEach((_, j) =>
          el("fund" + j).setAttribute("aria-pressed", i === j),
        );
      }),
  );
  el("start").onclick = () => {
    if (cash.reportValidity()) run(+cash.value, stake());
  };

  function run(budget, amount) {
    const path = marketPath(),
      last = path.length - 1;
    let t = 4,
      wish,
      preferExit,
      checkpoint,
      previous;
    let holdings = [0, 0],
      safe = 0,
      idle = budget - amount;
    holdings[fund] = amount / 100;
    const value = () =>
      holdings.reduce((sum, units, i) => sum + units * path[t][i], 0);
    const gain = () => cents(value() + safe + idle - budget);
    const alternative = (i) => cents(amount * (path[t][i] / 100 - 1));
    function plot(indices, highlight) {
      const rows = path.slice(0, t + 1);
      const values = rows.flatMap((row) => indices.map((i) => row[i]));
      const min = Math.min(...values) - 5,
        max = Math.max(...values) + 5;
      const y = (n) => 12 + (114 * (max - n)) / (max - min);
      return `<svg class="plot" viewBox="0 0 320 140" role="img" aria-label="组合走势，虚线为起点">
 <path d="M8 24H312M8 69H312M8 114H312" stroke="#d3e1d6"/>
 <path d="M8 ${y(100)}H312" stroke-dasharray="4 4" stroke="#779789"/>
 ${indices.map((i) => line(rows.map((p, j) => `${8 + (304 * j) / t},${y(p[i])}`).join(" "), colors[i], i === highlight) + `<circle cx="312" cy="${y(path[t][i])}" fill="${colors[i]}" r="5"/>`).join("")}</svg>`;
    }
    function opening() {
      screen(`<small>${names[fund]} · 目前赚了</small><output>${signed(gain())}</output>${plot([fund], fund)}
 ${t === 4 ? pair("想兑现", "再等等") : '<button class="primary" id="plan">这笔钱能做什么？ →</button>'}`);
      if (t === 4) {
        el("out").onclick = () => wishes(true);
        el("go").onclick = () => {
          t = 10;
          opening();
        };
      } else el("plan").onclick = () => wishes(false);
    }
    function wishes(early) {
      const choices = [
        [2000, "🌏 海外旅行"],
        [1500, "💻 新电脑"],
        [800, "✈️ 短途旅行"],
        [200, "🎧 新耳机"],
        [50, "🍜 吃顿大餐"],
        [5, "☕ 喝杯咖啡"],
      ]
        .filter(([cost]) => cost <= gain())
        .slice(0, 2);
      choices.push([gain(), "💰 存起来"], [0, "暂时没想好"]);
      screen(
        `<h1>利润想怎么用？</h1><output>${signed(gain())}</output><div class="duo">${choices.map(([cost, label], i) => `<button class="choice" id="wish${i}">${label}${cost && i < choices.length - 2 ? `<small>${money(cost)}</small>` : ""}</button>`).join("")}</div>`,
      );
      choices.forEach(
        ([cost, label], i) =>
          (el("wish" + i).onclick = () => {
            wish = { cost, label };
            checkpoint = { t, profit: gain() };
            if (early) return reveal(true);
            screen(
              `<h1>${cost ? label : "这笔利润够了吗？"}</h1><output>${signed(gain())}</output>${cost ? "现在就能实现。" : ""}${pair("想兑现", "想继续")}`,
            );
            el("out").onclick = () => reveal(true);
            el("go").onclick = () => reveal(false);
          }),
      );
    }
    function reveal(intent) {
      preferExit = intent;
      const all = fund === 1 && amount < budget;
      screen(`<h1>如果当初选了另一边？</h1><small>同样投入 ${money(amount)}</small>
 ${plot([fund, 1 - fund], 1 - fund)}
 <div class="duo labels">${names.map((name, i) => `<div style="color:${colors[i]}">${name}${fund === i ? " · 你" : ""}<strong>${signed(alternative(i))}</strong></div>`).join("")}</div>
 ${all ? `<p>如果全投进取型，利润是 ${money(budget * (path[t][1] / 100 - 1))}。</p>` : ""}
 ${pair("全部兑现", "再赚一点")}`);
      el("out").onclick = () => end(true);
      el("go").onclick = allocate;
    }
    opening();

    function allocate() {
      const invested = value();
      const canLock = !safe && wish.cost > 0 && invested >= wish.cost;
      screen(`<h1>接下来，怎么分？</h1>
 ${canLock ? `<label class="lock"><input type="checkbox" id="lock">留出 ${wish.label}　${money(wish.cost)}</label>` : ""}
 ${safe ? `<p>已留出 ${money(safe)} · ${wish.label}</p>` : ""}
 <output id="pool"></output>
 <div class="row"><span id="balanced"></span><span id="growth"></span></div>
 <input aria-label="进取型比例" id="mix" type="range" min="0" max="100" value="${Math.round(((holdings[1] * path[t][1]) / invested) * 100)}">
 ${idle > 0 ? `<details><summary>＋ 追加现金</summary><span id="added"></span><input aria-label="追加比例" id="add" type="range" min="0" max="100" value="0"></details>` : ""}
 <button class="primary" id="apply">确认分配 →</button><button id="back">返回</button>`);
      const extra = () => cents((idle * Number(el("add")?.value || 0)) / 100);
      const locked = () => (el("lock")?.checked ? wish.cost : 0);
      const pool = () => invested + extra() - locked();
      function draw() {
        el("pool").textContent = money(pool());
        el("balanced").textContent = "均衡型 " + (100 - el("mix").value) + "%";
        el("growth").textContent = "进取型 " + el("mix").value + "%";
        if (el("added")) el("added").textContent = "追加 " + money(extra());
      }
      main.querySelectorAll("input").forEach((input) => (input.oninput = draw));
      draw();
      el("back").onclick = () =>
        t === checkpoint.t ? reveal(preferExit) : update();
      el("apply").onclick = () => {
        const amount = pool(),
          weight = el("mix").value / 100;
        idle = cents(idle - extra());
        safe += locked();
        holdings = [
          (amount * (1 - weight)) / path[t][0],
          (amount * weight) / path[t][1],
        ];
        advance();
      };
    }
    function advance() {
      t = t === 4 ? 10 : t + 4;
      if (t >= last) return end(false);
      update();
    }
    function update() {
      screen(`<small>累计盈亏</small><output>${signed(gain())}</output>
 ${plot([0, 1], holdings[1] ? 1 : 0)}
 <div class="row labels"><span>均衡型 ${money(holdings[0] * path[t][0])}</span><span>进取型 ${money(holdings[1] * path[t][1])}</span></div>
 ${wish.cost ? `<p>${wish.label}　${safe ? "已留出 " + money(safe) : gain() >= wish.cost ? "利润够了 ✓" : "利润还不够"}</p>` : ""}
 ${pair("全部兑现", "继续持有")}<button id="adjust">调整分配 / 追加现金</button>`);
      el("out").onclick = () => end(false);
      el("go").onclick = advance;
      el("adjust").onclick = allocate;
    }
    function end(exit) {
      const profit = gain();
      const changed = preferExit !== exit;
      const result = safe
        ? "已留出 " + money(safe)
        : profit >= wish.cost
          ? "利润够了 ✓"
          : "利润不够了";
      const note = changed
        ? "看到另一条线后，你改变了决定。"
        : "看到另一条线后，你坚持了原来的决定。";
      const question = exit
        ? "如果另一边赚得更多，你还满意吗？"
        : profit < checkpoint.profit
          ? "回到当时，你愿意为多赚一点冒多大的险？"
          : "赚到这里，你觉得够了吗？";
      const next = games.findIndex((g, j) => j && !done[g[0]]);
      done["03"] = note + question;
      try {
        localStorage.setItem("money-v1", JSON.stringify(done));
      } catch {}
      screen(`<small>本局盈亏</small><output>${signed(profit)}</output>
 ${wish.cost ? `<h2>${wish.label} · ${result}</h2>` : ""}
 <div class="note"><div class="row"><span>比较前 · ${preferExit ? "想兑现" : "想继续"}</span><strong>${signed(checkpoint.profit)}</strong></div>
 <div class="row"><span>比较后 · ${exit ? "兑现了" : "继续了"}</span><strong>${signed(checkpoint.profit)}</strong></div>
 ${previous !== undefined ? `<small>上次结算　${signed(previous)}</small>` : ""}</div>
 <p>${question}</p>
 <button class="choice" id="rewind">↶ 回到比较时刻</button>
 <div class="row"><button onclick="play(0)">再玩一局</button><button class="primary" onclick="${next === -1 ? "journal()" : "play(" + next + ")"}">${next === -1 ? "我的发现" : "下一章"} →</button></div>`);
      el("rewind").onclick = () => {
        previous = profit;
        t = checkpoint.t;
        idle = budget - amount;
        safe = 0;
        holdings = [0, 0];
        holdings[fund] = amount / 100;
        reveal(preferExit);
      };
    }
  }
}
