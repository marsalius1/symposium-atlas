import React, { useState } from "react";
import { motion } from "framer-motion";

export const MoralTrolleyHookVisual: React.FC = () => {
  const tracks = [
    { y: 42, label: "$10k", color: "#F97B5C" },
    { y: 74, label: "$4.5k", color: "#E9A16B" },
    { y: 110, label: "$3.0k", color: "#44CFCB" },
    { y: 146, label: "$1.5k", color: "#A78BFA" },
    { y: 178, label: "$500", color: "#34D399" },
  ];

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-between p-3.5 select-none">
      <svg viewBox="0 0 220 205" className="w-full flex-1 min-h-0 max-w-[235px]">
        <line x1="16" y1="102" x2="96" y2="102" stroke="#44CFCB" strokeWidth="2.5" />
        {tracks.map((t, i) => (
          <g key={i}>
            <path
              d={`M 96 102 C 128 102, 134 ${t.y - 8}, 170 ${t.y - 8}`}
              fill="none"
              stroke={t.color}
              strokeOpacity="0.65"
              strokeWidth="2"
              strokeDasharray="4 4"
              className="animate-sym-dash"
            />
            <rect x="170" y={t.y - 18} width="42" height="20" rx="5" fill="rgba(255,255,255,0.08)" stroke={t.color} strokeWidth="1" />
            <text x="191" y={t.y - 4.5} textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontFamily="JetBrains Mono">
              {t.label}
            </text>
          </g>
        ))}
        <motion.rect
          y="94"
          width="22"
          height="16"
          rx="4"
          fill="#E9A16B"
          animate={{ x: [20, 74, 20] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
        />
        <circle cx="96" cy="102" r="5" fill="#FFFFFF" />
      </svg>
      <div className="text-[10px] font-mono text-center text-white/60">
        Every dollar chooses one track — and passes on every other
      </div>
    </div>
  );
};

export const OpportunityCostAllocator: React.FC = () => {
  const [amount, setAmount] = useState(10000);
  const livesViaMalariaNets = amount / 4500;
  const bednetsDistributed = Math.round(amount / 5);
  const cataractSurgeries = Math.round(amount / 100);

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 select-none">
      <div className="flex items-center justify-between text-[11px] font-mono text-white/70">
        <span>OPPORTUNITY COST CALCULATOR</span>
        <span className="text-symposium-amber font-semibold">${amount.toLocaleString()}</span>
      </div>

      <div className="grid grid-cols-3 gap-2 my-3">
        <div className="rounded-lg p-2.5 bg-white/5 border border-symposium-teal/30 text-center">
          <div className="text-lg font-mono font-bold text-symposium-teal">{livesViaMalariaNets.toFixed(1)}</div>
          <div className="text-[10px] text-white/65 leading-tight mt-0.5">Est. lives saved (AMF)</div>
        </div>
        <div className="rounded-lg p-2.5 bg-white/5 border border-symposium-amber/30 text-center">
          <div className="text-lg font-mono font-bold text-symposium-amber">{bednetsDistributed.toLocaleString()}</div>
          <div className="text-[10px] text-white/65 leading-tight mt-0.5">Malaria bednets</div>
        </div>
        <div className="rounded-lg p-2.5 bg-white/5 border border-symposium-violet/30 text-center">
          <div className="text-lg font-mono font-bold text-symposium-violet">{cataractSurgeries.toLocaleString()}</div>
          <div className="text-[10px] text-white/65 leading-tight mt-0.5">Sight-restoring surgeries</div>
        </div>
      </div>

      <div className="space-y-1">
        <input
          type="range"
          min={1000}
          max={50000}
          step={1000}
          value={amount}
          onChange={(e) => setAmount(parseInt(e.target.value, 10))}
          aria-label="Spending amount in USD"
          className="symposium-slider w-full"
        />
        <div className="flex justify-between text-[10px] font-mono text-white/45">
          <span>$1k (Gadget)</span>
          <span>$10k (Vet / Trip)</span>
          <span>$50k (Luxury Car)</span>
        </div>
      </div>
    </div>
  );
};

export const ProximityBiasRadar: React.FC = () => {
  return (
    <div className="w-full h-full flex items-center justify-center p-4">
      <svg viewBox="0 0 280 155" className="w-full h-full">
        {[62, 44, 26].map((r, i) => (
          <circle
            key={r}
            cx="78"
            cy="80"
            r={r}
            fill={i === 2 ? "rgba(233,161,107,0.22)" : "none"}
            stroke={i === 2 ? "#E9A16B" : "rgba(255,255,255,0.16)"}
            strokeDasharray={i === 0 ? "3 3" : undefined}
          />
        ))}
        <circle cx="78" cy="80" r="5" fill="#E9A16B" />
        <text x="78" y="102" textAnchor="middle" fill="#E9A16B" fontSize="8" fontFamily="JetBrains Mono">NEAR (100%)</text>
        <text x="78" y="150" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="8" fontFamily="JetBrains Mono">EMOTIONAL SALIENCE</text>

        {/* Comparison bars */}
        <text x="165" y="34" fill="rgba(255,255,255,0.75)" fontSize="9" fontFamily="JetBrains Mono">EMPATHY VS. IMPACT</text>
        <text x="165" y="56" fill="#E9A16B" fontSize="8" fontFamily="JetBrains Mono">Visible / Local</text>
        <rect x="165" y="61" width="96" height="8" rx="4" fill="#E9A16B" />

        <text x="165" y="88" fill="#44CFCB" fontSize="8" fontFamily="JetBrains Mono">Distant / Statistical</text>
        <rect x="165" y="93" width="24" height="8" rx="4" fill="rgba(68,207,203,0.4)" />
        <motion.rect
          x="165"
          y="105"
          height="8"
          rx="4"
          fill="#44CFCB"
          animate={{ width: [24, 96, 96, 24] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
        <text x="165" y="128" fill="rgba(68,207,203,0.8)" fontSize="7.5" fontFamily="JetBrains Mono">Equal Moral Weight ↑</text>
      </svg>
    </div>
  );
};
