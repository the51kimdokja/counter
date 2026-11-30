import React from "react";
import {
  VB_W,
  VB_H,
  GROUND_Y,
  TREE_X,
  CANOPY_Y,
  LAMP_X,
  BENCH_DX,
  BLOSSOM_BACK,
  BLOSSOM_MID,
  BLOSSOM_FRONT,
  buildTree,
  buildBlossoms,
  buildCanopyClouds,
  buildGroundPetals,
  buildShedPetals,
  buildPines,
  buildGrass,
  buildFrontFlowers,
  mulberry32,
} from "./sceneData";

/* -------------------------------------------------------------------------- */
/*  Everything is generated once, deterministically                           */
/* -------------------------------------------------------------------------- */
const TREE = buildTree();
const BLOSSOMS = buildBlossoms(TREE);
const CLOUDS = buildCanopyClouds(TREE);
const GROUND_PETALS = buildGroundPetals();
const SHED = buildShedPetals();
const PINES = buildPines();
const GRASS = buildGrass();
const FRONT_FLOWERS = buildFrontFlowers();

const PAIRS = (() => {
  const m = new Map();
  [...BLOSSOM_BACK, ...BLOSSOM_MID, ...BLOSSOM_FRONT].forEach((p) => m.set(p[0], p));
  return [...m.values()];
})();
const symId = (c1) => `bl${c1.slice(1)}`;

const SPARKLES = (() => {
  const rnd = mulberry32(3);
  const arr = [];
  for (let i = 0; i < 22; i++) {
    const t = TREE.tips[Math.floor(rnd() * TREE.tips.length)];
    arr.push({
      x: t.x + (rnd() - 0.5) * 80,
      y: t.y + (rnd() - 0.5) * 70,
      s: 2.5 + rnd() * 3.5,
      d: rnd() * 4,
      dur: 2.6 + rnd() * 2.4,
    });
  }
  return arr;
})();

const MOTES = (() => {
  const rnd = mulberry32(99);
  const arr = [];
  for (let i = 0; i < 16; i++) {
    arr.push({
      x: LAMP_X + (rnd() - 0.5) * 300,
      y: GROUND_Y - 60 - rnd() * 280,
      r: 0.8 + rnd() * 1.6,
      dur: 6 + rnd() * 6,
      delay: -rnd() * 10,
      dx: (rnd() - 0.5) * 40,
    });
  }
  return arr;
})();

const BARK_LINES = [
  `M ${TREE_X - 8} 692 C ${TREE_X - 10} 640 ${TREE_X - 8} 590 ${TREE_X - 9} 540`,
  `M ${TREE_X + 5} 692 C ${TREE_X + 8} 640 ${TREE_X + 5} 580 ${TREE_X + 6} 520`,
  `M ${TREE_X - 2} 570 C ${TREE_X - 4} 540 ${TREE_X} 510 ${TREE_X - 2} 480`,
  `M ${TREE_X - 15} 672 C ${TREE_X - 15} 650 ${TREE_X - 14} 630 ${TREE_X - 14} 612`,
];
const BARK_LIGHT = [
  `M ${TREE_X + 12} 686 C ${TREE_X + 13} 640 ${TREE_X + 10} 590 ${TREE_X + 10} 540`,
  `M ${TREE_X + 9} 590 C ${TREE_X + 10} 560 ${TREE_X + 8} 530 ${TREE_X + 8} 500`,
];

const Petal = ({ x, y, s, rot, c, delay }) => (
  <g className="ground-petal" style={{ animationDelay: `${delay}s` }}>
    <ellipse
      transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})`}
      rx={s}
      ry={s * 0.62}
      fill={c}
      opacity={0.92}
    />
  </g>
);

/* -------------------------------------------------------------------------- */
/*  Lamp post                                                                 */
/* -------------------------------------------------------------------------- */
function LampPost() {
  const L = LAMP_X;
  const iron = "url(#ironGrad)";
  return (
    <g>
      {/* contact shadow */}
      <ellipse cx={L} cy={GROUND_Y + 2} rx={30} ry={4.5} fill="rgba(0,0,0,0.45)" />
      {/* stepped base */}
      <rect x={L - 19} y={GROUND_Y - 12} width={38} height={12} rx={2} fill={iron} />
      <rect x={L - 14} y={GROUND_Y - 30} width={28} height={18} rx={2.5} fill={iron} />
      <path
        d={`M ${L - 14} ${GROUND_Y - 30} C ${L - 10} ${GROUND_Y - 44} ${L - 9} ${GROUND_Y - 56} ${L - 5} ${GROUND_Y - 62} L ${L + 5} ${GROUND_Y - 62} C ${L + 9} ${GROUND_Y - 56} ${L + 10} ${GROUND_Y - 44} ${L + 14} ${GROUND_Y - 30} Z`}
        fill={iron}
      />
      {/* pole */}
      <rect x={L - 4.5} y={398} width={9} height={GROUND_Y - 62 - 398 + 2} fill={iron} />
      <rect x={L + 1.6} y={398} width={1.6} height={GROUND_Y - 62 - 398} fill="#8d93b5" opacity={0.35} />
      {/* collars */}
      {[GROUND_Y - 66, 560, 470, 412].map((y, i) => (
        <g key={i}>
          <rect x={L - 8} y={y} width={16} height={6} rx={2.5} fill={iron} />
          <rect x={L - 8} y={y} width={16} height={1.5} rx={1} fill="#9aa0c4" opacity={0.35} />
        </g>
      ))}
      {/* scrollwork */}
      <path d={`M ${L} 440 C ${L - 26} 440 ${L - 30} 414 ${L - 17} 402`} stroke="#171a2e" strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d={`M ${L} 440 C ${L + 26} 440 ${L + 30} 414 ${L + 17} 402`} stroke="#171a2e" strokeWidth={3} fill="none" strokeLinecap="round" />
      <circle cx={L - 24} cy={432} r={3.2} fill="none" stroke="#171a2e" strokeWidth={2} />
      <circle cx={L + 24} cy={432} r={3.2} fill="none" stroke="#171a2e" strokeWidth={2} />
      {/* lantern platform */}
      <path d={`M ${L - 18} 392 L ${L + 18} 392 L ${L + 14} 384 L ${L - 14} 384 Z`} fill={iron} />
      {/* lantern glass */}
      <path d={`M ${L - 14} 384 L ${L + 14} 384 L ${L + 19} 334 L ${L - 19} 334 Z`} fill="url(#glassGrad)" />
      {/* inner flame / bulb */}
      <ellipse cx={L} cy={362} rx={7} ry={11} fill="#fffbea" />
      <ellipse cx={L} cy={362} rx={13} ry={18} fill="url(#coreGlow)" />
      {/* frame bars */}
      <path d={`M ${L - 14} 384 L ${L - 19} 334`} stroke="#12152a" strokeWidth={2.4} />
      <path d={`M ${L + 14} 384 L ${L + 19} 334`} stroke="#12152a" strokeWidth={2.4} />
      <path d={`M ${L} 384 L ${L} 334`} stroke="#12152a" strokeWidth={1.2} opacity={0.7} />
      {/* roof */}
      <path d={`M ${L - 25} 334 L ${L - 7} 314 L ${L + 7} 314 L ${L + 25} 334 Z`} fill={iron} />
      <rect x={L - 28} y={331} width={56} height={4.5} rx={2} fill={iron} />
      <rect x={L - 6} y={308} width={12} height={7} rx={2} fill={iron} />
      <circle cx={L} cy={303} r={3.4} fill="#1d2038" />
      <path d={`M ${L} 300 L ${L} 292`} stroke="#1d2038" strokeWidth={2} strokeLinecap="round" />
      {/* roof rim light */}
      <path d={`M ${L - 24} 333 L ${L - 7} 315.5`} stroke="#ffd58a" strokeWidth={1.1} opacity={0.5} />
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  Bench                                                                     */
/* -------------------------------------------------------------------------- */
function Bench() {
  return (
    <g transform={`translate(${BENCH_DX} ${GROUND_Y - 724})`}>
      <ellipse cx={556} cy={728} rx={150} ry={6} fill="rgba(0,0,0,0.38)" />
      <rect x={470} y={614} width={4} height={62} fill="#1b0e08" opacity={0.7} />
      <rect x={640} y={614} width={4} height={62} fill="#1b0e08" opacity={0.7} />
      <rect x={452} y={680} width={9} height={44} fill="url(#benchGrad)" rx={1.5} />
      <rect x={655} y={680} width={9} height={44} fill="url(#benchGrad)" rx={1.5} />
      {/* ornate iron-style leg curl */}
      <path d="M 452 724 C 440 724 438 712 446 710" stroke="#1b0e08" strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d="M 664 724 C 676 724 678 712 670 710" stroke="#1b0e08" strokeWidth={3} fill="none" strokeLinecap="round" />
      {/* seat */}
      <rect x={430} y={666} width={254} height={14} fill="url(#benchGrad)" rx={2.5} />
      <line x1={430} y1={674} x2={684} y2={674} stroke="#1b0e08" strokeWidth={0.8} opacity={0.5} />
      <rect x={430} y={666} width={254} height={3} fill="#e0a766" opacity={0.85} rx={2.5} />
      {/* backrest */}
      <rect x={438} y={604} width={238} height={10} fill="url(#benchGrad)" rx={2} />
      <rect x={438} y={604} width={238} height={2.5} fill="#e8b878" opacity={0.8} rx={2} />
      {[452, 496, 540, 584, 628, 657].map((x) => (
        <rect key={x} x={x} y={614} width={5} height={54} fill="url(#benchGrad)" />
      ))}
      <rect x={425} y={648} width={12} height={4} fill="url(#benchGrad)" rx={1.5} />
      <rect x={677} y={648} width={12} height={4} fill="url(#benchGrad)" rx={1.5} />
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  Main scene                                                                */
/* -------------------------------------------------------------------------- */
export default function NightScene({
  compact = false,
  showGround = true,
  showTree = true,
  showFlowers = true,
  showPetals = true,
  children,
}) {
  const L = LAMP_X;
  const layer = (n) => BLOSSOMS.filter((b) => b.layer === n);

  return (
    <svg
      viewBox={compact ? `-10 0 830 ${VB_H}` : `0 0 ${VB_W} ${VB_H}`}
      className="w-full h-full"
      style={{ overflow: "visible" }}
      preserveAspectRatio="xMidYMax meet"
      data-testid="night-scene"
    >
      <defs>
        {/* ----- trunk, wood, iron ----- */}
        <linearGradient id="trunkGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1a0f16" />
          <stop offset="0.55" stopColor="#3a232b" />
          <stop offset="1" stopColor="#7a4a52" />
        </linearGradient>
        <linearGradient id="benchGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a5530" />
          <stop offset="1" stopColor="#3a1d0e" />
        </linearGradient>
        <linearGradient id="ironGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0f1121" />
          <stop offset="0.6" stopColor="#23274a" />
          <stop offset="1" stopColor="#3b4170" />
        </linearGradient>
        <linearGradient id="glassGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe9b0" />
          <stop offset="1" stopColor="#ffbf66" />
        </linearGradient>

        {/* ----- light ----- */}
        <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fffbe8" stopOpacity="0.95" />
          <stop offset="0.5" stopColor="#ffd98a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffb85c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="lampHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffe3a3" stopOpacity="0.85" />
          <stop offset="0.18" stopColor="#ffc872" stopOpacity="0.45" />
          <stop offset="0.5" stopColor="#ff9f5a" stopOpacity="0.14" />
          <stop offset="1" stopColor="#ff8a4a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="coneGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd88f" stopOpacity="0.42" />
          <stop offset="0.6" stopColor="#ffbd6e" stopOpacity="0.14" />
          <stop offset="1" stopColor="#ffb060" stopOpacity="0.05" />
        </linearGradient>
        <radialGradient id="poolGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffd58a" stopOpacity="0.6" />
          <stop offset="0.55" stopColor="#ffb665" stopOpacity="0.22" />
          <stop offset="1" stopColor="#ffa050" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="cloudGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#e790b5" stopOpacity="0.7" />
          <stop offset="0.6" stopColor="#d97fa6" stopOpacity="0.28" />
          <stop offset="1" stopColor="#d97fa6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="canopyGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffb3d1" stopOpacity="0.3" />
          <stop offset="1" stopColor="#ffb3d1" stopOpacity="0" />
        </radialGradient>

        {/* ----- landscape ----- */}
        <linearGradient id="groundGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d2b48" />
          <stop offset="0.35" stopColor="#13203a" />
          <stop offset="1" stopColor="#070c1b" />
        </linearGradient>
        <linearGradient id="farHill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a2d63" />
          <stop offset="1" stopColor="#1f1d4a" />
        </linearGradient>
        <linearGradient id="midHill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#25234f" />
          <stop offset="1" stopColor="#141636" />
        </linearGradient>
        <linearGradient id="mistGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b9c8ff" stopOpacity="0" />
          <stop offset="1" stopColor="#b9c8ff" stopOpacity="0.2" />
        </linearGradient>
        <filter id="softBlur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <filter id="coreBlur" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="9" />
        </filter>

        {/* ----- one blossom per palette pair ----- */}
        {PAIRS.map(([c1, c2]) => (
          <g id={symId(c1)} key={c1}>
            {[0, 72, 144, 216, 288].map((a) => (
              <path
                key={a}
                transform={`rotate(${a})`}
                d="M 0 -1 C -5.6 -3 -6.6 -9.6 -3.2 -12 L 0 -10 L 3.2 -12 C 6.6 -9.6 5.6 -3 0 -1 Z"
                fill={c1}
                stroke={c2}
                strokeWidth={0.55}
              />
            ))}
            <circle r={1.9} fill="#d8467c" />
            {[0, 72, 144, 216, 288].map((a) => (
              <circle key={a} cx={Math.sin((a * Math.PI) / 180) * 3.3} cy={-Math.cos((a * Math.PI) / 180) * 3.3} r={0.7} fill="#ffe08a" />
            ))}
          </g>
        ))}
      </defs>

      {/* ================= distant hills + pines ================= */}
      {showGround && (
        <g className="fade-in" style={{ animationDelay: "0.35s" }}>
          <path
            d={`M -500 ${GROUND_Y} L -500 ${GROUND_Y - 120} Q 160 ${GROUND_Y - 210} 420 ${GROUND_Y - 120} T 860 ${GROUND_Y - 150} T 1180 ${GROUND_Y - 120} T ${VB_W + 500} ${GROUND_Y - 150} L ${VB_W + 500} ${GROUND_Y} Z`}
            fill="url(#farHill)"
            opacity={0.85}
          />
          <path
            d={`M -500 ${GROUND_Y} L -500 ${GROUND_Y - 70} Q 240 ${GROUND_Y - 120} 520 ${GROUND_Y - 62} T 980 ${GROUND_Y - 78} T ${VB_W + 500} ${GROUND_Y - 60} L ${VB_W + 500} ${GROUND_Y} Z`}
            fill="url(#midHill)"
          />
          {PINES.map((p, i) => {
            const base = GROUND_Y - 48 - (i % 3) * 6;
            const tone = p.shade > 0.5 ? "#0f1230" : "#161a3d";
            return (
              <g key={i} opacity={0.95}>
                <path
                  d={`M ${p.x} ${base - p.h} L ${p.x + p.w / 2} ${base - p.h * 0.45} L ${p.x + p.w * 0.28} ${base - p.h * 0.45} L ${p.x + p.w * 0.62} ${base} L ${p.x - p.w * 0.62} ${base} L ${p.x - p.w * 0.28} ${base - p.h * 0.45} L ${p.x - p.w / 2} ${base - p.h * 0.45} Z`}
                  fill={tone}
                />
              </g>
            );
          })}
          {/* tiny glowing windows on the far hill */}
          {[
            [905, GROUND_Y - 142],
            [940, GROUND_Y - 138],
            [1120, GROUND_Y - 126],
          ].map(([x, y], i) => (
            <rect key={i} x={x} y={y} width={3} height={3} fill="#ffd58a" opacity={0.7} className="window-lit" style={{ animationDelay: `${i * 0.9}s` }} />
          ))}
        </g>
      )}

      {/* ================= mist ================= */}
      {showGround && (
        <g className="fade-in" style={{ animationDelay: "0.8s" }}>
          <rect x={-500} y={GROUND_Y - 90} width={VB_W + 1000} height={100} fill="url(#mistGrad)" />
          <ellipse className="mist-a" cx={380} cy={GROUND_Y - 6} rx={340} ry={22} fill="#c7d3ff" opacity={0.08} />
          <ellipse className="mist-b" cx={1040} cy={GROUND_Y - 2} rx={380} ry={20} fill="#c7d3ff" opacity={0.07} />
        </g>
      )}

      {/* ================= ground ================= */}
      {showGround && (
        <g>
          <g className="fade-in" style={{ animationDelay: "0.25s" }}>
            <path
              d={`M -500 ${GROUND_Y + 2} L 160 ${GROUND_Y} L 820 ${GROUND_Y} Q 1100 ${GROUND_Y - 8} ${VB_W + 500} ${GROUND_Y + 4} L ${VB_W + 500} ${VB_H + 40} L -500 ${VB_H + 40} Z`}
              fill="url(#groundGrad)"
            />
            {/* soft ridges of frosted grass across the lawn */}
            {[0, 1, 2, 3].map((i) => (
              <path
                key={i}
                d={`M -500 ${GROUND_Y + 28 + i * 32} Q 360 ${GROUND_Y + 14 + i * 32} 700 ${GROUND_Y + 30 + i * 32} T ${VB_W + 500} ${GROUND_Y + 26 + i * 32}`}
                stroke="#6f86c4"
                strokeWidth={1}
                fill="none"
                opacity={0.1 - i * 0.015}
              />
            ))}
          </g>
          {/* the frosty horizon line spreads out from where the seed lands */}
          <rect
            className="ground-line"
            x={50}
            y={GROUND_Y - 1.5}
            width={VB_W - 100}
            height={3}
            rx={1.5}
            fill="#9fb8e8"
            opacity={0.35}
            style={{ transformOrigin: `${TREE_X}px ${GROUND_Y}px` }}
          />
          {/* grass tufts */}
          <g className="fade-in" style={{ animationDelay: "0.7s" }}>
            {GRASS.map((g, i) => (
              <path
                key={i}
                d={`M ${g.x} ${GROUND_Y + 2} Q ${g.x + g.lean} ${GROUND_Y - g.h * 0.6} ${g.x + g.lean * 1.6} ${GROUND_Y - g.h}`}
                stroke={g.lit ? "#8a8f6a" : "#33467a"}
                strokeWidth={1.2}
                strokeLinecap="round"
                fill="none"
                opacity={g.lit ? 0.7 : 0.6}
              />
            ))}
          </g>
          {/* little night flowers in the foreground */}
          <g className="fade-in" style={{ animationDelay: "1.1s" }}>
            {FRONT_FLOWERS.map((f, i) => (
              <g key={i} transform={`translate(${f.x.toFixed(1)} ${f.y.toFixed(1)})`} opacity={0.85}>
                {[0, 72, 144, 216, 288].map((a) => (
                  <ellipse key={a} transform={`rotate(${a})`} cy={-f.r * 0.6} rx={f.r * 0.42} ry={f.r * 0.6} fill={f.c} />
                ))}
                <circle r={f.r * 0.25} fill="#ffe9a8" />
              </g>
            ))}
          </g>
        </g>
      )}

      {/* ================= warm light pool on the ground ================= */}
      {showTree && (
        <g className="light-pool" style={{ transformOrigin: `${L}px ${GROUND_Y}px`, animationDelay: "2.6s" }}>
          <g className="lamp-flicker" style={{ mixBlendMode: "screen" }}>
            <ellipse cx={L - 40} cy={GROUND_Y + 14} rx={330} ry={46} fill="url(#poolGrad)" />
            <ellipse cx={L - 10} cy={GROUND_Y + 8} rx={150} ry={20} fill="url(#poolGrad)" />
          </g>
        </g>
      )}

      {/* ================= TREE ================= */}
      {showTree && (
        <g>
          {/* shadow */}
          <ellipse className="fade-in" cx={TREE_X + 14} cy={GROUND_Y + 8} rx={150} ry={11} fill="rgba(0,0,0,0.38)" style={{ animationDelay: "0.2s" }} />

          {/* roots */}
          <g className="grow-up" style={{ animationDelay: "0.1s", transformOrigin: `${TREE_X}px ${GROUND_Y}px` }}>
            <path d={`M ${TREE_X - 36} ${GROUND_Y - 2} C ${TREE_X - 62} ${GROUND_Y + 2} ${TREE_X - 84} ${GROUND_Y + 1} ${TREE_X - 104} ${GROUND_Y + 8}`} stroke="#241520" strokeWidth={8} strokeLinecap="round" fill="none" />
            <path d={`M ${TREE_X + 36} ${GROUND_Y - 2} C ${TREE_X + 64} ${GROUND_Y + 3} ${TREE_X + 90} ${GROUND_Y + 2} ${TREE_X + 120} ${GROUND_Y + 9}`} stroke="#4a2c34" strokeWidth={8} strokeLinecap="round" fill="none" />
            <path d={`M ${TREE_X - 8} ${GROUND_Y - 2} C ${TREE_X - 14} ${GROUND_Y + 8} ${TREE_X - 26} ${GROUND_Y + 12} ${TREE_X - 44} ${GROUND_Y + 14}`} stroke="#2a1822" strokeWidth={6} strokeLinecap="round" fill="none" />
          </g>

          {/* trunk (filled, tapered, with flared base) */}
          <path
            className="grow-up"
            d={`M ${TREE_X - 48} ${GROUND_Y + 1}
                C ${TREE_X - 30} ${GROUND_Y - 5} ${TREE_X - 26} ${GROUND_Y - 26} ${TREE_X - 21} ${GROUND_Y - 62}
                C ${TREE_X - 16} ${GROUND_Y - 112} ${TREE_X - 19} ${GROUND_Y - 182} ${TREE_X - 12} ${GROUND_Y - 236}
                L ${TREE_X + 11} ${GROUND_Y - 236}
                C ${TREE_X + 17} ${GROUND_Y - 182} ${TREE_X + 14} ${GROUND_Y - 112} ${TREE_X + 21} ${GROUND_Y - 62}
                C ${TREE_X + 26} ${GROUND_Y - 26} ${TREE_X + 30} ${GROUND_Y - 5} ${TREE_X + 49} ${GROUND_Y + 1} Z`}
            fill="url(#trunkGrad)"
            style={{ transformOrigin: `${TREE_X}px ${GROUND_Y}px` }}
          />
          {BARK_LINES.map((d, i) => (
            <path key={i} className="draw" pathLength={1} d={d} stroke="#150b11" strokeWidth={1.4} fill="none" opacity={0.6} strokeLinecap="round" style={{ animationDelay: `${0.4 + i * 0.12}s` }} />
          ))}
          {BARK_LIGHT.map((d, i) => (
            <path key={i} className="draw" pathLength={1} d={d} stroke="#a46d78" strokeWidth={1.2} fill="none" opacity={0.4} strokeLinecap="round" style={{ animationDelay: `${0.5 + i * 0.12}s` }} />
          ))}

          {/* branches */}
          {TREE.branches.map((b, i) => (
            <path
              key={i}
              className="draw"
              pathLength={1}
              d={b.d}
              stroke={["#2f1b24", "#38222b", "#412832", "#4a303a"][b.depth]}
              strokeWidth={b.w}
              strokeLinecap="round"
              fill="none"
              style={{ animationDelay: `${0.35 + b.delay}s` }}
            />
          ))}

          {/* canopy: soft glow behind everything */}
          {showFlowers && (
            <g>
              <circle className="fade-in" cx={TREE_X} cy={CANOPY_Y} r={270} fill="url(#canopyGlow)" style={{ animationDelay: "0.4s", animationDuration: "3.2s" }} />
              {CLOUDS.map((c, i) => (
                <circle key={i} className="fade-in" cx={c.x} cy={c.y} r={c.r} fill="url(#cloudGrad)" opacity={c.o} style={{ animationDelay: `${i * 0.03}s` }} />
              ))}
            </g>
          )}

          {/* blossoms, back → front */}
          {showFlowers &&
            [0, 1, 2].map((n) => (
              <g key={n}>
                {layer(n).map((b) => (
                  <g key={b.id} className="bloom" style={{ animationDelay: `${b.delay * 1.6 + n * 0.35}s` }}>
                    <use
                      href={`#${symId(b.c1)}`}
                      transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${b.rot.toFixed(0)}) scale(${(b.r / 10).toFixed(2)})`}
                    />
                  </g>
                ))}
              </g>
            ))}

          {/* twinkles in the canopy */}
          {showFlowers && (
            <g>
              {SPARKLES.map((s, i) => (
                <g key={i} transform={`translate(${s.x.toFixed(1)} ${s.y.toFixed(1)})`}>
                  <g className="sparkle" style={{ animationDelay: `${3 + s.d}s`, animationDuration: `${s.dur}s` }}>
                    <path d={`M 0 ${-s.s * 2} L ${s.s * 0.5} ${-s.s * 0.5} L ${s.s * 2} 0 L ${s.s * 0.5} ${s.s * 0.5} L 0 ${s.s * 2} L ${-s.s * 0.5} ${s.s * 0.5} L ${-s.s * 2} 0 L ${-s.s * 0.5} ${-s.s * 0.5} Z`} fill="#fff4d6" />
                  </g>
                </g>
              ))}
            </g>
          )}
        </g>
      )}

      {/* ================= BENCH ================= */}
      {showTree && (
        <g className="fade-up" style={{ animationDelay: "1.1s" }}>
          <Bench />
        </g>
      )}

      {/* ================= fallen blossoms: under the tree → bench ================= */}
      {showTree && showPetals && (
        <g>
          {GROUND_PETALS.map((p) => (
            <Petal key={p.id} {...p} />
          ))}
        </g>
      )}

      {/* ================= LAMP ================= */}
      {showTree && (
        <g>
          {/* wide warm halo + beam wash (screen blend = real light) */}
          <g className="light-flow" style={{ transformOrigin: `${L}px 362px`, animationDelay: "1.9s" }}>
            <g className="lamp-flicker" style={{ mixBlendMode: "screen" }}>
              <circle cx={L} cy={362} r={470} fill="url(#lampHalo)" opacity={0.75} />
            </g>
          </g>
          <g className="light-cone" style={{ transformOrigin: `${L}px 384px`, animationDelay: "2.2s" }}>
            <g className="lamp-flicker" style={{ mixBlendMode: "screen" }}>
              <path d={`M ${L - 18} 384 L ${L + 18} 384 L ${L + 250} ${GROUND_Y + 10} L ${L - 250} ${GROUND_Y + 10} Z`} fill="url(#coneGrad)" />
            </g>
          </g>
          <g className="fade-up" style={{ animationDelay: "1.5s" }}>
            <LampPost />
          </g>
          {/* hot core bloom on the bulb */}
          <g className="light-core" style={{ animationDelay: "1.5s" }}>
            <g className="lamp-flicker" style={{ mixBlendMode: "screen" }}>
              <ellipse cx={L} cy={362} rx={26} ry={32} fill="#ffd98a" opacity={0.9} filter="url(#coreBlur)" />
              <circle cx={L} cy={362} r={96} fill="url(#lampHalo)" />
            </g>
          </g>
          {/* floating dust motes in the light */}
          <g>
            {MOTES.map((m, i) => (
              <circle
                key={i}
                className="mote"
                cx={m.x}
                cy={m.y}
                r={m.r}
                fill="#ffe2a8"
                style={{ animationDuration: `${m.dur}s`, animationDelay: `${m.delay}s`, "--dx": `${m.dx}px` }}
              />
            ))}
          </g>
        </g>
      )}

      {/* ================= petals drifting off the canopy ================= */}
      {showTree && showPetals && (
        <g>
          {SHED.map((p) => (
            <g key={p.id} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`}>
              <g className="shed" style={{ animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s`, "--fall": `${p.fall}px`, "--drift": `${p.drift}px` }}>
                <ellipse rx={p.s} ry={p.s * 0.62} fill={p.c} />
              </g>
            </g>
          ))}
        </g>
      )}

      {children}
    </svg>
  );
}
