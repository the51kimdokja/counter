import React from "react";
import { buildSnow } from "./sceneData";

const FLAKES = buildSnow(72);

const Crystal = ({ size }) => (
  <svg viewBox="-12 -12 24 24" width={size} height={size} style={{ display: "block", overflow: "visible" }}>
    <g stroke="#f4f8ff" strokeWidth="1.5" strokeLinecap="round" fill="none">
      {[0, 60, 120].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <line x1="0" y1="-11" x2="0" y2="11" />
          <path d="M -3.2 -7.2 L 0 -4.4 L 3.2 -7.2" />
          <path d="M -3.2 7.2 L 0 4.4 L 3.2 7.2" />
        </g>
      ))}
    </g>
  </svg>
);

/* Falling snow across the whole screen (CSS-driven, cheap on the GPU) */
export default function Snow({ show }) {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden z-20"
      aria-hidden="true"
      data-testid="snowfall"
      style={{ opacity: show ? 1 : 0, transition: "opacity 2.4s ease" }}
    >
      {FLAKES.map((f) => (
        <span
          key={f.id}
          className="snow-fall"
          style={{
            left: `${f.left}%`,
            animationDuration: `${f.dur}s`,
            animationDelay: `${f.delay}s`,
            opacity: f.o,
          }}
        >
          <span
            className="snow-sway"
            style={{ "--sway": `${f.sway}px`, animationDuration: `${f.swayDur}s` }}
          >
            {f.crystal || f.near ? (
              <span
                className="snow-spin"
                style={{ animationDuration: `${f.spinDur}s`, filter: f.blur ? `blur(${f.blur}px)` : undefined }}
              >
                <Crystal size={f.size} />
              </span>
            ) : (
              <span
                className="snow-dot"
                style={{ width: f.size, height: f.size }}
              />
            )}
          </span>
        </span>
      ))}
    </div>
  );
}
