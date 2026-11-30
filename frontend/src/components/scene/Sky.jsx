import React from "react";
import { buildStars } from "./sceneData";

const STARS = buildStars();

/* Night sky: gradient, nebula, milky way, twinkling stars, moon, shooting stars */
export default function Sky() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true" data-testid="night-sky">
      {/* base gradient: deep navy → indigo → warm plum at the horizon */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, #03050f 0%, #070b24 22%, #101340 48%, #231a58 68%, #4a2467 84%, #7a3a78 100%)",
        }}
      />

      {/* nebula washes */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(900px 520px at 18% 22%, rgba(120,90,220,0.20), transparent 70%), radial-gradient(800px 480px at 82% 38%, rgba(255,110,170,0.12), transparent 70%), radial-gradient(1100px 600px at 50% 0%, rgba(70,110,255,0.14), transparent 70%)",
          mixBlendMode: "screen",
        }}
      />

      {/* milky way band */}
      <div
        className="absolute"
        style={{
          left: "-20%",
          top: "6%",
          width: "140%",
          height: "34%",
          transform: "rotate(-16deg)",
          background:
            "linear-gradient(180deg, transparent 0%, rgba(190,180,255,0.07) 35%, rgba(230,210,255,0.11) 50%, rgba(190,180,255,0.07) 65%, transparent 100%)",
          filter: "blur(18px)",
        }}
      />

      {/* stars */}
      {STARS.map((s) => (
        <span
          key={s.id}
          className={`star${s.cross ? " star-cross" : ""}`}
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: s.size,
            height: s.size,
            background: s.tint,
            color: s.tint,
            opacity: s.o,
            animationDuration: `${s.dur}s`,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}

      {/* shooting stars */}
      <span className="shooting-star" style={{ top: "9%", left: "58%", animationDelay: "3s" }} />
      <span className="shooting-star" style={{ top: "20%", left: "30%", animationDelay: "11s", animationDuration: "17s" }} />

      {/* the moon */}
      <div className="moon" data-testid="moon" />
    </div>
  );
}
