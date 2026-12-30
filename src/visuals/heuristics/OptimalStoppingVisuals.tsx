import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { RotateCcw, Sparkles } from "lucide-react";

/**
 * HOOK VISUAL: Animated sequential candidate timeline passing the golden 36.8% (1/e) Event Horizon.
 */
export const StoppingHookVisual: React.FC = () => {
  const cards = [42, 68, 55, 79, 61, 88, 72, 95, 64, 51];
  const cutoffIdx = 3; // First 4 (~37%) calibrate benchmark (79); #6 (88) is first to beat 79!

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 select-none">
      <div className="flex items-center justify-between text-[10px] font-mono">
        <span className="text-symposium-amber">EXPLORE: 36.8%</span>
        <span className="text-symposium-teal">EXPLOIT: FIRST NEW BEST</span>
      </div>

      <svg viewBox="0 0 280 140" className="w-full flex-1">
        {/* Explore region shading */}
        <rect x="8" y="18" width="102" height="100" rx="6" fill="rgba(233,161,107,0.08)" stroke="rgba(233,161,107,0.3)" strokeDasharray="3 3" />
        {/* Golden 1/e threshold line */}
        <line x1="112" y1="12" x2="112" y2="124" stroke="#E9A16B" strokeWidth="1.8" />
        <text x="112" y="135" textAnchor="middle" fill="#E9A16B" fontSize="8.5" fontFamily="JetBrains Mono" fontWeight="700">1/e = 36.8%</text>

        {/* Benchmark horizontal line set by card #4 (score 79) */}
        <line x1="112" y1="44" x2="270" y2="44" stroke="rgba(68,207,203,0.45)" strokeWidth="1.2" strokeDasharray="4 4" />

        {cards.map((score, idx) => {
          const x = 18 + idx * 25.5;
          const barH = (score / 100) * 86;
          const y = 114 - barH;
          const isExplore = idx <= cutoffIdx;
          const isWinnerPick = idx === 5; // First to beat 79!
          const fill = isWinnerPick ? "#34D399" : isExplore ? "#E9A16B" : "rgba(255,255,255,0.22)";

          return (
            <g key={idx}>
              <motion.rect
                x={x}
                y={y}
                width="16"
                height={barH}
                rx="3"
                fill={fill}
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                style={{ originY: "114px" }}
                transition={{ delay: idx * 0.08, duration: 0.45 }}
              />
              {isWinnerPick && (
                <motion.circle
                  cx={x + 8}
                  cy={y - 9}
                  r="4.5"
                  fill="#34D399"
                  animate={{ scale: [1, 1.35, 1] }}
                  transition={{ duration: 1.6, repeat: Infinity }}
                />
              )}
            </g>
          );
        })}
      </svg>

      <div className="text-[10px] font-mono text-center text-white/55">
        Reject first 37% to set your benchmark → immediately commit to the next peak
      </div>
    </div>
  );
};

function generateApartments(count = 12): number[] {
  // Unique random quality scores between 24 and 99
  const set = new Set<number>();
  while (set.size < count) {
    set.add(24 + Math.floor(Math.random() * 76));
  }
  return Array.from(set);
}

/**
 * PLAYABLE SEQUENTIAL CHOICE MINI-GAME:
 * Tour 12 apartments one-by-one. You cannot go back once you pass!
 * Beat the house using the 37% rule (look at 4, then pick first to beat your benchmark).
 */
export const OptimalStoppingGame: React.FC = () => {
  const [items, setItems] = useState<number[]>(() => generateApartments(12));
  const [index, setIndex] = useState<number>(0);
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const [mode, setMode] = useState<"play" | "curve">("play");

  const N = items.length;
  const exploreCutoff = Math.round(N / Math.E); // 4 of 12
  const currentScore = items[index];
  const bestSeenBefore = index === 0 ? 0 : Math.max(...items.slice(0, index));
  const maxPossible = Math.max(...items);

  const rankOf = (val: number) =>
    1 + items.filter((v) => v > val).length;

  const handlePass = () => {
    if (pickedIndex !== null) return;
    if (index < N - 1) {
      setIndex(index + 1);
    } else {
      // Forced to take the last apartment
      setPickedIndex(N - 1);
    }
  };

  const handleCommit = () => {
    if (pickedIndex !== null) return;
    setPickedIndex(index);
  };

  const handleRestart = () => {
    setItems(generateApartments(12));
    setIndex(0);
    setPickedIndex(null);
  };

  // Precomputed probability curve for picking #1 vs cutoff ratio (k/N)
  const curveBars = useMemo(() => {
    // Exact analytical P(win #1 | cutoff = r) = (r/N) * sum_{i=r+1..N} 1/(i-1)
    const size = 100;
    const pts: { pct: number; pBest: number; pTop10: number }[] = [];
    for (let pct = 5; pct <= 80; pct += 5) {
      const r = Math.max(1, Math.round((pct / 100) * size));
      let harmonic = 0;
      for (let i = r; i < size; i++) harmonic += 1 / i;
      const pBest = (r / size) * harmonic;
      // Approximate expected-rank optimality peaks around sqrt(N) ≈ 10% for N=100
      const optDist = Math.abs(pct - 10) / 55;
      const pTop10 = Math.max(0.18, 0.91 - optDist * optDist * 0.85);
      pts.push({ pct, pBest, pTop10 });
    }
    return pts;
  }, []);

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 select-none">
      {/* Mode toggle */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="inline-flex rounded-md bg-white/5 p-0.5 border border-white/10 text-[10px] font-mono">
          <button
            onClick={() => setMode("play")}
            className={`px-2 py-1 rounded ${
              mode === "play" ? "bg-symposium-teal text-symposium-obsidian font-bold" : "text-white/65"
            }`}
          >
            Play Game
          </button>
          <button
            onClick={() => setMode("curve")}
            className={`px-2 py-1 rounded ${
              mode === "curve" ? "bg-symposium-amber text-symposium-obsidian font-bold" : "text-white/65"
            }`}
          >
            37% vs √N Math
          </button>
        </div>

        {mode === "play" && (
          <button
            onClick={handleRestart}
            className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-white/80"
          >
            <RotateCcw className="w-3 h-3" /> New Deck
          </button>
        )}
      </div>

      {mode === "play" ? (
        pickedIndex === null ? (
          <div className="flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[10px] font-mono text-white/60">
              <span>APARTMENT {index + 1} OF {N}</span>
              <span>BENCHMARK: {bestSeenBefore > 0 ? bestSeenBefore : "—"}</span>
            </div>

            {/* Active Card */}
            <motion.div
              key={index}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              className="my-2 p-3 rounded-xl border flex items-center justify-between"
              style={{
                background:
                  index >= exploreCutoff && currentScore > bestSeenBefore
                    ? "rgba(52,211,153,0.12)"
                    : "rgba(255,255,255,0.05)",
                borderColor:
                  index >= exploreCutoff && currentScore > bestSeenBefore
                    ? "#34D399"
                    : "rgba(255,255,255,0.14)",
              }}
            >
              <div>
                <div className="text-[10px] font-mono text-white/55">QUALITY SCORE</div>
                <div className="text-3xl font-mono font-bold text-white">{currentScore}</div>
              </div>
              <div className="text-right">
                {index < exploreCutoff ? (
                  <span className="inline-block text-[10px] font-mono px-2 py-1 rounded bg-symposium-amber/20 text-symposium-amber">
                    CALIBRATE ({index + 1}/{exploreCutoff})
                  </span>
                ) : currentScore > bestSeenBefore ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-1 rounded bg-symposium-emerald/20 text-symposium-emerald font-bold">
                    <Sparkles className="w-3 h-3" /> NEW BEST — COMMIT!
                  </span>
                ) : (
                  <span className="inline-block text-[10px] font-mono px-2 py-1 rounded bg-white/10 text-white/60">
                    BELOW BENCHMARK
                  </span>
                )}
              </div>
            </motion.div>

            {/* Progress dots */}
            <div className="flex gap-1 mb-2">
              {items.map((_, i) => (
                <div
                  key={i}
                  className="h-1.5 flex-1 rounded-full"
                  style={{
                    background:
                      i < index
                        ? "rgba(255,255,255,0.22)"
                        : i === index
                        ? "#44CFCB"
                        : i < exploreCutoff
                        ? "rgba(233,161,107,0.35)"
                        : "rgba(255,255,255,0.08)",
                  }}
                />
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handlePass}
                className="py-2 rounded-lg text-xs font-mono font-semibold bg-white/10 hover:bg-white/15 text-white transition-colors"
              >
                {index === N - 1 ? "Must Take Last" : "Pass (No Return)"}
              </button>
              <button
                onClick={handleCommit}
                className="py-2 rounded-lg text-xs font-mono font-semibold bg-symposium-teal text-symposium-obsidian hover:brightness-110 transition-all"
              >
                Sign Lease Now
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-between">
            <div className="text-center py-1">
              <div className="text-xs font-mono text-white/60">
                YOU PICKED #{pickedIndex + 1} (SCORE {items[pickedIndex]})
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
                  : `Rank #${rankOf(items[pickedIndex])} of ${N} (Best was ${maxPossible})`}
              </div>
            </div>

            {/* Reveal all 12 hidden cards */}
            <div className="grid grid-cols-6 gap-1.5 my-1">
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
                      borderColor: isPicked
                        ? "#44CFCB"
                        : isBest
                        ? "#34D399"
                        : "rgba(255,255,255,0.08)",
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
              Play Again
            </button>
          </div>
        )
      ) : (
        <div className="flex-1 flex flex-col justify-between">
          <div className="text-[10px] font-mono text-white/65">
            N = 100 OPTIONS • WIN #1 (TEAL) VS. EXPECTED QUALITY (AMBER)
          </div>
          <svg viewBox="0 0 280 128" className="w-full flex-1">
            {curveBars.map((pt, i) => {
              const x = 14 + i * 16.5;
              const hBest = pt.pBest * 185;
              const hTop = pt.pTop10 * 92;
              return (
                <g key={pt.pct}>
                  <rect
                    x={x}
                    y={108 - hTop}
                    width="6"
                    height={hTop}
                    rx="2"
                    fill={pt.pct === 10 ? "#E9A16B" : "rgba(233,161,107,0.32)"}
                  />
                  <rect
                    x={x + 7}
                    y={108 - hBest}
                    width="6"
                    height={hBest}
                    rx="2"
                    fill={pt.pct === 35 || pt.pct === 40 ? "#44CFCB" : "rgba(68,207,203,0.36)"}
                  />
                  {pt.pct % 20 === 0 && (
                    <text x={x + 6} y="122" textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="7.5" fontFamily="JetBrains Mono">
                      {pt.pct}%
                    </text>
                  )}
                </g>
              );
            })}
            <text x="34" y="16" fill="#E9A16B" fontSize="8" fontFamily="JetBrains Mono" fontWeight="700">√N ≈ 10% (Rank)</text>
            <text x="128" y="28" fill="#44CFCB" fontSize="8" fontFamily="JetBrains Mono" fontWeight="700">1/e ≈ 37% (#1)</text>
          </svg>
          <div className="text-[10px] font-mono text-white/55 text-center">
            For real life (top-10% beats #1-or-bust), stop exploring at √N — not 37%!
          </div>
        </div>
      )}
    </div>
  );
};
