// Precompute the entire market before the player makes any trades.
function createMarket() {
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const prices = [
    100,
    110,
    120,
    102,
    130,
    140,
    ...pick([
      [157, 178, 205],
      [165, 112, 72],
      [118, 150, 126],
      [152, 98, 158],
    ]),
  ];
  // Each investor starts with one unit of wealth. Decisions use only current and past prices.
  const peers = Array.from({ length: 100 }, () => {
    const start = pick([0, 0, 0, 0, 1, 3]),
      fraction = pick([0.25, 0.5, 0.75, 1, 1, 1]),
      style = pick(["hold", "dip", "sell", "hold"]);
    let cash = 1,
      shares = 0;
    return prices.map((price, t) => {
      const wealth = cash + shares * price;
      if (
        t === start ||
        (style === "dip" && t > start && price < prices[t - 1])
      ) {
        const spent = cash * (t === start ? fraction : 1);
        cash -= spent;
        shares += spent / price;
      } else if (style === "sell" && wealth >= 1.3) {
        cash = wealth;
        shares = 0;
      }
      return {
        gain: Math.round((wealth - 1) * 10000) / 100,
        weight: (shares * price) / wealth,
      };
    });
  });
  return { prices, peers };
}
function risk() {
  const el = (id) => document.getElementById(id);
  const round = (n) => Math.round(n * 100) / 100;
  const percent = (n) => (n > 0 ? "+" : "") + round(n) + "%";
  const money = (n) => "$" + round(n).toLocaleString("en-US");
  const field = (id, label, value, min = 1) =>
    `<label>${label}<input id="${id}" type="number" inputmode="numeric" required min="${min}" max="1000000000" value="${value}"></label>`;
  page(`<form id="setup"><h1>试着炒一次股</h1><p>用虚拟现金买卖 NOVA 股票。每个月你都能调整投资，最多体验 8 个月。</p>
 ${field("capital", "你手上有多少现金？（美元）", 10000)}
 ${field("target", "你希望最后拥有多少钱？", 12000)}
 <div class="presets">${[10, 20, 50, 100].map((n) => `<button type="button" data-pct="${n}">+${n}%</button>`).join("")}</div>
 <label>赚到的钱想用来做什么？（选填）<select id="purpose"><option>还没想好</option><option>去旅行</option><option>买新电脑</option><option>存首付</option><option>给家人</option></select></label>
 <p><small>金额仅用于本局，无需填写真实存款。</small></p>
 <button class="primary">进入模拟市场 →</button></form>`);
  const capital = el("capital"),
    goal = el("target");
  capital.max = 999999999;
  function preset(n) {
    goal.value = Math.ceil((+capital.value * (100 + n)) / 100);
    goal.setCustomValidity("");
  }
  capital.oninput = () => preset(20);
  goal.oninput = () => goal.setCustomValidity("");
  main
    .querySelectorAll("[data-pct]")
    .forEach((b) => (b.onclick = () => preset(+b.dataset.pct)));
  el("setup").onsubmit = (e) => {
    e.preventDefault();
    if (+goal.value <= +capital.value) {
      goal.setCustomValidity("目标金额需要高于初始现金");
      return goal.reportValidity();
    }
    simulate(+capital.value, +goal.value, el("purpose").value);
  };

  function simulate(initial, original, purpose) {
    const { prices, peers } = createMarket();
    const last = prices.length - 1;
    let openEnded = false,
      t = 0,
      cash = initial,
      shares = 0,
      reserve = 0,
      target = original,
      peak = initial,
      raises = 0,
      first = null,
      previous = null;
    const stock = () => shares * prices[t];
    const total = () => round(cash + reserve + stock());
    const gain = () => round((total() / initial - 1) * 100);
    const use = purpose === "还没想好" ? "" : ` · ${purpose}`;
    function screen(body) {
      page(body);
      main.querySelector(".panel").classList.add("market");
    }
    function chart() {
      const seen = prices.slice(0, t + 1);
      const low = Math.min(90, ...seen) - 4,
        high = Math.max(120, ...seen) + 4;
      const x = (i) => 12 + i * 34,
        y = (v) => 88 - (76 * (v - low)) / (high - low);
      const points = seen.map((price, i) => `${x(i)},${y(price)}`).join(" ");
      return `<div class="quote"><div class="row"><strong>NOVA　${money(prices[t])}</strong><small>${t ? "第 " + t + " / 8 个月" : "开盘 · 每股 $100"}</small></div>
 <svg viewBox="0 0 296 100" role="img" aria-label="每股价格走势 ${seen.join("，")}">
 <path d="M12 12H284M12 50H284M12 88H284" stroke="#d0decd"/>
 <path d="M12 ${y(100)}H284" stroke="#749f89" stroke-dasharray="3 3"/>
 <polygon points="12,96 ${points} ${x(t)},96" fill="#9ad5b5" opacity=".5"/>
 <polyline points="${points}" stroke="#18604a" fill="none" stroke-width="3" stroke-linejoin="round"/>
 ${seen.map((p, i) => `<circle cx="${x(i)}" cy="${y(p)}" r="${i === t ? 5 : 3}" fill="${i === t ? "#ffce45" : "white"}" stroke="#163c32" stroke-width="2"/>`).join("")}</svg></div>`;
    }
    const summary =
      () => `<div class="row"><h1>${money(total())}</h1><b>${percent(gain())}</b></div>
 总资产目标 ${money(target)}${use}${meter(Math.min(100, Math.max(0, ((total() - initial) / (target - initial)) * 100)))}
 ${chart()}<div class="row"><span>现金 ${money(cash)}</span><span>股票 ${money(stock())}</span></div>${reserve ? "已锁定 " + money(reserve) : ""}`;
    function advance() {
      t++;
      peak = Math.max(peak, total());
      if (t === last) return settle();
      if (!reserve && !openEnded && total() >= target) return checkpoint();
      trade();
    }
    function trade() {
      const active = peers.filter((p) => p[t].weight > 0).length;
      screen(
        summary() +
          `<p>${t ? `同场 100 位模拟投资者中，${active}% 仍持有股票。` : "选择投入金额，或先观察一个月。可买零股，不计手续费。"}</p>
 <div class="orders">
 ${cash > 0.005 ? `<button class="choice" id="buy">${shares ? "再买一点" : "买入股票"}</button>` : ""}
 <button class="choice" id="hold">${shares ? "继续持有" : "再观察"} →</button>
 ${shares ? '<button class="choice" id="half">卖掉一半</button><button class="choice" id="sell">全部卖出</button>' : ""}</div>`,
      );
      el("hold").onclick = advance;
      if (shares) {
        el("sell").onclick = settle;
        el("half").onclick = () => {
          cash += stock() / 2;
          shares /= 2;
          advance();
        };
      }
      if (el("buy"))
        el("buy").onclick = () => {
          main.querySelector(".orders").innerHTML =
            `<label id="amount" for="allocation"></label><input id="allocation" type="range" min="1" max="100" value="50"><div class="row"><button id="cancel">取消</button><button id="confirm" class="primary">确认买入</button></div>`;
          const amount = () => cash * (+el("allocation").value / 100);
          const update = () =>
            (el("amount").textContent =
              `投入现金的 ${el("allocation").value}% · ${money(amount())}`);
          el("allocation").oninput = update;
          update();
          el("cancel").onclick = trade;
          el("confirm").onclick = () => {
            const cost = amount();
            cash -= cost;
            shares += cost / prices[t];
            advance();
          };
          el("allocation").focus();
        };
    }

    function checkpoint() {
      if (first) return decide(false);
      screen(
        `<h1>达成目标了！</h1>第 ${t} 个月，你的总资产达到 <b>${money(total())}</b>，现在可以兑现最初的计划了。<div class="note">原定目标　${money(original)}${use}</div>你现在打算怎么做？下一步再确认交易。`,
      );
      choose(["全部卖出", "继续投资"], (intent) => {
        const threshold = [100, 75, 50, 35, 25, 15, 10, 5].find(
          (n) => n > gain() && peers.some((p) => p[t].gain >= n),
        );
        const group = peers.filter((p) =>
          threshold ? p[t].gain >= threshold : p[t].gain >= gain(),
        );
        first = {
          t,
          cash,
          shares,
          peak,
          amount: total(),
          intent,
          group,
          threshold,
          rate: gain(),
        };
        decide(true);
      });
    }
    const actions = ["全部卖出", "继续投资", "锁定原目标，余款继续投资"];
    function decide(compare) {
      const a = first;
      const label = a.threshold
        ? `收益率至少达到 ${a.threshold}%`
        : "收益率达到或超过你";
      screen(
        compare
          ? `<h1>股价没变，你的决定呢？</h1><div class="quote"><small>本局市场动态 · 100 位模拟投资者</small>
 <h2>${a.group.length}% 的模拟投资者${label}</h2>
 <p>你的总收益率　<b>${percent(a.rate)}</b></p>
 <div class="crowd" style="--share:${a.group.length}%"></div>
 <small>按同一股价走势模拟，不含真实用户数据</small></div>
 <p>总资产仍是 ${money(a.amount)}。刚才你选了「${actions[a.intent]}」。现在确认你的决定。</p>`
          : `<h1>又一次达标</h1>你现在有 ${money(total())}，已经达到 ${money(target)} 的新目标。`,
      );
      choose(total() > original ? actions : actions.slice(0, 2), (k) => {
        if (compare) a.choice = k;
        if (k === 0) return settle();
        if (k === 2) {
          reserve = original;
          const available = cash + stock() - reserve;
          cash = 0;
          shares = available / prices[t];
          return advance();
        }
        screen(`<h1>这次，多少才够？</h1>你现在有 ${money(total())}。原定目标是 ${money(original)}${use}。
 <form id="raise">${field("higher", "新的总资产目标（美元）", Math.ceil(total() * 1.2), Math.floor(total()) + 1)}
 <div class="row"><button type="button" id="keep">不提高目标</button><button class="primary">确认新目标</button></div></form>`);
        el("higher").max = 1000000000000;
        el("keep").onclick = () => {
          openEnded = true;
          trade();
        };
        el("raise").onsubmit = (e) => {
          e.preventDefault();
          raises++;
          target = +el("higher").value;
          trade();
        };
      });
    }
    function settle() {
      const amount = total();
      const reached = amount >= original;
      const a = first;
      const lesson = a
        ? a.intent !== a.choice
          ? "股价没变，你却改了主意。如果看不到别人的收益，你还会做同样的决定吗？"
          : "看到别人的收益后，你保留了原来的决定。为了多赚一些，你愿意拿多少已经到手的钱冒险？"
        : reached
          ? "最后一个月才达标。现在回头看，什么对你来说已经足够？"
          : "这次没有达到目标。为了追上原定数字，你愿意让多少本金承担风险？";
      let extra = `<div class="quote">开局 ${money(initial)} → 最后 <b>${money(amount)}</b><br>原目标 ${money(original)}${use}<br>最高资产 ${money(peak)} · 提高目标 ${raises} 次${reserve ? "<br>锁定资金 " + money(reserve) : ""}
 ${previous !== null ? "<br>同一行情，上次结算 " + money(previous) : ""}</div>`;
      extra += chart();
      if (t < last)
        extra += `<p>如果保持当时的持股不动，第 8 个月的总资产会是 ${money(cash + reserve + shares * prices[last])}。</p>`;
      if (a) {
        const group = a.group;
        const avg = (fn) =>
          group.reduce((sum, p) => sum + fn(p), 0) / group.length;
        extra += `<h2>回到第 ${a.t} 个月</h2>当时你有 ${money(a.amount)}（${percent(a.rate)}）。看到数据前后，你的决定是
 <div class="note">${actions[a.intent]} → ${actions[a.choice]}</div>`;
        if (group.length)
          extra += `<p>还记得当时${a.threshold ? "收益至少 " + a.threshold + "%" : "收益不低于你"} 的 ${group.length} 位模拟投资者吗？他们平均把 ${round(avg((p) => p[a.t].weight) * 100)}% 的资产放在股票里。</p>
 <div class="quote">这组人的平均收益率<br>当时 ${percent(avg((p) => p[a.t].gain))} → 第 8 个月 ${percent(avg((p) => p[last].gain))}<br>最终有 ${group.filter((p) => p[last].gain < 0).length} 人亏了本金。</div>`;
        extra +=
          '<button class="choice" id="rewind">↶ 回到首次达标，换个决定</button>';
      }
      finish(
        reached
          ? "你保住了最初的目标"
          : a
            ? "曾经够了，后来呢？"
            : "这次没有达标",
        `第 ${t} 个月结算。${a ? "首次达标后，你" + (a.choice === 0 ? "卖出了全部股票。" : a.choice === 2 ? "保护了原定金额。" : "选择了继续投资。") : t === last ? "本轮市场已收盘。" : "你在到达目标前卖出了股票。"}`,
        lesson,
        extra,
      );
      if (a)
        el("rewind").onclick = () => {
          previous = amount;
          openEnded = false;
          t = a.t;
          cash = a.cash;
          shares = a.shares;
          peak = a.peak;
          target = original;
          reserve = raises = 0;
          decide(true);
        };
    }
    trade();
  }
}
