import React, { useState } from "react";
import { motion } from "framer-motion";

export const TimeHookVisual: React.FC = () => {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      <div
        className="absolute inset-4 rounded-full blur-2xl opacity-35 animate-sym-pulse"
        style={{ background: "radial-gradient(circle, #44CFCB 0%, transparent 70%)" }}
      />
      <svg viewBox="0 0 220 220" className="w-full h-full max-w-[240px] max-h-[240px]">
        <defs>
          <linearGradient id="coneGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#44CFCB" stopOpacity="0.35" />
            <stop offset="50%" stopColor="#E9A16B" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#A78BFA" stopOpacity="0.35" />
          </linearGradient>
        </defs>
        {/* Light cone hourglass */}
        <polygon points="48,32 172,32 110,110" fill="url(#coneGrad)" stroke="#44CFCB" strokeOpacity="0.4" strokeWidth="1" />
        <polygon points="48,188 172,188 110,110" fill="url(#coneGrad)" stroke="#A78BFA" strokeOpacity="0.4" strokeWidth="1" />
        {/* Outer rings */}
        <circle cx="110" cy="110" r="88" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" strokeDasharray="3 5" />
        <circle cx="110" cy="110" r="64" fill="none" stroke="#44CFCB" strokeWidth="1.5" strokeOpacity="0.7" />
        {/* Simultaneous slices */}
        {[-32, 0, 32].map((dy, idx) => (
          <motion.ellipse
            key={dy}
            cx="110"
            cy={110 + dy}
            rx={dy === 0 ? 52 : 34}
            ry={8}
            fill="none"
            stroke={dy === 0 ? "#E9A16B" : dy < 0 ? "#44CFCB" : "#A78BFA"}
            strokeWidth={dy === 0 ? "1.8" : "1"}
            strokeOpacity="0.75"
            animate={{ opacity: [0.35, 0.95, 0.35] }}
            transition={{ duration: 3.2, repeat: Infinity, delay: idx * 0.7 }}
          />
        ))}
        {/* Forward & backward clock hands */}
        <motion.line
          x1="110"
          y1="110"
          x2="110"
          y2="56"
          stroke="#E9A16B"
          strokeWidth="2.5"
          strokeLinecap="round"
          style={{ originX: "110px", originY: "110px" }}
          animate={{ rotate: 360 }}
          transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
        />
        <motion.line
          x1="110"
          y1="110"
          x2="148"
          y2="110"
          stroke="#A78BFA"
          strokeWidth="2"
          strokeLinecap="round"
          style={{ originX: "110px", originY: "110px" }}
          animate={{ rotate: -360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        />
        <circle cx="110" cy="110" r="4.5" fill="#FFFFFF" />
        <text x="110" y="22" textAnchor="middle" fill="#44CFCB" fontSize="9" fontFamily="JetBrains Mono">FUTURE</text>
        <text x="110" y="206" textAnchor="middle" fill="#A78BFA" fontSize="9" fontFamily="JetBrains Mono">PAST</text>
      </svg>
    </div>
  );
};

export const BlockUniverseInteractive: React.FC = () => {
  const [velocity, setVelocity] = useState(0); // -0.6 to +0.6 c
  const tilt = velocity * 34;

  // Event A at left (x=80), Event B at right (x=220), both at y=85 in rest frame.
  // Lorentz transform t' = γ(t - vx/c²): with TIME ↑ (smaller y = later),
  // moving right (v > 0) tilts the 'NOW' plane UP to the right: y_A = 85 + tilt, y_B = 85 - tilt,
  // so Event B sits in the past (below NOW) and happens BEFORE Event A!
  const sliceYAtA = 85 + tilt;
  const sliceYAtB = 85 - tilt;

  const orderLabel =
    Math.abs(velocity) < 0.06
      ? "A and B happen SIMULTANEOUSLY"
      : velocity > 0
      ? "B happens BEFORE A (in your frame)"
      : "A happens BEFORE B (in your frame)";

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 select-none">
      <div className="flex items-center justify-between text-[11px] font-mono text-white/70 mb-1">
        <span>RELATIVITY OF SIMULTANEITY</span>
        <span className="text-symposium-teal">v = {(velocity * 100).toFixed(0)}% c</span>
      </div>
      <svg viewBox="0 0 300 165" className="w-full flex-1">
        {/* 4D Block wireframe */}
        <polygon points="35,28 265,28 265,142 35,142" fill="rgba(68,207,203,0.06)" stroke="rgba(68,207,203,0.35)" strokeWidth="1" />
        <line x1="35" y1="85" x2="265" y2="85" stroke="rgba(255,255,255,0.14)" strokeDasharray="3 4" />

        {/* Tilted 'NOW' plane centered cleanly on y=85 */}
        <motion.polygon
          animate={{
            points: `40,${sliceYAtA - 6} 260,${sliceYAtB - 6} 260,${sliceYAtB + 6} 40,${sliceYAtA + 6}`,
          }}
          transition={{ type: "spring", stiffness: 220, damping: 24 }}
          fill="rgba(233,161,107,0.16)"
        />
        <motion.line
          x1="40"
          x2="260"
          animate={{ y1: sliceYAtA, y2: sliceYAtB }}
          transition={{ type: "spring", stiffness: 220, damping: 24 }}
          stroke="#E9A16B"
          strokeWidth="2.5"
        />

        {/* Event A & Event B fixed in spacetime */}
        <circle cx="80" cy="85" r="7" fill="#44CFCB" />
        <text x="80" y="70" textAnchor="middle" fill="#44CFCB" fontSize="10" fontFamily="JetBrains Mono">Event A</text>

        <circle cx="220" cy="85" r="7" fill="#A78BFA" />
        <text x="220" y="70" textAnchor="middle" fill="#A78BFA" fontSize="10" fontFamily="JetBrains Mono">Event B</text>

        {/* Axes */}
        <text x="14" y="88" fill="rgba(255,255,255,0.45)" fontSize="8" fontFamily="JetBrains Mono" transform="rotate(-90 14 88)">TIME ↑</text>
        <text x="150" y="156" textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="8" fontFamily="JetBrains Mono">SPACE →</text>
      </svg>

      <div className="space-y-1.5 pt-1">
        <div className="text-xs font-mono text-center text-symposium-amber">{orderLabel}</div>
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-mono text-white/50">← Moving Left</span>
          <input
            type="range"
            min={-0.6}
            max={0.6}
            step={0.05}
            value={velocity}
            onChange={(e) => setVelocity(parseFloat(e.target.value))}
            aria-label="Observer velocity"
            className="symposium-slider flex-1"
          />
          <span className="text-[10px] font-mono text-white/50">Moving Right →</span>
        </div>
      </div>
    </div>
  );
};

export const TimeFlowVsEntropyVisual: React.FC = () => {
  return (
    <div className="w-full h-full flex items-center justify-center p-4">
      <svg viewBox="0 0 280 150" className="w-full h-full">
        {/* Ordered cluster (Past) */}
        <text x="48" y="20" textAnchor="middle" fill="#44CFCB" fontSize="9" fontFamily="JetBrains Mono">LOW ENTROPY</text>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <circle
            key={`l-${i}`}
            cx={34 + (i % 3) * 14}
            cy={52 + Math.floor(i / 3) * 14}
            r="3.8"
            fill="#44CFCB"
          />
        ))}
        {/* Arrow of time */}
        <line x1="95" y1="68" x2="170" y2="68" stroke="#E9A16B" strokeWidth="1.8" strokeDasharray="4 4" className="animate-sym-dash" />
        <polygon points="170,63 180,68 170,73" fill="#E9A16B" />
        <text x="135" y="56" textAnchor="middle" fill="#E9A16B" fontSize="8" fontFamily="JetBrains Mono">ARROW OF TIME</text>

        {/* Dispersed cluster (Future) */}
        <text x="228" y="20" textAnchor="middle" fill="#A78BFA" fontSize="9" fontFamily="JetBrains Mono">HIGH ENTROPY</text>
        {[
          [194, 42], [225, 36], [255, 48],
          [204, 72], [242, 69], [262, 86],
          [192, 102], [228, 108], [254, 114],
        ].map(([x, y], idx) => (
          <motion.circle
            key={`r-${idx}`}
            cx={x}
            cy={y}
            r="3.5"
            fill="#A78BFA"
            animate={{ cx: [x - 4, x + 4, x - 4], cy: [y + 3, y - 3, y + 3] }}
            transition={{ duration: 3 + (idx % 3), repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
        <text x="140" y="138" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="9" fontFamily="JetBrains Mono">
          We remember the past because entropy was lower there
        </text>
      </svg>
    </div>
  );
};
