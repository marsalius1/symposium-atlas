import React, { useCallback, useEffect, useState } from "react";
import { Pause, Play, RefreshCw } from "lucide-react";

type Cell = 0 | 1 | 2; // 0 = empty, 1 = Amber group, 2 = Teal group

const GRID_SIZE = 12;

function createRandomGrid(size: number, seedOffset = 0): Cell[] {
  const cells: Cell[] = [];
  for (let i = 0; i < size * size; i++) {
    const r = Math.sin(i * 12.9898 + seedOffset * 78.233 + 1.23) * 43758.5453;
    const frac = r - Math.floor(r);
    if (frac < 0.14) cells.push(0);
    else if (frac < 0.57) cells.push(1);
    else cells.push(2);
  }
  return cells;
}

function getNeighbors(grid: Cell[], idx: number, size: number): Cell[] {
  const row = Math.floor(idx / size);
  const col = idx % size;
  const res: Cell[] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = row + dr;
      const nc = col + dc;
      if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
        const val = grid[nr * size + nc];
        if (val !== 0) res.push(val);
      }
    }
  }
  return res;
}

function computeStats(grid: Cell[], size: number, threshold: number) {
  let occupied = 0;
  let unhappy = 0;
  let similaritySum = 0;

  for (let i = 0; i < grid.length; i++) {
    const me = grid[i];
    if (me === 0) continue;
    occupied++;
    const neighbors = getNeighbors(grid, i, size);
    if (neighbors.length === 0) {
      similaritySum += 1;
      continue;
    }
    const same = neighbors.filter((n) => n === me).length;
    const ratio = same / neighbors.length;
    similaritySum += ratio;
    if (ratio < threshold) unhappy++;
  }

  return {
    segregationPct: occupied > 0 ? Math.round((similaritySum / occupied) * 100) : 50,
    unhappyCount: unhappy,
    happyPct: occupied > 0 ? Math.round(((occupied - unhappy) / occupied) * 100) : 100,
  };
}

function stepSchelling(grid: Cell[], size: number, threshold: number): Cell[] {
  const next = [...grid];
  const emptyIndices: number[] = [];
  const unhappyIndices: number[] = [];

  for (let i = 0; i < next.length; i++) {
    if (next[i] === 0) {
      emptyIndices.push(i);
    } else {
      const neighbors = getNeighbors(next, i, size);
      if (neighbors.length > 0) {
        const same = neighbors.filter((n) => n === next[i]).length;
        if (same / neighbors.length < threshold) {
          unhappyIndices.push(i);
        }
      }
    }
  }

  if (unhappyIndices.length === 0 || emptyIndices.length === 0) return next;

  // Move up to 10 unhappy agents per tick for organic animation
  const moves = Math.min(10, unhappyIndices.length);
  for (let m = 0; m < moves; m++) {
    const pickIdx = Math.floor(Math.random() * unhappyIndices.length);
    const agentPos = unhappyIndices.splice(pickIdx, 1)[0];
    const agentType = next[agentPos];

    // Pick a random empty spot (preferring one that makes the agent happier)
    let bestEmptyIdx = Math.floor(Math.random() * emptyIndices.length);
    for (let attempt = 0; attempt < 5; attempt++) {
      const candidateEmptyPos = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
      const neighbors = getNeighbors(next, candidateEmptyPos, size);
      if (neighbors.length === 0) continue;
      const same = neighbors.filter((n) => n === agentType).length;
      if (same / neighbors.length >= threshold) {
        bestEmptyIdx = emptyIndices.indexOf(candidateEmptyPos);
        break;
      }
    }

    const dest = emptyIndices[bestEmptyIdx];
    next[dest] = agentType;
    next[agentPos] = 0;
    emptyIndices[bestEmptyIdx] = agentPos;
  }

  return next;
}

/**
 * HOOK VISUAL: Auto-running Schelling city at 35% tolerance — starts integrated, crystallizes into enclaves!
 */
export const SchellingHookVisual: React.FC = () => {
  const [grid, setGrid] = useState<Cell[]>(() => createRandomGrid(10, 7));
  const [ticks, setTicks] = useState(0);
  const threshold = 0.36;

  useEffect(() => {
    const timer = setInterval(() => {
      setTicks((t) => {
        if (t >= 26) {
          setGrid(createRandomGrid(10, Math.floor(Math.random() * 1000)));
          return 0;
        }
        setGrid((g) => stepSchelling(g, 10, threshold));
        return t + 1;
      });
    }, 260);
    return () => clearInterval(timer);
  }, []);

  const stats = computeStats(grid, 10, threshold);

  return (
    <div className="w-full h-full flex flex-col justify-between p-3.5 select-none">
      <div className="flex items-center justify-between font-mono text-[10px]">
        <span className="text-white/60">DESIRED SAME-GROUP: 36%</span>
        <span className="text-symposium-amber font-bold">RESULT: {stats.segregationPct}% SEGREGATED</span>
      </div>

      <div className="grid grid-cols-10 gap-1 my-2 flex-1 place-content-center max-w-[195px] mx-auto w-full aspect-square">
        {grid.map((cell, i) => (
          <div
            key={i}
            className="aspect-square rounded-[3px] transition-colors duration-200"
            style={{
              background:
                cell === 1
                  ? "#E9A16B"
                  : cell === 2
                  ? "#44CFCB"
                  : "rgba(255,255,255,0.04)",
              opacity: cell === 0 ? 0.5 : 0.92,
            }}
          />
        ))}
      </div>

      <div className="text-[10px] font-mono text-center text-white/55">
        Tick {ticks} • Everyone is happy in a 64% diverse neighborhood—yet enclaves emerge
      </div>
    </div>
  );
};

/**
 * INTERACTIVE SCHELLING PHASE-TRANSITION LAB:
 * Drag tolerance slider (15% -> 75%) and watch the city cross the ~33% phase transition cliff!
 */
export const SchellingInteractiveLab: React.FC = () => {
  const [threshold, setThreshold] = useState<number>(0.35);
  const [grid, setGrid] = useState<Cell[]>(() => createRandomGrid(GRID_SIZE, 11));
  const [running, setRunning] = useState<boolean>(true);

  const resetCity = useCallback(() => {
    setGrid(createRandomGrid(GRID_SIZE, Math.floor(Math.random() * 10000)));
    setRunning(true);
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setGrid((prev) => {
        const next = stepSchelling(prev, GRID_SIZE, threshold);
        return next;
      });
    }, 180);
    return () => clearInterval(timer);
  }, [running, threshold]);

  const stats = computeStats(grid, GRID_SIZE, threshold);

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 select-none">
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="font-mono text-[10px]">
          <span className="text-white/55">MIN SAME NEIGHBORS: </span>
          <span className="text-symposium-teal font-bold">{Math.round(threshold * 100)}%</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setRunning((r) => !r)}
            className="p-1.5 rounded bg-white/10 hover:bg-white/20 text-white transition-colors"
            title={running ? "Pause" : "Play"}
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={resetCity}
            className="p-1.5 rounded bg-white/10 hover:bg-white/20 text-white transition-colors"
            title="Shuffle city"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-4 flex-1 min-h-0">
        <div className="grid grid-cols-12 gap-1 aspect-square h-[148px] w-[148px] mx-auto shrink-0">
          {grid.map((cell, idx) => (
            <div
              key={idx}
              className="rounded-[2.5px] transition-colors duration-150"
              style={{
                background:
                  cell === 1
                    ? "#E9A16B"
                    : cell === 2
                    ? "#44CFCB"
                    : "rgba(255,255,255,0.05)",
              }}
            />
          ))}
        </div>

        <div className="flex-1 space-y-2 font-mono text-[11px]">
          <div className="p-2 rounded-lg bg-white/5 border border-white/10">
            <div className="text-[9px] text-white/50">ACTUAL SEGREGATION</div>
            <div
              className={`text-lg font-bold ${
                stats.segregationPct >= 72
                  ? "text-symposium-coral"
                  : stats.segregationPct >= 58
                  ? "text-symposium-amber"
                  : "text-symposium-teal"
              }`}
            >
              {stats.segregationPct}%
            </div>
          </div>
          <div className="p-2 rounded-lg bg-white/5 border border-white/10">
            <div className="text-[9px] text-white/50">RESIDENTS SATISFIED</div>
            <div className="text-sm font-bold text-white">{stats.happyPct}%</div>
          </div>
        </div>
      </div>

      <div className="pt-2 space-y-1">
        <input
          type="range"
          min={0.15}
          max={0.75}
          step={0.05}
          value={threshold}
          onChange={(e) => {
            setThreshold(parseFloat(e.target.value));
            setRunning(true);
          }}
          aria-label="Similarity preference threshold"
          className="symposium-slider w-full"
        />
        <div className="flex justify-between text-[9.5px] font-mono text-white/50">
          <span>15% Integrated</span>
          <span className="text-symposium-amber">33% Tipping Cliff</span>
          <span>75% Frozen</span>
        </div>
      </div>
    </div>
  );
};
