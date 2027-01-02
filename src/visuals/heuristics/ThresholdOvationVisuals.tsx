import React, { useEffect, useMemo, useState } from "react";
import { Play, RotateCcw, StepForward } from "lucide-react";
import { useVisualDisplay } from "../VisualRegistry";

/**
 * Computes exact wave-by-wave Granovetter threshold cascade.
 * A spectator with threshold t rises as soon as at least t others are already standing.
 * Tracks ALL tied bottleneck seats (lowest seated threshold) so no equivalent bridge seat is hidden!
 */
function simulateCascade(thresholds: number[]): {
  waves: boolean[][];
  finalStanding: number;
  bottleneckIndices: number[];
  lowestSeated: number | null;
} {
  const n = thresholds.length;
  let standing = Array<boolean>(n).fill(false);
  const waves: boolean[][] = [standing.slice()];

  for (let step = 0; step < n + 1; step++) {
    const count = standing.filter(Boolean).length;
    const next = standing.map((isUp, i) => isUp || thresholds[i] <= count);
    const changed = next.some((v, i) => v !== standing[i]);
    if (!changed) break;
    standing = next;
    waves.push(standing.slice());
  }

  const finalStanding = standing.filter(Boolean).length;
  let lowestSeated = Infinity;
  thresholds.forEach((t, i) => {
    if (!standing[i] && t < lowestSeated) lowestSeated = t;
  });

  const bottleneckIndices: number[] = [];
  if (lowestSeated < Infinity) {
    thresholds.forEach((t, i) => {
      if (!standing[i] && t === lowestSeated) bottleneckIndices.push(i);
    });
  }

  return {
    waves,
    finalStanding,
    bottleneckIndices,
    lowestSeated: lowestSeated < Infinity ? lowestSeated : null,
  };
}

const ROOM_A = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]; // Sum = 66, Mean = 5.5 -> 12/12 stand
const ROOM_B = [0, 2, 2, 3, 4, 5, 6, 7, 8, 9, 10, 10]; // Sum = 66, Mean = 5.5 -> 1/12 stands!

/**
 * UNIFIED COLOR GRAMMAR ACROSS ALL 6 VISUALS:
 *   Emerald (#34D399) = STANDING
 *   Coral   (#F97B5C) = BLOCKED / MISSING BRIDGE LINK
 *   Amber   (#E9A16B) = EDITED / HIGHLIGHTED THRESHOLD
 */

/**
 * 1. HOOK VISUAL: Side-by-side live comparison of Room A vs Room B.
 * Identical average comfort number (5.5), transparently highlighting BOTH Room B edits (S2: 1->2, S12: 11->10).
 */
export const OvationHookVisual: React.FC = () => {
  const { compact, isVisible } = useVisualDisplay();
  const simA = useMemo(() => simulateCascade(ROOM_A), []);
  const simB = useMemo(() => simulateCascade(ROOM_B), []);
  const maxStep = simA.waves.length + 3;
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!isVisible) return;
    const id = setInterval(() => {
      setTick((prev) => (prev + 1) % (maxStep + 1));
    }, 520);
    return () => clearInterval(id);
  }, [isVisible, maxStep]);

  const waveA = simA.waves[Math.min(tick, simA.waves.length - 1)];
  const waveB = simB.waves[Math.min(tick, simB.waves.length - 1)];
  const countA = waveA.filter(Boolean).length;
  const countB = waveB.filter(Boolean).length;

  const renderHall = (
    title: string,
    thresholds: number[],
    standing: boolean[],
    count: number,
    isRoomB: boolean
  ) => (
    <div
      className={`flex-1 min-w-0 rounded-xl bg-white/[0.04] border border-white/10 flex flex-col justify-between ${
        compact ? "p-1.5" : "p-2.5 sm:p-3"
      }`}
    >
      <div className={`flex items-center justify-between gap-1 ${compact ? "mb-1" : "mb-1.5"}`}>
        <div className="min-w-0">
          <div
            className={`font-mono uppercase tracking-wider text-white/90 font-semibold truncate ${
              compact ? "text-[9px]" : "text-[10px] sm:text-[11px]"
            }`}
          >
            {title}
          </div>
          {!compact && (
            <div className="text-[9px] sm:text-[10px] font-mono text-white/55">
              Avg threshold: <span className="text-white/90">5.5</span>
              {isRoomB && (
                <span className="text-symposium-amber ml-1.5">(S2: 1→2, S12: 11→10)</span>
              )}
            </div>
          )}
        </div>
        <span
          className={`font-mono font-bold rounded-full shrink-0 ${
            compact ? "text-[10px] px-1.5 py-0.5" : "text-xs sm:text-sm px-2 py-0.5"
          } ${
            !isRoomB
              ? "bg-symposium-emerald/15 text-symposium-emerald border border-symposium-emerald/35"
              : "bg-symposium-coral/15 text-symposium-coral border border-symposium-coral/35"
          }`}
        >
          {count}/12
        </span>
      </div>

      {/* Compact Atlas card uses 3x4 side-by-side so BOTH Room A & Room B fit cleanly inside 224px! */}
      <div className={`grid ${compact ? "grid-cols-4 gap-1" : "grid-cols-6 gap-1 sm:gap-1.5"} my-auto`}>
        {thresholds.map((t, i) => {
          const isUp = standing[i];
          const isBrokenLink = isRoomB && (i === 1 || i === 2) && tick >= 2;
          // Only highlight the counter-balancing S12 amber edit when its legend/annotation is visible!
          const isCounterEdit = !compact && isRoomB && i === 11;
          return (
            <div
              key={i}
              className={`rounded-md ${compact ? "py-0.5" : "py-1"} flex flex-col items-center justify-center border transition-all duration-300 ${
                isUp
                  ? "bg-symposium-emerald/20 border-symposium-emerald text-symposium-emerald -translate-y-0.5 shadow-[0_4px_12px_rgba(52,211,153,0.22)]"
                  : isBrokenLink
                  ? "bg-symposium-coral/20 border-symposium-coral text-symposium-coral"
                  : isCounterEdit
                  ? "bg-symposium-amber/10 border-symposium-amber/50 text-symposium-amber"
                  : "bg-white/[0.04] border-white/10 text-white/55"
              }`}
            >
              {!compact && <span className="text-[8px] font-mono opacity-65 leading-none">S{i + 1}</span>}
              <span className={`${compact ? "text-[9.5px]" : "text-[10.5px] mt-0.5"} font-mono font-bold leading-tight`}>
                {t}
              </span>
            </div>
          );
        })}
      </div>

      {!compact && (
        <div className="mt-1.5 pt-1 border-t border-white/[0.07] text-[9px] sm:text-[10px] font-mono text-white/65 leading-snug">
          {tick === 0
            ? "Everyone seated — watch Wave 1 start"
            : !isRoomB
            ? "S2 needs 1 → chain carries all 12 to their feet"
            : "S2 & S3 both need 2 (only 1 standing) → 11 stay seated"}
        </div>
      )}
    </div>
  );

  return (
    <div className={`w-full h-full flex flex-col justify-between select-none ${compact ? "p-2" : "p-3 sm:p-4"}`}>
      <div className={`flex items-center justify-between gap-2 ${compact ? "mb-1" : "mb-1.5"}`}>
        <span className={`${compact ? "text-[9px]" : "text-[10px]"} font-mono uppercase tracking-wider text-white/70 truncate`}>
          {compact ? "Same Avg 5.5 · 12 Seats Each" : "Number = others needed before standing"}
        </span>
        <span className={`${compact ? "text-[9px]" : "text-[10px]"} font-mono text-symposium-emerald shrink-0`}>
          Wave {Math.min(tick, simA.waves.length - 1)}
        </span>
      </div>

      <div className={`flex-1 min-h-0 ${compact ? "grid grid-cols-2 gap-1.5" : "flex flex-col gap-2"}`}>
        {renderHall(compact ? "Room A" : "Room A · Intact Chain", ROOM_A, waveA, countA, false)}
        {renderHall(compact ? "Room B" : "Room B · Missing Bridge", ROOM_B, waveB, countB, true)}
      </div>

      <div className={`${compact ? "mt-1 text-[8.5px]" : "mt-1.5 text-[9.5px]"} flex flex-wrap items-center justify-between gap-1 font-mono text-white/60`}>
        <span>
          <span className="text-symposium-emerald">■ Standing</span> ·{" "}
          <span className="text-symposium-coral">■ Blocked</span> ·{" "}
          {!compact && <span className="text-symposium-amber">■ Balanced (11→10) · </span>}
          <span className="text-white/45">■ Seated</span>
        </span>
        {!compact && <span className="text-symposium-coral">Same avg (5.5), 11 fewer up</span>}
      </div>
    </div>
  );
};

/**
 * 2. MAIN KP 1 (Interactive): 12-Seat Opera Hall Threshold Sandbox.
 * Fixed: tapping +/- immediately plays the updated cascade (never wipes blank to 0/12!),
 * caps thresholds at 11 (max other seats), highlights ALL tied bottlenecks, and uses generous touch targets.
 */
export const OvationInteractiveLab: React.FC = () => {
  const [thresholds, setThresholds] = useState<number[]>(ROOM_A);
  const [waveIdx, setWaveIdx] = useState<number>(ROOM_A.length);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const sim = useMemo(() => simulateCascade(thresholds), [thresholds]);
  const mean = useMemo(
    () => thresholds.reduce((acc, v) => acc + v, 0) / thresholds.length,
    [thresholds]
  );

  useEffect(() => {
    if (!isPlaying) return;
    if (waveIdx >= sim.waves.length - 1) {
      setIsPlaying(false);
      return;
    }
    const id = setTimeout(() => {
      setWaveIdx((w) => Math.min(w + 1, sim.waves.length - 1));
    }, 360);
    return () => clearTimeout(id);
  }, [isPlaying, waveIdx, sim.waves.length]);

  const safeWaveIdx = Math.min(waveIdx, sim.waves.length - 1);
  const standing = sim.waves[safeWaveIdx] || sim.waves[0];
  const standingCount = standing.filter(Boolean).length;
  const atEnd = safeWaveIdx >= sim.waves.length - 1;

  const adjustSeat = (idx: number, delta: number) => {
    const next = thresholds.slice();
    // In a 12-seat room, at most 11 OTHER people can be standing!
    next[idx] = Math.max(0, Math.min(11, next[idx] + delta));
    const nextSim = simulateCascade(next);
    setThresholds(next);
    setWaveIdx(nextSim.waves.length - 1);
    setIsPlaying(false);
  };

  const applyPreset = (preset: number[]) => {
    setThresholds(preset.slice());
    setWaveIdx(0);
    setIsPlaying(true);
  };

  const bottleneckText =
    sim.bottleneckIndices.length > 0 && sim.lowestSeated !== null
      ? `Stalled: ${sim.bottleneckIndices.map((idx) => `Seat ${idx + 1}`).join(" & ")} ${
          sim.bottleneckIndices.length === 1 ? "needs" : "need"
        } ${sim.lowestSeated}, only ${standingCount} standing`
      : null;

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-3 select-none">
      {/* Header Telemetry */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-emerald">
            12-Seat Opera Hall · Threshold Simulator
          </div>
          <div className="text-[11px] text-white/65">
            Each number = how many others must stand first (0–11). Tap − / + on any seat to test instantly.
          </div>
        </div>
        <div className="flex items-center gap-2 font-mono text-xs">
          <div className="px-2.5 py-1 rounded-lg bg-white/[0.05] border border-white/10">
            <span className="text-white/50 text-[10px] block">Avg Threshold</span>
            <span className="text-white font-bold">{mean.toFixed(1)}</span>
          </div>
          <div
            className={`px-2.5 py-1 rounded-lg border ${
              standingCount === 12
                ? "bg-symposium-emerald/15 border-symposium-emerald/45 text-symposium-emerald"
                : atEnd && standingCount < 12
                ? "bg-symposium-coral/15 border-symposium-coral/45 text-symposium-coral"
                : "bg-white/[0.06] border-white/20 text-white"
            }`}
          >
            <span className="text-[10px] opacity-80 block">Standing</span>
            <span className="font-bold">{standingCount} / 12</span>
          </div>
        </div>
      </div>

      {/* Presets */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => applyPreset(ROOM_A)}
          className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-symposium-emerald/15 hover:bg-symposium-emerald/25 border border-symposium-emerald/40 text-symposium-emerald transition-colors"
        >
          Room A: Smooth (Avg 5.5)
        </button>
        <button
          type="button"
          onClick={() => applyPreset(ROOM_B)}
          className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-symposium-coral/15 hover:bg-symposium-coral/25 border border-symposium-coral/40 text-symposium-coral transition-colors"
        >
          Room B: Break S2 + Balance S12 (Avg 5.5 ★)
        </button>
        <button
          type="button"
          onClick={() => applyPreset([0, 1, 2, 3, 5, 5, 6, 7, 8, 9, 10, 10])}
          className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-white/80 transition-colors"
        >
          Gap at Seat #5 · Stalls at 4 (Avg 5.5)
        </button>
      </div>

      {/* 12 Interactive Seats — generous touch targets on mobile */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {thresholds.map((t, i) => {
          const isUp = standing[i];
          const isBottleneck = atEnd && sim.bottleneckIndices.includes(i);
          return (
            <div
              key={i}
              className={`rounded-xl p-2 border transition-all flex flex-col justify-between ${
                isUp
                  ? "bg-symposium-emerald/15 border-symposium-emerald/65 shadow-[0_6px_16px_rgba(52,211,153,0.16)]"
                  : isBottleneck
                  ? "bg-symposium-coral/15 border-symposium-coral"
                  : "bg-white/[0.03] border-white/10"
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="text-white/60">Seat {i + 1}</span>
                <span
                  className={`font-semibold ${
                    isUp
                      ? "text-symposium-emerald"
                      : isBottleneck
                      ? "text-symposium-coral"
                      : "text-white/40"
                  }`}
                >
                  {isUp ? "UP" : isBottleneck ? "BLOCK" : "SIT"}
                </span>
              </div>

              <div className="flex items-center justify-between mt-1.5">
                <button
                  type="button"
                  disabled={t <= 0}
                  onClick={() => adjustSeat(i, -1)}
                  className="w-7 h-7 rounded-md bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed text-white text-sm font-mono flex items-center justify-center"
                  aria-label={`Decrease Seat ${i + 1} threshold`}
                >
                  −
                </button>
                <div className="text-center leading-tight">
                  <span className="block text-[9px] font-mono text-white/45">needs</span>
                  <span className="text-sm font-mono font-bold text-white">{t}</span>
                </div>
                <button
                  type="button"
                  disabled={t >= 11}
                  onClick={() => adjustSeat(i, 1)}
                  className="w-7 h-7 rounded-md bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed text-white text-sm font-mono flex items-center justify-center"
                  aria-label={`Increase Seat ${i + 1} threshold`}
                >
                  +
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Controls & Explanation Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setWaveIdx(0);
              setIsPlaying(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-symposium-emerald text-symposium-obsidian hover:brightness-110 transition-all"
          >
            <Play className="w-3.5 h-3.5" /> Replay Wave
          </button>
          <button
            type="button"
            disabled={sim.waves.length <= 1}
            onClick={() => {
              setIsPlaying(false);
              setWaveIdx((w) => (w >= sim.waves.length - 1 ? 0 : w + 1));
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-mono bg-white/10 hover:bg-white/15 disabled:opacity-35 text-white transition-colors"
          >
            <StepForward className="w-3.5 h-3.5" /> Wave {safeWaveIdx}/{sim.waves.length - 1}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setWaveIdx(0);
            }}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/15 text-white/80"
            aria-label="Reset wave to 0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="text-[11px] font-mono text-white/75">
          {atEnd && bottleneckText ? (
            <span className="text-symposium-coral">{bottleneckText}</span>
          ) : standingCount === 12 ? (
            <span className="text-symposium-emerald">Full 12/12 standing ovation!</span>
          ) : isPlaying ? (
            <span className="text-white/60">Playing wave {safeWaveIdx}…</span>
          ) : (
            <span className="text-white/60">Paused at Wave {safeWaveIdx} — tap Replay or Step</span>
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * 3. MAIN KP 2 (Interactive): The Self-Feeding Cutoff Diagram (True 45° Square Plot + Wave Bounce Path).
 * Fixed:
 *  - True 1:1 square coordinate plot (genuine 45° diagonal!)
 *  - Discrete integer points (x, F(x)) connected point-to-point so winning F(x) = x + 1 visibly FLOATS ABOVE Y = X
 *    (NEVER falsely touching (1,1)..(11,11)!)
 *  - Animated/explicit amber cobweb wave bounce showing HOW Y feeds back into X!
 *  - Removed secret Seat #12 mutation when slider === 2!
 *  - Zero overlapping SVG text labels!
 */
export const OvationStaircaseChart: React.FC = () => {
  const [seat2Threshold, setSeat2Threshold] = useState<number>(1);

  // Only Seat #2 moves — no secret mutation at the other end of the graph!
  const thresholds = useMemo(() => {
    const arr = ROOM_A.slice();
    arr[1] = seat2Threshold;
    return arr;
  }, [seat2Threshold]);

  const sim = useMemo(() => simulateCascade(thresholds), [thresholds]);
  const finalN = sim.finalStanding;

  // F(x) = count of seats with threshold <= x
  const fx = useMemo(
    () => Array.from({ length: 13 }, (_, x) => thresholds.filter((t) => t <= x).length),
    [thresholds]
  );

  // True 1:1 square plot (228x228 -> 19px per unit) with generous open whitespace for labels!
  const W = 340;
  const H = 280;
  const plotSize = 228;
  const padL = 62;
  const padT = 16;
  const toX = (v: number) => padL + (v / 12) * plotSize;
  const toY = (v: number) => padT + plotSize - (v / 12) * plotSize;

  // Split curve into reachable segment (0..finalN) and dimmed unreachable segment (finalN..12)
  const reachablePath = fx
    .slice(0, finalN + 1)
    .map((y, x) => `${x === 0 ? "M" : "L"} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`)
    .join(" ");
  const unreachablePath =
    finalN < 12
      ? fx
          .slice(finalN)
          .map((y, i) => `${i === 0 ? "M" : "L"} ${toX(finalN + i).toFixed(1)} ${toY(y).toFixed(1)}`)
          .join(" ")
      : "";

  // Explicit wave-by-wave cobweb bounce: (0,0) -> (0, F(0)) -> (F(0), F(0)) -> (F(0), F(F(0)))...
  const bouncePath = useMemo(() => {
    const pts: string[] = [`M ${toX(0).toFixed(1)} ${toY(0).toFixed(1)}`];
    let cur = 0;
    for (let step = 0; step < 14; step++) {
      const next = fx[cur];
      pts.push(`L ${toX(cur).toFixed(1)} ${toY(next).toFixed(1)}`);
      if (next === cur) break;
      pts.push(`L ${toX(next).toFixed(1)} ${toY(next).toFixed(1)}`);
      cur = next;
    }
    return pts.join(" ");
  }, [fx]);

  const eqX = toX(finalN);
  const eqY = toY(finalN);

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-2 select-none">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-teal">
            The Self-Feeding Cutoff · Why Momentum Snaps
          </div>
          <div className="text-[11px] text-white/65">
            If more people are willing (Y) than currently standing (X), new people rise. Where Y = X, nobody new joins.
          </div>
        </div>
        <span
          className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold shrink-0 ${
            finalN === 12
              ? "bg-symposium-emerald/15 text-symposium-emerald border border-symposium-emerald/45"
              : "bg-symposium-coral/15 text-symposium-coral border border-symposium-coral/45"
          }`}
        >
          {finalN === 12 ? "Full 12/12" : `Deadlock at ${finalN}/12`}
        </span>
      </div>

      {/* Clean legend above SVG including explicit 45° stall line */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-mono text-white/70">
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-symposium-teal" /> Willing (Y)
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-symposium-coral" /> Stalled (Y = X)
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-3.5 border-t-2 border-dashed border-white/60" /> 45° Stall Line (Y = X)
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-3.5 border-t-2 border-symposium-amber" /> Wave Steps (↑ willing, → standing)
        </span>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full flex-1 min-h-[200px]">
        {[0, 3, 6, 9, 12].map((v) => (
          <g key={v}>
            <line
              x1={padL}
              y1={toY(v)}
              x2={padL + plotSize}
              y2={toY(v)}
              stroke="rgba(255,255,255,0.08)"
              strokeDasharray="3 3"
            />
            <text
              x={padL - 8}
              y={toY(v) + 3.5}
              textAnchor="end"
              fill="rgba(255,255,255,0.6)"
              fontSize="10.5"
              fontFamily="JetBrains Mono, monospace"
            >
              {v}
            </text>
            <text
              x={toX(v)}
              y={padT + plotSize + 15}
              textAnchor="middle"
              fill="rgba(255,255,255,0.6)"
              fontSize="10.5"
              fontFamily="JetBrains Mono, monospace"
            >
              {v}
            </text>
          </g>
        ))}

        {/* Axes */}
        <line x1={padL} y1={padT} x2={padL} y2={padT + plotSize} stroke="rgba(255,255,255,0.3)" />
        <line x1={padL} y1={padT + plotSize} x2={padL + plotSize} y2={padT + plotSize} stroke="rgba(255,255,255,0.3)" />

        {/* True 45-degree Stall Diagonal (Y = X) + Inline Rotated Label */}
        <line
          x1={toX(0)}
          y1={toY(0)}
          x2={toX(12)}
          y2={toY(12)}
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="1.5"
          strokeDasharray="5 4"
        />
        <text
          x={toX(7.9)}
          y={toY(7.0)}
          textAnchor="middle"
          transform={`rotate(-45 ${toX(7.9).toFixed(1)} ${toY(7.0).toFixed(1)})`}
          fill="rgba(255,255,255,0.58)"
          fontSize="9.5"
          fontFamily="JetBrains Mono, monospace"
        >
          Y = X (stall line)
        </text>

        {/* Willingness Curve first, then Amber Cobweb Bounce ON TOP so deadlock step (0,1)->(1,1) is NEVER occluded! */}
        <path d={reachablePath} fill="none" stroke="#44CFCB" strokeWidth="2.4" />
        {unreachablePath && (
          <path d={unreachablePath} fill="none" stroke="#44CFCB" strokeWidth="1.8" strokeOpacity="0.28" strokeDasharray="3 3" />
        )}
        <path d={bouncePath} fill="none" stroke="#E9A16B" strokeWidth="2.1" strokeOpacity="0.95" />
        {fx.map((y, x) => (
          <circle
            key={x}
            cx={toX(x)}
            cy={toY(y)}
            r="3"
            fill={y <= x && x < 12 ? "#F97B5C" : "#44CFCB"}
            fillOpacity={x > finalN ? 0.3 : 1}
          />
        ))}

        {/* Stopping Point Ring */}
        <circle
          cx={eqX}
          cy={eqY}
          r="7.5"
          fill={finalN === 12 ? "rgba(52,211,153,0.22)" : "rgba(249,123,92,0.25)"}
          stroke={finalN === 12 ? "#34D399" : "#F97B5C"}
          strokeWidth="2.2"
        />

        {/* Guaranteed non-overlapping callout in open lower-right triangle below 45-deg line! */}
        {finalN === 12 ? (
          <g>
            <text
              x={padL + plotSize - 6}
              y={padT + plotSize - 32}
              textAnchor="end"
              fill="#34D399"
              fontSize="10.5"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              Stays above 45° line
            </text>
            <text
              x={padL + plotSize - 6}
              y={padT + plotSize - 18}
              textAnchor="end"
              fill="#34D399"
              fontSize="10.5"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              → FULL 12/12
            </text>
          </g>
        ) : (
          <g>
            <line
              x1={eqX + 7}
              y1={eqY + 3}
              x2={padL + 104}
              y2={padT + plotSize - 24}
              stroke="#F97B5C"
              strokeWidth="1.2"
              strokeDasharray="2 2"
            />
            <text
              x={padL + 108}
              y={padT + plotSize - 20}
              fill="#F97B5C"
              fontSize="10.5"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              DEADLOCK ({finalN}/12)
            </text>
            <text
              x={padL + 12}
              y={padT + 18}
              fill="rgba(255,255,255,0.45)"
              fontSize="9.5"
              fontFamily="JetBrains Mono, monospace"
            >
              Faded curve = unreachable
            </text>
          </g>
        )}

        <text
          x={padL + plotSize / 2}
          y={H - 6}
          textAnchor="middle"
          fill="rgba(255,255,255,0.7)"
          fontSize="10.5"
          fontFamily="JetBrains Mono, monospace"
        >
          People Already Standing (X)
        </text>
        <text
          x={22}
          y={padT + plotSize / 2}
          textAnchor="middle"
          transform={`rotate(-90 22 ${padT + plotSize / 2})`}
          fill="rgba(255,255,255,0.7)"
          fontSize="10.5"
          fontFamily="JetBrains Mono, monospace"
        >
          Willing to Stand (Y)
        </text>
      </svg>

      {/* Plain-English bridge readout + Slider */}
      <div className="pt-2 border-t border-white/10 space-y-1.5" data-no-swipe="true">
        <div className="rounded-lg px-2.5 py-1.5 bg-white/[0.04] border border-white/10 text-[10.5px] font-mono text-white/80">
          {seat2Threshold === 0 ? (
            <>
              At <strong className="text-white">0</strong> standing, <strong className="text-symposium-emerald">2</strong> are already willing (S1 &amp; S2) →{" "}
              <span className="text-symposium-emerald">jumps 0 → 2, then climbs to 12/12!</span>
            </>
          ) : seat2Threshold === 1 ? (
            <>
              When <strong className="text-white">1</strong> stands, <strong className="text-symposium-emerald">{fx[1]}</strong> are willing →{" "}
              <span className="text-symposium-emerald">+1 new person rises each step → 12/12!</span>
            </>
          ) : (
            <>
              When <strong className="text-white">1</strong> stands, only <strong className="text-symposium-coral">1</strong> is willing (Seat #1) →{" "}
              <span className="text-symposium-coral">0 new people rise → DEADLOCK at 1/12!</span>
            </>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-mono">
          <span className="text-white/80">
            Seat #2&apos;s threshold: <strong className="text-symposium-amber">{seat2Threshold}</strong>
          </span>
          <span className="text-[10px] text-white/55">Drag 1 → 2 to snap the chain</span>
        </div>
        <input
          type="range"
          min={0}
          max={4}
          step={1}
          value={seat2Threshold}
          aria-label="Seat 2 personal threshold"
          onChange={(e) => setSeat2Threshold(Number(e.target.value))}
          className="symposium-slider w-full"
        />
      </div>
    </div>
  );
};

/**
 * 4. MAIN KP 3: Illustrative 12-Person Threshold Simulations Across Real-World Cascades.
 * Fixed: transparent exact X/12 simulations with explicit "Illustrative 12-person model" label
 * instead of unsourced percentages!
 */
export const OvationFragilityChart: React.FC = () => {
  // Three distinct exact 12-person cascades, each balanced (+1 at bridge, -1 at seat #12 -> exact 5.5 avg!)
  const rows = [
    {
      label: "Standing Ovation",
      bridge: "2nd person (1→2) balanced by 12th (11→10) · exact 5.5 avg",
      stalledCount: "1 / 12",
      stalledPct: (1 / 12) * 100,
      cascadedCount: "12 / 12",
      cascadedPct: 100,
    },
    {
      label: "Bank Withdrawal Run",
      bridge: "3rd depositor (2→3) balanced by 12th (11→10) · exact 5.5 avg",
      stalledCount: "2 / 12",
      stalledPct: (2 / 12) * 100,
      cascadedCount: "12 / 12",
      cascadedPct: 100,
    },
    {
      label: "Speaking Up in a Meeting",
      bridge: "4th skeptic (3→4) balanced by 12th (11→10) · exact 5.5 avg",
      stalledCount: "3 / 12",
      stalledPct: (3 / 12) * 100,
      cascadedCount: "12 / 12",
      cascadedPct: 100,
    },
  ];

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-3 select-none">
      <div>
        <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-amber">
          Illustrative 12-Person Models · Identical Avg Threshold (5.5)
        </div>
        <div className="text-xs text-white/70 mt-0.5">
          Even a poll averaging everyone&apos;s exact private threshold sees the same 5.5 (+1 at the bridge, −1 at Seat #12)—missing whether the early chain holds.
        </div>
      </div>

      <div className="space-y-2.5 my-auto">
        {rows.map((row) => (
          <div key={row.label} className="rounded-xl p-3 bg-white/[0.04] border border-white/10 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
              <span className="font-semibold text-white">{row.label}</span>
              <span className="text-[10px] font-mono text-white/50">Same avg: 5.5</span>
            </div>
            <div className="space-y-1.5 font-mono text-[10px]">
              <div className="flex items-center gap-2">
                <span className="w-24 text-symposium-coral shrink-0">Missing bridge</span>
                <div className="flex-1 h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full bg-symposium-coral rounded-full" style={{ width: `${row.stalledPct}%` }} />
                </div>
                <span className="w-12 text-right text-symposium-coral font-bold">{row.stalledCount}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-24 text-symposium-emerald shrink-0">Intact chain</span>
                <div className="flex-1 h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full bg-symposium-emerald rounded-full" style={{ width: `${row.cascadedPct}%` }} />
                </div>
                <span className="w-12 text-right text-symposium-emerald font-bold">{row.cascadedCount}</span>
              </div>
            </div>
            <div className="text-[10px] text-white/55">Critical link: {row.bridge}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * 5. FULL SEC 1 (Interactive): TRUE Front-to-Back 8-Row Theater Aisle (Visibility & Seating Order).
 * Fixed:
 *  - Vertical front-to-back layout (Stage at top, Row 1 behind Stage, Row 2 behind Row 1, ..., Row 8 in back)
 *    so spatial geometry 100% matches "only see rows ahead of you"!
 *  - Explicit segmented switches (`Lights: ON / DIM`, `Boldest Fan: Row 8 / Row 1`).
 *  - Accurate 4-state footer copy (zero Row 8 bug when Bold is in Row 1!).
 */
export const OvationVisibilityLab: React.FC = () => {
  const [litHall, setLitHall] = useState<boolean>(true);
  const [boldInFront, setBoldInFront] = useState<boolean>(false);

  const seats = useMemo(
    () => (boldInFront ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0]),
    [boldInFront]
  );

  const result = useMemo(() => {
    let up = Array<boolean>(seats.length).fill(false);
    for (let step = 0; step < seats.length + 1; step++) {
      const next = up.map((isUp, i) => {
        if (isUp) return true;
        const visibleStanding = litHall
          ? up.filter((v, j) => v && j !== i).length
          : up.slice(0, i).filter(Boolean).length;
        return seats[i] <= visibleStanding;
      });
      if (!next.some((v, i) => v !== up[i])) break;
      up = next;
    }
    // Strictly exclude self in BOTH lit and dim modes ("others standing")!
    const visibleCounts = seats.map((_, i) =>
      litHall
        ? up.filter((v, j) => v && j !== i).length
        : up.slice(0, i).filter(Boolean).length
    );
    return { up, visibleCounts };
  }, [seats, litHall]);

  const totalStanding = result.up.filter(Boolean).length;

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-2.5 select-none">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-teal">
            8-Row Theater Aisle · Visibility &amp; Seating Order
          </div>
          <div className="text-[11px] text-white/65">
            Everyone faces UP toward the stage. In a dim hall, each row only sees rows ahead of it.
          </div>
        </div>
        <span
          className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold shrink-0 ${
            totalStanding === 8
              ? "bg-symposium-emerald/15 text-symposium-emerald border border-symposium-emerald/45"
              : "bg-symposium-coral/15 text-symposium-coral border border-symposium-coral/45"
          }`}
        >
          {totalStanding} / 8 standing
        </span>
      </div>

      {/* Explicit Segmented Switches — compact labels so 390px phones never overflow! */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[10px] sm:text-[10.5px] font-mono">
        <div className="inline-flex items-center gap-0.5 sm:gap-1 bg-white/[0.05] border border-white/10 rounded-full p-0.5 max-w-full">
          <span className="px-1.5 sm:px-2 text-white/50">Lights:</span>
          <button
            type="button"
            onClick={() => setLitHall(true)}
            className={`px-2 sm:px-2.5 py-1 rounded-full whitespace-nowrap transition-colors ${
              litHall ? "bg-symposium-amber text-symposium-obsidian font-bold" : "text-white/65 hover:text-white"
            }`}
          >
            ON · All
          </button>
          <button
            type="button"
            onClick={() => setLitHall(false)}
            className={`px-2 sm:px-2.5 py-1 rounded-full whitespace-nowrap transition-colors ${
              !litHall ? "bg-symposium-coral text-symposium-obsidian font-bold" : "text-white/65 hover:text-white"
            }`}
          >
            DIM · Ahead ↑
          </button>
        </div>

        <div className="inline-flex items-center gap-0.5 sm:gap-1 bg-white/[0.05] border border-white/10 rounded-full p-0.5 max-w-full">
          <span className="px-1.5 sm:px-2 text-white/50">Boldest:</span>
          <button
            type="button"
            onClick={() => setBoldInFront(false)}
            className={`px-2 sm:px-2.5 py-1 rounded-full whitespace-nowrap transition-colors ${
              !boldInFront ? "bg-white/20 text-white font-bold" : "text-white/65 hover:text-white"
            }`}
          >
            Back 7→0
          </button>
          <button
            type="button"
            onClick={() => setBoldInFront(true)}
            className={`px-2 sm:px-2.5 py-1 rounded-full whitespace-nowrap transition-colors ${
              boldInFront ? "bg-symposium-teal text-symposium-obsidian font-bold" : "text-white/65 hover:text-white"
            }`}
          >
            Front 0→7
          </button>
        </div>
      </div>

      {/* True Front-to-Back Theater Aisle (1 spectator per row) */}
      <div
        className={`rounded-xl p-2 sm:p-2.5 border transition-colors space-y-1 my-auto ${
          litHall
            ? "bg-symposium-amber/[0.05] border-symposium-amber/25"
            : "bg-[#050610] border-white/10"
        }`}
      >
        <div className="text-center text-[10px] font-mono uppercase tracking-widest py-1 rounded bg-symposium-amber/15 border border-symposium-amber/30 text-symposium-amber mb-1.5">
          ▲ Stage (All Rows Face Up) ▲
        </div>
        {seats.map((t, i) => {
          const isUp = result.up[i];
          const sees = result.visibleCounts[i];
          const isDimBlocked = !litHall && !isUp && totalStanding < 8 && t === 1;
          return (
            <div
              key={i}
              className={`rounded-md px-2 sm:px-2.5 py-1 border flex items-center justify-between gap-1.5 sm:gap-2 font-mono text-[9.5px] sm:text-[10.5px] transition-all ${
                isUp
                  ? "bg-symposium-emerald/15 border-symposium-emerald/60 text-symposium-emerald"
                  : isDimBlocked
                  ? "bg-symposium-coral/15 border-symposium-coral text-symposium-coral"
                  : "bg-white/[0.03] border-white/10 text-white/60"
              }`}
            >
              <span className="font-semibold w-11 sm:w-14 shrink-0 whitespace-nowrap">Row {i + 1}</span>
              <span className="text-white/85 whitespace-nowrap">
                Needs <strong>{t}</strong>
              </span>
              <span className="text-[9.5px] sm:text-[10px] text-white/60 whitespace-nowrap">
                Sees {sees} {litHall ? "others" : "ahead ↑"}
              </span>
              <span className="font-bold w-10 sm:w-12 text-right shrink-0 whitespace-nowrap">
                {isUp ? "UP" : isDimBlocked ? "BLOCK" : "SIT"}
              </span>
            </div>
          );
        })}
      </div>

      <div className="text-[11px] font-mono text-white/75 pt-1 border-t border-white/10">
        {litHall && !boldInFront
          ? "Lights ON (7→0): everyone sees the bold spectator in Row 8 → full 8/8 ovation."
          : litHall && boldInFront
          ? "Lights ON (0→7): everyone sees all other rows → full 8/8 ovation."
          : boldInFront
          ? "Lights DIM (0→7): reseating from boldest-in-front lets every row trigger the row behind it → full 8/8!"
          : "Lights DIM (7→0): Row 8 rises unseen behind Rows 1–7, so Row 7 (Needs 1) sees 0 ahead → 7 rows stay seated!"}
      </div>
    </div>
  );
};

/**
 * 6. FULL SEC 2 (Interactive): First Follower vs Broad Hesitant-Row Persuasion.
 * Fixed: unified Emerald = Standing grammar, explicit UP/SIT badges, visible delta badges (6->5, 2->1)
 * even when standing, and honest strategy naming!
 */
export const OvationCatalystLab: React.FC = () => {
  const [strategy, setStrategy] = useState<"baseline" | "mass" | "follower">("baseline");

  const data = useMemo(() => {
    if (strategy === "mass") {
      // Lower 5 hesitant spectators (S7..S11) by 1 each (5 nudges, avg drops 5.50 -> 5.08)
      return {
        nudges: "5 nudges (−1 each)",
        thresholds: [0, 2, 2, 3, 4, 5, 5, 6, 7, 8, 9, 10],
      };
    }
    if (strategy === "follower") {
      // Lower ONLY Seat #2 from 2 to 1 (1 nudge, avg 5.50 -> 5.42)
      return {
        nudges: "1 nudge (Seat #2)",
        thresholds: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 10],
      };
    }
    return {
      nudges: "0 nudges",
      thresholds: ROOM_B,
    };
  }, [strategy]);

  const sim = useMemo(() => simulateCascade(data.thresholds), [data.thresholds]);
  const avg = (data.thresholds.reduce((a, b) => a + b, 0) / 12).toFixed(2);
  const finalWave = sim.waves[sim.waves.length - 1];

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-3 select-none">
      <div>
        <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-amber">
          Where Leverage Actually Lives · Starting From Stalled Room B
        </div>
        <div className="text-[11px] text-white/65">
          Compare spending 5 nudges on high-threshold seats (S7–S11) vs. 1 nudge unlocking the critical second mover.
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setStrategy("baseline")}
          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono border transition-colors ${
            strategy === "baseline"
              ? "bg-white/15 border-white/40 text-white font-semibold"
              : "bg-white/5 border-white/10 text-white/65 hover:text-white"
          }`}
        >
          1. Stalled Baseline
        </button>
        <button
          type="button"
          onClick={() => setStrategy("mass")}
          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono border transition-colors ${
            strategy === "mass"
              ? "bg-symposium-coral/20 border-symposium-coral text-symposium-coral font-semibold"
              : "bg-white/5 border-white/10 text-white/65 hover:text-white"
          }`}
        >
          2. Nudge 5 Hesitant Seats (S7–S11)
        </button>
        <button
          type="button"
          onClick={() => setStrategy("follower")}
          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono border transition-colors ${
            strategy === "follower"
              ? "bg-symposium-emerald/20 border-symposium-emerald text-symposium-emerald font-semibold"
              : "bg-white/5 border-white/10 text-white/65 hover:text-white"
          }`}
        >
          3. Unlock Seat #2 Only (−1 ★)
        </button>
      </div>

      {/* Color legend matching entire essay */}
      <div className="text-[10px] font-mono text-white/60 flex flex-wrap gap-3">
        <span className="text-symposium-emerald">■ Standing (UP)</span>
        <span className="text-symposium-coral">■ Blocked (BLOCK)</span>
        <span className="text-white/50">■ Seated (SIT)</span>
        <span className="text-symposium-amber">□ Amber ring = Nudged seat</span>
      </div>

      {/* Seat strip with explicit UP/BLOCK/SIT and before->after deltas! */}
      <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
        {data.thresholds.map((t, i) => {
          const isUp = finalWave[i];
          const isBlocked = !isUp && sim.bottleneckIndices.includes(i);
          const orig = ROOM_B[i];
          const changed = t !== orig;
          return (
            <div
              key={i}
              className={`rounded-lg py-1.5 px-1 text-center border font-mono ${
                isUp
                  ? "bg-symposium-emerald/20 border-symposium-emerald text-symposium-emerald"
                  : isBlocked
                  ? "bg-symposium-coral/15 border-symposium-coral text-symposium-coral"
                  : "bg-white/[0.04] border-white/10 text-white/55"
              } ${changed ? "ring-2 ring-symposium-amber/80" : ""}`}
            >
              <div className="text-[8.5px] opacity-80">
                S{i + 1} · {isUp ? "UP" : isBlocked ? "BLOCK" : "SIT"}
              </div>
              <div className="text-xs font-bold mt-0.5">
                {changed ? (
                  <span className="text-symposium-amber">
                    {orig}→{t}
                  </span>
                ) : (
                  t
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Outcome metrics */}
      <div className="grid grid-cols-3 gap-2 font-mono text-center">
        <div className="rounded-lg p-2 bg-white/[0.04] border border-white/10">
          <div className="text-[9px] text-white/50 uppercase">Total Nudges</div>
          <div className="text-xs text-white font-semibold mt-0.5">{data.nudges}</div>
        </div>
        <div className="rounded-lg p-2 bg-white/[0.04] border border-white/10">
          <div className="text-[9px] text-white/50 uppercase">Avg Threshold</div>
          <div className="text-xs text-white font-semibold mt-0.5">{avg}</div>
        </div>
        <div
          className={`rounded-lg p-2 border ${
            sim.finalStanding === 12
              ? "bg-symposium-emerald/15 border-symposium-emerald/45 text-symposium-emerald"
              : "bg-symposium-coral/15 border-symposium-coral/45 text-symposium-coral"
          }`}
        >
          <div className="text-[9px] uppercase opacity-80">Standing</div>
          <div className="text-xs font-bold mt-0.5">{sim.finalStanding} / 12</div>
        </div>
      </div>
    </div>
  );
};
