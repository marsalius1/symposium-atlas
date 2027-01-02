import React, { useEffect, useMemo, useState } from "react";
import { Fingerprint, HelpCircle, RotateCcw, Shield, Sparkles } from "lucide-react";
import { useVisualDisplay } from "../VisualRegistry";

const HUMANITY = 8_300_000_000;

function formatPopulation(n: number): string {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 10_000) return `${Math.round(n / 1_000).toLocaleString()}K`;
  return Math.max(1, Math.round(n)).toLocaleString();
}

function formatExactCount(n: number): string {
  if (n >= 100_000_000) return Math.round(n / 1_000_000).toLocaleString() + ",000,000";
  if (n >= 1_000_000) return (Math.round(n / 100_000) * 100_000).toLocaleString();
  if (n >= 10_000) return (Math.round(n / 1_000) * 1_000).toLocaleString();
  return Math.max(1, Math.round(n)).toLocaleString();
}

function fnv1aHash(str: string): number {
  let h = 2_166_136_261;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 16_777_619);
  }
  h ^= h >>> 15;
  h = Math.imul(h, 2_246_822_507);
  return (h ^ (h >>> 13)) >>> 0;
}

/**
 * 1. HOOK VISUAL: True Geometric Binary Halving of 8.3 Billion Down to 1 Unobstructed Star.
 * Visually splits the active crowd area EXACTLY in half on early steps (1 -> 1/2 -> 1/4 -> 1/8 -> 1/16...),
 * then focuses smoothly down to 1 glowing star — with telemetry kept cleanly OUTSIDE the canvas!
 */
export const ThirtyThreeBitsHookVisual: React.FC = () => {
  const { compact, isVisible, paused } = useVisualDisplay();
  const milestones = useMemo(() => [0, 1, 2, 3, 4, 6, 10, 16, 24, 33], []);
  const [stepIdx, setStepIdx] = useState<number>(compact ? 4 : 0);

  useEffect(() => {
    if (!isVisible || paused || compact) return;
    const id = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % milestones.length);
    }, 1350);
    return () => window.clearInterval(id);
  }, [isVisible, paused, compact, milestones.length]);

  const bits = milestones[stepIdx];
  const remaining = bits === 33 ? 1 : Math.max(1, Math.round(HUMANITY / Math.pow(2, bits)));

  // True geometric binary halving box inside 340 x 136 landscape viewport (zero slice cropping!)
  const W = 340;
  const H = compact ? 104 : 148;
  const pad = 8;
  const fullW = W - pad * 2;
  const fullH = H - pad * 2;

  // Compute exact alternating vertical/horizontal halving cuts up to 6 visible partitions
  const { activeRect, cutLines } = useMemo(() => {
    let x = pad;
    let y = pad;
    let w = fullW;
    let h = fullH;
    const lines: { x1: number; y1: number; x2: number; y2: number; step: number }[] = [];
    const visualCuts = Math.min(bits, 6);
    for (let k = 0; k < visualCuts; k++) {
      if (k % 2 === 0) {
        const midX = x + w / 2;
        lines.push({ x1: midX, y1: y, x2: midX, y2: y + h, step: k + 1 });
        w = w / 2;
      } else {
        const midY = y + h / 2;
        lines.push({ x1: x, y1: midY, x2: x + w, y2: midY, step: k + 1 });
        h = h / 2;
      }
    }
    return { activeRect: { x, y, w, h }, cutLines: lines };
  }, [bits, fullW, fullH]);

  // Deterministic 96-dot grid representing humanity; dots inside activeRect stay bright, cut dots dim cleanly!
  const crowdDots = useMemo(() => {
    const list: { x: number; y: number }[] = [];
    const cols = 16;
    const rows = 6;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const jitterX = (((r * 13 + c * 7) % 5) - 2) * 1.4;
        const jitterY = (((r * 11 + c * 17) % 5) - 2) * 1.3;
        list.push({
          x: pad + ((c + 0.5) / cols) * fullW + jitterX,
          y: pad + ((r + 0.5) / rows) * fullH + jitterY,
        });
      }
    }
    return list;
  }, [fullW, fullH]);

  const youX = bits === 33 ? W / 2 : activeRect.x + activeRect.w / 2;
  const youY = bits === 33 ? H / 2 : activeRect.y + activeRect.h / 2;
  const youLabel = bits === 33 ? "YOU (1 of 8.3B)" : "YOU";
  const pillW = bits === 33 ? 98 : 28;
  const pillX = youX + (bits === 33 ? 14 : 8);
  const pillY = youY - 7;

  return (
    <div className={`w-full h-full flex flex-col justify-between select-none ${compact ? "p-2.5 gap-1.5" : "p-4 gap-2"}`}>
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <span className={`font-mono uppercase tracking-wider text-white/80 ${compact ? "text-[9px]" : "text-[10px]"}`}>
          {compact ? "1 Bit = 1 Halving of 8.3B" : "Each 50/50 Question (1 Bit) Cuts the Crowd in Half"}
        </span>
        <span
          className={`font-mono font-bold px-2 py-0.5 rounded-full border shrink-0 ${
            compact ? "text-[9px]" : "text-[10.5px]"
          } ${
            bits === 33
              ? "bg-symposium-teal/20 border-symposium-teal text-symposium-teal"
              : "bg-white/[0.06] border-white/15 text-white/85"
          }`}
        >
          {bits} / 33 bits
        </span>
      </div>

      {/* Unobstructed Spatial Binary-Halving Visualization */}
      <div className="flex-1 min-h-0 rounded-xl bg-[#060814] border border-white/10 overflow-hidden flex items-center justify-center p-1">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" className="w-full h-full">
          {/* Outer humanity frame */}
          <rect
            x={pad}
            y={pad}
            width={fullW}
            height={fullH}
            rx="6"
            fill="rgba(255,255,255,0.02)"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="1"
          />

          {/* Highlighted surviving half-box (shrinks exponentially by real factor 2 each step!) */}
          {bits < 33 && (
            <rect
              x={activeRect.x}
              y={activeRect.y}
              width={activeRect.w}
              height={activeRect.h}
              rx="4"
              fill="rgba(68,207,203,0.13)"
              stroke="#44CFCB"
              strokeWidth="1.5"
            />
          )}

          {/* Binary partition cut lines */}
          {cutLines.map((ln) => (
            <line
              key={ln.step}
              x1={ln.x1}
              y1={ln.y1}
              x2={ln.x2}
              y2={ln.y2}
              stroke="rgba(167,139,250,0.45)"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          ))}

          {/* Crowd dots: bright inside active half, visibly dimmed outside */}
          {crowdDots.map((d, idx) => {
            const inside =
              bits < 33 &&
              d.x >= activeRect.x &&
              d.x <= activeRect.x + activeRect.w &&
              d.y >= activeRect.y &&
              d.y <= activeRect.y + activeRect.h;
            return (
              <circle
                key={idx}
                cx={d.x}
                cy={d.y}
                r={inside ? 2.1 : 1.5}
                fill={inside ? "#E2E8F0" : "rgba(255,255,255,0.16)"}
              />
            );
          })}

          {/* Unobstructed YOU star — centered cleanly on bits === 33 finale with opaque dark label pill! */}
          <circle
            cx={youX}
            cy={youY}
            r={bits === 33 ? 11 : 5.5}
            fill="rgba(68,207,203,0.2)"
            stroke="#44CFCB"
            strokeWidth="1.2"
          />
          <circle cx={youX} cy={youY} r={bits === 33 ? 4.2 : 2.6} fill="#44CFCB" />
          <rect
            x={pillX - 3}
            y={pillY}
            width={pillW}
            height="14"
            rx="4"
            fill="#060814"
            fillOpacity="0.9"
          />
          <text
            x={pillX}
            y={youY + 3.5}
            fill="#44CFCB"
            fontSize={compact ? "9" : "10"}
            fontWeight="700"
            fontFamily="JetBrains Mono, monospace"
          >
            {youLabel}
          </text>

          {bits > 6 && bits < 33 && (
            <text
              x={W - pad - 6}
              y={H - pad - 6}
              textAnchor="end"
              fill="rgba(255,255,255,0.6)"
              fontSize="8.8"
              fontFamily="JetBrains Mono, monospace"
            >
              +{bits - 6} more halvings (÷{Math.pow(2, bits - 6).toLocaleString()}) inside teal box
            </text>
          )}
        </svg>
      </div>

      {/* Dedicated Unobstructed Readout + Progress Track */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono">
          <div className="flex items-baseline gap-2">
            <span
              className={`font-bold tabular-nums ${
                compact ? "text-sm" : "text-lg sm:text-xl"
              } ${bits === 33 ? "text-symposium-teal" : "text-white"}`}
            >
              {bits === 33 ? "1 person" : formatExactCount(remaining)}
            </span>
            <span className={`text-white/60 ${compact ? "text-[9px]" : "text-[10.5px]"}`}>
              {bits === 0
                ? "on Earth (start)"
                : bits === 33
                ? "left — isolated!"
                : `matching after ${bits} ${bits === 1 ? "halving" : "halvings"}`}
            </span>
          </div>
          {!compact && (
            <span className="text-[10px] text-white/55">
              Share: 1 in {Math.pow(2, bits).toLocaleString()}
            </span>
          )}
        </div>
        <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-symposium-teal to-symposium-violet rounded-full transition-all duration-500"
            style={{ width: `${(bits / 33) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
};

interface CrowdOption {
  label: string;
  summaryLabel: string;
  p: number;
}

interface CrowdQuestion {
  id: string;
  ask: string;
  hint?: string;
  wide?: boolean;
  options: CrowdOption[];
}

const CROWD_QUESTIONS: CrowdQuestion[] = [
  {
    id: "age",
    ask: "1. Older than 31?",
    options: [
      { label: "Older", summaryLabel: "Older than 31", p: 0.5 },
      { label: "≤ 31", summaryLabel: "31 or younger", p: 0.5 },
    ],
  },
  {
    id: "sex",
    ask: "2. Female or male?",
    options: [
      { label: "Female", summaryLabel: "Female", p: 0.5 },
      { label: "Male", summaryLabel: "Male", p: 0.5 },
    ],
  },
  {
    id: "hand",
    ask: "3. Writing hand?",
    options: [
      { label: "Right", summaryLabel: "Right-handed", p: 0.894 },
      { label: "Left", summaryLabel: "Left-handed", p: 0.106 },
    ],
  },
  {
    id: "dog",
    ask: "4. Have a dog?",
    options: [
      { label: "Yes", summaryLabel: "Dog owner", p: 0.33 },
      { label: "No", summaryLabel: "No dog", p: 0.67 },
    ],
  },
  {
    id: "twin",
    ask: "5. Are you a twin?",
    options: [
      { label: "Yes", summaryLabel: "Twin", p: 1 / 42 },
      { label: "No", summaryLabel: "Not a twin", p: 41 / 42 },
    ],
  },
  {
    id: "region",
    ask: "6. Region of the world?",
    wide: true,
    options: [
      { label: "Asia", summaryLabel: "Asia", p: 0.5889 },
      { label: "Africa", summaryLabel: "Africa", p: 0.1856 },
      { label: "Europe", summaryLabel: "Europe", p: 0.0913 },
      { label: "Latin America", summaryLabel: "Latin America", p: 0.0813 },
      { label: "US / Canada", summaryLabel: "US / Canada", p: 0.0472 },
      { label: "Oceania", summaryLabel: "Oceania", p: 0.0056 },
    ],
  },
  {
    id: "birthday",
    ask: "7. Suppose you also reveal your calendar birthday:",
    hint: "Your actual date stays private — every non-leap date narrows the crowd by 8.5 bits.",
    wide: true,
    options: [
      { label: "Regular day (1/365)", summaryLabel: "Birthday", p: 1 / 365.24 },
      { label: "Feb 29 leap day", summaryLabel: "Feb 29 birthday", p: 97 / 146_097 },
    ],
  },
];

/**
 * 2. MAIN KP 1 (Interactive): Shrink Your Own Crowd From 8.3 Billion.
 * All 7 questions visible at once (zero hidden nested scroll box!), clear trait names, full "bits" labels.
 */
export const YourCrowdLab: React.FC = () => {
  const [picks, setPicks] = useState<Record<string, CrowdOption>>({});

  const answeredList = useMemo(
    () => CROWD_QUESTIONS.filter((q) => picks[q.id]).map((q) => ({ q, opt: picks[q.id] })),
    [picks]
  );

  const remaining = useMemo(
    () => answeredList.reduce((acc, item) => acc * item.opt.p, HUMANITY),
    [answeredList]
  );

  const totalBits = useMemo(
    () => answeredList.reduce((acc, item) => acc + -Math.log2(item.opt.p), 0),
    [answeredList]
  );

  const biggestReveal = useMemo(() => {
    if (answeredList.length === 0) return null;
    return answeredList.reduce((best, cur) =>
      -Math.log2(cur.opt.p) > -Math.log2(best.opt.p) ? cur : best
    );
  }, [answeredList]);

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-3 select-none">
      {/* Header + Reset */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-teal">
            Your Own Crowd · 7 Anonymous Questions
          </div>
          <div className="text-[11px] text-white/65">
            Tap answers below (never sent anywhere; tap again to clear). Watch rare facts shrink 8.3 billion.
          </div>
        </div>
        {answeredList.length > 0 && (
          <button
            type="button"
            onClick={() => setPicks({})}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-mono bg-white/5 hover:bg-white/15 border border-white/15 text-white/80 shrink-0"
          >
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
        )}
      </div>

      {/* Live Telemetry */}
      <div className="grid grid-cols-2 gap-2 font-mono text-center">
        <div className="rounded-xl p-2.5 bg-white/[0.04] border border-white/10">
          <div className="text-[9.5px] text-white/55 uppercase">People Matching You</div>
          <div className="text-base sm:text-lg font-bold text-white mt-0.5 tabular-nums">
            {formatPopulation(remaining)}
          </div>
          <div className="text-[9.5px] text-white/50">
            {answeredList.length === 0 ? "Start: all 8.3B on Earth" : `${answeredList.length} of 7 answered`}
          </div>
        </div>
        <div className="rounded-xl p-2.5 bg-symposium-teal/10 border border-symposium-teal/35">
          <div className="text-[9.5px] text-symposium-teal/85 uppercase">Halvings Used (Bits)</div>
          <div className="text-base sm:text-lg font-bold text-symposium-teal mt-0.5 tabular-nums">
            {totalBits.toFixed(1)} <span className="text-xs font-normal text-white/60">/ 33</span>
          </div>
          <div className="text-[9.5px] text-white/65 leading-tight mt-0.5">
            {biggestReveal
              ? `Biggest cut: ${biggestReveal.opt.summaryLabel} (+${(-Math.log2(biggestReveal.opt.p)).toFixed(1)} bits)`
              : "1 bit = cuts crowd in half"}
          </div>
        </div>
      </div>

      {/* 0..33 Bit Progress Meter */}
      <div className="space-y-1">
        <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-symposium-teal via-symposium-violet to-symposium-amber rounded-full transition-all duration-300"
            style={{ width: `${Math.min(100, (totalBits / 33) * 100)}%` }}
          />
        </div>
        <div className="flex justify-between text-[9px] font-mono text-white/45">
          <span>0 bits (8.3B)</span>
          <span>16.5 bits (~90K)</span>
          <span>33 bits (Unique!)</span>
        </div>
      </div>

      {/* ALL 7 Questions Immediately Visible — Zero Hidden Scroll Box! */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
        {CROWD_QUESTIONS.map((q) => {
          const picked = picks[q.id];
          return (
            <div
              key={q.id}
              className={`rounded-lg p-2 bg-white/[0.03] border border-white/10 space-y-1.5 ${
                q.wide ? "sm:col-span-2" : ""
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-1 text-[11px]">
                <span className="font-semibold text-white/90">{q.ask}</span>
                {picked && (
                  <span className="text-[9.5px] font-mono text-symposium-teal whitespace-nowrap">
                    +{-Math.log2(picked.p) < 0.1 ? "<0.1" : (-Math.log2(picked.p)).toFixed(1)} bits
                  </span>
                )}
              </div>
              {q.hint && <div className="text-[9.5px] text-white/50 leading-snug">{q.hint}</div>}
              <div className="flex flex-wrap gap-1.5">
                {q.options.map((opt) => {
                  const active = picked?.label === opt.label;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() =>
                        setPicks((prev) => {
                          const next = { ...prev };
                          if (active) delete next[q.id];
                          else next[q.id] = opt;
                          return next;
                        })
                      }
                      className={`px-2 py-0.5 rounded-full text-[10.5px] font-mono border transition-colors ${
                        active
                          ? "bg-symposium-teal text-symposium-obsidian border-symposium-teal font-bold"
                          : "bg-white/[0.05] border-white/15 text-white/75 hover:text-white hover:bg-white/10"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
                {q.id === "birthday" && (
                  <button
                    type="button"
                    onClick={() =>
                      setPicks((prev) => {
                        const next = { ...prev };
                        delete next[q.id];
                        return next;
                      })
                    }
                    className={`px-2 py-0.5 rounded-full text-[10.5px] font-mono border transition-colors ${
                      !picked
                        ? "bg-white/15 border-white/35 text-white font-semibold"
                        : "bg-white/[0.04] border-white/10 text-white/55 hover:text-white"
                    }`}
                  >
                    Keep private (0 bits)
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="text-[9.5px] font-mono text-white/50 pt-1 border-t border-white/10">
        Estimate multiplies worldwide averages as if independent (real correlations slightly lower the bits).
      </div>
    </div>
  );
};

interface BrowserFact {
  id: string;
  label: string;
  value: string;
  bits: number;
  blocked: boolean;
}

function readLocalBrowserFacts(): BrowserFact[] {
  const safe = (fn: () => string | null | undefined) => {
    try {
      const val = fn();
      return val && val.trim().length > 0 ? val : null;
    } catch {
      return null;
    }
  };

  const tz = safe(() => Intl.DateTimeFormat().resolvedOptions().timeZone.split("/").at(-1)?.replace(/_/g, " "));
  const langs = safe(() => {
    const list = navigator.languages?.length ? navigator.languages : [navigator.language];
    return Array.from(new Set(list)).slice(0, 2).join(", ");
  });
  const platform = safe(() => {
    const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
    return nav.userAgentData?.platform || navigator.platform;
  });
  const browser = safe(() => {
    const ua = navigator.userAgent;
    const matchers: [string, RegExp][] = [
      ["Edge", /Edg(?:e|A|iOS)?\/(\d+)/],
      ["Firefox", /(?:Firefox|FxiOS)\/(\d+)/],
      ["Chrome", /(?:Chrome|CriOS)\/(\d+)/],
      ["Safari", /Version\/(\d+(?:\.\d+)?).*Safari/],
    ];
    for (const [name, re] of matchers) {
      const ver = re.exec(ua)?.[1];
      if (ver) return `${name} ${ver}`;
    }
    return "Web Browser";
  });
  // Deliberately omit colorDepth ("24-bit") so "bit" ONLY ever means a crowd-halving in this essay!
  const screenInfo = safe(() => `${window.screen.width} × ${window.screen.height} px`);
  const gpu = safe(() => {
    const gl = document.createElement("canvas").getContext("webgl");
    if (!gl) return null;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const rawParam = gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    if (rawParam == null) return null;
    const raw = String(rawParam).trim();
    if (!raw) return null;
    const cleaned = raw
      .replace(/^ANGLE \((.*)\)$/, "$1")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const pick = cleaned[1] || cleaned[0] || raw;
    return pick.replace(/^ANGLE Metal Renderer:\s*/, "").slice(0, 26);
  });
  const drawingSig = safe(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 180;
    canvas.height = 36;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.font = "16px Georgia, serif";
    ctx.fillStyle = "#44cfcb";
    ctx.fillText("Symposium 33b", 4, 22);
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = "rgba(249,123,92,0.6)";
    ctx.beginPath();
    ctx.arc(54, 18, 12, 0, Math.PI * 2);
    ctx.fill();
    return `#${fnv1aHash(canvas.toDataURL()).toString(16).padStart(8, "0")} (invisible test drawing)`;
  });

  // Individual average entropy values from Laperdrix et al. (2019), Table 3 (2,067,942 browsers)
  const make = (id: string, label: string, val: string | null, studyBits: number): BrowserFact => ({
    id,
    label,
    value: val || "Blocked by browser",
    bits: val ? studyBits : 0,
    blocked: !val,
  });

  return [
    make("canvas", "Hidden Drawing Signature", drawingSig, 8.55),
    make("browser", "Browser Version", browser, 7.15),
    make("gpu", "Graphics Chip", gpu, 5.54),
    make("screen", "Screen Dimensions", screenInfo, 4.85),
    make("lang", "Languages", langs, 2.72),
    make("os", "Operating System", platform, 1.20),
    make("tz", "Clock Timezone", tz, 0.16),
  ];
}

/**
 * 3. MAIN KP 2 (Interactive): What Your Own Browser Gives Away For Free.
 * 7 concentric rings mapped 1-to-1 to the 7 traits, zero "24-bit" jargon collision, honest blocked handling!
 */
export const BrowserFreeFactsLab: React.FC = () => {
  const facts = useMemo(() => readLocalBrowserFacts(), []);
  const [masked, setMasked] = useState<Record<string, boolean>>({});

  const activeFacts = facts.filter((f) => !masked[f.id] && !f.blocked);
  const rawBitSum = activeFacts.reduce((acc, f) => acc + f.bits, 0);
  const sigHash = useMemo(
    () => fnv1aHash(activeFacts.map((f) => `${f.id}:${f.value}`).join("|") || "blank"),
    [activeFacts]
  );

  // 7 concentric rings mapped 1-to-1 to the 7 browser traits so masking ANY row immediately turns off its ring!
  const rings = useMemo(() => {
    return facts.map((f, i) => {
      const seed = (sigHash >>> ((i * 4) % 24)) & 31;
      const r = 7 + i * 4.5;
      const dashA = 6 + (seed % 11);
      const dashB = 3 + ((seed >> 2) % 6);
      const rot = (seed * 23 + i * 37) % 360;
      const active = !masked[f.id] && !f.blocked;
      return { id: f.id, r, dashA, dashB, rot, active };
    });
  }, [facts, masked, sigHash]);

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-2.5 select-none">
      <div className="flex items-start justify-between gap-2 pb-2 border-b border-white/10">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-violet">
            Your Live Browser Fingerprint · Read Locally, Sent Nowhere
          </div>
          <div className="text-[11px] text-white/65">
            Any webpage can read these 7 traits without asking. Tap any row to mask it and watch its ring fade out.
          </div>
        </div>
        <svg viewBox="0 0 80 80" className="w-14 h-14 shrink-0 rounded-lg bg-[#060814] border border-white/10">
          {rings.map((rg, idx) => (
            <circle
              key={rg.id}
              cx={40}
              cy={40}
              r={rg.r}
              fill="none"
              stroke={rg.active ? (idx % 2 === 0 ? "#44CFCB" : "#A78BFA") : "rgba(255,255,255,0.08)"}
              strokeWidth="1.5"
              strokeDasharray={`${rg.dashA} ${rg.dashB}`}
              transform={`rotate(${rg.rot} 40 40)`}
            />
          ))}
          <circle cx={40} cy={40} r={2.2} fill={activeFacts.length > 0 ? "#E9A16B" : "#64748B"} />
        </svg>
      </div>

      {/* Trait Rows */}
      <div className="space-y-1.5 my-auto font-mono text-[10px]">
        {facts.map((f) => {
          const isMasked = Boolean(masked[f.id]) || f.blocked;
          return (
            <button
              key={f.id}
              type="button"
              disabled={f.blocked}
              onClick={() => setMasked((prev) => ({ ...prev, [f.id]: !prev[f.id] }))}
              className={`w-full text-left rounded-lg px-2.5 py-1.5 border transition-colors flex items-center justify-between gap-2 ${
                isMasked
                  ? "bg-white/[0.02] border-dashed border-white/10 text-white/40"
                  : "bg-white/[0.04] border-white/10 hover:border-white/25 text-white/90"
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className={isMasked ? "line-through" : "font-semibold"}>{f.label}</span>
                  <span className="text-[9px] text-white/45">
                    {f.blocked ? "(blocked)" : masked[f.id] ? "(masked)" : ""}
                  </span>
                </div>
                <div className="text-[9.5px] text-white/60 truncate">
                  {masked[f.id] ? "Hidden from website" : f.value}
                </div>
              </div>
              <span
                className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold shrink-0 whitespace-nowrap ${
                  isMasked
                    ? "bg-white/5 text-white/35"
                    : f.bits >= 5
                    ? "bg-symposium-coral/15 text-symposium-coral"
                    : "bg-symposium-teal/15 text-symposium-teal"
                }`}
              >
                {f.blocked ? "Blocked" : isMasked ? "0.0 bits" : `~${f.bits.toFixed(1)} bits`}
              </span>
            </button>
          );
        })}
      </div>

      {/* Honest Summary with Plain-English Overlap Note */}
      <div className="rounded-lg p-2.5 bg-symposium-obsidian/65 border border-white/10 space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-mono">
          <span className="text-white/75 inline-flex items-center gap-1">
            <Fingerprint className="w-3.5 h-3.5 text-symposium-violet" />
            Sum of active trait bits:
          </span>
          <strong className={rawBitSum >= 18 ? "text-symposium-coral" : "text-symposium-teal"}>
            ~{rawBitSum.toFixed(1)} bits (raw sum)
          </strong>
        </div>
        <p className="text-[10px] text-white/60 leading-snug">
          Study values: Laperdrix et al. (2019, 2.07M browsers on a French site — hence tiny timezone bits there). Overlapping traits (like OS &amp; GPU) lower the true combined bits below the raw sum, yet still narrow you to a tiny crowd—often 1 in hundreds of thousands.
        </p>
      </div>
    </div>
  );
};

interface FaceSpec {
  id: number;
  glasses: boolean;
  hat: boolean;
  mustache: boolean;
  earrings: boolean;
  crown: boolean;
}

const SIXTEEN_FACES: FaceSpec[] = Array.from({ length: 16 }, (_, id) => ({
  id,
  glasses: Boolean(id & 1),
  hat: Boolean(id & 2),
  mustache: Boolean(id & 4),
  earrings: Boolean(id & 8),
  // Face #9 (glasses + earrings, NO hat!) wears the 1/16 Gold Crown — zero visual or logical Hat collision!
  crown: id === 9,
}));

type TraitQuestionKey = "glasses" | "hat" | "mustache" | "earrings" | "crown";

const GAME_QUESTIONS: { key: TraitQuestionKey; label: string; dotColor: string }[] = [
  { key: "glasses", label: "Glasses?", dotColor: "#44CFCB" },
  { key: "hat", label: "Hat?", dotColor: "#A78BFA" },
  { key: "mustache", label: "Mustache?", dotColor: "#F97B5C" },
  { key: "earrings", label: "Earrings?", dotColor: "#E9A16B" },
  { key: "crown", label: "Gold Crown?", dotColor: "#FBBF24" },
];

// Deterministic round rotation starting with non-crown faces so Game 2 doesn't accidentally reward Crown gambling!
const ROUND_SEQUENCE = [6, 12, 3, 14, 5, 0, 10, 15, 2, 13, 4, 8, 1, 7, 11, 9];

/**
 * 4. MAIN KP 3 (Interactive): Playable 16-Face "Good Question" Entropy Game.
 * Zero hat-crown overlap, live dynamic split ratios on every button, cumulative bits readout!
 */
export const GoodQuestionGame: React.FC = () => {
  const [roundIdx, setRoundIdx] = useState<number>(0);
  const [asked, setAsked] = useState<
    { key: TraitQuestionKey; label: string; answer: boolean; before: number; after: number }[]
  >([]);

  const secretId = ROUND_SEQUENCE[roundIdx % ROUND_SEQUENCE.length];
  const secret = SIXTEEN_FACES[secretId];

  const remainingIds = useMemo(() => {
    return SIXTEEN_FACES.filter((f) => asked.every((q) => f[q.key] === q.answer)).map((f) => f.id);
  }, [asked]);

  const solved = remainingIds.length === 1;
  const totalBitsEarned = Math.log2(16 / Math.max(1, remainingIds.length));

  const askQuestion = (q: (typeof GAME_QUESTIONS)[number]) => {
    if (solved || asked.some((a) => a.key === q.key)) return;
    const yesCount = remainingIds.filter((id) => SIXTEEN_FACES[id][q.key]).length;
    if (yesCount === 0 || yesCount === remainingIds.length) return;
    const before = remainingIds.length;
    const answer = secret[q.key];
    const after = remainingIds.filter((id) => SIXTEEN_FACES[id][q.key] === answer).length;
    setAsked((prev) => [...prev, { key: q.key, label: q.label, answer, before, after }]);
  };

  const resetGame = () => {
    setRoundIdx((r) => r + 1);
    setAsked([]);
  };

  const lastAsk = asked[asked.length - 1] || null;
  const lastBits = lastAsk ? Math.log2(lastAsk.before / Math.max(1, lastAsk.after)) : 0;

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-2.5 select-none">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-teal">
            Find the Secret Face · Information Game
          </div>
          <div className="text-[11px] text-white/65">
            One of 16 faces is hidden. Compare balanced 50/50 traits against the tempting 1/16 Gold Crown!
          </div>
        </div>
        <div className="flex items-center gap-1.5 font-mono text-[10.5px]">
          <span className="px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/15 text-white">
            Left: <strong>{remainingIds.length}</strong>/16
          </span>
          <span className="px-2 py-0.5 rounded-full bg-symposium-teal/15 border border-symposium-teal/40 text-symposium-teal">
            {totalBitsEarned.toFixed(1)}/4.0 bits
          </span>
          <button
            type="button"
            onClick={resetGame}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/5 hover:bg-white/15 border border-white/15 text-white/80"
          >
            <RotateCcw className="w-3 h-3" /> New
          </button>
        </div>
      </div>

      {/* 16 Custom Mini SVG Faces — Face #9 has Gold Crown with NO Hat! */}
      <div className="grid grid-cols-4 gap-1.5 my-auto">
        {SIXTEEN_FACES.map((f) => {
          const alive = remainingIds.includes(f.id);
          const isWinner = solved && alive;
          return (
            <div
              key={f.id}
              className={`rounded-lg p-1 border flex flex-col items-center justify-center transition-all ${
                isWinner
                  ? "bg-symposium-emerald/20 border-symposium-emerald shadow-[0_0_16px_rgba(52,211,153,0.3)]"
                  : alive
                  ? "bg-white/[0.05] border-white/15"
                  : "bg-white/[0.01] border-white/5 opacity-20"
              }`}
            >
              <svg viewBox="0 0 48 44" className="w-10 h-9">
                {/* Hat (never on Crown face #9!) */}
                {f.hat && (
                  <g>
                    <rect x="12" y="7" width="24" height="4.5" rx="2" fill="#A78BFA" />
                    <rect x="16" y="2" width="16" height="6" rx="1.5" fill="#8B5CF6" />
                  </g>
                )}
                {/* Tempting 1/16 Gold Crown (Face #9 only, unobstructed!) */}
                {f.crown && (
                  <path d="M15 11.5 L17 3 L24 8 L31 3 L33 11.5 Z" fill="#FBBF24" stroke="#0C0B1A" strokeWidth="0.9" />
                )}
                {/* Head */}
                <circle cx="24" cy="24" r="11.5" fill="#1E293B" stroke={isWinner ? "#34D399" : "#94A3B8"} strokeWidth="1.4" />
                {/* Distinct Hoop Earrings */}
                {f.earrings && (
                  <g stroke="#E9A16B" strokeWidth="1.6" fill="none">
                    <circle cx="9.5" cy="27.5" r="2.7" />
                    <circle cx="38.5" cy="27.5" r="2.7" />
                  </g>
                )}
                {/* Eyes / Glasses */}
                {f.glasses ? (
                  <g stroke="#44CFCB" strokeWidth="1.5" fill="rgba(68,207,203,0.2)">
                    <circle cx="19.5" cy="22" r="3.4" />
                    <circle cx="28.5" cy="22" r="3.4" />
                    <line x1="22.9" y1="22" x2="25.1" y2="22" />
                  </g>
                ) : (
                  <>
                    <circle cx="19.5" cy="22" r="1.4" fill="#F8FAFC" />
                    <circle cx="28.5" cy="22" r="1.4" fill="#F8FAFC" />
                  </>
                )}
                {/* Mustache or smile */}
                {f.mustache ? (
                  <path d="M17 29.5 Q20.5 25.8 24 28.5 Q27.5 25.8 31 29.5" fill="none" stroke="#F97B5C" strokeWidth="2.6" strokeLinecap="round" />
                ) : (
                  <path d="M20 29.5 Q24 32 28 29.5" fill="none" stroke="#CBD5E1" strokeWidth="1.2" strokeLinecap="round" />
                )}
              </svg>
            </div>
          );
        })}
      </div>

      {/* Dynamic Split Question Buttons */}
      <div className="space-y-2 pt-1.5 border-t border-white/10">
        <div className="flex flex-wrap gap-1.5">
          {GAME_QUESTIONS.map((q) => {
            const already = asked.some((a) => a.key === q.key);
            const yesCount = remainingIds.filter((id) => SIXTEEN_FACES[id][q.key]).length;
            const decided = yesCount === 0 || yesCount === remainingIds.length;
            const isCrown = q.key === "crown";
            return (
              <button
                key={q.key}
                type="button"
                disabled={already || solved || decided}
                onClick={() => askQuestion(q)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10.5px] font-mono border transition-colors disabled:opacity-35 ${
                  isCrown
                    ? "bg-symposium-amber/15 border-symposium-amber/50 text-symposium-amber hover:bg-symposium-amber/25"
                    : "bg-white/[0.05] border-white/20 text-white/90 hover:bg-white/10"
                }`}
              >
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: q.dotColor }} />
                <span>{q.label}</span>
                <span className="opacity-65">
                  ({!already && yesCount === 0
                    ? "ruled out"
                    : !already && yesCount === remainingIds.length
                    ? "yes"
                    : `${yesCount}/${remainingIds.length}`})
                </span>
              </button>
            );
          })}
        </div>

        {/* Live Feedback */}
        <div className="rounded-lg px-2.5 py-1.5 bg-white/[0.04] border border-white/10 text-[10.5px] font-mono text-white/85 flex flex-wrap items-center justify-between gap-1">
          {solved ? (
            <span className="text-symposium-emerald font-semibold">
              Found in {asked.length} {asked.length === 1 ? "question" : "questions"}! Four 50/50 questions ALWAYS find 1 in 16 (4.0 bits).
            </span>
          ) : lastAsk ? (
            <>
              <span>
                <strong>{lastAsk.label}</strong> →{" "}
                <span className={lastAsk.answer ? "text-symposium-emerald" : "text-symposium-coral"}>
                  {lastAsk.answer ? "YES" : "NO"}
                </span>{" "}
                ({lastAsk.before} → {lastAsk.after} left)
              </span>
              <span className={lastBits >= 0.9 ? "text-symposium-teal font-bold" : "text-symposium-amber font-bold"}>
                +{lastBits.toFixed(2)} bits gained
              </span>
            </>
          ) : (
            <span className="text-white/65 inline-flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-symposium-teal shrink-0" />
              Try &ldquo;Gold Crown?&rdquo; (1/16) vs. a balanced 50/50 split like &ldquo;Glasses?&rdquo;
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * 5. FULL SEC 1 (Interactive): Governor Weld's Cambridge Voter List (365-Day Birthday Calendar).
 * Shows exact counts inside amber shared squares, clean "Sharing a Birthday" copy, and mobile-safe readouts!
 */
export const WeldBirthdayCalendarLab: React.FC = () => {
  const [cohortSize, setCohortSize] = useState<number>(174);
  const [seed, setSeed] = useState<number>(7);

  const days = useMemo(() => {
    const counts = new Array<number>(365).fill(0);
    let s = seed * 7919 + 104729;
    for (let i = 0; i < cohortSize; i++) {
      s = (s * 48271) % 2147483647;
      counts[s % 365] += 1;
    }
    return counts;
  }, [cohortSize, seed]);

  const uniquePeople = days.filter((c) => c === 1).length;
  const uniquePct = Math.round((uniquePeople / cohortSize) * 100);
  const theoryPct = Math.round(Math.pow(364 / 365, cohortSize - 1) * 100);
  const sharedDays = days.filter((c) => c >= 2).length;
  const emptyDays = days.filter((c) => c === 0).length;

  // Render crisp 25 × 15 SVG calendar (365 real days, zero CSS wrap bugs on mobile!)
  const cols = 25;
  const cell = 13;
  const gap = 2.4;
  const W = cols * (cell + gap) + 6;
  const H = 15 * (cell + gap) + 6;

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-2.5 select-none">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-teal">
            Cambridge 1997 · Men Sharing One Age &amp; ZIP Code
          </div>
          <div className="text-[11px] text-white/65">
            365 calendar days: teal = 1 man completely ALONE; amber = 2+ men sharing a day (count shown inside).
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSeed((s) => s + 1)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-mono bg-white/5 hover:bg-white/15 border border-white/15 text-white/80 shrink-0"
        >
          <RotateCcw className="w-3 h-3" /> Re-deal
        </button>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono text-white/70">
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-sm bg-symposium-teal" /> 1 person (Unique!)
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-sm bg-symposium-amber" /> 2+ share ({sharedDays} days)
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-sm bg-white/10 border border-white/15" /> Empty ({emptyDays})
        </span>
      </div>

      {/* 365-day SVG Grid with counts inside amber shared squares */}
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full flex-1 min-h-[160px]">
        {days.map((count, dayIdx) => {
          const col = dayIdx % cols;
          const row = Math.floor(dayIdx / cols);
          const x = 3 + col * (cell + gap);
          const y = 3 + row * (cell + gap);
          const fill =
            count === 0
              ? "rgba(255,255,255,0.06)"
              : count === 1
              ? "#44CFCB"
              : "#E9A16B";
          return (
            <g key={dayIdx}>
              <rect
                x={x}
                y={y}
                width={cell}
                height={cell}
                rx="2.5"
                fill={fill}
                fillOpacity={count === 0 ? 1 : count === 1 ? 0.9 : 0.9}
              />
              {count >= 2 && (
                <text
                  x={x + cell / 2}
                  y={y + cell / 2 + 3}
                  textAnchor="middle"
                  fill="#0C0B1A"
                  fontSize="8.5"
                  fontWeight="800"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {count}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Readouts */}
      <div className="grid grid-cols-2 gap-2 font-mono text-center">
        <div className="rounded-lg p-2 bg-symposium-teal/15 border border-symposium-teal/40">
          <div className="text-[9px] uppercase text-symposium-teal/85">Singled Out Alone</div>
          <div className="text-xs sm:text-sm font-bold text-symposium-teal mt-0.5 whitespace-nowrap">
            {uniquePeople}/{cohortSize} ({uniquePct}%)
          </div>
          <div className="text-[9px] text-white/55">Exact avg: {theoryPct}%</div>
        </div>
        <div className="rounded-lg p-2 bg-white/[0.04] border border-white/10">
          <div className="text-[9px] uppercase text-white/55">Sharing a Birthday</div>
          <div className="text-xs sm:text-sm font-bold text-symposium-amber mt-0.5 whitespace-nowrap">
            {cohortSize - uniquePeople} ({100 - uniquePct}%)
          </div>
          <div className="text-[9px] text-white/55">Across {sharedDays} amber days</div>
        </div>
      </div>

      {/* Cohort Size Slider */}
      <div className="pt-1.5 border-t border-white/10 space-y-1" data-no-swipe="true">
        <div className="flex flex-wrap justify-between gap-1 text-xs font-mono">
          <span className="text-white/80">
            Men of Same Age &amp; ZIP: <strong className="text-symposium-teal">{cohortSize}</strong>
          </span>
          <button
            type="button"
            disabled={cohortSize === 174}
            onClick={() => setCohortSize(174)}
            className={`text-[10px] ${
              cohortSize === 174
                ? "text-symposium-teal font-semibold cursor-default"
                : "text-symposium-amber hover:underline"
            }`}
          >
            {cohortSize === 174 ? "Showing Gov. Weld's Cambridge (174) ✓" : "Reset to Gov. Weld's Cambridge (174) ★"}
          </button>
        </div>
        <input
          type="range"
          min={30}
          max={365}
          step={1}
          value={cohortSize}
          aria-label="Number of men sharing the same age and ZIP code"
          onChange={(e) => setCohortSize(Number(e.target.value))}
          className="symposium-slider w-full"
        />
      </div>
    </div>
  );
};

/**
 * 6. FULL SEC 2 (Interactive): Shannon's Binary Entropy Arch H(p).
 * Fixed: connected continuous arch (0% -> 100%), exact decimal preset support (2.4%, 10.6%, 33%, 50%),
 * 100% prose-to-visual match, and clear top margin above Peak 1.00 bit!
 */
export const ShannonEntropyArchLab: React.FC = () => {
  // Starts at exact 10.6% ("Left-handed?") matching prose (3.24b Yes / 0.16b No / 0.49b Avg)!
  const [yesPct, setYesPct] = useState<number>(10.6);

  const p = yesPct / 100;
  const bitsIfYes = -Math.log2(p);
  const bitsIfNo = -Math.log2(1 - p);
  const expectedBits = p * bitsIfYes + (1 - p) * bitsIfNo;
  const fmtPct = (v: number) => (Number.isInteger(v) ? `${v}%` : `${v.toFixed(1)}%`);

  const W = 420;
  const H = 228;
  const padL = 46;
  const padR = 18;
  const padT = 30;
  const padB = 36;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const toX = (pct: number) => padL + (pct / 100) * plotW;
  const toY = (bits: number) => padT + plotH - (bits / 1.06) * plotH;

  // Continuous arch cleanly anchored at (0%, 0) and (100%, 0) — ZERO disconnected double-M!
  const archPath = useMemo(() => {
    const pts: string[] = [`M ${toX(0).toFixed(1)} ${toY(0).toFixed(1)}`];
    for (let i = 1; i <= 99; i++) {
      const q = i / 100;
      const h = -(q * Math.log2(q) + (1 - q) * Math.log2(1 - q));
      pts.push(`L ${toX(i).toFixed(1)} ${toY(h).toFixed(1)}`);
    }
    pts.push(`L ${toX(100).toFixed(1)} ${toY(0).toFixed(1)}`);
    return pts.join(" ");
  }, []);

  const presets = [
    { label: "Twin (2.4%)", pct: 2.4 },
    { label: "Left-handed (10.6%)", pct: 10.6 },
    { label: "Has dog (33%)", pct: 33 },
    { label: "Older than 31 (50% ★)", pct: 50 },
  ];

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-2 select-none">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-amber">
            Shannon&apos;s Information Arch · Average Value of a Yes/No Question
          </div>
          <div className="text-[11px] text-white/65">
            Rare answers give a huge thrill if Yes—but you almost always hear No. Even 50/50 splits win on average.
          </div>
        </div>
        <Sparkles className="w-4 h-4 text-symposium-teal shrink-0" />
      </div>

      {/* Exact Decimal Preset Chips */}
      <div className="flex flex-wrap gap-1.5">
        {presets.map((pr) => (
          <button
            key={pr.label}
            type="button"
            onClick={() => setYesPct(pr.pct)}
            className={`px-2 py-0.5 rounded-full text-[10px] font-mono border transition-colors ${
              Math.abs(yesPct - pr.pct) < 0.05
                ? "bg-symposium-teal/20 border-symposium-teal text-symposium-teal font-semibold"
                : "bg-white/5 border-white/10 text-white/65 hover:text-white"
            }`}
          >
            {pr.label}
          </button>
        ))}
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full flex-1 min-h-[168px]">
        {[0, 0.5, 1.0].map((v) => (
          <g key={v}>
            <line
              x1={padL}
              y1={toY(v)}
              x2={W - padR}
              y2={toY(v)}
              stroke="rgba(255,255,255,0.08)"
              strokeDasharray="3 3"
            />
            <text
              x={padL - 7}
              y={toY(v) + 3.5}
              textAnchor="end"
              fill="rgba(255,255,255,0.6)"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
            >
              {v.toFixed(1)}
            </text>
          </g>
        ))}
        {[0, 25, 50, 75, 100].map((pct) => (
          <text
            key={pct}
            x={toX(pct)}
            y={H - padB + 14}
            textAnchor="middle"
            fill="rgba(255,255,255,0.6)"
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
          >
            {pct}%
          </text>
        ))}

        <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="rgba(255,255,255,0.28)" />
        <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="rgba(255,255,255,0.28)" />

        {/* Peak 1.00 bit guide cleanly above the curve and dot */}
        <line
          x1={toX(50)}
          y1={toY(1)}
          x2={toX(50)}
          y2={H - padB}
          stroke="rgba(52,211,153,0.35)"
          strokeDasharray="4 4"
        />
        <text
          x={toX(50)}
          y={toY(1) - 13}
          textAnchor="middle"
          fill="#34D399"
          fontSize="9.5"
          fontWeight="700"
          fontFamily="JetBrains Mono, monospace"
        >
          Peak: 1.00 bit at 50/50
        </text>

        <path d={archPath} fill="none" stroke="#44CFCB" strokeWidth="2.6" />

        {/* Active slider dot + drop line */}
        <line
          x1={toX(yesPct)}
          y1={toY(expectedBits)}
          x2={toX(yesPct)}
          y2={H - padB}
          stroke="rgba(233,161,107,0.45)"
          strokeDasharray="2 2"
        />
        <circle cx={toX(yesPct)} cy={toY(expectedBits)} r="5" fill="#E9A16B" stroke="#0C0B1A" strokeWidth="1.5" />

        <text
          x={padL + plotW / 2}
          y={H - 4}
          textAnchor="middle"
          fill="rgba(255,255,255,0.65)"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
        >
          Share of Crowd Who Say YES
        </text>
        <text
          x={12}
          y={padT + plotH / 2}
          textAnchor="middle"
          transform={`rotate(-90 12 ${padT + plotH / 2})`}
          fill="rgba(255,255,255,0.65)"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
        >
          Avg Bits
        </text>
      </svg>

      {/* Transparent YES / NO breakdown + Average */}
      <div className="grid grid-cols-3 gap-1.5 font-mono text-center text-[10px]">
        <div className="rounded-lg p-1.5 bg-white/[0.04] border border-white/10">
          <div className="text-[9px] text-white/55">If YES ({fmtPct(yesPct)})</div>
          <div className="font-bold text-symposium-teal mt-0.5">{bitsIfYes.toFixed(2)} bits</div>
        </div>
        <div className="rounded-lg p-1.5 bg-white/[0.04] border border-white/10">
          <div className="text-[9px] text-white/55">If NO ({fmtPct(+(100 - yesPct).toFixed(1))})</div>
          <div className="font-bold text-white/80 mt-0.5">{bitsIfNo.toFixed(2)} bits</div>
        </div>
        <div className="rounded-lg p-1.5 bg-symposium-amber/15 border border-symposium-amber/40">
          <div className="text-[9px] text-symposium-amber/85">Avg Bits</div>
          <div className="font-bold text-symposium-amber mt-0.5">{expectedBits.toFixed(2)} bits</div>
        </div>
      </div>

      {/* Slider */}
      <div className="pt-1.5 border-t border-white/10 space-y-1" data-no-swipe="true">
        <div className="flex flex-wrap justify-between gap-1 text-xs font-mono">
          <span className="text-white/80">
            Yes Share: <strong className="text-symposium-amber">{fmtPct(yesPct)}</strong>
          </span>
          <span className="text-[10px] text-white/60 inline-flex items-center gap-1">
            <Shield className="w-3 h-3 text-symposium-teal" />
            {Math.abs(yesPct - 50) < 0.05
              ? "Maximum possible (1.00 full halving!)"
              : "Drag toward 50% to maximize avg bits →"}
          </span>
        </div>
        <input
          type="range"
          min={1}
          max={99}
          step={0.2}
          value={yesPct}
          aria-label="Percentage of people who answer yes"
          onChange={(e) => setYesPct(Math.round(Number(e.target.value) * 10) / 10)}
          className="symposium-slider w-full"
        />
      </div>
    </div>
  );
};
