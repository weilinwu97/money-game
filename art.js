const ink = "#163c32",
  gold = "#ffce45",
  coral = "#ff8057";
const path = (d, c = "none") => `<path d="${d}" fill="${c}"/>`;
const circle = (x, y, r, c) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const group = (t, s) => `<g transform="${t}">${s}</g>`;
const star = (x, y, k = 1) =>
  group(
    `translate(${x} ${y}) scale(${k})`,
    path("M0 -16Q2 -2 13 0Q2 2 0 16Q-2 2 -13 0Q-2 -2 0 -16Z", gold),
  );
const smile = path("M-12 -7v6M12 -7v6M-7 8q7 8 14 0");
const coin =
  circle(-9, 0, 61, "#ed932c") +
  circle(0, 0, 61, gold) +
  circle(0, 0, 49, "none") +
  group("scale(1.8)", smile) +
  path("M-36 7h6M30 7h6", coral);
const runner =
  path(
    "M-32 46L-70 83L-95 55M16 49L56 34L78 69M-52 -8Q-102 -26 -111 14M44 -26Q86 -18 91 -66",
  ) +
  path(
    "M-89 58Q-98 29 -112 48L-124 81Q-106 96 -89 58ZM65 68Q95 45 108 62L111 72L76 86Z",
    "#fffef7",
  ) +
  circle(-110, 18, 11, "white") +
  circle(92, -70, 11, "white") +
  group("rotate(-15)", coin);
const die =
  path("M-50 -32L4 -55L54 -26V31L-3 55L-50 25Z", "white") +
  path("M-50 -32L-3 -3L54 -26V31L-3 55V-3", coral) +
  [
    [0, -29],
    [-39, -10],
    [-15, 21],
    [11, 7],
    [39, -4],
    [11, 33],
    [39, 21],
  ]
    .map(([x, y]) => circle(x, y, 4, ink))
    .join("");
const lens =
  circle(-10, -12, 40, "#faf8ed") +
  circle(-10, -12, 31, "#b1e5da") +
  path("M12 21l34 36 13 -14 -37 -32Z", coral) +
  group("translate(-10 -12)", smile);
const plant =
  path(
    "M0 15V-28M0 -4Q-53 3 -49 -42Q-6 -46 0 -4M0 -22Q3 -65 48 -54Q45 -13 0 -22",
    "#60b681",
  ) +
  path("M-38 8H38L29 55H-29Z", coral) +
  group("translate(0 29)", smile);
const clock =
  circle(0, 0, 50, coral) +
  circle(0, 0, 40, "white") +
  path("M0 -26V0L21 9M-38 34l-13 17M38 34l13 17") +
  circle(0, 0, 4, ink) +
  path("M-55 -24Q-65 -64 -21 -55ZM55 -24Q65 -64 21 -55Z", gold);
function art(i, hero = false) {
  const body = hero
    ? star(70, 100) +
      star(372, 58) +
      star(299, 207, 0.65) +
      path("M0 358V318H107V275H234V228H363V178H510V360Z", "#68ad83") +
      path("M399 178V39M399 42L470 67L399 90Z", coral) +
      path("M54 202h48M93 222h26M110 112h24") +
      group(
        "translate(219 155) scale(1.23)",
        i === 0
          ? runner
          : group("scale(1.65)", [coin, lens, plant, die, clock][i]),
      )
    : star(43, 61, 0.64) +
      star(193, 99, 0.83) +
      group("translate(119 81) rotate(-8)", [coin, lens, plant, die, clock][i]);
  return `<svg aria-hidden="true" viewBox="${hero ? "0 0 500 350" : "0 0 240 160"}" stroke="${ink}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}
