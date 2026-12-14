const games = [
  ["03", "再来一次就好", "#c1e8cd", risk, "别人赚得更多，你还会按计划收手吗？"],
  [
    "09",
    "谁最有钱？",
    "#f7c6ad",
    guess,
    "你能从生活方式猜出一个人的净资产吗？",
  ],
  ["04", "时间花园", "#ffe19a", garden, "哪一棵树会长得最高？"],
  ["02", "复制成功", "#d4cef4", luck, "做出相同的决定，能复制成功吗？"],
  [
    "07",
    "买回你的星期一",
    "#bde0ed",
    week,
    "你愿意花多少钱，换一个自由的下午？",
  ],
];
const main = document.querySelector("main");
let index = 0,
  done = {};
try {
  done = JSON.parse(localStorage.getItem("money-v1")) || {};
} catch {}
const count = () => games.filter((g) => done[g[0]]).length;
function show(html) {
  document.querySelector("#journal b").textContent = count();
  main.innerHTML = html;
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
function home() {
  const i = Math.max(
    0,
    games.findIndex((g) => !done[g[0]]),
  );
  const [ch, title, , , question] = games[i];
  show(`<section class="hero"><article><small>✦　${count() === 5 ? "再玩一局" : "推荐体验"}　/　CH. ${ch}</small>
 <h1>${title}</h1><p>${question}</p><button class="primary" onclick="play(${i})">开始游戏　→</button></article>${art(i, true)}</section>
 <div class="row heading"><h2>更多实验</h2><small>已完成　${count()} / 5</small></div>
 <div class="grid">${games.map(([n, t, c], j) => (i === j ? "" : `<button class="card" onclick="play(${j})"><span class="art" style="background:${c}">${art(j)}</span><span class="copy"><small>CH. ${n}　·　${done[n] ? "✓ 已完成" : j === 4 ? "3 分钟" : "2 分钟"}</small><strong>${t}</strong></span></button>`)).join("")}</div>`);
}
document.querySelector("#logo").onclick = home;
function journal() {
  show(
    `<section class="panel"><article><button onclick="home()">← 首页</button><h1>我的发现</h1><p>已完成 ${count()} / 5 · 每关保留最近一次结果</p><div id="notes"></div></article></section>`,
  );
  games.forEach(([ch, t], i) => {
    const note = document.createElement("div");
    note.className = "note";
    note.innerHTML = `<button onclick="play(${i})">${ch}　${t} →</button><div></div>`;
    note.lastChild.textContent = done[ch] || "待探索";
    document.querySelector("#notes").append(note);
  });
}
document.querySelector("#journal").onclick = journal;
function play(i) {
  index = i;
  games[i][3]();
}
function page(content) {
  const [ch, t, c] = games[index];
  show(
    `<section class="panel"><div class="art" style="background:${c}"><button class="back" onclick="home()">← 首页</button>${art(index)}</div><article><small>CH. ${ch}　/　${t}</small>${content}</article></section>`,
  );
}
function choose(labels, callback) {
  const list = document.createElement("div");
  list.className = "stack";
  labels.forEach((text, j) => {
    const button = document.createElement("button");
    button.className = "choice";
    button.textContent = text;
    button.onclick = () => callback(j);
    list.append(button);
  });
  main.querySelector("article").append(list);
}
function finish(title, report, lesson, extra = "") {
  done[games[index][0]] = report + " " + lesson;
  try {
    localStorage.setItem("money-v1", JSON.stringify(done));
  } catch {}
  const next = games.findIndex((g) => !done[g[0]]);
  page(
    `<h1>${title}</h1><p>${report}</p>${extra}<div class="note">${lesson}</div><div class="row"><button onclick="play(index)">↻ 再玩一次</button><button class="primary" onclick="${next === -1 ? "journal()" : "play(" + next + ")"}">${next === -1 ? "我的发现" : "下一关"} →</button></div>`,
  );
}
const meter = (p) => `<div class="meter"><i style="width:${p}%"></i></div>`;
function risk() {
  page(
    "<h1>攒到多少就收工？</h1>你有 40 万元，每完成一个订单就能净赚 20 万。选一个最想实现的目标。",
  );
  const goals = [60, 80, 100];
  choose(
    ["休息一年 · 60 万", "去外地进修 · 80 万", "新家首付 · 100 万"],
    (j) => {
      const goal = goals[j];
      let cash = 40,
        round = 0,
        history = [cash];
      function settle() {
        finish(
          cash >= goal ? "目标保住了" : "目标还差 " + (goal - cash) + " 万",
          `你攒够了 ${goal} 万，之后又接了 ${round} 单。最终留下 ${cash} 万。`,
          "如果不知道同行赚了多少，你会在哪一单收手？先划出不能动用的钱，再考虑下一次机会。",
          "<small>资金变化（万元）</small><p>" + history.join(" → ") + "</p>",
        );
      }
      function step() {
        if (round === 5 || cash === 0) return settle();
        const hit = cash >= goal || round > 0;
        const pct = 15 + round * 10;
        page(
          `<h1>${cash} 万 / 目标 ${goal} 万</h1>${meter(Math.min(100, (cash / goal) * 100))}${hit ? `<div class="note">同行刚晒出 ${goal + 80} 万存款。你已达到过原定目标，手上还有 ${5 - round} 个高风险订单。</div>下一单有 ${pct}% 的概率损失一半资金，否则赚 40 万。` : "熟客的订单已经预付，交货就赚 20 万。"}`,
        );
        choose(hit ? ["就此收工", "再接一单"] : ["完成订单　+20 万"], (k) => {
          if (hit && !k) return settle();
          if (hit) {
            cash = Math.random() * 100 < pct ? cash / 2 : cash + 40;
            round++;
          } else cash += 20;
          history.push(cash);
          step();
        });
      }
      step();
    },
  );
}
function guess() {
  const people = [
    "阿青 · 开跑车，住市中心",
    "小唐 · 骑车上班，住老房子",
    "乐乐 · 经常坐商务舱",
  ];
  const assets = [350, 160, 240];
  let round = 0,
    correct = 0;
  function ask() {
    page(
      `<h1>谁的净资产最高？</h1><p>第 ${round + 1} / 3 轮 · 每轮换一组同名的虚构人物。</p>`,
    );
    choose([...people, "现有信息不足"], (k) => {
      const debt = assets.map((a) => Math.floor((Math.random() * a) / 10) * 10);
      const net = assets.map((a, i) => a - debt[i]);
      const winners = people
        .filter((_, i) => net[i] === Math.max(...net))
        .map((p) => p.split(" ")[0])
        .join("、");
      if (net[k] === Math.max(...net)) correct++;
      const reveal = people
        .map(
          (p, i) =>
            `<div>${p.split(" ")[0]}　${assets[i]} − ${debt[i]} = <b>${net[i]}</b></div>`,
        )
        .join("");
      page(
        `<h1>${winners} 领先</h1>你的选择 · ${[...people, "信息不足"][k]}<div class="note">资产 − 负债 = 净资产（万元）${reveal}</div>${k === 3 ? "确实，揭晓前看不到负债。" : net[k] === Math.max(...net) ? "猜中了！如果贷款多一些，结果会变吗？" : "消费习惯没有透露他们欠了多少钱。"}`,
      );
      choose([++round === 3 ? "查看发现" : "换一组人"], () =>
        round < 3
          ? ask()
          : finish(
              "藏起来的那一半",
              `3 轮里你有 ${correct} 次点中了净资产最高的人。选择信息不足不计入猜中次数。`,
              "负债每轮都在变化，外表却完全一样。下次看见一辆豪车，你知道的是车的价格，还是车主的家底？",
            ),
      );
    });
  }
  ask();
}
function garden() {
  const trees = [
    "A · 现在种，年增 8%",
    "B · 15 年后种，年增 12%",
    "C · 25 年后种，年增 15%",
  ];
  const values = (y) =>
    [1.08, 1.12, 1.15].map((r, i) => r ** Math.max(0, y - [0, 15, 25][i]));
  page(
    "<h1>40 年后谁最高？</h1>每棵树起始高度 1 米，等待期间不生长。先猜一棵。",
  );
  choose(trees, (k) => {
    page(
      `<h1>第 <span id="year"></span> 年</h1><div id="trees"></div><label>拖动时间轴，看看谁先长大<input type="range" min="0" max="40" value="5"></label><div class="row"><button id="jump">快进到第 40 年</button><button class="primary" id="end" disabled>揭晓结果</button></div>`,
    );
    const slider = main.querySelector("input"),
      end = main.querySelector("#end");
    function draw() {
      const y = +slider.value;
      main.querySelector("#year").textContent = y;
      main.querySelector("#trees").innerHTML = values(y)
        .map(
          (v, i) =>
            `<div class="row"><small>${trees[i]}</small>${v.toFixed(2)} m</div>${meter((v / 22) * 100)}`,
        )
        .join("");
      end.disabled = y !== 40;
    }
    slider.oninput = draw;
    main.querySelector("#jump").onclick = () => {
      slider.value = 40;
      draw();
    };
    end.onclick = () =>
      finish(
        k === 0 ? "你猜中了！" : "A 反而长得最高",
        `你选了 ${trees[k]}。40 年后，三棵树依次长到 ${values(40)
          .map((v) => v.toFixed(2))
          .join("、")} 米。`,
        "A 的增长率最低，却多长了至少 15 年。每年新增的部分也会继续生长。这里假设增速固定，真实投资会波动。",
      );
    draw();
  });
}
function luck() {
  page(
    "<h1>开一家街角咖啡店</h1>你有 10 万元。投入越多，潜在客流越大，但手上可救急的现金越少。",
  );
  choose(
    ["投入 4 万，留 6 万", "投入 7 万，留 3 万", "投入 10 万，全部用完"],
    (j) => {
      const cost = [4, 7, 10][j];
      const simulate = () => {
        const demand = Math.random();
        const shock = Math.random() < 0.3;
        const balance =
          10 - cost + Math.round(cost * demand * 2.4) - (shock ? 9 : 3);
        return { balance, shock };
      };
      const first = simulate();
      page(
        `<h1>年末余额 ${first.balance} 万</h1>投入 ${cost} 万，${first.shock ? "遇上道路施工，多支出 6 万。" : "街道全年正常通行。"}如果再开 99 家店，结果会一样吗？`,
      );
      choose(["保持决定，模拟 100 次人生"], () => {
        const colors = ["#d95335", "#f5bd37", "#318361"],
          counts = [0, 0, 0];
        const dots = [first, ...Array.from({ length: 99 }, simulate)]
          .map(({ balance }, i) => {
            const type = balance < 0 ? 0 : balance < 10 ? 1 : 2;
            counts[type]++;
            return `<i style="background:${colors[type]};animation-delay:${i * 6}ms"></i>`;
          })
          .join("");
        finish(
          "同一个你，100 家店",
          `每次投入 ${cost} 万，只有客流和施工情况不同。第一家也算在内。`,
          "同样的决策也会遇到不同的运气。评价一家店之前，先问问当时能知道什么。",
          `<div class="dots">${dots}</div><p>红 · 负债 ${counts[0]}　黄 · 亏损但无负债 ${counts[1]}　绿 · 回本或盈利 ${counts[2]}</p>`,
        );
      });
    },
  );
}
function week() {
  const jobs = [
    [5, 75],
    [3, 45],
    [1.8, 30],
  ];
  const events = [
    ["周一陪爸妈复诊", 6],
    ["周三接孩子放学", 3],
    ["周末去山里露营", 18],
    ["和朋友排练", 8],
  ];
  page(
    "<h1>选一份工作</h1>每周 168 小时，睡觉、家务和通勤用去 80 小时。你想留多少给自己？",
  );
  choose(
    jobs.map(([pay, h]) => `月薪 ${pay} 万 · 每周 ${h} 小时`),
    (j) => {
      const [pay, hours] = jobs[j];
      let free = 88 - hours,
        buy = 0;
      const selected = new Set();
      page(
        `<h1 id="free"></h1><div id="bar"></div><p>点选想参加的活动。也可以用本月收入换假期，每 5 小时花 2,000 元，最多换 25 小时。</p><div id="events" class="stack"></div><div class="row"><button id="buy">换 5 小时</button><button id="undo">退回 5 小时</button></div><p id="pay"></p><button class="primary" id="end">结束这一周 →</button>`,
      );
      const el = (id) => main.querySelector("#" + id);
      function draw() {
        el("free").textContent = `还剩 ${free} 小时`;
        el("bar").innerHTML = meter((free / 88) * 100);
        el("pay").textContent =
          `本月收入 ¥${pay * 10000 - buy * 400} · 已换 ${buy} 小时`;
        el("buy").disabled = buy >= 25;
        el("undo").disabled = !buy || free < 5;
        events.forEach(([name, h], i) => {
          const btn = el("events").children[i];
          btn.disabled = !selected.has(i) && free < h;
          btn.setAttribute("aria-pressed", selected.has(i));
          btn.textContent = `${selected.has(i) ? "✓ " : "＋ "}${name} · ${h} 小时`;
        });
      }
      events.forEach(([, h], i) => {
        const b = document.createElement("button");
        b.className = "choice";
        b.onclick = () => {
          if (selected.has(i)) {
            selected.delete(i);
            free += h;
          } else {
            selected.add(i);
            free -= h;
          }
          draw();
        };
        el("events").append(b);
      });
      el("buy").onclick = () => {
        buy += 5;
        free += 5;
        draw();
      };
      el("undo").onclick = () => {
        buy -= 5;
        free -= 5;
        draw();
      };
      el("end").onclick = () =>
        finish(
          "这一周，由你安排",
          `你用 ${buy * 400} 元换了 ${buy} 小时，安排了 ${selected.size} 项活动，还留有 ${free} 小时。本月收入 ${pay * 10000 - buy * 400} 元。`,
          "能自己决定哪一天休息，也是钱带来的自由。重来一次，你最想给哪件事腾出时间？",
        );
      draw();
    },
  );
}
home();
