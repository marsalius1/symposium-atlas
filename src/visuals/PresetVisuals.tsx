import React from "react";
import { motion } from "framer-motion";
import type { VisualSpec } from "../types/idea";

export const PresetVisual: React.FC<{ spec: VisualSpec }> = ({ spec }) => {
  const preset = spec.preset || "orbital-balance";
  const accent = spec.params?.accent || "#44CFCB";
  const secondary = spec.params?.secondaryAccent || "#E9A16B";
  const title = spec.params?.title || "";
  const caption = spec.params?.caption || "";
  const labels = spec.params?.labels || ["Factor A", "Factor B", "Factor C"];
  const values = spec.params?.values || [82, 58, 34];

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 select-none">
      {title && (
        <div className="text-[10px] font-mono tracking-wider text-white/60 uppercase truncate">
          {title}
        </div>
      )}

      <div className="flex-1 flex items-center justify-center min-h-0 my-1">
        {preset === "bar-comparison" && (
          <div className="w-full space-y-2.5 px-1">
            {labels.slice(0, 4).map((label, i) => {
              const rawVal = values[i] ?? 50;
              const maxV = Math.max(100, ...values);
              const pct = Math.max(5, Math.min(100, (rawVal / maxV) * 100));
              const barColor = i === 0 ? accent : i === 1 ? secondary : "#A78BFA";
              return (
                <div key={label} className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono">
                    <span className="text-white/80 truncate pr-2">{label}</span>
                    <span style={{ color: barColor }} className="font-semibold">
                      {rawVal}
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.75, delay: i * 0.12, ease: "easeOut" }}
                      className="h-full rounded-full"
                      style={{ background: barColor }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {preset === "divergence-chart" && (
          <svg viewBox="0 0 280 128" className="w-full h-full">
            <line x1="20" y1="108" x2="262" y2="108" stroke="rgba(255,255,255,0.16)" />
            <motion.path
              d="M 24 88 C 90 84, 165 62, 256 20"
              fill="none"
              stroke={accent}
              strokeWidth="2.6"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
            />
            <motion.path
              d="M 24 88 C 95 90, 170 92, 256 96"
              fill="none"
              stroke="rgba(255,255,255,0.38)"
              strokeWidth="1.8"
              strokeDasharray="4 4"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.1, delay: 0.15 }}
            />
            <motion.path
              d="M 24 88 C 90 78, 165 104, 256 112"
              fill="none"
              stroke={secondary}
              strokeWidth="2.2"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.2, delay: 0.25 }}
            />
            <text x="256" y="15" textAnchor="end" fill={accent} fontSize="8" fontFamily="JetBrains Mono">
              {labels[0] || "Path A"}
            </text>
            <text x="256" y="106" textAnchor="end" fill={secondary} fontSize="8" fontFamily="JetBrains Mono">
              {labels[1] || "Path B"}
            </text>
          </svg>
        )}

        {preset === "orbital-balance" && (
          <svg viewBox="0 0 280 138" className="w-full h-full">
            <circle cx="140" cy="70" r="46" fill="none" stroke="rgba(255,255,255,0.14)" strokeDasharray="3 4" />
            <motion.g
              style={{ originX: "140px", originY: "70px" }}
              animate={{ rotate: 360 }}
              transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
            >
              <circle cx="140" cy="24" r="4" fill={accent} />
              <circle cx="180" cy="93" r="4" fill={secondary} />
              <circle cx="100" cy="93" r="4" fill="#A78BFA" />
            </motion.g>
            {[
              { x: 140, y: 18, text: labels[0] || "Force 1", color: accent },
              { x: 215, y: 112, text: labels[1] || "Force 2", color: secondary },
              { x: 65, y: 112, text: labels[2] || "Force 3", color: "#A78BFA" },
            ].map((node, i) => (
              <g key={i}>
                <line x1="140" y1="70" x2={node.x} y2={node.y} stroke={node.color} strokeOpacity="0.3" />
                <text x={node.x} y={node.y + (i === 0 ? -4 : 12)} textAnchor="middle" fill={node.color} fontSize="8.5" fontFamily="JetBrains Mono">
                  {node.text}
                </text>
              </g>
            ))}
            <circle cx="140" cy="70" r="10" fill="rgba(255,255,255,0.1)" stroke="#FFFFFF" strokeOpacity="0.6" />
          </svg>
        )}

        {preset === "flow-network" && (
          <svg viewBox="0 0 280 128" className="w-full h-full">
            {[0, 1, 2].map((i) => {
              const x = 44 + i * 96;
              const color = i === 0 ? accent : i === 1 ? secondary : "#A78BFA";
              return (
                <g key={i}>
                  {i < 2 && (
                    <line
                      x1={x + 30}
                      y1="64"
                      x2={x + 66}
                      y2="64"
                      stroke={color}
                      strokeWidth="2"
                      strokeDasharray="4 4"
                      className="animate-sym-dash"
                    />
                  )}
                  <motion.rect
                    x={x - 32}
                    y="42"
                    width="64"
                    height="44"
                    rx="8"
                    fill="rgba(255,255,255,0.06)"
                    stroke={color}
                    strokeWidth="1.5"
                    animate={{ y: [42, 39, 42] }}
                    transition={{ duration: 3, repeat: Infinity, delay: i * 0.4 }}
                  />
                  <text x={x} y="67" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontFamily="JetBrains Mono">
                    {(labels[i] || `Node ${i + 1}`).slice(0, 13)}
                  </text>
                </g>
              );
            })}
          </svg>
        )}

        {preset === "wave-interference" && (
          <svg viewBox="0 0 280 124" className="w-full h-full">
            <motion.path
              d="M 10 62 Q 45 20, 80 62 T 150 62 T 220 62 T 270 62"
              fill="none"
              stroke={accent}
              strokeWidth="2"
              strokeOpacity="0.8"
              animate={{ x: [0, -14, 0] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.path
              d="M 10 62 Q 55 104, 100 62 T 190 62 T 270 62"
              fill="none"
              stroke={secondary}
              strokeWidth="2"
              strokeOpacity="0.7"
              animate={{ x: [0, 14, 0] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
            />
            <line x1="10" y1="62" x2="270" y2="62" stroke="rgba(255,255,255,0.14)" strokeDasharray="3 4" />
          </svg>
        )}

        {preset === "phase-matrix" && (
          <div className="w-full grid grid-cols-3 gap-2">
            {labels.slice(0, 3).map((lbl, idx) => (
              <div key={lbl} className="rounded-lg p-2.5 bg-white/5 border border-white/10 text-center">
                <div className="grid grid-cols-3 gap-1 w-10 mx-auto mb-2">
                  {Array.from({ length: 9 }).map((_, k) => (
                    <span
                      key={k}
                      className="w-2.5 h-2.5 rounded-[2px]"
                      style={{
                        background:
                          idx === 0
                            ? k % 2 === 0 ? accent : secondary
                            : idx === 1
                            ? k < 5 ? accent : secondary
                            : k < 3 ? accent : secondary,
                        opacity: 0.85,
                      }}
                    />
                  ))}
                </div>
                <div className="text-[10px] font-mono text-white/80 leading-tight">{lbl}</div>
              </div>
            ))}
          </div>
        )}

        {preset === "branching-tree" && (
          <svg viewBox="0 0 280 132" className="w-full h-full">
            <circle cx="34" cy="66" r="10" fill={accent} />
            {[24, 66, 108].map((y, idx) => (
              <g key={y}>
                <path
                  d={`M 44 66 C 86 66, 92 ${y}, 130 ${y}`}
                  fill="none"
                  stroke={idx === 0 ? accent : idx === 1 ? secondary : "#A78BFA"}
                  strokeWidth="2"
                  strokeDasharray="4 3"
                  className="animate-sym-dash"
                />
                <rect
                  x="132"
                  y={y - 12}
                  width="136"
                  height="24"
                  rx="6"
                  fill="rgba(255,255,255,0.06)"
                  stroke={idx === 0 ? accent : idx === 1 ? secondary : "#A78BFA"}
                  strokeWidth="1"
                />
                <text x="200" y={y + 3.5} textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontFamily="JetBrains Mono">
                  {(labels[idx] || `Branch ${idx + 1}`).slice(0, 22)}
                </text>
              </g>
            ))}
          </svg>
        )}

        {preset === "feedback-loop" && (
          <svg viewBox="0 0 280 132" className="w-full h-full">
            <circle
              cx="140"
              cy="66"
              r="42"
              fill="none"
              stroke={accent}
              strokeWidth="2"
              strokeDasharray="6 5"
              className="animate-sym-dash"
            />
            {[
              { x: 140, y: 20, label: labels[0] || "Step 1", color: accent },
              { x: 210, y: 98, label: labels[1] || "Step 2", color: secondary },
              { x: 70, y: 98, label: labels[2] || "Step 3", color: "#A78BFA" },
            ].map((item, idx) => (
              <g key={idx}>
                <rect x={item.x - 44} y={item.y - 11} width="88" height="22" rx="11" fill="#121028" stroke={item.color} strokeWidth="1.4" />
                <text x={item.x} y={item.y + 3} textAnchor="middle" fill="#FFFFFF" fontSize="8" fontFamily="JetBrains Mono">
                  {item.label.slice(0, 16)}
                </text>
              </g>
            ))}
          </svg>
        )}
      </div>

      {caption && (
        <div className="text-[10px] font-mono text-white/50 text-center truncate">{caption}</div>
      )}
    </div>
  );
};
