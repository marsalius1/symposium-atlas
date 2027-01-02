import React, { useEffect, useMemo, useState } from "react";
import { Camera, Plane, RotateCcw, Shuffle } from "lucide-react";
import { useVisualDisplay } from "../VisualRegistry";

// Seeded PRNG helpers for clean, deterministic, reproducible simulations
function makeRng(seed: number) {
  let s = (seed * 9301 + 49297) % 233280;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return Math.max(0.0001, s / 233280);
  };
}

function sampleNormal(rng: () => number, mean: number, sd: number): number {
  const u1 = rng();
  const u2 = rng();
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return mean + z * sd;
}

function samplePoisson(rng: () => number, mean: number): number {
  const limit = Math.exp(-mean);
  let prod = rng();
  let count = 0;
  while (prod > limit) {
    prod *= rng();
    count += 1;
  }
  return count;
}

function fmtSignedInt(n: number): string {
  const r = Math.round(n);
  return r > 0 ? `+${r}` : `${r}`;
}

function fmtSignedOneDec(n: number): string {
  if (Math.abs(n) < 0.05) return "0.0";
  return `${n > 0 ? "+" : ""}${n.toFixed(1)}`;
}

const DEFAULT_LANDINGS = [84, 46, 18, 61, 88, 52, 22, 57];

function generateRandomLandings(seed: number): number[] {
  const rng = makeRng(seed * 137 + 19);
  for (let attempt = 0; attempt < 25; attempt++) {
    const scores = Array.from({ length: 8 }, () =>
      Math.max(10, Math.min(92, Math.round(sampleNormal(rng, 50, 22))))
    );
    // Ensure at least one high (>=65) and one low (<=35) in landings 1..7 so both reaction averages exist
    const early = scores.slice(0, 7);
    if (early.some((v) => v >= 65) && early.some((v) => v <= 35)) {
      return scores;
    }
  }
  return DEFAULT_LANDINGS;
}

/**
 * 1. HOOK VISUAL: Animated 8-Landing Flight Scorecard.
 * Fixed: computes LIVE Praise/Shout averages strictly from currently revealed pairs (matches 100% of frames!),
 * left-aligns Landing #1 label so it never overflows padL, and holds clean compact Atlas preview!
 */
export const ShoutingHookVisual: React.FC = () => {
  const { compact, isVisible, paused } = useVisualDisplay();
  const [revealCount, setRevealCount] = useState<number>(compact ? DEFAULT_LANDINGS.length : 2);

  useEffect(() => {
    if (!isVisible || paused || compact) return;
    const id = window.setInterval(() => {
      setRevealCount((c) => (c >= DEFAULT_LANDINGS.length ? 2 : c + 1));
    }, 1150);
    return () => window.clearInterval(id);
  }, [isVisible, paused, compact]);

  const W = 400;
  const H = compact ? 150 : 210;
  const padL = 46;
  const padR = 16;
  const padT = compact ? 16 : 26;
  const padB = compact ? 22 : 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const toX = (i: number) => padL + (i / 7) * plotW;
  const toY = (v: number) => padT + plotH - (v / 100) * plotH;

  const visibleScores = DEFAULT_LANDINGS.slice(0, revealCount);
  const pathD = visibleScores
    .map((v, i) => `${i === 0 ? "M" : "L"} ${toX(i).toFixed(1)} ${toY(v).toFixed(1)}`)
    .join(" ");

  // Live averages strictly matching the currently visible dots!
  const { livePraiseAvg, liveShoutAvg } = useMemo(() => {
    const pDeltas: number[] = [];
    const sDeltas: number[] = [];
    for (let i = 0; i < visibleScores.length - 1; i++) {
      const d = visibleScores[i + 1] - visibleScores[i];
      if (visibleScores[i] >= 65) pDeltas.push(d);
      else if (visibleScores[i] <= 35) sDeltas.push(d);
    }
    const mean = (arr: number[]) =>
      arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : null;
    return { livePraiseAvg: mean(pDeltas), liveShoutAvg: mean(sDeltas) };
  }, [visibleScores]);

  return (
    <div className={`w-full h-full flex flex-col justify-between select-none ${compact ? "p-2.5" : "p-4"}`}>
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <span className={`font-mono uppercase tracking-wider text-white/80 ${compact ? "text-[9px]" : "text-[10px]"}`}>
          {compact ? "8 Random Landings (0–100)" : "Pilot Landing Scores (0–100) · Instructor Reacts"}
        </span>
        <span className={`font-mono text-symposium-amber shrink-0 ${compact ? "text-[9px]" : "text-[10px]"}`}>
          {compact ? "8 landings" : `Landing ${revealCount} / 8`}
        </span>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full flex-1 min-h-0 my-1">
        {[0, 50, 100].map((v) => (
          <g key={v}>
            <line
              x1={padL}
              y1={toY(v)}
              x2={W - padR}
              y2={toY(v)}
              stroke={v === 50 ? "rgba(255,255,255,0.32)" : "rgba(255,255,255,0.08)"}
              strokeDasharray={v === 50 ? "5 4" : "3 3"}
            />
            <text
              x={padL - 6}
              y={toY(v) + 3.5}
              textAnchor="end"
              fill={v === 50 ? "rgba(255,255,255,0.72)" : "rgba(255,255,255,0.55)"}
              fontSize="9"
              fontFamily="JetBrains Mono, monospace"
            >
              {v === 50 ? "50 avg" : v}
            </text>
          </g>
        ))}

        <path d={pathD} fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="2" />

        {visibleScores.map((v, i) => {
          const isHigh = v >= 65;
          const isLow = v <= 35;
          const color = isHigh ? "#44CFCB" : isLow ? "#F97B5C" : "#94A3B8";
          const anchor = i === 0 ? "start" : i === 7 ? "end" : "middle";
          const labelX = i === 0 ? toX(0) - 2 : toX(i);
          return (
            <g key={i}>
              <circle cx={toX(i)} cy={toY(v)} r={compact ? 4 : 5} fill={color} stroke="#0C0B1A" strokeWidth="1.5" />
              {!compact && (isHigh || isLow) && (
                <text
                  x={labelX}
                  y={isHigh ? toY(v) - 9 : toY(v) + 15}
                  textAnchor={anchor}
                  fill={color}
                  fontSize="9"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {isHigh ? `Praised (${v})` : `Shouted (${v})`}
                </text>
              )}
            </g>
          );
        })}

        {Array.from({ length: 8 }, (_, i) => (
          <text
            key={i}
            x={toX(i)}
            y={H - 5}
            textAnchor="middle"
            fill="rgba(255,255,255,0.5)"
            fontSize="9.5"
            fontFamily="JetBrains Mono, monospace"
          >
            #{i + 1}
          </text>
        ))}
      </svg>

      {!compact ? (
        <div className="pt-1.5 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-1 text-[10px] font-mono">
          <span>
            <span className="text-symposium-teal">
              ● Praised:{" "}
              {livePraiseAvg !== null ? `${fmtSignedInt(livePraiseAvg)} next` : "—"}
            </span>{" "}
            ·{" "}
            <span className="text-symposium-coral">
              ● Shouted:{" "}
              {liveShoutAvg !== null ? `${fmtSignedInt(liveShoutAvg)} next` : "waiting…"}
            </span>
          </span>
          <span className="text-white/60">Did shouting work?</span>
        </div>
      ) : (
        <div className="flex justify-between text-[9px] font-mono">
          <span className="text-symposium-teal">● Praised → −37 avg</span>
          <span className="text-symposium-coral">● Shouted → +39 avg</span>
        </div>
      )}
    </div>
  );
};

/**
 * 2. MAIN KP 1 (Interactive): Same Landings, Opposite Words (Normal / Opposite / Silence).
 * Fixed: zero tick collisions on New Pilot (smart inward label placement + left/right anchor),
 * Avg 50 baseline label, explicit #8 (end) cue, and honest "TRADE numbers" framing!
 */
export const SameLandingsSwapLab: React.FC = () => {
  const [mode, setMode] = useState<"normal" | "opposite" | "silence">("normal");
  const [seed, setSeed] = useState<number>(0);

  const scores = useMemo(
    () => (seed === 0 ? DEFAULT_LANDINGS : generateRandomLandings(seed)),
    [seed]
  );

  // Compute exact next-landing deltas strictly from landings #1..#7
  const stats = useMemo(() => {
    const highDeltas: number[] = [];
    const lowDeltas: number[] = [];
    for (let i = 0; i < scores.length - 1; i++) {
      const delta = scores[i + 1] - scores[i];
      if (scores[i] >= 65) highDeltas.push(delta);
      else if (scores[i] <= 35) lowDeltas.push(delta);
    }
    const avg = (arr: number[]) =>
      arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;
    return {
      afterHigh: avg(highDeltas),
      afterLow: avg(lowDeltas),
    };
  }, [scores]);

  const praiseAvg = mode === "normal" ? stats.afterHigh : stats.afterLow;
  const shoutAvg = mode === "normal" ? stats.afterLow : stats.afterHigh;

  const W = 420;
  const H = 205;
  const padL = 46;
  const padR = 20;
  const padT = 28;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const toX = (i: number) => padL + (i / 7) * plotW;
  const toY = (v: number) => padT + plotH - (v / 100) * plotH;

  const pathD = scores
    .map((v, i) => `${i === 0 ? "M" : "L"} ${toX(i).toFixed(1)} ${toY(v).toFixed(1)}`)
    .join(" ");

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-2.5 select-none">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-coral">
            Same 8 Random Landings · Swap the Instructor&apos;s Words
          </div>
          <div className="text-[11px] text-white/65">
            Every dot stays 100% frozen—watch the two scorecards literally TRADE numbers when you swap words!
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSeed((s) => s + 1)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-mono bg-white/5 hover:bg-white/15 border border-white/15 text-white/80 shrink-0"
        >
          <Shuffle className="w-3 h-3" /> New Pilot
        </button>
      </div>

      {/* Mode Switch */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ["normal", "1. Normal (Praise ≥65 / Shout ≤35)"],
            ["opposite", "2. Opposite (Shout ≥65 / Praise ≤35) ★"],
            ["silence", "3. Total Silence"],
          ] as const
        ).map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            onClick={() => setMode(k)}
            className={`px-2.5 py-1 rounded-full text-[10.5px] font-mono border transition-colors ${
              mode === k
                ? "bg-symposium-coral/20 border-symposium-coral text-symposium-coral font-semibold"
                : "bg-white/5 border-white/10 text-white/65 hover:text-white"
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      {/* Frozen Landings SVG */}
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full flex-1 min-h-[168px]">
        {[0, 50, 100].map((v) => (
          <g key={v}>
            <line
              x1={padL}
              y1={toY(v)}
              x2={W - padR}
              y2={toY(v)}
              stroke={v === 50 ? "rgba(255,255,255,0.32)" : "rgba(255,255,255,0.08)"}
              strokeDasharray={v === 50 ? "5 4" : "3 3"}
            />
            <text x={padL - 6} y={toY(v) + 3.5} textAnchor="end" fill={v === 50 ? "rgba(255,255,255,0.72)" : "rgba(255,255,255,0.55)"} fontSize="9.5" fontFamily="JetBrains Mono, monospace">
              {v === 50 ? "50 avg" : v}
            </text>
          </g>
        ))}

        <path d={pathD} fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="2.2" />

        {scores.map((v, i) => {
          const isExtremeHigh = i < 7 && v >= 65;
          const isExtremeLow = i < 7 && v <= 35;
          let badge = "";
          let color = "#94A3B8";
          if (isExtremeHigh) {
            if (mode === "normal") {
              badge = `Praise (${v})`;
              color = "#44CFCB";
            } else if (mode === "opposite") {
              badge = `Shout (${v})`;
              color = "#F97B5C";
            } else {
              badge = `Silent (${v})`;
              color = "#E9A16B";
            }
          } else if (isExtremeLow) {
            if (mode === "normal") {
              badge = `Shout (${v})`;
              color = "#F97B5C";
            } else if (mode === "opposite") {
              badge = `Praise (${v})`;
              color = "#44CFCB";
            } else {
              badge = `Silent (${v})`;
              color = "#E9A16B";
            }
          }
          const anchor = i === 0 ? "start" : i === 7 ? "end" : "middle";
          const labelX = i === 0 ? toX(0) + 2 : toX(i);
          // High badges ALWAYS sit cleanly above peaks; low badges ALWAYS sit cleanly below troughs (zero line overlap!)
          const labelY = isExtremeHigh ? toY(v) - 9 : toY(v) + 14;
          return (
            <g key={i}>
              <circle cx={toX(i)} cy={toY(v)} r="5" fill={color} stroke="#0C0B1A" strokeWidth="1.5" />
              {badge && (
                <text
                  x={labelX}
                  y={labelY}
                  textAnchor={anchor}
                  fill={color}
                  fontSize="9"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {badge}
                </text>
              )}
              <text
                x={i === 7 ? W - 4 : toX(i)}
                y={H - 8}
                textAnchor={i === 7 ? "end" : "middle"}
                fill="rgba(255,255,255,0.5)"
                fontSize="9.5"
                fontFamily="JetBrains Mono, monospace"
              >
                {i === 7 ? "#8 (end)" : `#${i + 1}`}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Live Reversing Scoreboard */}
      <div className="space-y-1.5">
        <div className="grid grid-cols-2 gap-2 font-mono text-center">
          {mode === "silence" ? (
            <>
              <div className="rounded-lg p-2 bg-white/[0.04] border border-white/10">
                <div className="text-[9.5px] text-white/55 uppercase">After High Landings (≥65)</div>
                <div className="text-sm font-bold text-symposium-coral mt-0.5">{fmtSignedInt(stats.afterHigh)} pts</div>
              </div>
              <div className="rounded-lg p-2 bg-white/[0.04] border border-white/10">
                <div className="text-[9.5px] text-white/55 uppercase">After Low Landings (≤35)</div>
                <div className="text-sm font-bold text-symposium-emerald mt-0.5">{fmtSignedInt(stats.afterLow)} pts</div>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-lg p-2 bg-symposium-teal/10 border border-symposium-teal/35">
                <div className="text-[9.5px] text-symposium-teal uppercase">Next Landing After Praise</div>
                <div className={`text-sm font-bold mt-0.5 ${praiseAvg >= 0 ? "text-symposium-emerald" : "text-symposium-coral"}`}>
                  {fmtSignedInt(praiseAvg)} pts
                </div>
              </div>
              <div className="rounded-lg p-2 bg-symposium-coral/10 border border-symposium-coral/35">
                <div className="text-[9.5px] text-symposium-coral uppercase">Next Landing After Shouting</div>
                <div className={`text-sm font-bold mt-0.5 ${shoutAvg >= 0 ? "text-symposium-emerald" : "text-symposium-coral"}`}>
                  {fmtSignedInt(shoutAvg)} pts
                </div>
              </div>
            </>
          )}
        </div>
        <div className="text-[9.5px] font-mono text-white/45 text-center">
          Reactions apply to landings #1–#7 (each needs a next landing to measure change).
        </div>
      </div>
    </div>
  );
};

/**
 * 3. MAIN KP 2 (Interactive): Skill Stays, Luck Goes Home (200 Simulated Players).
 * Fixed: honest [0, 100] Y-axis (zero clipping into headers!), collision-free right-side labels at 90–100% luck,
 * clean inline legend, and consistent signed delta formatting!
 */
export const SkillAndLuckLab: React.FC = () => {
  const [luckPct, setLuckPct] = useState<number>(0);

  // 200 deterministic players with fixed latent skill and fresh round-1 / round-2 luck
  const basePlayers = useMemo(() => {
    const rng = makeRng(2027);
    return Array.from({ length: 200 }, (_, i) => ({
      id: i,
      skill: sampleNormal(rng, 0, 12),
      luck1: sampleNormal(rng, 0, 12),
      luck2: sampleNormal(rng, 0, 12),
    }));
  }, []);

  const sim = useMemo(() => {
    const L = luckPct / 100;
    const wSkill = Math.sqrt(1 - L);
    const wLuck = Math.sqrt(L);
    const scored = basePlayers.map((p) => ({
      id: p.id,
      r1: Math.max(4, Math.min(96, 50 + wSkill * p.skill + wLuck * p.luck1)),
      r2: Math.max(4, Math.min(96, 50 + wSkill * p.skill + wLuck * p.luck2)),
    }));
    const sorted = [...scored].sort((a, b) => b.r1 - a.r1);
    const topIds = new Set(sorted.slice(0, 20).map((p) => p.id));
    const botIds = new Set(sorted.slice(-20).map((p) => p.id));
    const avg = (list: typeof scored, key: "r1" | "r2") =>
      list.reduce((acc, p) => acc + p[key], 0) / list.length;
    const top = sorted.slice(0, 20);
    const bot = sorted.slice(-20);
    return {
      scored,
      topIds,
      botIds,
      topR1: avg(top, "r1"),
      topR2: avg(top, "r2"),
      botR1: avg(bot, "r1"),
      botR2: avg(bot, "r2"),
    };
  }, [basePlayers, luckPct]);

  const W = 400;
  const H = 200;
  const padL = 44;
  const padR = 48;
  const padT = 24;
  const padB = 18;
  const x1 = padL + 42;
  const x2 = W - padR - 42;
  // Full honest 0..100 scale so [4, 96] dots never clip into Round 1 / Round 2 headers!
  const toY = (v: number) => padT + (H - padT - padB) * (1 - v / 100);

  // Guaranteed collision-free right-side Y label positions when Top 20 & Bottom 20 converge at 90–100% luck!
  const rawTopY2 = toY(sim.topR2);
  const rawBotY2 = toY(sim.botR2);
  let topLabelY2 = rawTopY2;
  let botLabelY2 = rawBotY2;
  if (Math.abs(rawBotY2 - rawTopY2) < 15) {
    const mid = (rawTopY2 + rawBotY2) / 2;
    if (sim.topR2 >= sim.botR2) {
      topLabelY2 = mid - 8;
      botLabelY2 = mid + 8;
    } else {
      topLabelY2 = mid + 8;
      botLabelY2 = mid - 8;
    }
  }

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-2 select-none">
      <div>
        <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-amber">
          200 Players · Two Rounds (Zero Coaching Between Rounds)
        </div>
        <div className="text-[11px] text-white/65">
          Each player&apos;s skill is identical in both rounds. Slide Luck up to watch extremes drift toward 50.
        </div>
      </div>

      {/* Inline Legend */}
      <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono text-white/70">
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-symposium-amber" /> Round 1 Top 20
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-symposium-violet" /> Round 1 Bottom 20
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-3.5 border-t border-dashed border-white/45" /> Avg 50
        </span>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full flex-1 min-h-[168px]">
        {[0, 50, 100].map((v) => (
          <g key={v}>
            <line
              x1={padL}
              y1={toY(v)}
              x2={W - padR}
              y2={toY(v)}
              stroke={v === 50 ? "rgba(255,255,255,0.32)" : "rgba(255,255,255,0.08)"}
              strokeDasharray={v === 50 ? "5 4" : "3 3"}
            />
            <text x={padL - 8} y={toY(v) + 3.5} textAnchor="end" fill="rgba(255,255,255,0.55)" fontSize="10" fontFamily="JetBrains Mono, monospace">
              {v}
            </text>
          </g>
        ))}

        {/* Column headers */}
        <text x={x1} y={13} textAnchor="middle" fill="rgba(255,255,255,0.78)" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          Round 1
        </text>
        <text x={x2} y={13} textAnchor="middle" fill="rgba(255,255,255,0.78)" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          Round 2
        </text>

        {/* Individual players */}
        {sim.scored.map((p) => {
          const isTop = sim.topIds.has(p.id);
          const isBot = sim.botIds.has(p.id);
          const color = isTop ? "#E9A16B" : isBot ? "#A78BFA" : "rgba(255,255,255,0.2)";
          return (
            <g key={p.id}>
              {(isTop || isBot) && (
                <line
                  x1={x1}
                  y1={toY(p.r1)}
                  x2={x2}
                  y2={toY(p.r2)}
                  stroke={color}
                  strokeWidth="0.9"
                  strokeOpacity="0.32"
                />
              )}
              <circle cx={x1} cy={toY(p.r1)} r={isTop || isBot ? 2.4 : 1.6} fill={color} fillOpacity={isTop || isBot ? 0.85 : 0.45} />
              <circle cx={x2} cy={toY(p.r2)} r={isTop || isBot ? 2.4 : 1.6} fill={color} fillOpacity={isTop || isBot ? 0.85 : 0.45} />
            </g>
          );
        })}

        {/* Bold Group Averages: Top 20 & Bottom 20 */}
        <line x1={x1} y1={toY(sim.topR1)} x2={x2} y2={rawTopY2} stroke="#E9A16B" strokeWidth="3.2" />
        <circle cx={x1} cy={toY(sim.topR1)} r="5" fill="#E9A16B" stroke="#0C0B1A" strokeWidth="1.5" />
        <circle cx={x2} cy={rawTopY2} r="5" fill="#E9A16B" stroke="#0C0B1A" strokeWidth="1.5" />
        <text x={x1 - 10} y={toY(sim.topR1) + 3.5} textAnchor="end" fill="#E9A16B" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          {sim.topR1.toFixed(0)}
        </text>
        <text x={x2 + 10} y={topLabelY2 + 3.5} textAnchor="start" fill="#E9A16B" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          {sim.topR2.toFixed(0)}
        </text>

        <line x1={x1} y1={toY(sim.botR1)} x2={x2} y2={rawBotY2} stroke="#A78BFA" strokeWidth="3.2" />
        <circle cx={x1} cy={toY(sim.botR1)} r="5" fill="#A78BFA" stroke="#0C0B1A" strokeWidth="1.5" />
        <circle cx={x2} cy={rawBotY2} r="5" fill="#A78BFA" stroke="#0C0B1A" strokeWidth="1.5" />
        <text x={x1 - 10} y={toY(sim.botR1) + 3.5} textAnchor="end" fill="#A78BFA" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          {sim.botR1.toFixed(0)}
        </text>
        <text x={x2 + 10} y={botLabelY2 + 3.5} textAnchor="start" fill="#A78BFA" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          {sim.botR2.toFixed(0)}
        </text>
      </svg>

      {/* Live Readout */}
      <div className="grid grid-cols-2 gap-2 font-mono text-center text-[10.5px]">
        <div className="rounded-lg p-2 bg-symposium-amber/10 border border-symposium-amber/35 text-symposium-amber">
          <div className="text-[9px] uppercase opacity-80">Round 1 Top 20 Avg</div>
          <div className="font-bold mt-0.5">
            {sim.topR1.toFixed(1)} → {sim.topR2.toFixed(1)}{" "}
            <span className="opacity-80">({fmtSignedOneDec(sim.topR2 - sim.topR1)})</span>
          </div>
        </div>
        <div className="rounded-lg p-2 bg-symposium-violet/10 border border-symposium-violet/35 text-symposium-violet">
          <div className="text-[9px] uppercase opacity-80">Round 1 Bottom 20 Avg</div>
          <div className="font-bold mt-0.5">
            {sim.botR1.toFixed(1)} → {sim.botR2.toFixed(1)}{" "}
            <span className="opacity-80">({fmtSignedOneDec(sim.botR2 - sim.botR1)})</span>
          </div>
        </div>
      </div>

      {/* Luck Share Slider */}
      <div className="pt-1.5 border-t border-white/10 space-y-1" data-no-swipe="true">
        <div className="flex flex-wrap justify-between gap-1 text-xs font-mono">
          <span className="text-white/80">
            Luck Share in Score: <strong className="text-symposium-amber">{luckPct}%</strong>
          </span>
          <span className="text-[10px] text-white/60">
            {luckPct === 0
              ? "Pure skill (0% luck): zero slide — drag right →"
              : luckPct === 100
              ? "Pure luck: champions & tail both return to 50!"
              : "Skill stays, fresh luck resets → extremes pull inward"}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={10}
          value={luckPct}
          aria-label="Share of performance caused by luck rather than skill"
          onChange={(e) => setLuckPct(Number(e.target.value))}
          className="symposium-slider w-full"
        />
      </div>
    </div>
  );
};

function fmtCrashDelta(before: number, after: number): string {
  if (before === 0) {
    if (after === 0) return "0%";
    return `+${after} crashes`;
  }
  const pct = Math.round(((after - before) / before) * 100);
  return `${pct > 0 ? "+" : ""}${pct}%`;
}

/**
 * 4. MAIN KP 3 (Interactive): Playable Five Speed Cameras Town Map.
 * Fixed: honest percent/zero math, honest branching for low/mid/high picks, "tile" copy,
 * Year 1 -> Year 2 indicator + bVal->aVal camera tiles, generous touch targets, and clear neighboring-town control!
 */
export const SpeedCameraTownLab: React.FC = () => {
  const [townSeed, setTownSeed] = useState<number>(3);
  const [chosen, setChosen] = useState<number[]>([]);
  const [stage, setStage] = useState<"place" | "year" | "reveal">("place");

  const town = useMemo(() => {
    const rng = makeRng(townSeed * 911 + 31);
    const before = Array.from({ length: 30 }, () => samplePoisson(rng, 4));
    const after = Array.from({ length: 30 }, () => samplePoisson(rng, 4));
    // Regional pool of 600 untouched crossroads in neighboring towns for fair matched comparison
    const pool = Array.from({ length: 600 }, () => ({
      before: samplePoisson(rng, 4),
      after: samplePoisson(rng, 4),
    }));
    return { before, after, pool };
  }, [townSeed]);

  const toggleSpot = (idx: number) => {
    if (stage !== "place") return;
    setChosen((prev) => {
      if (prev.includes(idx)) return prev.filter((i) => i !== idx);
      if (prev.length >= 5) return prev;
      return [...prev, idx];
    });
  };

  const autoPickWorst = () => {
    if (stage !== "place") return;
    const ranked = town.before
      .map((val, idx) => ({ val, idx }))
      .sort((a, b) => b.val - a.val)
      .slice(0, 5)
      .map((x) => x.idx);
    setChosen(ranked);
  };

  const resetTown = () => {
    setTownSeed((s) => s + 1);
    setChosen([]);
    setStage("place");
  };

  const comparison = useMemo(() => {
    const myBefore = chosen.reduce((acc, idx) => acc + town.before[idx], 0);
    const myAfter = chosen.reduce((acc, idx) => acc + town.after[idx], 0);
    const poolCopy = town.pool.slice();
    let twinBefore = 0;
    let twinAfter = 0;
    chosen.forEach((idx) => {
      const target = town.before[idx];
      let bestI = 0;
      let bestDiff = Infinity;
      poolCopy.forEach((item, pi) => {
        const d = Math.abs(item.before - target);
        if (d < bestDiff) {
          bestDiff = d;
          bestI = pi;
        }
      });
      const picked = poolCopy.splice(bestI, 1)[0] || { before: target, after: 4 };
      twinBefore += picked.before;
      twinAfter += picked.after;
    });
    return {
      myBefore,
      myAfter,
      myChangeLabel: fmtCrashDelta(myBefore, myAfter),
      twinBefore,
      twinAfter,
      twinChangeLabel: fmtCrashDelta(twinBefore, twinAfter),
    };
  }, [chosen, town]);

  const pickedHigh = comparison.myBefore >= 26;
  const pickedLow = comparison.myBefore <= 14;
  const droppedSharply = comparison.myBefore > 0 && (comparison.myAfter - comparison.myBefore) / comparison.myBefore <= -0.15;
  const roseSharply = comparison.myAfter - comparison.myBefore >= 4;

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-2.5 select-none">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-coral">
            Town Safety Budget · Place 5 Speed Cameras
          </div>
          <div className="text-[11px] text-white/65">
            {stage === "place"
              ? "Each tile shows last year's crashes at one crossroads. Tap 5 to install cameras."
              : stage === "year"
              ? "One year later — camera tiles show Last Yr → This Yr crashes."
              : "Plot twist: every camera box was EMPTY, and all 30 crossroads share the exact same 4/yr risk!"}
          </div>
        </div>
        <button
          type="button"
          onClick={resetTown}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-mono bg-white/5 hover:bg-white/15 border border-white/15 text-white/80 shrink-0"
        >
          <RotateCcw className="w-3 h-3" /> New Town
        </button>
      </div>

      {/* Explicit Year-1 vs Year-2 Grid Mode Header */}
      <div className="flex items-center justify-between text-[9.5px] font-mono text-white/60">
        <span>
          Showing:{" "}
          <strong className="text-white">
            {stage === "place" ? "Year 1 Crashes (pick 5 sites)" : "Year 2 Crashes (camera tiles show Y1→Y2)"}
          </strong>
        </span>
        <span>30 crossroads</span>
      </div>

      {/* 5 x 6 Crossroads Grid with generous touch targets */}
      <div className="grid grid-cols-6 gap-1.5 my-auto">
        {town.before.map((bVal, idx) => {
          const isPicked = chosen.includes(idx);
          const aVal = town.after[idx];
          const shownVal = stage === "place" ? bVal : aVal;
          const hot = shownVal >= 7;
          const warm = shownVal >= 5 && shownVal < 7;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => toggleSpot(idx)}
              disabled={stage !== "place"}
              className={`min-h-[38px] rounded-lg px-1 py-1 border font-mono text-[11px] font-bold relative flex items-center justify-center transition-all ${
                isPicked
                  ? "bg-symposium-coral/25 border-symposium-coral text-white ring-1 ring-symposium-coral"
                  : hot
                  ? "bg-symposium-amber/20 border-symposium-amber/50 text-symposium-amber hover:border-white/50"
                  : warm
                  ? "bg-white/[0.08] border-white/15 text-white/90 hover:border-white/40"
                  : "bg-white/[0.03] border-white/10 text-white/60 hover:border-white/30"
              }`}
              title={
                stage === "place"
                  ? `Crossroads #${idx + 1}: ${bVal} crashes last year`
                  : `Crossroads #${idx + 1}: ${bVal} crashes last year → ${aVal} this year`
              }
            >
              <span className="whitespace-nowrap">
                {stage !== "place" && isPicked ? `${bVal}→${aVal}` : shownVal}
              </span>
              {isPicked && (
                <Camera className="w-2.5 h-2.5 text-symposium-coral absolute top-0.5 right-0.5" />
              )}
            </button>
          );
        })}
      </div>

      {/* Action & Reveal Panel */}
      <div className="pt-2 border-t border-white/10 space-y-2">
        {stage === "place" && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={autoPickWorst}
              className="px-2.5 py-1 rounded-full text-[10.5px] font-mono bg-white/5 hover:bg-white/15 border border-white/15 text-white/80"
            >
              Auto-pick worst 5
            </button>
            <button
              type="button"
              disabled={chosen.length !== 5}
              onClick={() => setStage("year")}
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-symposium-coral text-symposium-obsidian hover:brightness-110 disabled:opacity-35 transition-all"
            >
              {chosen.length === 5 ? "Let 1 Year Pass →" : `Pick ${5 - chosen.length} more`}
            </button>
          </div>
        )}

        {stage === "year" && (
          <div className="rounded-xl p-2.5 bg-symposium-coral/10 border border-symposium-coral/40 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-mono">
              <div className="text-symposium-coral font-bold">
                Your 5 camera sites: {comparison.myBefore} → {comparison.myAfter} crashes ({comparison.myChangeLabel})
              </div>
              <div className="text-[10.5px] text-white/75 font-sans">
                {droppedSharply
                  ? "Looks like a big safety win! Wait—check what was actually inside those boxes…"
                  : roseSharply
                  ? "Crashes went UP at your chosen spots! Open the camera boxes to see why…"
                  : "Barely changed—open the camera boxes to see what was really happening…"}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setStage("reveal")}
              className="px-3 py-1.5 rounded-full text-xs font-semibold bg-symposium-amber text-symposium-obsidian hover:brightness-110 shrink-0"
            >
              Open Camera Boxes →
            </button>
          </div>
        )}

        {stage === "reveal" && (
          <div className="rounded-xl p-2.5 bg-white/[0.04] border border-white/15 space-y-1.5 font-mono text-[10.5px]">
            <div className="text-symposium-amber font-bold">
              EMPTY DUMMY BOXES (0% camera effect!)
            </div>
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="rounded-lg p-1.5 bg-symposium-coral/15 border border-symposium-coral/40">
                <div className="text-[9px] text-white/60">Your 5 Empty Boxes</div>
                <div className="font-bold text-symposium-coral">
                  {comparison.myBefore} → {comparison.myAfter} ({comparison.myChangeLabel})
                </div>
              </div>
              <div className="rounded-lg p-1.5 bg-symposium-violet/15 border border-symposium-violet/40">
                <div className="text-[9px] text-white/60">5 Twin Sites Elsewhere (No Camera)</div>
                <div className="font-bold text-symposium-violet">
                  {comparison.twinBefore} → {comparison.twinAfter} ({comparison.twinChangeLabel})
                </div>
              </div>
            </div>
            <p className="text-[10.5px] font-sans text-white/75 leading-snug">
              {pickedHigh && comparison.myAfter < comparison.myBefore
                ? "Because you picked last year's highest-crash spikes, crashes fell back toward 4/yr—matching untouched twin sites from neighboring towns!"
                : pickedLow && comparison.myAfter > comparison.myBefore
                ? "Clever test! Because you picked last year's QUIETEST spots, regression pulled crashes UP toward 4/yr—matching untouched quiet twin sites elsewhere!"
                : "Every intersection has the exact same 4/yr average risk—so your empty boxes behaved just like untouched twin sites in neighboring towns. Try 'Auto-pick worst 5' on a New Town to see the huge fake drop!"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

// Exact published Francis Galton (1886) height table (inches, 928 grown children & mid-parents)
const GALTON_FORWARD: readonly [number, number][] = [
  [72.5, 71.88],
  [71.5, 70.08],
  [70.5, 69.60],
  [69.5, 68.71],
  [68.5, 68.02],
  [67.5, 67.59],
  [66.5, 67.06],
  [65.5, 66.71],
  [64.5, 65.40],
];

const GALTON_BACKWARD: readonly [number, number][] = [
  [73.2, 70.71],
  [72.2, 70.24],
  [71.2, 69.08],
  [70.2, 68.95],
  [69.2, 68.47],
  [68.2, 68.30],
  [67.2, 67.86],
  [66.2, 67.61],
  [65.2, 67.68],
  [64.2, 67.53],
  [63.2, 66.63],
  [62.2, 66.64],
];

/**
 * 5. FULL SEC 1 (Interactive): Francis Galton's 1886 Families Read Both Ways.
 * Fixed: accurate middle-group caption (never calls 68.2 "tall"!), opaque pill badge for 68.2 avg
 * (zero line strike-through), and generous 14px invisible hit targets for easy tapping!
 */
export const GaltonHeightsLab: React.FC = () => {
  const [reverse, setReverse] = useState<boolean>(false);
  const [pickedIdx, setPickedIdx] = useState<number>(0);

  const rows = reverse ? GALTON_BACKWARD : GALTON_FORWARD;
  const safeIdx = Math.min(pickedIdx, rows.length - 1);
  const [fromVal, toVal] = rows[safeIdx];
  const MIDDLE = 68.2;

  const W = 400;
  const H = 205;
  const x1 = 92;
  const x2 = 308;
  const padT = 26;
  const padB = 18;
  const toY = (v: number) => padT + ((73.6 - v) / (73.6 - 61.8)) * (H - padT - padB);

  const isMiddle = Math.abs(fromVal - MIDDLE) < 0.6;
  const isTall = fromVal > MIDDLE;
  const fromNoun = reverse ? "children" : "parents";
  const toNoun = reverse ? "parents" : "children";

  const captionHeadline = isMiddle
    ? `Average-height ${fromNoun} (${fromVal.toFixed(1)} in) had average-height ${toNoun} (${toVal.toFixed(1)} in).`
    : `${isTall ? "Tall" : "Short"} ${fromNoun} (${fromVal.toFixed(1)} in) had ${toNoun} closer to the 68.2 in average (${toVal.toFixed(1)} in).`;

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-2.5 select-none">
      <div>
        <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-amber">
          Galton&apos;s Real 1886 Height Data (928 Adult Children)
        </div>
        <div className="text-[11px] text-white/65">
          Tap any height dot or line, then flip direction to see tall children ALSO have shorter parents!
        </div>
      </div>

      {/* Direction Switch */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => {
            setReverse(false);
            setPickedIdx(0);
          }}
          className={`px-2.5 py-1 rounded-full text-[11px] font-mono border transition-colors ${
            !reverse
              ? "bg-symposium-amber/20 border-symposium-amber text-symposium-amber font-semibold"
              : "bg-white/5 border-white/10 text-white/65 hover:text-white"
          }`}
        >
          1. Parents → Children
        </button>
        <button
          type="button"
          onClick={() => {
            setReverse(true);
            setPickedIdx(0);
          }}
          className={`px-2.5 py-1 rounded-full text-[11px] font-mono border transition-colors ${
            reverse
              ? "bg-symposium-violet/20 border-symposium-violet text-symposium-violet font-semibold"
              : "bg-white/5 border-white/10 text-white/65 hover:text-white"
          }`}
        >
          2. Children → Parents (Reverse Time! ★)
        </button>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full flex-1 min-h-[175px]">
        <text x={x1} y={14} textAnchor="middle" fill="rgba(255,255,255,0.75)" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          {reverse ? "Children (picked)" : "Parents (picked)"}
        </text>
        <text x={x2} y={14} textAnchor="middle" fill="rgba(255,255,255,0.75)" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          {reverse ? "Their Parents' Avg" : "Their Children's Avg"}
        </text>

        {/* Dashed 68.2 in Population Average */}
        <line
          x1={x1 - 14}
          y1={toY(MIDDLE)}
          x2={x2 + 14}
          y2={toY(MIDDLE)}
          stroke="rgba(255,255,255,0.35)"
          strokeDasharray="4 4"
        />

        {rows.map(([a, b], i) => {
          const active = i === safeIdx;
          const color = a >= MIDDLE ? "#E9A16B" : "#A78BFA";
          return (
            <g key={i} onClick={() => setPickedIdx(i)} className="cursor-pointer">
              {/* Generous invisible hit targets for effortless desktop + touch tapping */}
              <line x1={x1} y1={toY(a)} x2={x2} y2={toY(b)} stroke="transparent" strokeWidth="14" />
              <circle cx={x1} cy={toY(a)} r="11" fill="transparent" />
              <line
                x1={x1}
                y1={toY(a)}
                x2={x2}
                y2={toY(b)}
                stroke={color}
                strokeWidth={active ? 3.2 : 1.3}
                strokeOpacity={active ? 1 : 0.3}
              />
              <circle cx={x1} cy={toY(a)} r={active ? 5 : 3.2} fill={color} fillOpacity={active ? 1 : 0.65} />
              <circle cx={x2} cy={toY(b)} r={active ? 5 : 3.2} fill={color} fillOpacity={active ? 1 : 0.65} />
            </g>
          );
        })}

        {/* Opaque dark pill for 68.2 avg rendered ON TOP with pointer-events-none so clicks pass cleanly through */}
        <rect
          x={(x1 + x2) / 2 - 36}
          y={toY(MIDDLE) - 8}
          width="72"
          height="16"
          rx="4"
          fill="#0C0B1A"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="0.8"
          className="pointer-events-none"
        />
        <text
          x={(x1 + x2) / 2}
          y={toY(MIDDLE) + 3}
          textAnchor="middle"
          fill="rgba(255,255,255,0.75)"
          fontSize="8.8"
          fontFamily="JetBrains Mono, monospace"
          className="pointer-events-none"
        >
          68.2 in avg
        </text>

        {/* Active endpoints exact labels */}
        <text x={x1 - 10} y={toY(fromVal) + 3.5} textAnchor="end" fill="#FFFFFF" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          {fromVal.toFixed(1)} in
        </text>
        <text x={x2 + 10} y={toY(toVal) + 3.5} textAnchor="start" fill="#FFFFFF" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          {toVal.toFixed(1)} in
        </text>
      </svg>

      <div className="rounded-lg p-2.5 bg-white/[0.04] border border-white/10 text-[11px] text-white/85 leading-snug">
        <strong className="text-symposium-amber">{captionHeadline}</strong>{" "}
        {isMiddle
          ? "Already sitting right at the average, there is nowhere left to regress. Try tapping an extreme top or bottom dot!"
          : reverse
          ? "No force pulls on parents backwards through time—selecting an extreme group always makes the paired measurement look more ordinary!"
          : "Looks like height shrinks toward 68.2 in—now click 'Children → Parents' to see the exact same tilt in reverse!"}
      </div>
    </div>
  );
};

/**
 * 6. FULL SEC 2 (Interactive): 600 Simulated Pilots — Reactive Feedback vs. Randomized Control Group.
 * Fixed: clean trueEffect===0 copy, bar value labels guaranteed clear of golden True Effect line,
 * explicit starting Landing #1 averages under each group ("Start ~34 / ~50 / ~66"), and "Assign Randomly"!
 */
export const FairControlGroupLab: React.FC = () => {
  const [randomized, setRandomized] = useState<boolean>(false);
  const [trueEffect, setTrueEffect] = useState<number>(7);

  // 600 simulated pilots with two independent baseline landings (SD = 15)
  const pilots = useMemo(() => {
    const rng = makeRng(6007);
    const list = Array.from({ length: 600 }, (_, i) => ({
      id: i,
      r1: sampleNormal(rng, 50, 15),
      r2Base: sampleNormal(rng, 50, 15),
      randOrder: rng(),
    }));
    const byScore = [...list].sort((a, b) => a.r1 - b.r1);
    const reactiveGroup = new Array<number>(600).fill(1);
    byScore.forEach((p, rank) => {
      reactiveGroup[p.id] = rank < 200 ? 0 : rank < 400 ? 1 : 2;
    });
    const byLots = [...list].sort((a, b) => a.randOrder - b.randOrder);
    const randomGroup = new Array<number>(600).fill(1);
    byLots.forEach((p, rank) => {
      randomGroup[p.id] = rank < 200 ? 0 : rank < 400 ? 1 : 2;
    });
    return { list, reactiveGroup, randomGroup };
  }, []);

  const groupStats = useMemo(() => {
    const groups = randomized ? pilots.randomGroup : pilots.reactiveGroup;
    const changeSums = [0, 0, 0];
    const startSums = [0, 0, 0];
    const counts = [0, 0, 0];
    pilots.list.forEach((p) => {
      const g = groups[p.id];
      const effect = (g - 1) * trueEffect;
      const observedChange = p.r2Base + effect - p.r1;
      changeSums[g] += observedChange;
      startSums[g] += p.r1;
      counts[g] += 1;
    });
    return [
      { name: "Shouted At", startAvg: startSums[0] / counts[0], measured: changeSums[0] / counts[0], truth: -trueEffect, color: "#F97B5C" },
      { name: "Left Alone", startAvg: startSums[1] / counts[1], measured: changeSums[1] / counts[1], truth: 0, color: "#CBD5E1" },
      { name: "Praised", startAvg: startSums[2] / counts[2], measured: changeSums[2] / counts[2], truth: trueEffect, color: "#44CFCB" },
    ];
  }, [pilots, randomized, trueEffect]);

  const W = 400;
  const H = 204;
  const padL = 46;
  const padR = 16;
  const padT = 22;
  const padB = 40;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const toY = (v: number) => padT + ((26 - Math.max(-26, Math.min(26, v))) / 52) * plotH;

  const shoutMeasured = groupStats[0].measured;
  const praiseMeasured = groupStats[2].measured;

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-2.5 select-none">
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-teal">
            {trueEffect === 0
              ? "600 Pilots · Praise & Shouting Have Zero True Effect (0 pts)"
              : `600 Pilots · Praise Truly Adds +${trueEffect} pts, Shouting Subtracts −${trueEffect} pts`}
          </div>
          <div className="text-[11px] text-white/65">
            Compare reacting to extreme landings vs. assigning words randomly (a fair control group).
          </div>
        </div>
        <Plane className="w-4 h-4 text-symposium-teal shrink-0" />
      </div>

      {/* Mode Toggle */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setRandomized(false)}
          className={`px-2.5 py-1 rounded-full text-[11px] font-mono border transition-colors ${
            !randomized
              ? "bg-symposium-coral/20 border-symposium-coral text-symposium-coral font-semibold"
              : "bg-white/5 border-white/10 text-white/65 hover:text-white"
          }`}
        >
          1. React to Last Landing (Biased)
        </button>
        <button
          type="button"
          onClick={() => setRandomized(true)}
          className={`px-2.5 py-1 rounded-full text-[11px] font-mono border transition-colors ${
            randomized
              ? "bg-symposium-emerald/20 border-symposium-emerald text-symposium-emerald font-semibold"
              : "bg-white/5 border-white/10 text-white/65 hover:text-white"
          }`}
        >
          2. Assign Randomly (Control Group ★)
        </button>
      </div>

      {/* Clear Tri-Color Bar Legend */}
      <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono text-white/70">
        <span className="inline-flex items-center gap-1">
          <span className="inline-flex gap-0.5">
            <span className="w-1.5 h-2.5 rounded-sm bg-symposium-coral" />
            <span className="w-1.5 h-2.5 rounded-sm bg-slate-300" />
            <span className="w-1.5 h-2.5 rounded-sm bg-symposium-teal" />
          </span>{" "}
          Bars = Measured Change (#2 − #1)
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-4 border-t-2 border-dashed border-symposium-amber" /> True Effect ({trueEffect === 0 ? "0 pts" : `±${trueEffect} pts`})
        </span>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full flex-1 min-h-[175px]">
        {[-20, -10, 0, 10, 20].map((v) => (
          <g key={v}>
            <line
              x1={padL}
              y1={toY(v)}
              x2={W - padR}
              y2={toY(v)}
              stroke={v === 0 ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.08)"}
              strokeDasharray={v === 0 ? undefined : "3 3"}
            />
            <text x={padL - 7} y={toY(v) + 3.5} textAnchor="end" fill="rgba(255,255,255,0.55)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
              {v > 0 ? `+${v}` : v}
            </text>
          </g>
        ))}

        <text
          x={11}
          y={padT + plotH / 2}
          textAnchor="middle"
          transform={`rotate(-90 11 ${padT + plotH / 2})`}
          fill="rgba(255,255,255,0.6)"
          fontSize="9.5"
          fontFamily="JetBrains Mono, monospace"
        >
          Change (pts)
        </text>

        {groupStats.map((g, idx) => {
          const cx = padL + ((idx + 0.5) / 3) * plotW;
          const barW = 46;
          const yZero = toY(0);
          const yVal = toY(g.measured);
          const barTop = Math.min(yZero, yVal);
          const barH = Math.max(2, Math.abs(yVal - yZero));
          const yTruth = toY(g.truth);
          // Place value label cleanly OUTSIDE BOTH the bar AND the golden True Effect dashed line!
          const labelY =
            g.measured >= 0
              ? Math.max(13, Math.min(barTop, yTruth) - 6)
              : Math.min(H - padB + 2, Math.max(barTop + barH, yTruth) + 12);
          return (
            <g key={g.name}>
              <rect
                x={cx - barW / 2}
                y={barTop}
                width={barW}
                height={barH}
                rx="4"
                fill={g.color}
                fillOpacity="0.3"
                stroke={g.color}
                strokeWidth="1.6"
              />
              {/* True Effect Dashed Marker */}
              <line
                x1={cx - barW / 2 - 6}
                y1={yTruth}
                x2={cx + barW / 2 + 6}
                y2={yTruth}
                stroke="#FBBF24"
                strokeWidth="2"
                strokeDasharray="4 3"
              />
              <text
                x={cx}
                y={labelY}
                textAnchor="middle"
                fill={g.color}
                fontSize="10.5"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                {fmtSignedOneDec(g.measured)}
              </text>
              <text
                x={cx}
                y={H - 18}
                textAnchor="middle"
                fill="rgba(255,255,255,0.82)"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                {g.name}
              </text>
              <text
                x={cx}
                y={H - 5}
                textAnchor="middle"
                fill="rgba(255,255,255,0.5)"
                fontSize="9"
                fontFamily="JetBrains Mono, monospace"
              >
                Start ~{Math.round(g.startAvg)}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Honest Verdict */}
      <div
        className={`rounded-lg px-2.5 py-2 border text-[11px] font-mono ${
          !randomized && shoutMeasured > praiseMeasured
            ? "bg-symposium-coral/15 border-symposium-coral/40 text-symposium-coral"
            : "bg-symposium-emerald/15 border-symposium-emerald/40 text-symposium-emerald"
        }`}
      >
        {!randomized
          ? trueEffect === 0
            ? `Even with 0 real effect, reacting to extremes invents a huge fake win for Shouting (${fmtSignedOneDec(shoutMeasured)}) and loss for Praise (${fmtSignedOneDec(praiseMeasured)})!`
            : `Instructor's verdict: Shouting looks best (${fmtSignedOneDec(shoutMeasured)}) and Praise looks worst (${fmtSignedOneDec(praiseMeasured)}) — 180° backwards from the true ±${trueEffect} effect!`
          : `Fair test verdict: All 3 groups start near ~50, so measured changes (${fmtSignedOneDec(shoutMeasured)}, ${fmtSignedOneDec(groupStats[1].measured)}, ${fmtSignedOneDec(praiseMeasured)}) match the golden True Effect lines!`}
      </div>

      {/* True Effect Slider */}
      <div className="pt-1.5 border-t border-white/10 space-y-1" data-no-swipe="true">
        <div className="flex flex-wrap justify-between gap-1 text-xs font-mono">
          <span className="text-white/80">
            True Praise Benefit / Shout Harm:{" "}
            <strong className="text-symposium-amber">
              {trueEffect === 0 ? "0 pts (no effect)" : `±${trueEffect} pts`}
            </strong>
          </span>
          <span className="text-[10px] text-white/55">Try 0 to ±12 pts</span>
        </div>
        <input
          type="range"
          min={0}
          max={12}
          step={1}
          value={trueEffect}
          aria-label="True point benefit of praise and harm of shouting"
          onChange={(e) => setTrueEffect(Number(e.target.value))}
          className="symposium-slider w-full"
        />
      </div>
    </div>
  );
};
