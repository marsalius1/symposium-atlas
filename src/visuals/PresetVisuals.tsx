import React from "react";
import { motion } from "framer-motion";
import type { VisualSpec } from "../types/idea";

function splitIntoTwoLines(text: string, maxPerLine = 12): [string, string] {
  const clean = text.trim();
  if (clean.length <= maxPerLine) return [clean, ""];
  const words = clean.split(/\s+/);
  if (words.length === 1) return [clean.slice(0, maxPerLine), clean.slice(maxPerLine, maxPerLine * 2)];
  let line1 = "";
  let idx = 0;
  while (idx < words.length && (line1 + (line1 ? " " : "") + words[idx]).length <= maxPerLine) {
    line1 += (line1 ? " " : "") + words[idx];
    idx++;
  }
  if (!line1) {
    line1 = words[0];
    idx = 1;
  }
  const line2 = words.slice(idx).join(" ");
  return [line1, line2];
}

export const PresetVisual: React.FC<{ spec: VisualSpec }> = ({ spec }) => {
  const preset = spec.preset || "orbital-balance";
  const accent = spec.params?.accent || "#44CFCB";
  const secondary = spec.params?.secondaryAccent || "#E9A16B";
  const title = spec.params?.title || "";
  const caption = spec.params?.caption || "";
  const unit = spec.params?.unit || "";
  const labels = spec.params?.labels || ["Factor A", "Factor B", "Factor C"];
  const values = spec.params?.values || [82, 58, 34];

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 sm:p-5 select-none">
      {title && (
        <div className="text-[11px] font-mono tracking-wider text-white/65 uppercase truncate">
          {title}
        </div>
      )}

      <div className="flex-1 flex items-center justify-center min-h-0 my-2">
        {preset === "bar-comparison" && (
          <div className="w-full space-y-3 px-1">
            {labels.slice(0, 4).map((label, i) => {
              const rawVal = values[i] ?? 50;
              const maxV =
                unit.trim() === "%"
                  ? Math.max(100, ...values)
                  : Math.max(...values, 1) * 1.12;
              const pct = Math.max(6, Math.min(100, (rawVal / maxV) * 100));
              const isWorst =
                labels.length === 3 &&
                i === 2 &&
                rawVal > (values[0] ?? 0) &&
                unit.includes("min");
              const barColor = isWorst
                ? "#F97B5C"
                : i === 0
                ? accent
                : i === 1
                ? secondary
                : "#A78BFA";

              return (
                <div key={label} className="space-y-1">
                  <div className="flex justify-between items-baseline text-xs font-mono">
                    <span className="text-white/85 truncate pr-2">{label}</span>
                    <span style={{ color: barColor }} className="font-semibold shrink-0">
                      {rawVal}
                      {unit}
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-white/10 overflow-hidden">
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
          <div className="w-full h-full flex flex-col justify-between gap-2">
            <svg viewBox="0 0 320 132" className="w-full flex-1">
              <line x1="24" y1="12" x2="24" y2="108" stroke="rgba(255,255,255,0.22)" />
              <line x1="24" y1="108" x2="298" y2="108" stroke="rgba(255,255,255,0.22)" />
              <text x="160" y="124" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="8.5" fontFamily="JetBrains Mono">
                TIME / ITERATIONS →
              </text>

              {/* Curve 1 */}
              <motion.path
                d="M 28 70 C 105 66, 190 42, 292 18"
                fill="none"
                stroke={accent}
                strokeWidth="2.8"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.1, ease: "easeOut" }}
              />
              <circle cx="292" cy="18" r="3.5" fill={accent} />

              {/* Curve 2 */}
              <motion.path
                d="M 28 70 C 108 72, 190 76, 292 80"
                fill="none"
                stroke={secondary}
                strokeWidth="2.2"
                strokeDasharray="4 3"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.1, delay: 0.15 }}
              />
              <circle cx="292" cy="80" r="3.5" fill={secondary} />

              {/* Optional Curve 3 */}
              {labels[2] && (
                <>
                  <motion.path
                    d="M 28 70 C 108 62, 190 92, 292 102"
                    fill="none"
                    stroke="#F97B5C"
                    strokeWidth="2.2"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.1, delay: 0.25 }}
                  />
                  <circle cx="292" cy="102" r="3.5" fill="#F97B5C" />
                </>
              )}
            </svg>
            <div className="flex flex-wrap justify-center gap-x-3.5 gap-y-1 text-[10px] font-mono">
              <span className="inline-flex items-center gap-1.5" style={{ color: accent }}>
                <span className="w-2.5 h-0.5 inline-block" style={{ background: accent }} />
                {labels[0] || "Path A"}
              </span>
              <span className="inline-flex items-center gap-1.5" style={{ color: secondary }}>
                <span className="w-2.5 h-0.5 inline-block" style={{ background: secondary }} />
                {labels[1] || "Path B"}
              </span>
              {labels[2] && (
                <span className="inline-flex items-center gap-1.5 text-symposium-coral">
                  <span className="w-2.5 h-0.5 inline-block bg-symposium-coral" />
                  {labels[2]}
                </span>
              )}
            </div>
          </div>
        )}

        {preset === "orbital-balance" && (
          <svg viewBox="0 0 300 158" className="w-full h-full">
            <circle cx="150" cy="80" r="38" fill="none" stroke="rgba(255,255,255,0.16)" strokeDasharray="3 4" />
            <g>
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="0 150 80"
                to="360 150 80"
                dur="24s"
                repeatCount="indefinite"
              />
              <circle cx="150" cy="42" r="3.8" fill={accent} />
              <circle cx="183" cy="99" r="3.8" fill={secondary} />
              <circle cx="117" cy="99" r="3.8" fill="#A78BFA" />
            </g>
            {[
              { x: 150, y: 20, labelY: 16, text: labels[0] || "Force 1", color: accent },
              { x: 224, y: 126, labelY: 142, text: labels[1] || "Force 2", color: secondary },
              { x: 76, y: 126, labelY: 142, text: labels[2] || "Force 3", color: "#A78BFA" },
            ].map((node, i) => (
              <g key={i}>
                <line x1="150" y1="80" x2={node.x} y2={node.y} stroke={node.color} strokeOpacity="0.32" />
                <text x={node.x} y={node.labelY} textAnchor="middle" fill={node.color} fontSize="9.5" fontFamily="JetBrains Mono" fontWeight="600">
                  {node.text}
                </text>
              </g>
            ))}
            <circle cx="150" cy="80" r="11" fill="rgba(255,255,255,0.1)" stroke="#FFFFFF" strokeOpacity="0.6" />
          </svg>
        )}

        {preset === "flow-network" && (
          <svg viewBox="0 0 320 140" className="w-full h-full">
            {[0, 1, 2].map((i) => {
              const x = 52 + i * 108;
              const color = i === 0 ? accent : i === 1 ? secondary : "#A78BFA";
              const [l1, l2] = splitIntoTwoLines(labels[i] || `Step ${i + 1}`, 12);
              return (
                <g key={i}>
                  {i < 2 && (
                    <>
                      <line
                        x1={x + 42}
                        y1="70"
                        x2={x + 64}
                        y2="70"
                        stroke={color}
                        strokeWidth="2"
                        strokeDasharray="4 3"
                        className="animate-sym-dash"
                      />
                      <polygon points={`${x + 62},66 ${x + 68},70 ${x + 62},74`} fill={color} />
                    </>
                  )}
                  <motion.g
                    animate={{ y: [0, -3, 0] }}
                    transition={{ duration: 3, repeat: Infinity, delay: i * 0.4, ease: "easeInOut" }}
                  >
                    <rect
                      x={x - 42}
                      y="42"
                      width="84"
                      height="56"
                      rx="10"
                      fill="rgba(255,255,255,0.06)"
                      stroke={color}
                      strokeWidth="1.5"
                    />
                    <text x={x} y={l2 ? 66 : 73} textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontFamily="JetBrains Mono" fontWeight="500">
                      <tspan x={x}>{l1}</tspan>
                      {l2 && <tspan x={x} dy="13">{l2}</tspan>}
                    </text>
                  </motion.g>
                </g>
              );
            })}
          </svg>
        )}

        {preset === "wave-interference" && (
          <div className="w-full h-full flex flex-col justify-between">
            <svg viewBox="0 0 300 116" className="w-full flex-1">
              <line x1="10" y1="58" x2="290" y2="58" stroke="rgba(255,255,255,0.14)" strokeDasharray="3 4" />
              {/* Signal 1 */}
              <motion.path
                d="M 10 58 Q 48 16, 86 58 T 162 58 T 238 58 T 290 58"
                fill="none"
                stroke={accent}
                strokeWidth="2"
                strokeOpacity="0.85"
                animate={{ x: [0, -12, 0] }}
                transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
              />
              {/* Signal 2 */}
              <motion.path
                d="M 10 58 Q 58 100, 106 58 T 202 58 T 290 58"
                fill="none"
                stroke={secondary}
                strokeWidth="2"
                strokeOpacity="0.78"
                animate={{ x: [0, 12, 0] }}
                transition={{ duration: 4.1, repeat: Infinity, ease: "easeInOut" }}
              />
              {/* Combined perceptual envelope */}
              <path
                d="M 10 58 Q 80 34, 150 58 T 290 58"
                fill="none"
                stroke="#E9A16B"
                strokeWidth="2.4"
                strokeDasharray="5 3"
              />
            </svg>
            <div className="flex flex-wrap justify-center gap-3 text-[10px] font-mono pt-1">
              <span className="inline-flex items-center gap-1.5" style={{ color: accent }}>
                <span className="w-2.5 h-0.5 inline-block" style={{ background: accent }} />
                {labels[0] || "Wave A"}
              </span>
              <span className="inline-flex items-center gap-1.5" style={{ color: secondary }}>
                <span className="w-2.5 h-0.5 inline-block" style={{ background: secondary }} />
                {labels[1] || "Wave B"}
              </span>
              {labels[2] && (
                <span className="inline-flex items-center gap-1.5 text-symposium-amber">
                  <span className="w-2.5 h-0.5 inline-block bg-symposium-amber" />
                  {labels[2]}
                </span>
              )}
            </div>
          </div>
        )}

        {preset === "phase-matrix" && (
          <div className="w-full grid grid-cols-3 gap-2.5">
            {labels.slice(0, 3).map((lbl, idx) => (
              <div key={lbl} className="rounded-lg p-2.5 bg-white/5 border border-white/10 text-center">
                <div className="grid grid-cols-3 gap-1 w-11 mx-auto mb-2">
                  {Array.from({ length: 9 }).map((_, k) => {
                    // Always preserve 5:4 group ratio across all 3 stages — only spatial clustering changes!
                    const isGroupA =
                      idx === 0
                        ? k % 2 === 0
                        : idx === 1
                        ? [0, 1, 2, 3, 5].includes(k)
                        : k < 5;
                    return (
                      <span
                        key={k}
                        className="w-2.5 h-2.5 rounded-[2px]"
                        style={{
                          background: isGroupA ? accent : secondary,
                          opacity: 0.9,
                        }}
                      />
                    );
                  })}
                </div>
                <div className="text-[10px] font-mono text-white/80 leading-tight">{lbl}</div>
              </div>
            ))}
          </div>
        )}

        {preset === "branching-tree" && (
          <svg viewBox="0 0 320 144" className="w-full h-full">
            <circle cx="34" cy="72" r="11" fill={accent} />
            <text x="34" y="75" textAnchor="middle" fill="#0C0B1A" fontSize="9" fontFamily="JetBrains Mono" fontWeight="700">?</text>
            {[26, 72, 118].map((y, idx) => {
              const color = idx === 0 ? accent : idx === 1 ? secondary : "#A78BFA";
              return (
                <g key={y}>
                  <path
                    d={`M 45 72 C 84 72, 90 ${y}, 122 ${y}`}
                    fill="none"
                    stroke={color}
                    strokeWidth="2"
                    strokeDasharray="4 3"
                    className="animate-sym-dash"
                  />
                  <rect
                    x="124"
                    y={y - 14}
                    width="186"
                    height="28"
                    rx="7"
                    fill="rgba(255,255,255,0.06)"
                    stroke={color}
                    strokeWidth="1.2"
                  />
                  <text x="217" y={y + 3.5} textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontFamily="JetBrains Mono">
                    {labels[idx] || `Branch ${idx + 1}`}
                  </text>
                </g>
              );
            })}
          </svg>
        )}

        {preset === "feedback-loop" && (
          <svg viewBox="0 0 320 150" className="w-full h-full">
            <circle
              cx="160"
              cy="75"
              r="46"
              fill="none"
              stroke={accent}
              strokeWidth="2"
              strokeDasharray="6 5"
              className="animate-sym-dash"
            />
            {[
              { x: 160, y: 24, label: labels[0] || "Step 1", color: accent },
              { x: 236, y: 112, label: labels[1] || "Step 2", color: secondary },
              { x: 84, y: 112, label: labels[2] || "Step 3", color: "#A78BFA" },
            ].map((item, idx) => {
              const [l1, l2] = splitIntoTwoLines(item.label, 14);
              return (
                <g key={idx}>
                  <rect
                    x={item.x - 56}
                    y={item.y - (l2 ? 17 : 13)}
                    width="112"
                    height={l2 ? 34 : 26}
                    rx="12"
                    fill="#121028"
                    stroke={item.color}
                    strokeWidth="1.5"
                  />
                  <text
                    x={item.x}
                    y={l2 ? item.y - 2 : item.y + 3.5}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="9"
                    fontFamily="JetBrains Mono"
                  >
                    <tspan x={item.x}>{l1}</tspan>
                    {l2 && <tspan x={item.x} dy="12">{l2}</tspan>}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>

      {caption && (
        <div className="text-[11px] font-mono text-white/55 text-center leading-snug">{caption}</div>
      )}
    </div>
  );
};
