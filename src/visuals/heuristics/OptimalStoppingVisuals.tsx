import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { RotateCcw, Sparkles } from "lucide-react";
import { useVisualDisplay } from "../VisualRegistry";

/**
 * 1. HOOK VISUAL: Reordered tail bars so "Benchmark = 79" sits cleanly over open air with zero collision!
 */
export const StoppingHookVisual: React.FC = () => {
  const { compact } = useVisualDisplay();
  const cards = [42, 68, 55, 79, 61, 95, 84, 66, 58, 51];
  const cutoffIdx = 3;
  const benchmarkY = 122 - (79 / 100) * 84;

  return (
    <div className={`w-full h-full flex flex-col justify-between select-none ${compact ? "p-3 gap-1" : "p-4 gap-1"}`}>
      <div className="flex items-center justify-between text-[10px] sm:text-[10.5px] font-mono">
        <span className="text-symposium-amber font-semibold">1. CALIBRATE (37%)</span>
        <span className="text-symposium-emerald font-semibold">2. PICK FIRST &gt; 79</span>
      </div>

      <svg viewBox="0 0 300 152" className="w-full flex-1 min-h-0">
        <rect x="8" y="20" width="110" height="104" rx="7" fill="rgba(233,161,107,0.09)" stroke="rgba(233,161,107,0.35)" strokeDasharray="3 3" />
        <line x1="120" y1="14" x2="120" y2="132" stroke="#E9A16B" strokeWidth="1.8" />
        <text x="120" y="145" textAnchor="middle" fill="#E9A16B" fontSize="8.5" fontFamily="JetBrains Mono" fontWeight="700">
          1/e = 36.8%
        </text>

        {/* Benchmark line + clean non-overlapping right-side label above shorter bars 66/58/51 */}
        <line x1="120" y1={benchmarkY} x2="294" y2={benchmarkY} stroke="#44CFCB" strokeWidth="1.3" strokeDasharray="4 3" />
        <text x="292" y={benchmarkY - 4} textAnchor="end" fill="#44CFCB" fontSize="8" fontFamily="JetBrains Mono" fontWeight="600">
          Benchmark = 79
        </text>

        {cards.map((score, idx) => {
          const x = 16 + idx * 27.5;
          const barH = (score / 100) * 84;
          const y = 122 - barH;
          const isExplore = idx <= cutoffIdx;
          const isWinnerPick = idx === 5;
          const fill = isWinnerPick ? "#34D399" : isExplore ? "#E9A16B" : "rgba(255,255,255,0.22)";

          return (
            <g key={idx}>
              <motion.rect
                x={x}
                y={y}
                width="18"
                height={barH}
                rx="3"
                fill={fill}
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                style={{ transformOrigin: "50% 100%", transformBox: "fill-box" }}
                transition={{ delay: idx * 0.06, duration: 0.4 }}
              />
              <text
                x={x + 9}
                y={y - 4}
                textAnchor="middle"
                fill={isWinnerPick ? "#34D399" : idx === 3 ? "#E9A16B" : "rgba(255,255,255,0.55)"}
                fontSize={isWinnerPick || idx === 3 ? "9" : "7.5"}
                fontFamily="JetBrains Mono"
                fontWeight={isWinnerPick || idx === 3 ? "700" : "400"}
              >
                {isWinnerPick ? `★${score}` : score}
              </text>
            </g>
          );
        })}
      </svg>

      {!compact && (
        <div className="text-[10px] font-mono text-center text-white/60">
          Pass first 4 to learn the scale (best = 79) → leap on #6 (95) to catch #1!
        </div>
      )}
    </div>
  );
};

interface DeckRound {
  scores: number[];
  scaleMin: number;
  scaleMax: number;
}

function generateMysteryDeck(count = 12): DeckRound {
  const scaleMin = 120 + Math.floor(Math.random() * 340);
  const span = 110 + Math.floor(Math.random() * 240);
  const scaleMax = scaleMin + span;
  const set = new Set<number>();
  while (set.size < count) {
    set.add(scaleMin + Math.floor(Math.random() * span));
  }
  return { scores: Array.from(set), scaleMin, scaleMax };
}

function simulateBotPick(scores: number[], skipCount: number): number {
  const benchmark = Math.max(...scores.slice(0, skipCount));
  for (let i = skipCount; i < scores.length; i++) {
    if (scores[i] > benchmark) return i;
  }
  return scores.length - 1;
}

/**
 * 2. MAIN BEAT 1 — Playable Mystery-Scale Apartment Game
 * - Consistent √N calibration denominator (`1/3..3/3 · √N`).
 * - Offer #12 safely disables left button ("No Offers Left") so rapid clicking never misfires.
 */
export const OptimalStoppingGame: React.FC = () => {
  const [round, setRound] = useState<DeckRound>(() => generateMysteryDeck(12));
  const [index, setIndex] = useState<number>(0);
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);

  const items = round.scores;
  const N = items.length;
  const sqrtCutoff = 3; // floor(sqrt(12)) = 3
  const classicCutoff = 4; // round(12 / e) = 4
  const currentScore = items[index];
  const bestSeenBefore = index === 0 ? 0 : Math.max(...items.slice(0, index));
  const maxPossible = Math.max(...items);
  const isFinalOffer = index === N - 1;

  const rankOf = (val: number) => 1 + items.filter((v) => v > val).length;

  const handlePass = () => {
    if (pickedIndex !== null || isFinalOffer) return;
    setIndex(index + 1);
  };

  const handleCommit = () => {
    if (pickedIndex !== null) return;
    setPickedIndex(index);
  };

  const handleRestart = () => {
    setRound(generateMysteryDeck(12));
    setIndex(0);
    setPickedIndex(null);
  };

  const bot37Idx = simulateBotPick(items, classicCutoff);
  const botSqrtIdx = simulateBotPick(items, sqrtCutoff);

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 select-none gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-mono text-white/75">
          BLIND APARTMENT TOUR ({index + 1}/{N})
        </span>
        <button
          onClick={handleRestart}
          className="inline-flex items-center gap-1 text-[10.5px] font-mono px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 text-white/85"
        >
          <RotateCcw className="w-3 h-3" /> New Mystery Deck
        </button>
      </div>

      {pickedIndex === null ? (
        <>
          <div className="flex items-center justify-between text-[10px] font-mono text-white/55">
            <span>Unknown ceiling — calibrate vs. past offers!</span>
            <span>Best seen: <strong className="text-symposium-amber">{bestSeenBefore || "—"}</strong></span>
          </div>

          <motion.div
            key={index}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            className="p-3.5 rounded-xl border flex items-center justify-between gap-3"
            style={{
              background:
                index >= sqrtCutoff && currentScore > bestSeenBefore
                  ? "rgba(52,211,153,0.12)"
                  : "rgba(255,255,255,0.05)",
              borderColor:
                index >= sqrtCutoff && currentScore > bestSeenBefore
                  ? "#34D399"
                  : "rgba(255,255,255,0.15)",
            }}
          >
            <div>
              <div className="text-[10px] font-mono text-white/55">OFFER #{index + 1} SCORE</div>
              <div className="text-3xl font-mono font-bold text-white">
                {currentScore} <span className="text-xs font-normal text-white/50">pts</span>
              </div>
            </div>
            <div className="text-right">
              {index < sqrtCutoff ? (
                <span className="inline-block text-[10px] font-mono px-2.5 py-1 rounded-md bg-symposium-amber/20 text-symposium-amber">
                  CALIBRATE ({index + 1}/{sqrtCutoff} · √N)
                </span>
              ) : currentScore > bestSeenBefore ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2.5 py-1 rounded-md bg-symposium-emerald/20 text-symposium-emerald font-bold">
                  <Sparkles className="w-3 h-3" /> BEATS BENCHMARK!
                </span>
              ) : (
                <span className="inline-block text-[10px] font-mono px-2.5 py-1 rounded-md bg-white/10 text-white/60">
                  BELOW {bestSeenBefore}
                </span>
              )}
            </div>
          </motion.div>

          {/* 12-Slot History Strip */}
          <div className="grid grid-cols-6 gap-1.5">
            {items.map((score, i) => {
              const seen = i < index;
              const isCurr = i === index;
              const isBestSeen = seen && score === bestSeenBefore;
              return (
                <div
                  key={i}
                  className="rounded-md py-1 px-1 text-center font-mono text-[10px] border"
                  style={{
                    background: isCurr
                      ? "rgba(68,207,203,0.18)"
                      : isBestSeen
                      ? "rgba(233,161,107,0.18)"
                      : seen
                      ? "rgba(255,255,255,0.04)"
                      : "rgba(255,255,255,0.02)",
                    borderColor: isCurr
                      ? "#44CFCB"
                      : isBestSeen
                      ? "#E9A16B"
                      : i === sqrtCutoff - 1
                      ? "rgba(233,161,107,0.4)"
                      : i === classicCutoff - 1
                      ? "rgba(68,207,203,0.35)"
                      : "rgba(255,255,255,0.08)",
                  }}
                >
                  <div className="text-[8px] text-white/45">
                    #{i + 1}
                    {i === sqrtCutoff - 1 ? " √N" : i === classicCutoff - 1 ? " 37%" : ""}
                  </div>
                  <div className={seen || isCurr ? "font-bold text-white" : "text-white/30"}>
                    {seen || isCurr ? score : "?"}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              onClick={handlePass}
              disabled={isFinalOffer}
              className="py-2 rounded-lg text-xs font-mono font-semibold bg-white/10 hover:bg-white/15 text-white transition-colors disabled:opacity-35 disabled:cursor-not-allowed"
            >
              {isFinalOffer ? "No Offers Left" : "Pass (Gone Forever)"}
            </button>
            <button
              onClick={handleCommit}
              className={`py-2 rounded-lg text-xs font-mono font-semibold text-symposium-obsidian hover:brightness-110 transition-all ${
                isFinalOffer ? "bg-symposium-amber" : "bg-symposium-teal"
              }`}
            >
              {isFinalOffer ? "Sign Final Lease (Must Take)" : "Sign Lease Now"}
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="text-center">
            <div className="text-[10.5px] font-mono text-white/55">
              SECRET SCALE REVEALED: {round.scaleMin}–{round.scaleMax} pts · BEST WAS {maxPossible}
            </div>
            <div
              className={`text-base font-mono font-bold mt-0.5 ${
                items[pickedIndex] === maxPossible
                  ? "text-symposium-emerald"
                  : rankOf(items[pickedIndex]) <= 3
                  ? "text-symposium-teal"
                  : "text-symposium-coral"
              }`}
            >
              {items[pickedIndex] === maxPossible
                ? "★ PERFECT! YOU CAUGHT #1!"
                : `You landed Rank #${rankOf(items[pickedIndex])} of ${N}`}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 font-mono text-center text-[10.5px]">
            <div className="rounded-lg p-2 bg-symposium-teal/15 border border-symposium-teal/40">
              <div className="text-[9px] text-white/60">YOU (#{pickedIndex + 1})</div>
              <div className="font-bold text-white">Rank #{rankOf(items[pickedIndex])}</div>
            </div>
            <div className="rounded-lg p-2 bg-white/5 border border-white/10">
              <div className="text-[9px] text-white/60">37% BOT (#{bot37Idx + 1})</div>
              <div className="font-bold text-symposium-teal">Rank #{rankOf(items[bot37Idx])}</div>
            </div>
            <div className="rounded-lg p-2 bg-white/5 border border-white/10">
              <div className="text-[9px] text-white/60">√N BOT (#{botSqrtIdx + 1})</div>
              <div className="font-bold text-symposium-amber">Rank #{rankOf(items[botSqrtIdx])}</div>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-1.5">
            {items.map((score, i) => {
              const isPicked = i === pickedIndex;
              const isBest = score === maxPossible;
              return (
                <div
                  key={i}
                  className="rounded p-1 text-center font-mono text-[10px] border"
                  style={{
                    background: isPicked
                      ? "rgba(68,207,203,0.22)"
                      : isBest
                      ? "rgba(52,211,153,0.18)"
                      : "rgba(255,255,255,0.04)",
                    borderColor: isPicked ? "#44CFCB" : isBest ? "#34D399" : "rgba(255,255,255,0.08)",
                  }}
                >
                  <div className="text-[8px] text-white/45">#{i + 1}</div>
                  <div className="font-bold text-white">{score}</div>
                </div>
              );
            })}
          </div>

          <button
            onClick={handleRestart}
            className="w-full py-2 rounded-lg text-xs font-mono font-semibold bg-symposium-amber text-symposium-obsidian hover:brightness-110 transition-all"
          >
            Play Next Round
          </button>
        </>
      )}
    </div>
  );
};

/**
 * 3. MAIN BEAT 2 — Smooth 66-Point Honest Shared-Axis (0–100%) Strategy Curve with Direct Curve Labels & X-Axis Title
 */
export const StoppingStrategyCurve: React.FC = () => {
  const [cutoffPct, setCutoffPct] = useState<number>(12);

  // Exact analytical + 900-trial simulation for EVERY integer r = 5..70 (smooth slider!)
  const dataPoints = useMemo(() => {
    const N = 100;
    const TRIALS = 900;
    let seed = 987654321;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const decks: number[][] = [];
    for (let t = 0; t < TRIALS; t++) {
      const arr = Array.from({ length: N }, (_, i) => i + 1);
      for (let i = N - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      decks.push(arr);
    }

    const pts: { r: number; pBest: number; pTop10: number; pLeftover: number; avgRank: string }[] = [];
    for (let r = 5; r <= 70; r++) {
      let harmonic = 0;
      for (let k = r; k < N; k++) harmonic += 1 / k;
      const pBest = Math.round((r / N) * harmonic * 100);
      const pLeftover = r;

      let top10Hits = 0;
      let rankSum = 0;
      for (let t = 0; t < TRIALS; t++) {
        const deck = decks[t];
        let bestBench = Infinity;
        for (let i = 0; i < r; i++) {
          if (deck[i] < bestBench) bestBench = deck[i];
        }
        let chosenRank = deck[N - 1];
        for (let i = r; i < N; i++) {
          if (deck[i] < bestBench) {
            chosenRank = deck[i];
            break;
          }
        }
        if (chosenRank <= 10) top10Hits++;
        rankSum += chosenRank;
      }

      pts.push({
        r,
        pBest,
        pTop10: Math.round((top10Hits / TRIALS) * 100),
        pLeftover,
        avgRank: (rankSum / TRIALS).toFixed(1),
      });
    }
    return pts;
  }, []);

  const active = dataPoints[Math.max(0, Math.min(dataPoints.length - 1, cutoffPct - 5))];

  const W = 320;
  const H = 184;
  const padL = 38;
  const padR = 14;
  const padT = 16;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const toX = (r: number) => padL + ((r - 5) / 65) * plotW;
  const toY = (pct: number) => padT + (1 - pct / 100) * plotH;

  const makePath = (key: "pTop10" | "pBest" | "pLeftover") =>
    dataPoints
      .map((pt, i) => `${i === 0 ? "M" : "L"} ${toX(pt.r).toFixed(1)} ${toY(pt[key]).toFixed(1)}`)
      .join(" ");

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 select-none gap-2">
      <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] sm:text-[10.5px] font-mono">
        <span className="text-white/75">N=100 · SHARED 0–100% AXIS</span>
        <span className="text-symposium-amber font-bold">Explore {active.r}% → Avg #{active.avgRank}</span>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full flex-1">
        {[0, 25, 50, 75, 100].map((v) => (
          <g key={v}>
            <line x1={padL} y1={toY(v)} x2={W - padR} y2={toY(v)} stroke="rgba(255,255,255,0.08)" />
            <text x={padL - 6} y={toY(v) + 3} textAnchor="end" fill="rgba(255,255,255,0.45)" fontSize="8" fontFamily="JetBrains Mono">
              {v}%
            </text>
          </g>
        ))}

        {[10, 25, 37, 55, 70].map((r) => (
          <text key={r} x={toX(r)} y={H - 18} textAnchor="middle" fill={r === 10 ? "#E9A16B" : r === 37 ? "#44CFCB" : "rgba(255,255,255,0.45)"} fontSize="8" fontFamily="JetBrains Mono">
            {r}%
          </text>
        ))}
        <text x={padL + plotW / 2} y={H - 4} textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="8" fontFamily="JetBrains Mono">
          EXPLORE CUTOFF (% OF OPTIONS SKIPPED) →
        </text>

        <path d={makePath("pTop10")} fill="none" stroke="#E9A16B" strokeWidth="2.5" />
        <path d={makePath("pBest")} fill="none" stroke="#44CFCB" strokeWidth="2.5" />
        <path d={makePath("pLeftover")} fill="none" stroke="#F97B5C" strokeWidth="1.8" strokeDasharray="4 3" />

        {/* Direct non-overlapping curve labels */}
        <text x={toX(16)} y={toY(83)} fill="#E9A16B" fontSize="8" fontFamily="JetBrains Mono" fontWeight="700">
          Land Top 10
        </text>
        <text x={toX(68)} y={toY(78)} textAnchor="end" fill="#F97B5C" fontSize="8" fontFamily="JetBrains Mono" fontWeight="700">
          Stuck w/ Last
        </text>
        <text x={toX(56)} y={toY(14)} fill="#44CFCB" fontSize="8" fontFamily="JetBrains Mono" fontWeight="700">
          Catch #1
        </text>

        <line x1={toX(active.r)} y1={padT} x2={toX(active.r)} y2={H - padB} stroke="rgba(255,255,255,0.35)" />
        <circle cx={toX(active.r)} cy={toY(active.pTop10)} r="4" fill="#E9A16B" />
        <circle cx={toX(active.r)} cy={toY(active.pBest)} r="4" fill="#44CFCB" />
        <circle cx={toX(active.r)} cy={toY(active.pLeftover)} r="4" fill="#F97B5C" />
      </svg>

      <div className="grid grid-cols-3 gap-1.5 text-center font-mono text-[10px]">
        <div className="rounded-md py-1 bg-symposium-amber/10 border border-symposium-amber/30">
          <span className="text-white/60 block text-[8.5px]">LAND TOP 10</span>
          <strong className="text-symposium-amber">{active.pTop10}%</strong>
        </div>
        <div className="rounded-md py-1 bg-symposium-teal/10 border border-symposium-teal/30">
          <span className="text-white/60 block text-[8.5px]">CATCH #1</span>
          <strong className="text-symposium-teal">{active.pBest}%</strong>
        </div>
        <div className="rounded-md py-1 bg-symposium-coral/10 border border-symposium-coral/30">
          <span className="text-white/60 block text-[8.5px]">STUCK W/ LAST</span>
          <strong className="text-symposium-coral">{active.pLeftover}%</strong>
        </div>
      </div>

      <div className="space-y-1.5">
        <input
          type="range"
          min={5}
          max={70}
          step={1}
          value={cutoffPct}
          onChange={(e) => setCutoffPct(parseInt(e.target.value, 10))}
          aria-label="Explore cutoff percentage"
          className="symposium-slider w-full"
        />
        <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2 text-[10px] font-mono">
          <button
            onClick={() => setCutoffPct(12)}
            className={`px-2.5 py-0.5 rounded border ${
              Math.abs(active.r - 12) <= 2 ? "bg-symposium-amber/20 border-symposium-amber text-symposium-amber font-bold" : "bg-white/5 border-white/10 text-white/65"
            }`}
          >
            √N (~10–14%: Best Rank ★)
          </button>
          <button
            onClick={() => setCutoffPct(37)}
            className={`px-2.5 py-0.5 rounded border ${
              Math.abs(active.r - 37) <= 2 ? "bg-symposium-teal/20 border-symposium-teal text-symposium-teal font-bold" : "bg-white/5 border-white/10 text-white/65"
            }`}
          >
            1/e (37%: #1 Only)
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * 4. FULL SECTION 1 — Exact Analytical Curve P(#1) = -x ln(x) with X-Axis Title
 */
export const StoppingEulerCurveVisual: React.FC = () => {
  const [xFrac, setXFrac] = useState<number>(0.37);
  const probPct = xFrac <= 0.01 || xFrac >= 0.99 ? 0 : -xFrac * Math.log(xFrac) * 100;

  const W = 310;
  const H = 174;
  const padL = 38;
  const padR = 14;
  const padT = 18;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const toX = (x: number) => padL + x * plotW;
  const toY = (p: number) => padT + (1 - p / 45) * plotH;

  const pathD = Array.from({ length: 60 }, (_, i) => {
    const x = 0.01 + (i / 59) * 0.98;
    const y = -x * Math.log(x) * 100;
    return `${i === 0 ? "M" : "L"} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`;
  }).join(" ");

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 sm:p-5 select-none gap-2">
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className="text-white/75">P(CATCH #1) = −x · ln(x)</span>
        <span className="text-symposium-teal font-bold">
          x = {Math.round(xFrac * 100)}% → P = {probPct.toFixed(1)}%
        </span>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full flex-1">
        {[0, 20, 36.8].map((v) => (
          <g key={v}>
            <line x1={padL} y1={toY(v)} x2={W - padR} y2={toY(v)} stroke="rgba(255,255,255,0.1)" strokeDasharray={v === 36.8 ? "3 3" : undefined} />
            <text x={padL - 5} y={toY(v) + 3} textAnchor="end" fill={v === 36.8 ? "#E9A16B" : "rgba(255,255,255,0.45)"} fontSize="8" fontFamily="JetBrains Mono">
              {v}%
            </text>
          </g>
        ))}

        <line x1={toX(1 / Math.E)} y1={padT} x2={toX(1 / Math.E)} y2={H - padB} stroke="rgba(233,161,107,0.45)" strokeDasharray="3 3" />
        <text x={toX(1 / Math.E)} y={padT - 4} textAnchor="middle" fill="#E9A16B" fontSize="8" fontFamily="JetBrains Mono">
          PEAK 1/e = 36.8%
        </text>
        <text x={toX(0.16)} y={H - 42} textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="7.5" fontFamily="JetBrains Mono">
          Too early
        </text>
        <text x={toX(0.75)} y={H - 42} textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="7.5" fontFamily="JetBrains Mono">
          Passed #1
        </text>

        <path d={pathD} fill="none" stroke="#44CFCB" strokeWidth="2.6" />
        <circle cx={toX(xFrac)} cy={toY(probPct)} r="5.5" fill="#E9A16B" stroke="#FFFFFF" strokeWidth="1.5" />

        {[0, 0.37, 0.7, 1].map((v) => (
          <text key={v} x={toX(v)} y={H - 18} textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="8" fontFamily="JetBrains Mono">
            {Math.round(v * 100)}%
          </text>
        ))}
        <text x={padL + plotW / 2} y={H - 4} textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="8" fontFamily="JetBrains Mono">
          FRACTION SKIPPED (x) →
        </text>
      </svg>

      <input
        type="range"
        min={0.05}
        max={0.95}
        step={0.02}
        value={xFrac}
        onChange={(e) => setXFrac(parseFloat(e.target.value))}
        aria-label="Explore fraction x"
        className="symposium-slider w-full"
      />
    </div>
  );
};

/**
 * 5. FULL SECTION 2 — Personal Optimal Stopping Planner (Mobile-Safe h-6 Pill!)
 */
export const StoppingPlannerVisual: React.FC = () => {
  const [totalN, setTotalN] = useState<number>(25);
  const [goal, setGoal] = useState<"rank" | "best">("rank");

  const exploreCount =
    goal === "rank"
      ? Math.max(1, Math.round(Math.sqrt(totalN)))
      : Math.max(1, Math.round(totalN / Math.E));
  const explorePct = Math.round((exploreCount / totalN) * 100);

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 sm:p-5 select-none gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[10.5px] font-mono text-white/70">PERSONAL STOPPING PLANNER</span>
        <div className="inline-flex rounded-full bg-white/[0.08] p-0.5 border border-white/10 text-[10px] font-mono">
          <button
            onClick={() => setGoal("rank")}
            className={`px-2.5 py-0.5 rounded-full ${goal === "rank" ? "bg-symposium-amber text-symposium-obsidian font-bold" : "text-white/70"}`}
          >
            Best Rank (√N)
          </button>
          <button
            onClick={() => setGoal("best")}
            className={`px-2.5 py-0.5 rounded-full ${goal === "best" ? "bg-symposium-teal text-symposium-obsidian font-bold" : "text-white/70"}`}
          >
            #1 Only (37%)
          </button>
        </div>
      </div>

      <div className="rounded-xl p-4 bg-white/[0.05] border border-white/10 space-y-2.5 my-auto">
        <div className="text-xs font-mono text-white/60">
          TOTAL OPTIONS / DAYS: <strong className="text-white text-sm">{totalN}</strong>
        </div>
        <p className="font-serif text-lg text-white leading-snug">
          Spend the first{" "}
          <span className="text-symposium-amber font-semibold">
            {exploreCount} of {totalN}
          </span>{" "}
          purely calibrating—then commit immediately to the very next option that beats all {exploreCount}.
        </p>

        <div className="h-6 rounded-full overflow-hidden flex font-mono text-[10px] font-bold">
          <div
            className="bg-symposium-amber text-symposium-obsidian flex items-center justify-center transition-all min-w-[66px] px-2 whitespace-nowrap"
            style={{ width: `${Math.max(15, explorePct)}%` }}
          >
            {exploreCount} Look
          </div>
          <div className="bg-symposium-teal/30 text-symposium-teal flex-1 flex items-center justify-center whitespace-nowrap px-2">
            {totalN - exploreCount} Leap Window
          </div>
        </div>
      </div>

      <div className="space-y-1">
        <input
          type="range"
          min={5}
          max={100}
          step={1}
          value={totalN}
          onChange={(e) => setTotalN(parseInt(e.target.value, 10))}
          aria-label="Number of total options or days"
          className="symposium-slider w-full"
        />
        <div className="flex justify-between text-[9.5px] font-mono text-white/45">
          <span>5 options</span>
          <span>25 days (lease hunt)</span>
          <span>100 candidates</span>
        </div>
      </div>
    </div>
  );
};
