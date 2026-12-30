import React, { useCallback, useEffect, useState } from "react";
import { Pause, Play, RefreshCw, StepForward } from "lucide-react";
import { useVisualDisplay } from "../VisualRegistry";

type Cell = 0 | 1 | 2; // 0 = empty, 1 = Amber resident, 2 = Teal resident

interface LastMove {
  from: number;
  to: number;
  group: 1 | 2;
}

const GRID_SIZE = 12;

function createRandomGrid(size: number, seedOffset = 11): Cell[] {
  const cells: Cell[] = [];
  for (let i = 0; i < size * size; i++) {
    const r = Math.sin((i + 1) * 12.9898 + seedOffset * 78.233 + 1.23) * 43758.5453;
    const frac = r - Math.floor(r);
    if (frac < 0.15) cells.push(0);
    else if (frac < 0.575) cells.push(1);
    else cells.push(2);
  }
  return cells;
}

function getNeighborStats(grid: Cell[], idx: number, size: number) {
  const me = grid[idx];
  const row = Math.floor(idx / size);
  const col = idx % size;
  let total = 0;
  let same = 0;
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = row + dr;
      const nc = col + dc;
      if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
        const val = grid[nr * size + nc];
        if (val !== 0) {
          total++;
          if (val === me) same++;
        }
      }
    }
  }
  return { total, same, ratio: total === 0 ? 1 : same / total };
}

function isNeighborOf(idx: number, centerIdx: number | null, size: number): boolean {
  if (centerIdx === null || idx === centerIdx) return false;
  const r1 = Math.floor(idx / size);
  const c1 = idx % size;
  const r2 = Math.floor(centerIdx / size);
  const c2 = centerIdx % size;
  return Math.abs(r1 - r2) <= 1 && Math.abs(c1 - c2) <= 1;
}

function computeStats(grid: Cell[], size: number, minSame: number, maxSame = 1.01) {
  let occupied = 0;
  let unhappy = 0;
  let similaritySum = 0;

  for (let i = 0; i < grid.length; i++) {
    if (grid[i] === 0) continue;
    occupied++;
    const { total, ratio } = getNeighborStats(grid, i, size);
    similaritySum += ratio;
    if (total > 0 && (ratio < minSame || ratio > maxSame)) {
      unhappy++;
    }
  }

  return {
    sameGroupPct: occupied > 0 ? Math.round((similaritySum / occupied) * 100) : 50,
    unhappyCount: unhappy,
    happyPct: occupied > 0 ? Math.round(((occupied - unhappy) / occupied) * 100) : 100,
  };
}

function stepSchelling(
  grid: Cell[],
  size: number,
  minSame: number,
  maxMoves = 3,
  maxSame = 1.01
): { next: Cell[]; lastMove: LastMove | null } {
  const next = [...grid];
  const emptyIndices: number[] = [];
  const unhappyIndices: number[] = [];

  for (let i = 0; i < next.length; i++) {
    if (next[i] === 0) {
      emptyIndices.push(i);
    } else {
      const { total, ratio } = getNeighborStats(next, i, size);
      if (total > 0 && (ratio < minSame || ratio > maxSame)) {
        unhappyIndices.push(i);
      }
    }
  }

  if (unhappyIndices.length === 0 || emptyIndices.length === 0) {
    return { next, lastMove: null };
  }

  let lastMove: LastMove | null = null;
  const moves = Math.min(maxMoves, unhappyIndices.length);

  for (let m = 0; m < moves; m++) {
    const pickIdx = Math.floor(Math.random() * unhappyIndices.length);
    const agentPos = unhappyIndices.splice(pickIdx, 1)[0];
    const agentType = next[agentPos];
    if (agentType === 0) continue;
    const currentRatio = getNeighborStats(next, agentPos, size).ratio;

    let bestEmptyIdx = -1;
    let bestScore = -1;
    const sampleCount = Math.min(emptyIndices.length, 16);
    for (let attempt = 0; attempt < sampleCount; attempt++) {
      const idxInEmpty = Math.floor(Math.random() * emptyIndices.length);
      const pos = emptyIndices[idxInEmpty];
      next[agentPos] = 0;
      next[pos] = agentType;
      const { total, ratio } = getNeighborStats(next, pos, size);
      next[pos] = 0;
      next[agentPos] = agentType;

      const satisfies = total === 0 || (ratio >= minSame && ratio <= maxSame);
      if (satisfies) {
        bestEmptyIdx = idxInEmpty;
        break;
      }
      const distNow = currentRatio < minSame ? minSame - currentRatio : currentRatio - maxSame;
      const distCand = ratio < minSame ? minSame - ratio : ratio > maxSame ? ratio - maxSame : 0;
      const improvement = distNow - distCand;
      if (improvement > 0 && improvement > bestScore) {
        bestScore = improvement;
        bestEmptyIdx = idxInEmpty;
      }
    }

    if (bestEmptyIdx === -1) continue;
    const dest = emptyIndices[bestEmptyIdx];
    next[dest] = agentType;
    next[agentPos] = 0;
    emptyIndices[bestEmptyIdx] = agentPos;
    lastMove = { from: agentPos, to: dest, group: agentType };
  }

  return { next, lastMove };
}

/**
 * 1. HOOK VISUAL: Single atomic state (zero StrictMode double-step!) + off-screen pause + compact Atlas mode.
 */
export const SchellingHookVisual: React.FC = () => {
  const { compact, isVisible } = useVisualDisplay();
  const threshold = 0.36;

  const [sim, setSim] = useState<{ grid: Cell[]; phase: number; lastMoved: number | null }>(() => ({
    grid: createRandomGrid(10, 7),
    phase: 0,
    lastMoved: null,
  }));

  useEffect(() => {
    if (!isVisible) return;
    const timer = setInterval(() => {
      setSim((prev) => {
        if (prev.phase >= 44) {
          return { grid: createRandomGrid(10, 7), phase: 0, lastMoved: null };
        }
        if (prev.phase >= 5 && prev.phase <= 36) {
          const res = stepSchelling(prev.grid, 10, threshold, 3);
          return { grid: res.next, phase: prev.phase + 1, lastMoved: res.lastMove?.to ?? null };
        }
        return { ...prev, phase: prev.phase + 1 };
      });
    }, 240);
    return () => clearInterval(timer);
  }, [isVisible]);

  const stats = computeStats(sim.grid, 10, threshold);
  const statusTag =
    sim.phase < 5
      ? "START: MIXED"
      : stats.unhappyCount === 0 || sim.phase > 36
      ? "ENCLAVES LOCKED"
      : `${stats.unhappyCount} MOVING`;

  return (
    <div className={`w-full h-full flex flex-col justify-between select-none ${compact ? "p-2.5 gap-1.5" : "p-3.5 sm:p-4 gap-2"}`}>
      <div className="flex items-center justify-between gap-2 font-mono text-[10px] sm:text-[10.5px]">
        <span className="text-white/75">WANT ≥ 36% SAME</span>
        <span className={stats.sameGroupPct >= 70 ? "text-symposium-coral font-bold" : "text-symposium-teal font-bold"}>
          ACTUAL: {stats.sameGroupPct}%
        </span>
      </div>

      {!compact && (
        <div className="flex items-center justify-center gap-3 text-[9.5px] font-mono text-white/60">
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-[2px] bg-symposium-amber inline-block" /> Group A</span>
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-[2px] bg-symposium-teal inline-block" /> Group B</span>
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-[2px] bg-white/10 border border-white/20 inline-block" /> Empty</span>
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-3 rounded-[2px] bg-symposium-amber inline-flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0C0B1A]" />
            </span>{" "}
            Unhappy
          </span>
        </div>
      )}

      <div className="flex-1 min-h-0 flex items-center justify-center">
        <div className="grid grid-cols-10 gap-1 aspect-square h-full max-h-[195px] w-auto">
          {sim.grid.map((cell, i) => {
            const { total, ratio } = cell !== 0 ? getNeighborStats(sim.grid, i, 10) : { total: 0, ratio: 1 };
            const isUnhappy = cell !== 0 && total > 0 && ratio < threshold;
            const isJustMoved = i === sim.lastMoved;
            return (
              <div
                key={i}
                className="aspect-square rounded-[3px] flex items-center justify-center transition-colors duration-200"
                style={{
                  background:
                    cell === 1 ? "#E9A16B" : cell === 2 ? "#44CFCB" : "rgba(255,255,255,0.05)",
                  boxShadow: isJustMoved ? "0 0 0 1.5px #FFFFFF" : undefined,
                }}
              >
                {isUnhappy && <span className="w-1.5 h-1.5 rounded-full bg-[#0C0B1A]/90" />}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between text-[10px] font-mono text-white/55">
        <span>50% = Mixed</span>
        <span className="text-symposium-amber">{statusTag}</span>
      </div>
    </div>
  );
};

/**
 * 2. MAIN BEAT 1 — Interactive Schelling City Lab
 * - Atomic state (zero StrictMode side-effect bugs).
 * - `Step 1` auto-resets if city already converged so it NEVER acts as a dead button!
 * - Visualizes BOTH `movedFrom` (dashed outline) & `movedTo` (white ring) + 3×3 hover spotlight!
 */
export const SchellingInteractiveLab: React.FC = () => {
  const [threshold, setThreshold] = useState<number>(0.35);
  const [seedIndex, setSeedIndex] = useState<number>(11);
  const [running, setRunning] = useState<boolean>(true);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [sim, setSim] = useState<{ grid: Cell[]; lastMove: LastMove | null }>(() => ({
    grid: createRandomGrid(GRID_SIZE, 11),
    lastMove: null,
  }));

  const applyThreshold = useCallback(
    (nextThreshold: number) => {
      setThreshold(nextThreshold);
      setSim({ grid: createRandomGrid(GRID_SIZE, seedIndex), lastMove: null });
      setRunning(true);
    },
    [seedIndex]
  );

  const handleNewCity = () => {
    const nextSeed = seedIndex + 1;
    setSeedIndex(nextSeed);
    setSim({ grid: createRandomGrid(GRID_SIZE, nextSeed), lastMove: null });
    setRunning(true);
  };

  const handleStepOnce = () => {
    setRunning(false);
    setSim((prev) => {
      const currentStats = computeStats(prev.grid, GRID_SIZE, threshold);
      const baseGrid =
        currentStats.unhappyCount === 0
          ? createRandomGrid(GRID_SIZE, seedIndex)
          : prev.grid;
      const res = stepSchelling(baseGrid, GRID_SIZE, threshold, 1);
      return { grid: res.next, lastMove: res.lastMove };
    });
  };

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setSim((prev) => {
        const res = stepSchelling(prev.grid, GRID_SIZE, threshold, 3);
        return { grid: res.next, lastMove: res.lastMove ?? prev.lastMove };
      });
    }, 210);
    return () => clearInterval(timer);
  }, [running, threshold]);

  const stats = computeStats(sim.grid, GRID_SIZE, threshold);
  const enclaveMeterPct = Math.max(0, Math.min(100, ((stats.sameGroupPct - 50) / 50) * 100));

  const formatRC = (idx: number) => `(${Math.floor(idx / GRID_SIZE) + 1},${(idx % GRID_SIZE) + 1})`;

  const inspectLine = (() => {
    if (hoveredIdx !== null) {
      const cell = sim.grid[hoveredIdx];
      if (cell === 0) return `Tile ${formatRC(hoveredIdx)}: Vacant home available for unhappy residents`;
      const { total, same, ratio } = getNeighborStats(sim.grid, hoveredIdx, GRID_SIZE);
      const pct = Math.round(ratio * 100);
      const ok = total === 0 || ratio >= threshold;
      return `Tile ${formatRC(hoveredIdx)} [${cell === 1 ? "Amber" : "Teal"}]: ${same}/${total} match (${pct}%) ${
        ok ? "≥" : "<"
      } ${Math.round(threshold * 100)}% → ${ok ? "HAPPY ✓" : "UNHAPPY (moves!)"}`;
    }
    if (sim.lastMove) {
      return `Moved ${sim.lastMove.group === 1 ? "Amber" : "Teal"} ${formatRC(sim.lastMove.from)} → ${formatRC(sim.lastMove.to)} · Hover any tile to inspect its 8 neighbors`;
    }
    return `Rule: move if < ${Math.round(threshold * 100)}% of your 8 neighbors match · Hover any tile`;
  })();

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 select-none gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-mono text-xs">
          <span className="text-white/55">RULE: </span>
          <span className="text-symposium-teal font-bold">Want ≥ {Math.round(threshold * 100)}% same</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/10 hover:bg-white/20 text-[10.5px] font-mono text-white transition-colors"
          >
            {running ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            {running ? "Pause" : "Play"}
          </button>
          <button
            onClick={handleStepOnce}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/10 hover:bg-white/20 text-[10.5px] font-mono text-symposium-amber transition-colors"
            title="Step 1 resident move (auto-restarts from mixed city if settled)"
          >
            <StepForward className="w-3 h-3" /> Step 1
          </button>
          <button
            onClick={handleNewCity}
            className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white/80 transition-colors"
            title="Generate new starting mix"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono text-white/60">
        <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-[2px] bg-symposium-amber inline-block" /> Amber</span>
        <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-[2px] bg-symposium-teal inline-block" /> Teal</span>
        <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-[2px] bg-white/10 border border-white/20 inline-block" /> Vacant</span>
        <span className="inline-flex items-center gap-1">
          <span className="w-3 h-3 rounded-[2px] bg-symposium-amber inline-flex items-center justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0C0B1A]" />
          </span>{" "}
          Dot = Unhappy
        </span>
      </div>

      {/* Grid + Telemetry */}
      <div className="flex flex-col sm:flex-row items-center gap-4 flex-1 min-h-0">
        <div
          className="grid grid-cols-12 gap-1 aspect-square w-[184px] h-[184px] shrink-0"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          {sim.grid.map((cell, idx) => {
            const { total, ratio } = cell !== 0 ? getNeighborStats(sim.grid, idx, GRID_SIZE) : { total: 0, ratio: 1 };
            const isUnhappy = cell !== 0 && total > 0 && ratio < threshold;
            const isHovered = idx === hoveredIdx;
            const isHoverNeighbor = isNeighborOf(idx, hoveredIdx, GRID_SIZE);
            const isDimmed = hoveredIdx !== null && !isHovered && !isHoverNeighbor;
            const isMovedTo = sim.lastMove?.to === idx;
            const isMovedFrom = sim.lastMove?.from === idx;

            return (
              <button
                key={idx}
                type="button"
                onMouseEnter={() => setHoveredIdx(idx)}
                onClick={() => setHoveredIdx(idx)}
                className="rounded-[3px] flex items-center justify-center transition-all duration-150 focus:outline-none"
                style={{
                  background:
                    cell === 1 ? "#E9A16B" : cell === 2 ? "#44CFCB" : "rgba(255,255,255,0.06)",
                  opacity: isDimmed ? 0.48 : 1,
                  boxShadow: isHovered
                    ? "0 0 0 2px #FFFFFF"
                    : isHoverNeighbor
                    ? "0 0 0 1px rgba(255,255,255,0.6)"
                    : isMovedTo
                    ? "0 0 0 2px #FFFFFF"
                    : undefined,
                  outline: isMovedFrom ? "1.5px dashed rgba(255,255,255,0.75)" : undefined,
                  outlineOffset: isMovedFrom ? "-1.5px" : undefined,
                }}
              >
                {isUnhappy && <span className="w-1.5 h-1.5 rounded-full bg-[#0C0B1A]/90" />}
              </button>
            );
          })}
        </div>

        <div className="flex-1 w-full space-y-2.5 font-mono">
          <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
            <div className="text-[9.5px] text-white/55">AVG SAME-GROUP NEIGHBORS</div>
            <div className="flex items-baseline justify-between">
              <span
                className={`text-2xl font-bold ${
                  stats.sameGroupPct >= 72
                    ? "text-symposium-coral"
                    : stats.sameGroupPct >= 60
                    ? "text-symposium-amber"
                    : "text-symposium-teal"
                }`}
              >
                {stats.sameGroupPct}%
              </span>
              <span className="text-[10px] text-white/55">
                {stats.sameGroupPct <= 57 ? "Mixed" : stats.sameGroupPct < 72 ? "Clustering" : "Enclaves"}
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-200"
                style={{
                  width: `${enclaveMeterPct}%`,
                  background: stats.sameGroupPct >= 72 ? "#F97B5C" : stats.sameGroupPct >= 60 ? "#E9A16B" : "#44CFCB",
                }}
              />
            </div>
            <div className="flex justify-between text-[9px] text-white/45">
              <span>50% Mixed</span>
              <span>100% Enclaves</span>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between text-xs">
            <span className="text-white/55 text-[10px]">UNHAPPY NOW</span>
            <span className="font-bold text-white">
              {stats.unhappyCount} <span className="text-white/45 font-normal">({stats.happyPct}% happy)</span>
            </span>
          </div>
        </div>
      </div>

      {/* Live Tile / Move Narrator */}
      <div className="rounded-lg px-2.5 py-1.5 bg-white/[0.04] border border-white/[0.08] font-mono text-[10px] text-white/80 truncate">
        {inspectLine}
      </div>

      <div className="space-y-1.5">
        <input
          type="range"
          min={0.15}
          max={0.65}
          step={0.05}
          value={threshold}
          onChange={(e) => applyThreshold(parseFloat(e.target.value))}
          aria-label="Minimum same-group neighbor preference"
          className="symposium-slider w-full"
        />
        <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10px] font-mono">
          <div className="flex gap-1.5">
            {[
              { label: "25% Mixed", val: 0.25 },
              { label: "35% Cliff ★", val: 0.35 },
              { label: "55% Strict", val: 0.55 },
            ].map((p) => (
              <button
                key={p.label}
                onClick={() => applyThreshold(p.val)}
                className={`px-2 py-0.5 rounded border transition-colors ${
                  Math.abs(threshold - p.val) < 0.02
                    ? "bg-symposium-teal/20 border-symposium-teal text-symposium-teal font-bold"
                    : "bg-white/5 border-white/10 text-white/60 hover:text-white"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <span className="text-white/45">Resets from same mixed city</span>
        </div>
      </div>
    </div>
  );
};

/**
 * 3. MAIN BEAT 2 — Schelling Phase-Transition S-Curve (step=1 so user can land directly on 33% + Y-axis title!)
 */
const SCHELLING_CURVE_POINTS = [
  { pref: 0, seg: 50 },
  { pref: 15, seg: 51 },
  { pref: 25, seg: 54 },
  { pref: 30, seg: 63 },
  { pref: 33, seg: 75 },
  { pref: 35, seg: 81 },
  { pref: 40, seg: 87 },
  { pref: 50, seg: 94 },
  { pref: 60, seg: 97 },
];

export const SchellingPhaseCurve: React.FC = () => {
  const [selectedPref, setSelectedPref] = useState<number>(33);

  const interpSeg = (p: number) => {
    for (let i = 0; i < SCHELLING_CURVE_POINTS.length - 1; i++) {
      const a = SCHELLING_CURVE_POINTS[i];
      const b = SCHELLING_CURVE_POINTS[i + 1];
      if (p >= a.pref && p <= b.pref) {
        const t = (p - a.pref) / (b.pref - a.pref);
        return Math.round(a.seg + t * (b.seg - a.seg));
      }
    }
    return 97;
  };

  const activeSeg = interpSeg(selectedPref);
  const gap = activeSeg - Math.max(50, selectedPref);

  const W = 324;
  const H = 178;
  const padL = 48;
  const padR = 14;
  const padT = 18;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const toX = (p: number) => padL + (p / 60) * plotW;
  const toY = (s: number) => padT + (1 - (s - 50) / 50) * plotH;

  const curveD = SCHELLING_CURVE_POINTS.map(
    (pt, i) => `${i === 0 ? "M" : "L"} ${toX(pt.pref).toFixed(1)} ${toY(pt.seg).toFixed(1)}`
  ).join(" ");

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 sm:p-5 select-none gap-2">
      <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
        <span className="text-white/75">THE 33% PHASE-TRANSITION CLIFF</span>
        <span className="text-symposium-coral font-bold">
          Want {selectedPref}% → City {activeSeg}%
        </span>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full flex-1">
        {/* Rotated Y-axis label */}
        <text
          x="10"
          y={padT + plotH / 2}
          textAnchor="middle"
          fill="rgba(255,255,255,0.45)"
          fontSize="7.5"
          fontFamily="JetBrains Mono"
          transform={`rotate(-90 10 ${padT + plotH / 2})`}
        >
          SAME-GROUP % ↑
        </text>

        <rect
          x={toX(30)}
          y={padT}
          width={toX(38) - toX(30)}
          height={plotH}
          fill="rgba(249,123,92,0.13)"
        />
        <text x={toX(34)} y={padT + 11} textAnchor="middle" fill="#F97B5C" fontSize="8" fontFamily="JetBrains Mono" fontWeight="700">
          CLIFF
        </text>

        {[50, 65, 80, 100].map((v) => (
          <g key={v}>
            <line x1={padL} y1={toY(v)} x2={W - padR} y2={toY(v)} stroke="rgba(255,255,255,0.09)" />
            <text x={padL - 5} y={toY(v) + 3} textAnchor="end" fill={v === 50 ? "#44CFCB" : "rgba(255,255,255,0.5)"} fontSize="8" fontFamily="JetBrains Mono">
              {v}%
            </text>
          </g>
        ))}

        <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="rgba(255,255,255,0.25)" />
        {[0, 20, 33, 50, 60].map((p) => (
          <text key={p} x={toX(p)} y={H - padB + 12} textAnchor="middle" fill={p === 33 ? "#E9A16B" : "rgba(255,255,255,0.45)"} fontSize="8" fontFamily="JetBrains Mono">
            {p}%
          </text>
        ))}
        <text x={padL + plotW / 2} y={H - 3} textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="8" fontFamily="JetBrains Mono">
          INDIVIDUAL PREFERENCE (MIN SAME NEIGHBORS) →
        </text>

        <path
          d={`M ${toX(0)} ${toY(50)} L ${toX(50)} ${toY(50)} L ${toX(60)} ${toY(60)}`}
          fill="none"
          stroke="rgba(255,255,255,0.3)"
          strokeDasharray="4 4"
        />
        <text x={toX(58)} y={toY(62)} textAnchor="end" fill="rgba(255,255,255,0.45)" fontSize="7.5" fontFamily="JetBrains Mono">
          If outcome = intent
        </text>

        <path d={curveD} fill="none" stroke="#F97B5C" strokeWidth="2.8" />

        <line
          x1={toX(selectedPref)}
          y1={toY(Math.max(50, selectedPref))}
          x2={toX(selectedPref)}
          y2={toY(activeSeg)}
          stroke="#E9A16B"
          strokeWidth="1.6"
          strokeDasharray="3 2"
        />
        <circle cx={toX(selectedPref)} cy={toY(activeSeg)} r="5.5" fill="#F97B5C" stroke="#FFFFFF" strokeWidth="1.6" />
      </svg>

      <div className="space-y-1.5">
        <input
          type="range"
          min={15}
          max={60}
          step={1}
          value={selectedPref}
          onChange={(e) => setSelectedPref(parseInt(e.target.value, 10))}
          aria-label="Scrub individual tolerance preference"
          className="symposium-slider w-full"
        />
        <div className="text-[10.5px] font-mono text-center text-white/70">
          At <strong className="text-symposium-amber">{selectedPref}% preference</strong>, the city settles at{" "}
          <strong className="text-symposium-coral">{activeSeg}% same-group</strong>{" "}
          {gap > 10 ? `(+${gap} pts beyond anyone's intent!)` : "(stays mixed ✓)"}
        </div>
      </div>
    </div>
  );
};

/**
 * 4. MAIN BEAT 3 — Switching Friction vs Sorting Speed
 */
export const SchellingFrictionVisual: React.FC = () => {
  const lanes = [
    {
      title: "Physical Cities",
      cost: "High friction (moving house)",
      speed: "Years – Decades",
      pct: 28,
      color: "#44CFCB",
    },
    {
      title: "Workplaces & Clubs",
      cost: "Medium friction (switching jobs)",
      speed: "Months",
      pct: 58,
      color: "#E9A16B",
    },
    {
      title: "Algorithmic Feeds",
      cost: "Zero friction (1 thumb swipe)",
      speed: "Minutes – Hours",
      pct: 96,
      color: "#F97B5C",
    },
  ];

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 sm:p-5 select-none gap-3">
      <div className="text-[11px] font-mono uppercase tracking-wider text-white/70">
        SAME 35% PREFERENCE • LOWER FRICTION = FASTER ENCLAVES
      </div>

      <div className="space-y-3.5 my-auto">
        {lanes.map((lane) => (
          <div key={lane.title} className="rounded-xl p-3 bg-white/[0.04] border border-white/10 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-white font-semibold">{lane.title}</span>
              <span style={{ color: lane.color }} className="font-bold">
                {lane.speed}
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full rounded-full" style={{ width: `${lane.pct}%`, background: lane.color }} />
            </div>
            <div className="text-[10px] font-mono text-white/55">{lane.cost}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * 5. FULL SECTION 1 — Interactive 3×3 Domino Neighborhood Rule Inspector (Responsive Mobile Stack!)
 */
export const SchellingDominoInspector: React.FC = () => {
  const INITIAL_3X3: Cell[] = [1, 2, 2, 1, 1, 2, 0, 2, 1];
  const [cells, setCells] = useState<Cell[]>(INITIAL_3X3);
  const [dominoTriggered, setDominoTriggered] = useState(false);

  const cycleNeighbor = (idx: number) => {
    if (idx === 4) return;
    setDominoTriggered(false);
    setCells((prev) => {
      const next = [...prev];
      next[idx] = ((next[idx] + 1) % 3) as Cell;
      return next;
    });
  };

  const triggerOneExit = () => {
    setCells([0, 2, 2, 1, 1, 2, 0, 2, 1]);
    setDominoTriggered(true);
  };

  const reset = () => {
    setCells(INITIAL_3X3);
    setDominoTriggered(false);
  };

  const neighbors = cells.filter((_, i) => i !== 4 && cells[i] !== 0);
  const same = neighbors.filter((c) => c === 1).length;
  const total = neighbors.length;
  const pct = total === 0 ? 100 : Math.round((same / total) * 100);
  const happy = total === 0 || pct >= 35;

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 sm:p-5 select-none gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-mono">
        <span className="text-white/75">3×3 DOMINO RULE (THRESHOLD: 35%)</span>
        <span className={happy ? "text-symposium-emerald font-bold" : "text-symposium-coral font-bold"}>
          {same}/{total} match = {pct}% {happy ? "→ HAPPY ✓" : "→ MOVES OUT!"}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-5 flex-1">
        <div className="grid grid-cols-3 gap-2 w-40 h-40 shrink-0">
          {cells.map((c, idx) => {
            const isCenter = idx === 4;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => cycleNeighbor(idx)}
                className={`rounded-lg flex flex-col items-center justify-center font-mono text-[10px] font-bold transition-all ${
                  isCenter ? "cursor-default ring-2 ring-white" : "cursor-pointer hover:scale-105"
                }`}
                style={{
                  background:
                    c === 1 ? "#E9A16B" : c === 2 ? "#44CFCB" : "rgba(255,255,255,0.06)",
                  color: c === 0 ? "rgba(255,255,255,0.45)" : "#0C0B1A",
                  border:
                    isCenter && !happy
                      ? "2px solid #F97B5C"
                      : c === 0
                      ? "1px dashed rgba(255,255,255,0.28)"
                      : "none",
                }}
              >
                {isCenter ? (happy ? "YOU ✓" : "YOU !") : c === 0 ? "Empty" : c === 1 ? "Same" : "Other"}
              </button>
            );
          })}
        </div>

        <div className="flex-1 space-y-2 text-xs text-white/75 text-center sm:text-left">
          <p className="leading-relaxed">
            {dominoTriggered
              ? "Just ONE Amber neighbor moved away—dropping YOU from 43% to 33% (< 35%). Now YOU leave too, tipping the next block!"
              : "Click any outer square to change neighbors, or click below to watch ONE exit tip YOU past 35%."}
          </p>
          <div className="flex flex-wrap justify-center sm:justify-start gap-2 pt-1">
            <button
              onClick={triggerOneExit}
              className="px-3 py-1.5 rounded-lg bg-symposium-coral/20 border border-symposium-coral/50 text-symposium-coral font-mono text-[10.5px] font-semibold hover:bg-symposium-coral/30"
            >
              Simulate 1 Exit →
            </button>
            <button
              onClick={reset}
              className="px-3 py-1.5 rounded-lg bg-white/10 text-white/80 font-mono text-[10.5px] hover:bg-white/15"
            >
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * 6. FULL SECTION 2 — Live Enclave Dissolution Anti-Sorting Lab
 * Does NOT reset the grid when toggling Prefer Mix ON—lets you watch ~80% enclaves actively crack open and dissolve!
 */
export const SchellingDiversityLab: React.FC = () => {
  const [preferMix, setPreferMix] = useState<boolean>(false);
  const [grid, setGrid] = useState<Cell[]>(() => createRandomGrid(10, 19));

  const maxSame = preferMix ? 0.72 : 1.01;

  useEffect(() => {
    const timer = setInterval(() => {
      setGrid((prev) => stepSchelling(prev, 10, 0.35, 3, maxSame).next);
    }, 220);
    return () => clearInterval(timer);
  }, [maxSame]);

  const stats = computeStats(grid, 10, 0.35, maxSame);

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 sm:p-5 select-none gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-mono">
        <span className="text-white/75">ANTI-SORTING EXPERIMENT</span>
        <div className="flex items-center gap-2">
          <span className={preferMix ? "text-symposium-emerald font-bold" : "text-symposium-coral font-bold"}>
            Same: {stats.sameGroupPct}%
          </span>
          <button
            onClick={() => setGrid(createRandomGrid(10, Math.floor(Math.random() * 500)))}
            className="p-1 rounded bg-white/10 hover:bg-white/20 text-white/80"
            title="Reset city"
          >
            <RefreshCw className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Micro-legend showing BOTH lonely and echo-chamber unhappiness matching exact grid tiles */}
      <div className="flex flex-wrap items-center gap-3 text-[9.5px] font-mono text-white/60">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-[2px] bg-symposium-amber inline-flex items-center justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0C0B1A]" />
          </span>
          Lonely (&lt;35% same)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-[2px] bg-symposium-teal inline-flex items-center justify-center">
            <span className="w-2 h-2 rounded-full border-[1.5px] border-white" />
          </span>
          Echo chamber (&gt;72% same)
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4 flex-1">
        <div className="grid grid-cols-10 gap-1 w-40 h-40 shrink-0">
          {grid.map((cell, i) => {
            const { total, ratio } = cell !== 0 ? getNeighborStats(grid, i, 10) : { total: 0, ratio: 1 };
            const isLonely = cell !== 0 && total > 0 && ratio < 0.35;
            const isEcho = preferMix && cell !== 0 && total > 0 && ratio > 0.72;
            return (
              <div
                key={i}
                className="rounded-[2.5px] flex items-center justify-center transition-colors duration-200"
                style={{
                  background:
                    cell === 1 ? "#E9A16B" : cell === 2 ? "#44CFCB" : "rgba(255,255,255,0.06)",
                }}
              >
                {isLonely && <span className="w-1.5 h-1.5 rounded-full bg-[#0C0B1A]/90" />}
                {isEcho && (
                  <span className="w-2 h-2 rounded-full border-[1.5px] border-white ring-1 ring-[#0C0B1A]/75" />
                )}
              </div>
            );
          })}
        </div>

        <div className="flex-1 space-y-2.5 text-xs text-center sm:text-left">
          <p className="text-white/75 leading-relaxed">
            {preferMix
              ? "Watch the hollow white rings inside the solid enclaves! Those residents dislike >72% homogeneity and move out—actively dissolving the islands into a mix."
              : "Under comfort-only (<35% same), enclaves lock at ~80%. Toggle below WITHOUT resetting to watch solid enclaves break back apart live!"}
          </p>
          <button
            onClick={() => setPreferMix((p) => !p)}
            className={`w-full py-2 px-3 rounded-lg font-mono text-[11px] font-bold border transition-all ${
              preferMix
                ? "bg-symposium-emerald/20 border-symposium-emerald text-symposium-emerald"
                : "bg-symposium-amber/20 border-symposium-amber text-symposium-amber hover:bg-symposium-amber/30"
            }`}
          >
            {preferMix ? "✓ Prefer Mix ON (Dissolving Enclaves)" : "Turn ON 'Prefer Mix' (Watch Enclaves Dissolve)"}
          </button>
        </div>
      </div>
    </div>
  );
};
