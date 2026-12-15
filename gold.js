// Unlock audio on a user gesture. Keep the visual sequence playable without sound.
let forestAudio,
  soundOn = true,
  currentCall,
  currentStrike;
function enableForest() {
  if (!soundOn) return;
  try {
    forestAudio ??= new (window.AudioContext || window.webkitAudioContext)();
    forestAudio.resume().catch(() => {});
  } catch {}
}
function miningSound(kg) {
  const ctx = forestAudio;
  if (!soundOn || !ctx) return;
  const bus = ctx.createGain();
  currentStrike = bus;
  bus.connect(ctx.destination);
  const now = ctx.currentTime;
  function note(delay, hz, volume, length, endHz = hz) {
    const start = now + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.frequency.setValueAtTime(hz, start);
    osc.frequency.exponentialRampToValueAtTime(endHz, start + length);
    amp.gain.setValueAtTime(0, start);
    amp.gain.linearRampToValueAtTime(volume, start + 0.003);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(amp).connect(bus);
    osc.start(start);
    osc.stop(start + length);
  }

  // A short stone crack and a metallic pick strike, then the gold lands.
  const crack = ctx.createBuffer(
    1,
    Math.floor(ctx.sampleRate * 0.08),
    ctx.sampleRate,
  );
  const samples = crack.getChannelData(0);
  const bytes = crypto.getRandomValues(new Uint8Array(samples.length));
  for (let i = 0; i < samples.length; i++)
    samples[i] =
      (bytes[i] / 128 - 1) * 0.14 * Math.exp((-7 * i) / samples.length);
  const source = ctx.createBufferSource();
  source.buffer = crack;
  source.connect(bus);
  source.start(now);
  note(0, 290, 0.23, 0.12, 80);
  note(0, 1130, 0.095, 0.14);
  note(0, 2550, 0.05, 0.09);
  const pitch = [784, 880, 988, 1175][kg - 2];
  note(0.115, pitch, 0.105, 0.22);
  note(0.17, pitch * 1.5, 0.075, 0.32);
  note(0.17, pitch * 3.06, 0.023, 0.15);
}
function howl() {
  const ctx = forestAudio;
  if (!soundOn || !ctx) return;
  const master = ctx.createGain();
  currentCall = master;
  master.gain.value = 0.16;
  master.connect(ctx.destination);
  // Harmonics share a rising call, a wavering plateau and a descending tail.
  function voice(delay, base, level) {
    const start = ctx.currentTime + delay;
    const envelope = ctx.createGain();
    envelope.connect(master);
    for (const [s, v] of [
      [0, 0],
      [0.12, 0.28],
      [0.44, 1],
      [1, 0.72],
      [1.44, 0.8],
      [1.9, 0.48],
      [2.35, 0],
    ])
      envelope.gain.linearRampToValueAtTime(v * level, start + s);
    [1, 0.38, 0.19, 0.08, 0.035].forEach((gain, i) => {
      const osc = ctx.createOscillator(),
        amp = ctx.createGain();
      amp.gain.value = gain;
      osc.connect(amp).connect(envelope);
      const pitch = Float32Array.from({ length: 236 }, (_, n) => {
        const t = n / 100;
        const sweep =
          1 +
          0.68 * (1 - Math.exp(-6 * t)) -
          0.14 * t -
          0.43 * Math.max(t - 1.55, 0);
        return (
          base *
          (i + 1) *
          (sweep + 0.012 * Math.sin(27 * t) + 0.02 * Math.sin(9 * t))
        );
      });
      osc.frequency.setValueCurveAtTime(pitch, start, 2.35);
      osc.start(start);
      osc.stop(start + 2.36);
    });
  }
  voice(0, 271, 1);
  voice(0.32, 270, 0.2);
  voice(0.67, 208, 0.36);
}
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
 <g id="wild" opacity="0" stroke="none">
 <circle cx="503" cy="57" r="24" fill="#fff5cb"/>
 <circle cx="514" cy="51" r="22" fill="#232350"/>
 ${[
   [47, 54],
   [156, 88],
   [280, 31],
   [362, 73],
   [449, 32],
   [577, 92],
   [206, 37],
   [388, 19],
 ]
   .map(([x, y]) => star(x, y, 0.28))
   .join("")}
 ${[
   [378, 151, 1],
   [212, 185, 0.7],
   [538, 213, 1.15],
   [300, 165, 0.9],
   [453, 188, 0.63],
   [164, 144, 0.8],
 ]
   .map(
     ([
       x,
       y,
       k,
     ]) => `<g class="eyes" opacity="0" transform="translate(${x} ${y}) scale(${k})">
 ${path("M-22 -5Q-18 11 -4 3ZM22 -5Q18 11 4 3Z", "#ffdf62") + circle(-13, 2, 2, "#201b36") + circle(13, 2, 2, "#201b36")}</g>`,
   )
   .join("")}
 <circle id="windowLight" cx="92" cy="175" r="10" opacity="0" fill="#ffe07c"/>
 </g>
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
 <g id="fear" opacity="0">
 ${circle(-18, -65, 7, "white") + circle(-2, -65, 7, "white") + circle(-17, -65, 2, ink) + circle(-1, -65, 2, ink) + circle(-10, -53, 5, ink)}
 <path d="M-12 -118v-21M-31 -114l-11 -15M9 -115l11 -16" stroke="#ffe679" stroke-width="6"/>
 </g>
 <g id="arm">
 ${path("M0 -39L-22 -32L-27 -41L-6 -53", "#ff9c54") + path("M-20 -19L-43 -78", "none").replace("<path", '<path stroke-width="6"') + path("M-69 -60Q-51 -95 -21 -87L-43 -76Z", "#a6cdbe") + circle(-26, -39, 7, "#ffd9a0")}
 </g></g></g>
</svg>`;
}
function backpack() {
  const day = 30;
  const el = (id) => document.getElementById(id);
  show(`<section class="panel mine">
 <div class="row toolbar"><button onclick="home()">← 首页</button><small>CH. 03　/　黄金背包</small><button id="sound" aria-pressed="${soundOn}">${soundOn ? "音效开" : "音效关"}</button><button id="pause" disabled>暂停</button></div>
 <div class="scene">${valley()}<span id="pop"></span></div>
 <article>
 <div id="playfield">
 <div class="stats">背包重量<strong id="load">0 kg</strong><button id="fast" hidden>快进 ×3</button></div>
 <p id="hint" aria-live="polite">越重越慢。天黑没到家，黄金全丢！</p>
 <div class="row buttons"><button id="dig">挖黄金</button><button class="primary" id="leave" disabled>回家 →</button></div>
 <small id="tip">挖下第一铲，太阳开始西沉</small>
 </div><div id="result" hidden aria-live="polite"></div>
 </article></section>`);
  const board = el("valley"),
    miner = el("miner"),
    trail = el("trail");
  const distance = trail.getTotalLength();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let phase = "ready",
    rate = 1,
    time = 0,
    progress = 0,
    weight = 0,
    mined = 0,
    paused = false;
  let last = performance.now(),
    lastDig = -1,
    frame,
    latestHint = "";
  // One bounded speed per outing, shared by movement and the end-of-round comparison.
  const speed = 0.65 + 0.6 * Math.random();
  const travelTime = () => (4 + weight * 0.42) / speed;
  const eta = () => (1 - progress) * travelTime();
  el("sound").onclick = () => {
    soundOn = !soundOn;
    el("sound").textContent = soundOn ? "音效开" : "音效关";
    el("sound").setAttribute("aria-pressed", soundOn);
    if (soundOn) enableForest();
    else {
      currentCall?.disconnect();
      currentStrike?.disconnect();
    }
  };

  const attr = (id, key, v) => el(id).setAttribute(key, v);
  const fast = el("fast");
  fast.onclick = () => {
    tick(); // Account for all elapsed time at the previous rate.
    if (paused || (phase !== "walk" && phase !== "return")) return;
    rate = rate === 1 ? 3 : 1;
    fast.textContent = rate === 3 ? "恢复 ×1" : "快进 ×3";
    fast.classList.toggle("active", rate === 3);
  };
  function travel(direction) {
    fast.hidden = direction === "mine";
    if (fast.hidden) {
      rate = 1;
      fast.textContent = "快进 ×3";
      fast.classList.remove("active");
    }
    phase = direction;
    el("leave").textContent = direction === "walk" ? "返回金矿" : "回家";
    el("tip").textContent =
      direction === "mine"
        ? "点一下挖一铲 · 回程可丢金减重"
        : "自动赶路 · 每次最多丢 5 kg";
    if (direction === "mine") el("dig").textContent = "挖黄金";
  }
  function draw() {
    const ratio = time / day,
      walking = phase === "walk" || phase === "return";
    const pos = trail.getPointAtLength((1 - progress) * distance);
    const stride = walking && !reduced ? Math.sin(progress * 95) : 0;
    miner.setAttribute(
      "transform",
      `translate(${pos.x} ${pos.y}) scale(${phase === "walk" ? 1 : -1} 1)`,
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
    el("bag").firstElementChild.style.visibility = weight
      ? "visible"
      : "hidden";
    el("load").textContent = weight + " kg";
    const hint = paused
      ? "已暂停"
      : phase === "ready"
        ? "越重越慢。天黑没到家，黄金全丢！"
        : phase === "return"
          ? "正在返回金矿，到达后可继续挖。"
          : walking
            ? "正在回家，要不要回去再挖一铲？"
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
    fast.disabled = paused;
    el("leave").disabled = paused || phase === "ready";
  }
  function escapeAtNight() {
    phase = "escape";
    fast.hidden = true;
    el("pop").hidden = true;
    el("arm").innerHTML =
      path("M0 -39L-22 -32L-27 -41L-6 -53", "#ff9c54") +
      circle(-26, -39, 7, "#ffd9a0");
    el("legs").innerHTML =
      '<path id="leftFoot" d="M-7 -24V-5H-14" fill="none"/><path id="rightFoot" d="M7 -24V-5H0" fill="none"/>';
    attr("legs", "transform", "");

    const start = performance.now();
    const duration = reduced ? 1.35 : 1.65 + 1.55 * (1 - progress);
    const origin = trail.getPointAtLength((1 - progress) * distance);
    const bag = el("bag"),
      fear = el("fear"),
      eyes = board.querySelectorAll(".eyes");
    el("pause").disabled = true;
    el("dig").disabled = el("leave").disabled = true;
    el("hint").textContent = "嗷呜——林子里传来了狼嚎！";
    el("tip").textContent = "";
    attr("night", "opacity", 0.89);
    attr("sun", "opacity", 0);
    attr("wild", "opacity", 1);
    howl();
    function animate() {
      if (!board.isConnected) return;
      const t = (performance.now() - start) / 1000;
      eyes.forEach((eye, i) =>
        eye.setAttribute(
          "opacity",
          Math.min(1, Math.max(0, (t - 0.14 * i) * 6)),
        ),
      );
      const fright = t > 0.28;
      fear.setAttribute("opacity", fright ? 1 : 0);
      const toss = Math.min(1, Math.max(0, (t - 0.95) / 0.55));
      if (toss > 0) {
        if (bag.parentNode !== board) {
          board.insertBefore(bag, miner);
          el("load").textContent = "0 kg";
          el("hint").textContent = "扔下背包，快跑！";
        }
        const k = reduced ? 1 : toss;
        const scale = 1 + Math.min(weight / 75, 0.85) * (1 - k);
        bag.setAttribute(
          "transform",
          `translate(${origin.x + 22 * k} ${origin.y + 20 * k - 53 * Math.sin(k * Math.PI)}) rotate(${k * 100} 25 -38) scale(${scale})`,
        );
      }
      const run = reduced
        ? Number(t >= duration)
        : Math.min(1, Math.max(0, (t - 1.24) / (duration - 1.24)));
      const pos = trail.getPointAtLength((1 - progress) * (1 - run) * distance);
      const stride = reduced || !run ? 0 : Math.sin(t * 31);
      const tremble = fright && !run && !reduced ? 3 * Math.sin(t * 57) : 0;
      miner.setAttribute(
        "transform",
        `translate(${pos.x + tremble} ${pos.y - Math.abs(stride) * 7})`,
      );
      attr("body", "transform", `rotate(${run ? -18 : tremble} 0 -20)`);
      attr("leftFoot", "transform", `rotate(${stride * 45} -7 -24)`);
      attr("rightFoot", "transform", `rotate(${-stride * 45} 7 -24)`);
      attr(
        "arm",
        "transform",
        `rotate(${run ? -40 + stride * 27 : fright ? 19 : 0} 0 -39)`,
      );
      if (t < duration) {
        frame = requestAnimationFrame(animate);
        return;
      }
      miner.setAttribute("opacity", 0);
      attr("windowLight", "opacity", 1);
      finishRun(false);
    }
    animate();
  }
  function finishRun(win) {
    phase = "done";
    cancelAnimationFrame(frame);
    el("pause").disabled = true;
    el("playfield").hidden = true;
    el("result").hidden = false;
    const saved = win ? weight : 0;
    const summary =
      "摩根·豪泽尔指出，如果每次达成目标后都想「再多赚一点」，再多的财富也很难让人满足。为了追求并不需要的额外收益，我们甚至可能拿已经拥有的自由、声誉和幸福去冒险。懂得什么时候已经足够，是一项重要却常被忽视的理财能力。";
    if (win) {
      done["03"] = summary;
      try {
        localStorage.setItem("money-v1", JSON.stringify(done));
      } catch {}
      document.querySelector("#journal b").textContent = count();
    }
    const next = games.findIndex((g, j) => j && !done[g[0]]);
    el("result").innerHTML =
      `<h2>${win ? "安全到家！" : "人到家了，背包留在了山里。"}</h2>
 <strong>带回 ${saved} kg</strong>
 <small>挖到 ${mined} kg　·　丢弃 ${mined - weight} kg${win ? "" : "　·　遗失 " + weight + " kg"}</small>
 <section class="reading" id="chapter-note">
 <h3>第 3 章摘要 · 永远不够</h3>
 <p>${summary}</p>
 </section>
 <div class="row buttons"><button id="again">${win ? "再玩一局" : "重新出发"}</button>
 ${win ? `<button class="primary" onclick="${next < 0 ? "journal()" : "play(" + next + ")"}">${next < 0 ? "我的发现" : "下一章"} →</button>` : ""}</div>`;
    el("again").onclick = backpack;
  }
  // Integrate up to sunset, checking arrival first even if a frame spans both events.
  function tick() {
    if (phase === "escape" || phase === "done" || paused || !board.isConnected)
      return;
    const now = performance.now();
    const elapsed = Math.max(0, (now - last) / 1000);
    // Only accelerate the portion of a frame spent on the trail.
    const onTrail =
      phase === "return"
        ? progress * travelTime()
        : phase === "walk"
          ? eta()
          : 0;
    const accelerated = Math.min(elapsed, onTrail / rate);
    const dt = Math.min(day - time, elapsed + accelerated * (rate - 1));
    last = now;
    const arrived = phase === "walk" && dt >= eta() - 1e-8;
    if (phase === "walk") progress = arrived ? 1 : progress + dt / travelTime();
    if (phase === "return") {
      progress = Math.max(0, progress - dt / travelTime());
      if (progress < 1e-9) {
        progress = 0;
        travel("mine");
      }
    }
    time += dt;
    draw();
    if (arrived) finishRun(true);
    else if (time >= day) escapeAtNight();
  }
  function loop() {
    if (!board.isConnected || phase === "done") return;
    if (document.hidden && !paused) togglePause();
    if (!paused) tick();
    if (phase !== "done" && phase !== "escape")
      frame = requestAnimationFrame(loop);
  }
  function togglePause() {
    if (!paused) tick();
    if (phase === "done" || phase === "escape") return;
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
      (phase === "mine" || phase === "walk" || phase === "return")
    )
      togglePause();
  };
  el("pause").onclick = togglePause;
  el("dig").onclick = () => {
    if (phase === "ready") {
      enableForest();
      travel("mine");
      last = performance.now();
      el("pause").disabled = false;
      frame = requestAnimationFrame(loop);
    }
    const actionPhase = phase;
    tick();
    if (phase !== actionPhase || paused) return;
    const digging = phase === "mine";
    if (digging && time - lastDig < 0.7) return;
    const change = digging
      ? 2 + Math.floor(Math.random() * 4)
      : -Math.min(5, weight);
    weight += change;
    if (digging) {
      miningSound(change);
      mined += change;
      lastDig = time;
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
    if (paused || !["mine", "walk", "return"].includes(phase)) return;
    travel(phase === "walk" ? "return" : "walk");
    draw();
  };
  draw();
}
