// A valley drawn in world coordinates. The trail follows the player's footsteps.
function valley() {
  const pine = (x, y, k) =>
    group(
      `translate(${x} ${y}) scale(${k})`,
      path("M0 0v-32") +
        path("M-24 -10L-10 -33H-18L0 -77L18 -33H10L24 -10Z", "#2f8066"),
    );
  const rock = (x, y, k) =>
    group(
      `translate(${x} ${y}) scale(${k})`,
      path("M-16 0L-20 -13L-7 -28L9 -25L21 -10L16 0Z", gold) +
        path("M-20 -13L-6 -10L9 -25M-6 -10L0 0", "#f39d32"),
    );
  const cloud = path(
    "M0 0Q0 -16 18 -15C28 -48 70 -44 73 -19Q98 -21 101 0Z",
    "#fffcee",
  );
  const legs = path("M-8 -24V-4H-16M8 -24V-4H2");
  return `<svg id="valley" viewBox="0 0 600 350" role="img" aria-label="山谷右侧是金矿，左侧是家" stroke="${ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
 <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#84d8d3"/><stop offset=".68" stop-color="#ffefb7"/></linearGradient></defs>
 <g stroke="none">
 <rect width="600" height="350" fill="url(#sky)"/>
 <rect id="dusk" width="600" height="350" fill="#ff985c" opacity="0"/>
 <g id="sun">${circle(0, 0, 53, "#ffea9a88") + circle(0, 0, 40, "#fff49c")}</g>
 ${group("translate(60 72)", cloud) + group("translate(397 52) scale(.7)", cloud)}
 ${path("M0 170L100 84L190 168L302 56L438 178L543 91L600 143V300H0Z", "#91b7a2")}
 ${path("M233 125L302 56L381 127L330 103L306 123L290 100Z", "#fff8dd")}
 ${path("M0 147Q159 106 340 201Q505 114 600 127V310H0Z", "#5ea687")}
 ${path("M0 178Q145 205 248 167Q369 142 600 205V316H0Z", "#38866f")}
 ${path("M0 228Q134 180 296 222Q430 246 600 171V350H0Z", "#a6cd78")}
 </g>
 ${pine(9, 229, 1.5) + pine(159, 216, 1.1) + pine(193, 210, 0.69) + pine(351, 232, 1.1) + pine(390, 220, 1.65)}
 <g transform="translate(92 236)">
 ${path("M-43 0V-59L0 -93L43 -59V0Z", "#ffdc9c") + path("M17 -85V-104H31V-71", "#ae5e38") + path("M-57 -53L0 -108L57 -53L48 -43L0 -87L-48 -43Z", "#ed7143") + path("M-16 0V-30A16 16 0 0 1 16 -30V0Z", "#995439") + circle(6, -17, 2, gold) + circle(0, -61, 10, "#fff496") + path("M0 -71v20M-10 -61h20")}
 </g>
 <path d="M94 240C195 341 345 221 460 277" stroke="#fada92" fill="none" stroke-width="37"/>
 <path d="M94 240C195 341 345 221 460 277" id="trail" stroke="#cd9958" stroke-width="4" stroke-dasharray="7 17" fill="none"/>
 ${path("M497 247L477 169L520 105L572 98L619 147V260Z", "#737e70") + path("M477 169L526 166L520 105L562 142L572 98M526 166L562 142L600 153")}
 ${path("M507 248V177Q544 139 581 177V248Z", "#283e37") + path("M497 250V161H512V250ZM575 250V161H590V250ZM488 148H598V167H488Z", "#c6834e")}
 ${rock(570, 277, 1.6) + rock(536, 287, 1.18) + rock(594, 294, 1.3) + star(544, 222, 0.84) + star(580, 204, 0.55)}
 <g fill="none" stroke="#438154" stroke-width="5">${Array.from({ length: 16 }, (_, i) => `<path transform="translate(${i * 41} ${309 + (i % 3) * 16})" d="M-5 -7l5 7 5 -10"/>`).join("")}</g>
 <rect id="night" width="600" height="350" fill="#191d56" stroke="none" opacity="0"/>
 <g id="miner">
 <ellipse rx="38" ry="7" fill="#18362d" opacity=".26" stroke="none"/>
 <g stroke-width="9" id="legs">${legs}</g>
 <g id="body">
 <g id="bag">
 ${rock(25, -53, 0.88)}
 <rect x="8" y="-57" width="36" height="43" rx="10" fill="#c7793c"/>
 <rect x="6" y="-59" width="40" height="19" rx="7" fill="#f0aa57"/>
 ${path("M23 -45h8v11h-8Z", gold)}
 </g>
 ${path("M-17 -53Q0 -61 14 -50L18 -20H-20Z", "#f06b3f")}
 ${circle(-6, -68, 26, "#ffd9a0") + circle(-18, -66, 2, ink) + circle(-2, -66, 2, ink) + path("M-14 -57q5 5 10 0")}
 ${path("M-35 -76A29 29 0 0 1 23 -76H29V-69H-41V-76Z", gold) + circle(-16, -88, 10, "#fffad8")}
 <g id="arm">
 ${path("M0 -39L-22 -32L-27 -41L-6 -53", "#ff9c54") + path("M-20 -19L-43 -78", "none").replace("<path", '<path stroke-width="6"') + path("M-69 -60Q-51 -95 -21 -87L-43 -76Z", "#a6cdbe") + circle(-26, -39, 7, "#ffd9a0")}
 </g></g></g>
 <g id="flood" transform="translate(0 370)">
 ${path("M-20 20Q32 -18 92 17T204 14T330 15T470 10T623 15V380H-20Z", "#458cbb")}
 ${path("M-20 52Q45 20 112 52T249 52T391 52T531 52T640 52V380H-20Z", "#296086")}
 ${rock(188, 57, 0.8) + rock(249, 72, 1) + rock(324, 45, 0.62)}
 </g></svg>`;
}
function backpack() {
  const day = 30;
  const el = (id) => document.getElementById(id);
  show(`<section class="panel mine">
 <div class="row toolbar"><button onclick="home()">← 首页</button><small>CH. 03　/　黄金背包</small><button id="pause" disabled>暂停</button></div>
 <div class="scene">${valley()}<span id="pop"></span></div>
 <div class="sunset"><i id="daylight"></i></div>
 <article>
 <div id="playfield">
 <div class="row stats"><div>天黑倒计时<strong id="timer">30 秒</strong></div><div>背包<strong id="load">0 kg</strong></div><div>回家还要<strong id="eta">4 秒</strong></div></div>
 <p id="hint" aria-live="polite">越重越慢。天黑没到家，黄金全丢！</p>
 <div class="row buttons"><button id="dig">挖黄金</button><button class="primary" id="leave" disabled>回家 →</button></div>
 <small id="tip">第一铲开始计时</small>
 </div><div id="result" hidden aria-live="polite"></div>
 </article></section>`);
  const board = el("valley"),
    miner = el("miner"),
    trail = el("trail");
  const distance = trail.getTotalLength();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let phase = "ready",
    time = 0,
    progress = 0,
    weight = 0,
    mined = 0,
    paused = false;
  let last = performance.now(),
    lastDig = -1,
    best = 0,
    frame,
    latestHint = "";
  const eta = () => (1 - progress) * (4 + weight * 0.42);
  const seconds = (n) => Math.ceil(n * 10) / 10 + " 秒";
  const attr = (id, key, v) => el(id).setAttribute(key, v);
  function draw() {
    const remaining = day - time,
      ratio = time / day,
      walking = phase === "walk";
    const pos = trail.getPointAtLength((1 - progress) * distance);
    const stride = walking && !reduced ? Math.sin(progress * 95) : 0;
    miner.setAttribute(
      "transform",
      `translate(${pos.x} ${pos.y}) scale(${walking ? 1 : -1} 1)`,
    );
    attr("legs", "transform", `skewX(${stride * 23})`);
    attr(
      "body",
      "transform",
      `translate(0 ${-Math.abs(stride) * 4}) rotate(${-Math.min(weight * 0.3, 17)} 0 -20)`,
    );
    attr(
      "bag",
      "transform",
      `translate(8 -14) scale(${1 + Math.min(weight / 75, 0.85)}) translate(-8 14)`,
    );
    attr(
      "arm",
      "transform",
      `rotate(${walking ? -35 + stride * 10 : reduced ? 0 : -85 * Math.max(0, 1 - (time - lastDig) * 3)} 0 -39)`,
    );
    attr(
      "sun",
      "transform",
      `translate(${212 - 126 * ratio} ${58 + 160 * ratio * ratio})`,
    );
    attr("dusk", "opacity", Math.min(1, ratio ** 2));
    attr("night", "opacity", 0.76 * ratio ** 5);
    el("daylight").style.width = (remaining / day) * 100 + "%";
    el("timer").textContent = seconds(remaining);
    el("load").textContent = weight + " kg";
    el("eta").textContent = seconds(eta());
    const risky = eta() > remaining + 1e-8;
    el("eta").classList.toggle("danger", risky);
    el("daylight").classList.toggle("late", remaining < 8 || risky);
    const hint = paused
      ? "已暂停"
      : phase === "ready"
        ? "越重越慢。天黑没到家，黄金全丢！"
        : walking
          ? risky
            ? weight
              ? "来不及了！快丢些黄金。"
              : "已经在全速赶路了！"
            : "正在回家，丢掉黄金能走得更快。"
          : risky
            ? "背包太重了！先出发，再丢金减重。"
            : remaining - eta() < 4
              ? "快出发，再挖可能赶不上！"
              : "再挖一铲，还是现在回家？";
    if (hint !== latestHint) {
      el("hint").textContent = hint;
      latestHint = hint;
    }
    if (walking)
      el("dig").textContent = weight
        ? "丢下 " + Math.min(weight, 5) + " kg"
        : "背包已空";
    el("dig").disabled = paused || (walking ? !weight : time - lastDig < 0.7);
    el("leave").disabled = paused || !weight || walking;
  }
  function finishRun(win) {
    phase = "done";
    cancelAnimationFrame(frame);
    el("pause").disabled = true;
    el("playfield").hidden = true;
    el("result").hidden = false;
    const saved = win ? weight : 0;
    const lesson =
      best > saved
        ? `早点出发，本可以带回 ${best} kg。下一局，你想在哪里收手？`
        : win
          ? "山里还有黄金。你是怎么决定什么时候够了的？"
          : "再试一次，给回家的路留点时间。";
    if (win) {
      done["03"] = `安全到家，带回 ${saved} kg。${lesson}`;
      try {
        localStorage.setItem("money-v1", JSON.stringify(done));
      } catch {}
      document.querySelector("#journal b").textContent = count();
    } else {
      board.classList.add("washed");
    }
    const next = games.findIndex((g, j) => j && !done[g[0]]);
    el("result").innerHTML =
      `<h2>${win ? "安全到家！" : "天黑了，山洪冲走了背包！"}</h2>
 <strong>带回 ${saved} kg</strong>
 <small>挖到 ${mined} kg　·　丢弃 ${mined - weight} kg${win ? "" : "　·　冲走 " + weight + " kg"}</small>
 <p>${lesson}</p>
 <div class="row buttons"><button id="again">${win ? "再玩一局" : "重新出发"}</button>
 ${win ? `<button class="primary" onclick="${next < 0 ? "journal()" : "play(" + next + ")"}">${next < 0 ? "我的发现" : "下一章"} →</button>` : ""}</div>`;
    el("again").onclick = backpack;
  }
  // Integrate up to sunset, checking arrival first even if a frame spans both events.
  function tick() {
    if (phase === "done" || paused || !board.isConnected) return;
    const now = performance.now();
    const dt = Math.min(day - time, Math.max(0, (now - last) / 1000));
    last = now;
    const arrived = phase === "walk" && dt >= eta() - 1e-8;
    if (phase === "walk")
      progress = arrived ? 1 : progress + dt / (4 + weight * 0.42);
    time += dt;
    draw();
    if (arrived || time >= day) finishRun(arrived);
  }
  function loop() {
    if (!board.isConnected || phase === "done") return;
    if (document.hidden && !paused) togglePause();
    if (!paused) tick();
    if (phase !== "done") frame = requestAnimationFrame(loop);
  }
  function togglePause() {
    if (!paused) tick();
    if (phase === "done") return;
    paused = !paused;
    last = performance.now();
    el("pause").textContent = paused ? "继续" : "暂停";
    draw();
  }
  document.onvisibilitychange = () => {
    if (
      board.isConnected &&
      document.hidden &&
      !paused &&
      (phase === "mine" || phase === "walk")
    )
      togglePause();
  };
  el("pause").onclick = togglePause;
  el("dig").onclick = () => {
    if (phase === "ready") {
      phase = "mine";
      last = performance.now();
      el("pause").disabled = false;
      el("tip").textContent = "点一下挖一铲 · 回程可丢金减重";
      frame = requestAnimationFrame(loop);
    }
    tick();
    if (phase === "done" || paused) return;
    const digging = phase === "mine";
    if (digging && time - lastDig < 0.7) return;
    const change = digging
      ? 2 + Math.floor(Math.random() * 4)
      : -Math.min(5, weight);
    weight += change;
    if (digging) {
      mined += change;
      lastDig = time;
      if (eta() <= day - time) best = weight;
    }
    const pop = el("pop");
    pop.textContent = (digging ? "+" : "") + change + " kg";
    pop.style.left =
      trail.getPointAtLength((1 - progress) * distance).x / 6 + "%";
    if (!reduced)
      pop.animate(
        [
          { opacity: 1, transform: "translate(-50%,0)" },
          { opacity: 0, transform: "translate(-50%,-40px)" },
        ],
        { duration: 650 },
      );
    draw();
  };
  el("leave").onclick = () => {
    tick();
    if (phase !== "mine" || paused) return;
    phase = "walk";

    el("leave").textContent = "赶路中…";
    el("tip").textContent = "自动走回家 · 每次最多丢 5 kg";
    draw();
  };
  draw();
}
