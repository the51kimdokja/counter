import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import useAmbientSynth from "@/hooks/useAmbientSynth";
import NightScene from "@/components/scene/NightScene";
import Sky from "@/components/scene/Sky";
import Snow from "@/components/scene/Snow";
import { GROUND_Y, TREE_X, CANOPY_Y, breakdown, isBirthdayInNY } from "@/components/scene/sceneData";

/* -------------------------------------------------------------------------- */
/*  A little universe for tini — an interactive love letter.                  */
/*  Phases: idle → morph → falling → ground → growing → blooming → complete   */
/* -------------------------------------------------------------------------- */

const pad = (n, w = 2) => String(n).padStart(w, "0");

/* Countdown to 29 November (US Eastern). Loops by itself: the moment the date
   is reached the target rolls over to the following year. */
const useBirthdayCountdown = () => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return { ...breakdown(now), today: isBirthdayInNY(now) };
};

const useCompact = () => {
  const get = () => (typeof window !== "undefined" ? window.innerWidth < 768 : false);
  const [compact, setCompact] = useState(get);
  useEffect(() => {
    const on = () => setCompact(get());
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return compact;
};

/* -------------------------------------------------------------------------- */
/*  The seed: a glowing blossom-bud that falls and plants the tree            */
/* -------------------------------------------------------------------------- */
function Seed({ phase, compact }) {
  const R = compact ? 34 : 26;
  const fallDistance = GROUND_Y - R * 0.8 - CANOPY_Y;

  const anim = (() => {
    if (phase === "idle" || phase === "morph") return { y: 0, opacity: 1 };
    if (phase === "falling") return { y: fallDistance, opacity: 1 };
    return { y: fallDistance, opacity: 0 };
  })();
  const squash = (() => {
    if (phase === "falling") return { scaleX: 1.15, scaleY: 0.88 };
    if (phase === "ground" || phase === "growing") return { scaleX: 2.2, scaleY: 0.08 };
    return { scaleX: 1, scaleY: 1 };
  })();

  if (phase === "blooming" || phase === "complete") return null;

  return (
    <g transform={`translate(${TREE_X} ${CANOPY_Y})`} data-testid="seed">
      <defs>
        <radialGradient id="seedFill" cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor="#fff4f8" />
          <stop offset="0.45" stopColor="#ff9fc4" />
          <stop offset="1" stopColor="#c93a7c" />
        </radialGradient>
        <radialGradient id="seedAura" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ff8fbd" stopOpacity="0.6" />
          <stop offset="1" stopColor="#ff8fbd" stopOpacity="0" />
        </radialGradient>
      </defs>
      <motion.g
        initial={false}
        animate={anim}
        transition={{
          y: { duration: 0.82, ease: [0.55, 0.055, 0.675, 0.19] },
          opacity: { duration: 0.18, ease: "easeIn" },
        }}
      >
        {/* pulsing aura */}
        {phase === "idle" && (
          <motion.circle
            r={R * 2.6}
            fill="url(#seedAura)"
            animate={{ scale: [1, 1.3, 1], opacity: [0.9, 0.45, 0.9] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          />
        )}
        <motion.g
          initial={false}
          animate={squash}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}
        >
          <motion.g
            animate={phase === "idle" ? { scale: [1, 1.07, 1] } : { scale: 1 }}
            transition={{ duration: 1.8, repeat: phase === "idle" ? Infinity : 0, ease: "easeInOut" }}
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          >
            <circle r={R} fill="url(#seedFill)" stroke="#8c2459" strokeWidth={1.5} />
            {/* a tiny five-petal blossom etched into the bud */}
            <g opacity={0.9}>
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse key={a} transform={`rotate(${a})`} cy={-R * 0.3} rx={R * 0.17} ry={R * 0.26} fill="#fff4f8" opacity={0.85} />
              ))}
              <circle r={R * 0.1} fill="#ffd36e" />
            </g>
            <ellipse cx={-R * 0.36} cy={-R * 0.42} rx={R * 0.3} ry={R * 0.16} fill="rgba(255,255,255,0.6)" transform={`rotate(-30 ${-R * 0.36} ${-R * 0.42})`} />
          </motion.g>
        </motion.g>
      </motion.g>

      {/* tap me */}
      {phase === "idle" && (
        <motion.g
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.7 }}
        >
          <motion.g animate={{ y: [0, -7, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}>
            <text
              x={0}
              y={compact ? 130 : 118}
              textAnchor="middle"
              fontFamily="'Fredoka', sans-serif"
              fontWeight={700}
              fontSize={compact ? 84 : 58}
              fill="#ffd3e5"
              stroke="rgba(255,120,175,0.6)"
              strokeWidth={compact ? 3 : 2}
              paintOrder="stroke fill"
              style={{ filter: "drop-shadow(0 0 16px rgba(255,120,180,0.75))" }}
            >
              tap me
            </text>
            <path
              d={`M -12 ${compact ? 160 : 142} l 12 12 l 12 -12`}
              transform={compact ? "translate(0 8) scale(1.4)" : undefined}
              fill="none"
              stroke="#ffb3d1"
              strokeWidth={3.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ filter: "drop-shadow(0 0 8px rgba(255,120,180,0.8))" }}
            />
          </motion.g>
        </motion.g>
      )}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  Main experience                                                            */
/* -------------------------------------------------------------------------- */
export default function LoveTree() {
  const [phase, setPhase] = useState("idle"); // idle|morph|falling|ground|growing|blooming|complete
  const [muted, setMuted] = useState(true);
  const synth = useAmbientSynth();
  const compact = useCompact();
  const { days, hours, minutes, seconds, today } = useBirthdayCountdown();

  /* --------------------- phase orchestration ------------------------------- */
  const startSequence = useCallback(() => {
    if (phase !== "idle") return;
    setPhase("morph");
    // start ambient synth on user gesture
    synth.start().then((ok) => { if (ok) setMuted(false); });
    setTimeout(() => setPhase("falling"), 700);
    setTimeout(() => setPhase("ground"), 1550);
    setTimeout(() => setPhase("growing"), 2250);
    setTimeout(() => setPhase("blooming"), 4400);
    setTimeout(() => setPhase("complete"), 6800);
  }, [phase, synth]);

  const toggleMute = (e) => {
    e.stopPropagation();
    if (muted) {
      synth.start().then((ok) => { if (ok) setMuted(false); });
    } else {
      synth.stop();
      setMuted(true);
    }
  };

  const showTree = phase === "growing" || phase === "blooming" || phase === "complete";
  const showGround = phase === "ground" || showTree;
  const showFlowers = phase === "blooming" || phase === "complete";
  const showText = phase === "complete";

  return (
    <div
      data-testid="love-tree-root"
      className="relative w-full min-h-screen overflow-hidden select-none"
      style={{ background: "#070b24", cursor: phase === "idle" ? "pointer" : "default" }}
      onClick={phase === "idle" ? startSequence : undefined}
      role={phase === "idle" ? "button" : undefined}
      tabIndex={phase === "idle" ? 0 : undefined}
      onKeyDown={(e) => {
        if (phase === "idle" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          startSequence();
        }
      }}
    >
      {/* ------------------ night sky: stars, moon, nebula ------------------ */}
      <Sky />

      {/* soft vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 55%, rgba(2,3,14,0.55) 100%)" }}
      />

      {/* mute toggle top-right */}
      <button
        data-testid="mute-toggle-btn"
        onClick={toggleMute}
        aria-label={muted ? "unmute music" : "mute music"}
        className="absolute top-5 right-5 z-40 h-11 w-11 rounded-full flex items-center justify-center backdrop-blur-md bg-white/10 border border-white/25 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.6)] hover:bg-white/20 transition"
        style={{ color: "#ffd3e5" }}
      >
        {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
      </button>

      {/* ============================ SVG stage ============================ */}
      <div className="absolute inset-0 z-10">
        <NightScene
          compact={compact}
          showGround={showGround}
          showTree={showTree}
          showFlowers={showFlowers}
          showPetals={showFlowers}
        >
          <Seed phase={phase} compact={compact} />
        </NightScene>
      </div>

      {/* ============================ SNOWFALL ============================ */}
      <Snow show={showGround} />

      {/* ================== BIRTHDAY TEXT ================== */}
      {showText && (
        <div
          key="text-wrap"
          className="absolute z-30 pointer-events-none text-left left-1/2 -translate-x-1/2 top-[17vh] w-[92vw] md:left-auto md:translate-x-0 md:right-[5vw] md:top-1/2 md:-translate-y-1/2 md:w-[min(46vw,620px)]"
        >
          <motion.div
            data-testid="birthday-text-block"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          >
            <div
              data-testid="countdown-line"
              className="text-[18px] md:text-[22px] leading-[1.55] text-pink-50/90"
              style={{ fontFamily: "'Fredoka', sans-serif", fontWeight: 500, textAlign: "center", textShadow: "0 2px 14px rgba(5,5,30,0.7)" }}
            >
              <div>days till yo birthday</div>
              <div>
                <span className="inline-block px-1 tabular-nums font-semibold glow-num" data-testid="cd-days">{days}</span> days{" "}
                <span className="inline-block px-1 tabular-nums font-semibold glow-num" data-testid="cd-hours">{pad(hours)}</span> hours{" "}
                <span className="inline-block px-1 tabular-nums font-semibold glow-num" data-testid="cd-minutes">{pad(minutes)}</span> minutes{" "}
                <span className="inline-block px-1 tabular-nums font-semibold glow-num" data-testid="cd-seconds">{pad(seconds)}</span> seconds
              </div>
              {today && (
                <div className="mt-1 text-[15px] md:text-[17px] text-pink-200/90" data-testid="birthday-today">
                  (it&apos;s yo birthday today!!)
                </div>
              )}
            </div>

            <motion.div
              className="mt-4 md:mt-5"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.5, duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            >
              <div
                data-testid="birthday-line"
                className="text-5xl md:text-6xl leading-[1.05] text-center"
                style={{
                  fontFamily: "'Caveat', 'Fredoka', cursive",
                  fontWeight: 700,
                  color: "#ffe3ef",
                  textShadow: "0 0 22px rgba(255,130,185,0.6), 0 2px 0 rgba(120,20,70,0.45)",
                }}
              >
                happy birthday tini <span className="inline-block ml-1">:{`>`}</span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
