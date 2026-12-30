import React, { useState } from "react";
import { motion } from "framer-motion";

export const ComplexSystemsHookVisual: React.FC = () => {
  const outerDots = Array.from({ length: 18 }, (_, i) => {
    const angle = (i * 20 * Math.PI) / 180;
    const dist = 56 + (i % 3) * 12;
    return {
      x: 110 + Math.cos(angle) * dist,
      y: 110 + Math.sin(angle) * dist,
      delay: i * 0.14,
    };
  });

  const coreDots = Array.from({ length: 6 }, (_, i) => {
    const angle = (i * 60 * Math.PI) / 180;
    return {
      x: 110 + Math.cos(angle) * 24,
      y: 110 + Math.sin(angle) * 24,
    };
  });

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <svg viewBox="0 0 220 220" className="w-full h-full max-w-[240px] max-h-[240px]">
        <circle cx="110" cy="110" r="88" fill="none" stroke="#44CFCB" strokeOpacity="0.28" strokeDasharray="3 4" />
        {/* Expanding selection wave */}
        <circle
          cx="110"
          cy="110"
          r="24"
          fill="rgba(249,123,92,0.06)"
          stroke="#F97B5C"
          strokeWidth="1.5"
          opacity="0.85"
        >
          <animate attributeName="r" values="24;88" dur="4.5s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.85;0" dur="4.5s" repeatCount="indefinite" />
        </circle>
        {/* Unviable mutations getting culled */}
        {outerDots.map((dot, idx) => (
          <motion.circle
            key={idx}
            cx={dot.x}
            cy={dot.y}
            r="3"
            fill="#F97B5C"
            animate={{ opacity: [0.85, 0.1, 0.85], scale: [1, 0.3, 1] }}
            transition={{ duration: 4.5, repeat: Infinity, delay: dot.delay }}
          />
        ))}
        {/* Core viable region */}
        <circle cx="110" cy="110" r="36" fill="rgba(233,161,107,0.08)" stroke="#E9A16B" strokeWidth="1.5" />
        {coreDots.map((dot, idx) => (
          <circle key={`c-${idx}`} cx={dot.x} cy={dot.y} r="4" fill="#E9A16B">
            <animate
              attributeName="r"
              values="3.6;4.8;3.6"
              dur="3s"
              begin={`${(idx * 0.3).toFixed(1)}s`}
              repeatCount="indefinite"
            />
          </circle>
        ))}
        <circle cx="110" cy="110" r="5" fill="#44CFCB" />
        <text x="110" y="210" textAnchor="middle" fill="rgba(255,255,255,0.55)" fontSize="8.5" fontFamily="JetBrains Mono">
          SELECTION CULLS MOST VARIATIONS
        </text>
      </svg>
    </div>
  );
};

export const ScarcityOfGoodMovesVisual: React.FC = () => {
  const [seed, setSeed] = useState(1);
  const cells = Array.from({ length: 36 }, (_, idx) => {
    const hash = ((idx + 1) * 37 + seed * 19) % 36;
    const isGood = hash === 5 || hash === 21;
    const isNeutral = hash === 11 || hash === 28 || hash === 2;
    return { idx, status: isGood ? "good" : isNeutral ? "neutral" : "bad" };
  });

  return (
    <div className="w-full h-full flex flex-col justify-between p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-mono text-white/70">MOVE SPACE (36 POSSIBLE CHANGES)</span>
        <button
          onClick={() => setSeed((s) => s + 1)}
          className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 text-symposium-teal transition-colors"
        >
          Sample New State
        </button>
      </div>
      <div className="grid grid-cols-6 gap-1.5 flex-1">
        {cells.map((cell) => (
          <motion.div
            key={`${seed}-${cell.idx}`}
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: cell.idx * 0.008 }}
            className="rounded-md flex items-center justify-center text-[10px] font-mono"
            style={{
              background:
                cell.status === "good"
                  ? "rgba(68,207,203,0.3)"
                  : cell.status === "neutral"
                  ? "rgba(233,161,107,0.18)"
                  : "rgba(249,123,92,0.12)",
              border:
                cell.status === "good"
                  ? "1px solid #44CFCB"
                  : cell.status === "neutral"
                  ? "1px solid rgba(233,161,107,0.45)"
                  : "1px solid rgba(249,123,92,0.22)",
              color:
                cell.status === "good"
                  ? "#44CFCB"
                  : cell.status === "neutral"
                  ? "#E9A16B"
                  : "rgba(249,123,92,0.65)",
            }}
          >
            {cell.status === "good" ? "+✓" : cell.status === "neutral" ? "~" : "×"}
          </motion.div>
        ))}
      </div>
      <div className="flex justify-between text-[10px] font-mono text-white/60 mt-2">
        <span className="text-symposium-teal">■ 5.5% Improvements</span>
        <span className="text-symposium-amber">■ 8.3% Neutral</span>
        <span className="text-symposium-coral">■ 86.2% Regression</span>
      </div>
    </div>
  );
};

export const AdversarialBalanceVisual: React.FC = () => {
  return (
    <div className="w-full h-full flex items-center justify-center p-4">
      <svg viewBox="0 0 280 155" className="w-full h-full">
        {/* Fulcrum */}
        <polygon points="140,126 126,144 154,144" fill="rgba(255,255,255,0.2)" />
        {/* Oscillating balance beam centered on fulcrum (140, 118) */}
        <g>
          <animateTransform
            attributeName="transform"
            type="rotate"
            values="-6 140 118;6 140 118;-6 140 118"
            keyTimes="0;0.5;1"
            calcMode="spline"
            keySplines="0.42 0 0.58 1;0.42 0 0.58 1"
            dur="4.5s"
            repeatCount="indefinite"
          />
          <line x1="44" y1="118" x2="236" y2="118" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="26" y="72" width="76" height="40" rx="8" fill="rgba(233,161,107,0.16)" stroke="#E9A16B" strokeWidth="1.5" />
          <text x="64" y="90" textAnchor="middle" fill="#E9A16B" fontSize="9.5" fontFamily="JetBrains Mono" fontWeight="600">PRESERVE</text>
          <text x="64" y="103" textAnchor="middle" fill="rgba(255,255,255,0.65)" fontSize="7.5">Guard Working Order</text>

          <rect x="178" y="72" width="76" height="40" rx="8" fill="rgba(68,207,203,0.16)" stroke="#44CFCB" strokeWidth="1.5" />
          <text x="216" y="90" textAnchor="middle" fill="#44CFCB" fontSize="9.5" fontFamily="JetBrains Mono" fontWeight="600">ADAPT</text>
          <text x="216" y="103" textAnchor="middle" fill="rgba(255,255,255,0.65)" fontSize="7.5">Outrun Competitors</text>
        </g>
        <text x="140" y="24" textAnchor="middle" fill="rgba(255,255,255,0.75)" fontSize="9.5" fontFamily="JetBrains Mono">
          ADVERSARIAL ADJUDICATION
        </text>
        <text x="140" y="40" textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="8">
          Courts • Markets • Science • Democracy
        </text>
      </svg>
    </div>
  );
};
