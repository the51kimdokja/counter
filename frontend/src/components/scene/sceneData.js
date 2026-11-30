/* -------------------------------------------------------------------------- */
/*  Pure, deterministic scene data (seeded RNG so the tree is always the same) */
/* -------------------------------------------------------------------------- */

export const VB_W = 1400;
export const VB_H = 860;
export const GROUND_Y = 700;
export const TREE_X = 292;
export const CANOPY_Y = 290;
export const LAMP_X = 722;
export const BENCH_DX = -52;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const lerp = (a, b, t) => a + (b - a) * t;

/* ------------------------------ blossom palette --------------------------- */
// [petal, edge]  — back layers are deeper pink, front layers catch the light
export const BLOSSOM_BACK = [
  ["#e08bb0", "#c9709a"],
  ["#e79bbb", "#cf7aa3"],
  ["#d97fa6", "#bf6590"],
];
export const BLOSSOM_MID = [
  ["#f4b3cd", "#e08bb0"],
  ["#f7c3d8", "#e79bbb"],
  ["#efa6c4", "#dc82a9"],
];
export const BLOSSOM_FRONT = [
  ["#ffd9e8", "#f4b3cd"],
  ["#ffe8f1", "#f7c3d8"],
  ["#ffcfe2", "#f0a9c6"],
  ["#fff4f8", "#fbd0e0"],
];

/* --------------------------------- tree ----------------------------------- */
export function buildTree() {
  const rnd = mulberry32(2911);
  const branches = [];
  const nodes = []; // points where blossom clusters can sit
  const tips = [];

  const MAX_DEPTH = 3;

  const grow = (x, y, ang, len, w, depth, delay) => {
    const bend = (rnd() - 0.5) * 0.7;
    const x2 = x + Math.cos(ang) * len;
    const y2 = y + Math.sin(ang) * len;
    const cx = x + Math.cos(ang + bend) * len * 0.55;
    const cy = y + Math.sin(ang + bend) * len * 0.55;
    branches.push({
      d: `M ${x.toFixed(1)} ${y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`,
      w,
      depth,
      delay,
    });
    if (depth >= 1) nodes.push({ x: (x + x2) / 2, y: (y + y2) / 2, depth });
    if (depth >= 2) nodes.push({ x: x2, y: y2, depth });

    if (depth < MAX_DEPTH) {
      const n = depth === 0 ? 3 : 2;
      const spread = depth === 0 ? 0.62 : 0.78;
      for (let i = 0; i < n; i++) {
        const a2 = ang + (i - (n - 1) / 2) * spread + (rnd() - 0.5) * 0.35;
        grow(x2, y2, a2, len * (0.68 + rnd() * 0.1), w * 0.64, depth + 1, delay + 0.3);
      }
    } else {
      tips.push({ x: x2, y: y2 });
    }
  };

  // primary limbs leave the trunk at different heights, fanning out
  const limbs = [
    { y: 478, ang: -Math.PI / 2 - 1.0, len: 104, w: 8.5 },
    { y: 468, ang: -Math.PI / 2 + 1.0, len: 100, w: 8.5 },
    { y: 452, ang: -Math.PI / 2 - 0.52, len: 118, w: 9 },
    { y: 450, ang: -Math.PI / 2 + 0.52, len: 116, w: 9 },
    { y: 440, ang: -Math.PI / 2 + 0.02, len: 122, w: 9.5 },
  ];
  limbs.forEach((l, i) => grow(TREE_X + (i % 2 ? 3 : -3), l.y, l.ang, l.len, l.w, 0, 0.5 + i * 0.05));

  return { branches, nodes, tips };
}

/* -------------------------------- blossoms -------------------------------- */
export function buildBlossoms(tree) {
  const rnd = mulberry32(77);
  const blossoms = [];
  let id = 0;
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5; // ~[-1,1]

  const add = (cx, cy, spread, count, layer, palette, rMin, rMax, delayBase) => {
    for (let i = 0; i < count; i++) {
      const a = rnd() * Math.PI * 2;
      const d = Math.sqrt(rnd()) * spread;
      const pal = pick(palette);
      blossoms.push({
        id: id++,
        x: cx + Math.cos(a) * d + gauss() * 4,
        y: cy + Math.sin(a) * d * 0.82 + gauss() * 4,
        r: rMin + rnd() * (rMax - rMin),
        rot: rnd() * 360,
        c1: pal[0],
        c2: pal[1],
        layer,
        delay: delayBase + rnd() * 1.5,
      });
    }
  };

  // back mass — deep colours, bigger spread, gives the canopy volume
  tree.tips.forEach((t) => add(t.x, t.y, 46, 4, 0, BLOSSOM_BACK, 8, 12, 0));
  tree.nodes.filter((n) => n.depth >= 2).forEach((n) => add(n.x, n.y, 40, 3, 0, BLOSSOM_BACK, 8, 12, 0.1));

  // mid layer
  tree.tips.forEach((t) => add(t.x, t.y, 40, 6, 1, BLOSSOM_MID, 8, 13, 0.3));
  tree.nodes.filter((n) => n.depth >= 2).forEach((n) => add(n.x, n.y, 34, 4, 1, BLOSSOM_MID, 8, 12, 0.4));

  // front layer — light colours, mostly on the outside of the canopy
  tree.tips.forEach((t) => add(t.x, t.y, 34, 6, 2, BLOSSOM_FRONT, 7, 12, 0.6));
  tree.nodes.filter((n) => n.depth === 3).forEach((n) => add(n.x, n.y, 28, 3, 2, BLOSSOM_FRONT, 7, 11, 0.7));

  // a few blossoms hanging lower on the limbs
  tree.nodes.filter((n) => n.depth === 1).forEach((n) => add(n.x, n.y + 10, 22, 4, 2, BLOSSOM_FRONT, 6, 10, 0.9));

  return blossoms;
}

/* soft glow clumps that sit behind the flowers for a dreamy volume */
export function buildCanopyClouds(tree) {
  const rnd = mulberry32(404);
  const arr = [];
  tree.tips.forEach((t, i) => {
    if (i % 2 === 0)
      arr.push({
        x: t.x + (rnd() - 0.5) * 20,
        y: t.y + (rnd() - 0.5) * 20,
        r: 46 + rnd() * 30,
        o: 0.34 + rnd() * 0.2,
      });
  });
  return arr;
}

/* ------------------------------- stars ------------------------------------ */
export function buildStars() {
  const rnd = mulberry32(31);
  const stars = [];
  for (let i = 0; i < 190; i++) {
    const y = Math.pow(rnd(), 1.35) * 78; // more stars higher up
    const big = rnd() > 0.93;
    stars.push({
      id: i,
      x: rnd() * 100,
      y,
      size: big ? 2.4 + rnd() * 1.6 : 0.8 + rnd() * 1.4,
      dur: 2.4 + rnd() * 4.5,
      delay: rnd() * 6,
      o: 0.45 + rnd() * 0.55,
      tint: ["#ffffff", "#dfe8ff", "#fff1dc", "#ffd9ec"][Math.floor(rnd() * 4)],
      cross: big,
    });
  }
  return stars;
}

/* ------------------------------ snowflakes -------------------------------- */
export function buildSnow(count = 70) {
  const rnd = mulberry32(8);
  const flakes = [];
  for (let i = 0; i < count; i++) {
    const near = rnd() > 0.72; // a few big, blurry foreground flakes
    const crystal = !near && rnd() > 0.55;
    flakes.push({
      id: i,
      left: rnd() * 100,
      size: near ? 9 + rnd() * 8 : crystal ? 9 + rnd() * 8 : 3 + rnd() * 4,
      dur: near ? 9 + rnd() * 5 : 12 + rnd() * 12,
      delay: -rnd() * 24, // negative so the screen is already full of snow
      sway: 14 + rnd() * 46,
      swayDur: 3.5 + rnd() * 4,
      spinDur: 6 + rnd() * 10,
      o: near ? 0.55 : 0.5 + rnd() * 0.45,
      blur: near ? 1.6 : 0,
      crystal,
      near,
    });
  }
  return flakes;
}

/* ------------------- fallen blossoms on the ground ------------------------ */
// Densest right under the tree, then a wavy stream that thins out toward the
// bench and trails off near the lamp.
export function buildGroundPetals() {
  const rnd = mulberry32(555);
  const petals = [];
  const pal = ["#ffd9e8", "#f7c3d8", "#f4b3cd", "#ffe8f1", "#efa6c4", "#fff4f8"];
  const benchLeft = 375;
  const benchRight = 640;

  const push = (x, y, s, i, onBench = false) => {
    petals.push({
      id: i,
      x,
      y,
      s,
      rot: rnd() * 360,
      c: pal[Math.floor(rnd() * pal.length)],
      delay: 0.2 + rnd() * 2.6,
      onBench,
    });
  };

  let i = 0;
  // the pool beneath the tree
  for (let k = 0; k < 120; k++) {
    const x = TREE_X + (rnd() + rnd() - 1) * 120;
    const y = GROUND_Y + 6 + rnd() * rnd() * 52;
    push(x, y, 3.4 + rnd() * 2.6, i++);
  }
  // the stream flowing toward the bench
  for (let k = 0; k < 110; k++) {
    const t = Math.pow(rnd(), 1.4); // 0..1 along the stream (denser near tree)
    const x = lerp(TREE_X + 30, LAMP_X - 20, t);
    const wave = Math.sin(t * 7.5) * 9;
    const y = GROUND_Y + 8 + wave + (rnd() - 0.2) * 22 * (1 - t * 0.4) + t * 8;
    if (x > benchLeft + 20 && x < benchRight - 20 && y < GROUND_Y + 12) continue; // keep legs clear
    push(x, y, 3 + rnd() * 2.4, i++);
  }
  // a few resting on the bench seat itself
  for (let k = 0; k < 9; k++) {
    push(lerp(benchLeft + 18, benchRight - 24, rnd()), GROUND_Y - 57 + rnd() * 3, 3 + rnd() * 1.6, i++, true);
  }
  return petals;
}

/* petals that drift off the canopy and settle (a gentle, local shedding) */
export function buildShedPetals() {
  const rnd = mulberry32(909);
  const arr = [];
  for (let i = 0; i < 14; i++) {
    arr.push({
      id: i,
      x: TREE_X + (rnd() - 0.5) * 340,
      y: CANOPY_Y - 40 + rnd() * 140,
      fall: GROUND_Y - 10 - (CANOPY_Y - 40) + rnd() * 40,
      drift: (rnd() - 0.2) * 150,
      dur: 9 + rnd() * 7,
      delay: -rnd() * 14,
      s: 4 + rnd() * 3,
      c: ["#ffd9e8", "#f7c3d8", "#fff4f8"][i % 3],
    });
  }
  return arr;
}

/* ----------------------------- distant scenery ---------------------------- */
export function buildPines() {
  const rnd = mulberry32(12);
  const pines = [];
  for (let x = 40; x < 1400; x += 22 + rnd() * 26) {
    if (x > 120 && x < 470) continue; // keep clear behind the blossom tree
    pines.push({ x, h: 34 + rnd() * 62, w: 12 + rnd() * 12, shade: rnd() });
  }
  return pines;
}

export function buildGrass() {
  const rnd = mulberry32(21);
  const arr = [];
  for (let x = 10; x < 1400; x += 9 + rnd() * 12) {
    arr.push({ x, h: 5 + rnd() * 10, lean: (rnd() - 0.5) * 6, lit: Math.abs(x - LAMP_X) < 260 });
  }
  return arr;
}

export function buildFrontFlowers() {
  const rnd = mulberry32(64);
  const arr = [];
  for (let i = 0; i < 26; i++) {
    let x;
    do {
      x = 30 + rnd() * 1340;
    } while (x > 180 && x < 780);
    arr.push({ x, y: GROUND_Y + 14 + rnd() * 90, r: 3 + rnd() * 3, c: ["#f7c3d8", "#e0c3fc", "#fff4f8", "#c6d8ff"][i % 4] });
  }
  return arr;
}

/* ---------------------------- birthday countdown -------------------------- */
// Target: 29 November, 00:00 in New York (US Eastern).  On 29 Nov the US has
// always left daylight time (it ends the first Sunday of November), so the
// offset is a fixed UTC-5 — the countdown is exact with no DST maths.
const targetFor = (year) => Date.UTC(year, 10, 29, 5, 0, 0, 0);

export function nextBirthdayMs(now = Date.now()) {
  let year = new Date(now).getUTCFullYear();
  let t = targetFor(year);
  while (t <= now) t = targetFor(++year);
  return t;
}

export function isBirthdayInNY(now = Date.now()) {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      month: "numeric",
      day: "numeric",
    }).formatToParts(new Date(now));
    const m = Number(parts.find((p) => p.type === "month").value);
    const d = Number(parts.find((p) => p.type === "day").value);
    return m === 11 && d === 29;
  } catch (e) {
    return false;
  }
}

export function breakdown(now = Date.now()) {
  const diff = Math.max(0, nextBirthdayMs(now) - now);
  const total = Math.floor(diff / 1000);
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor(total / 3600) % 24,
    minutes: Math.floor(total / 60) % 60,
    seconds: total % 60,
  };
}
