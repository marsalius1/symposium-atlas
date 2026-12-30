import React, { useEffect, useMemo, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";

/**
 * Seeded PRNG so animations & simulations are deterministic per seed and reproducible.
 */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * HOOK VISUAL: Live 60fps Canvas comparing the soaring Ensemble Average (+5%/flip)
 * against 55 parallel universes collapsing toward zero on the +50% / -40% coin flip.
 */
export const ErgodicityHookVisual: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [readout, setReadout] = useState({ step: 0, ensemble: 100, median: 100 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const STEPS = 54;
    const UNIVERSES = 56;
    const rng = mulberry32(1337);

    // Precompute paths (starting at 100, +50% heads, -40% tails)
    const paths: number[][] = [];
    for (let u = 0; u < UNIVERSES; u++) {
      const p = [100];
      let w = 100;
      for (let s = 1; s <= STEPS; s++) {
        w *= rng() < 0.5 ? 1.5 : 0.6;
        p.push(w);
      }
      paths.push(p);
    }

    // Hero individual path (representative typical player)
    const heroPath = [100];
    {
      let w = 100;
      for (let s = 1; s <= STEPS; s++) {
        // Balanced coin flips with slight natural noise
        w *= s % 2 === 0 ? 1.5 : 0.6;
        heroPath.push(w);
      }
    }

    // Theoretical ensemble mean: 100 * 1.05^t
    const ensemblePath = Array.from({ length: STEPS + 1 }, (_, s) => 100 * Math.pow(1.05, s));

    let frame = 0;
    let rafId = 0;

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const W = rect.width;
      const H = rect.height;
      ctx.clearRect(0, 0, W, H);

      // Cycle smoothly over ~7 seconds (hold at end for 1.8s)
      const cycleFrames = 420;
      const f = frame % cycleFrames;
      const progress = Math.min(1, f / 300);
      const currentStep = Math.max(1, Math.floor(progress * STEPS));

      const padL = 16;
      const padR = 16;
      const padT = 18;
      const padB = 22;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;

      // Use log scale so both exponential growth (+5%/step) and exponential decay (-5.1%/step) are razor clear!
      const minLog = Math.log10(0.8);
      const maxLog = Math.log10(2500);
      const toX = (s: number) => padL + (s / STEPS) * plotW;
      const toY = (val: number) => {
        const clamped = Math.max(0.8, Math.min(2500, val));
        const norm = (Math.log10(clamped) - minLog) / (maxLog - minLog);
        return padT + (1 - norm) * plotH;
      };

      // Subtle $100 baseline
      const y100 = toY(100);
      ctx.strokeStyle = "rgba(255,255,255,0.13)";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(padL, y100);
      ctx.lineTo(W - padR, y100);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "rgba(255,255,255,0.4)";
      ctx.font = "10px JetBrains Mono, monospace";
      ctx.fillText("START $100", padL + 2, y100 - 5);

      // Draw faint parallel universes
      ctx.lineWidth = 1;
      for (let u = 0; u < UNIVERSES; u++) {
        const path = paths[u];
        const finalVal = path[currentStep];
        ctx.strokeStyle =
          finalVal > 100
            ? "rgba(68, 207, 203, 0.16)"
            : "rgba(167, 139, 250, 0.11)";
        ctx.beginPath();
        for (let s = 0; s <= currentStep; s++) {
          const x = toX(s);
          const y = toY(path[s]);
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Draw Ensemble Average (Amber-Gold soaring upward)
      ctx.save();
      ctx.strokeStyle = "#E9A16B";
      ctx.lineWidth = 2.6;
      ctx.shadowColor = "rgba(233,161,107,0.65)";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      for (let s = 0; s <= currentStep; s++) {
        const x = toX(s);
        const y = toY(ensemblePath[s]);
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // Draw Typical Player / Median (Coral sinking relentlessly)
      ctx.save();
      ctx.strokeStyle = "#F97B5C";
      ctx.lineWidth = 2.8;
      ctx.shadowColor = "rgba(249,123,92,0.65)";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      for (let s = 0; s <= currentStep; s++) {
        const x = toX(s);
        const y = toY(heroPath[s]);
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // Endpoint dots
      const ex = toX(currentStep);
      const ey = toY(ensemblePath[currentStep]);
      const hy = toY(heroPath[currentStep]);

      ctx.fillStyle = "#E9A16B";
      ctx.beginPath();
      ctx.arc(ex, ey, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#F97B5C";
      ctx.beginPath();
      ctx.arc(ex, hy, 4.5, 0, Math.PI * 2);
      ctx.fill();

      if (frame % 6 === 0) {
        setReadout({
          step: currentStep,
          ensemble: ensemblePath[currentStep],
          median: heroPath[currentStep],
        });
      }

      frame += 1;
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="relative w-full h-full flex flex-col justify-between p-3.5 select-none">
      <div className="flex items-center justify-between text-[10px] font-mono">
        <span className="text-white/55">FLIP #{readout.step} OF 54 (LOG SCALE)</span>
        <span className="text-symposium-amber">EV: +5.0% / FLIP</span>
      </div>
      <canvas ref={canvasRef} className="w-full flex-1 min-h-[145px]" />
      <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[11px]">
        <div className="rounded-md px-2.5 py-1.5 bg-symposium-amber/10 border border-symposium-amber/30 flex items-center justify-between">
          <span className="text-white/70">Ensemble Avg</span>
          <span className="text-symposium-amber font-bold">${Math.round(readout.ensemble).toLocaleString()}</span>
        </div>
        <div className="rounded-md px-2.5 py-1.5 bg-symposium-coral/10 border border-symposium-coral/35 flex items-center justify-between">
          <span className="text-white/70">Your Timeline</span>
          <span className="text-symposium-coral font-bold">${readout.median.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
};

/**
 * INTERACTIVE KELLY CRITERION & ERGODICITY LAB:
 * Drag the bet fraction slider from 0% to 100% on the exact same +50% / -40% coin flip.
 * Watch 60 simulated parallel lives flip from certain ruin (f=100%) to exponential compounding (f=25% Kelly optimum)!
 */
export const KellyCriterionLab: React.FC = () => {
  const [betFraction, setBetFraction] = useState<number>(1.0); // Start at 100% so user sees ruin, then slides to 25%!
  const [seed, setSeed] = useState<number>(42);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const STEPS = 60;
  const UNIVERSES = 60;

  // Exact analytical math for p=0.5, win +50%*f, lose -40%*f
  const winMult = 1 + 0.5 * betFraction;
  const lossMult = 1 - 0.4 * betFraction;
  const ensembleRate = 0.5 * winMult + 0.5 * lossMult - 1; // +0.05 * f
  const timeGrowthRate = Math.sqrt(winMult * lossMult) - 1; // Geometric mean per flip!
  const expectedFinalMedian = 100 * Math.pow(1 + timeGrowthRate, STEPS);

  // Pre-generate coin flip matrix so dragging slider smoothly morphs the EXACT same coin flips!
  const flipMatrix = useMemo(() => {
    const rng = mulberry32(seed);
    return Array.from({ length: UNIVERSES }, () =>
      Array.from({ length: STEPS }, () => (rng() < 0.5 ? 1 : 0))
    );
  }, [seed]);

  const stats = useMemo(() => {
    let winners = 0;
    const finals: number[] = [];
    for (let u = 0; u < UNIVERSES; u++) {
      let w = 100;
      for (let s = 0; s < STEPS; s++) {
        w *= flipMatrix[u][s] === 1 ? winMult : lossMult;
      }
      finals.push(w);
      if (w > 100) winners++;
    }
    finals.sort((a, b) => a - b);
    return {
      pctProfitable: Math.round((winners / UNIVERSES) * 100),
      medianFinal: finals[Math.floor(finals.length / 2)],
    };
  }, [flipMatrix, winMult, lossMult]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const W = rect.width;
    const H = rect.height;
    ctx.clearRect(0, 0, W, H);

    const padL = 12;
    const padR = 12;
    const padT = 14;
    const padB = 14;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const minLog = Math.log10(1);
    const maxLog = Math.log10(2500);
    const toX = (s: number) => padL + (s / STEPS) * plotW;
    const toY = (v: number) => {
      const clamped = Math.max(1, Math.min(2500, v));
      const norm = (Math.log10(clamped) - minLog) / (maxLog - minLog);
      return padT + (1 - norm) * plotH;
    };

    // Baseline $100
    const y100 = toY(100);
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(padL, y100);
    ctx.lineTo(W - padR, y100);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw all 60 trajectories
    for (let u = 0; u < UNIVERSES; u++) {
      let w = 100;
      const pts: [number, number][] = [[toX(0), toY(w)]];
      for (let s = 0; s < STEPS; s++) {
        w *= flipMatrix[u][s] === 1 ? winMult : lossMult;
        pts.push([toX(s + 1), toY(w)]);
      }
      ctx.strokeStyle =
        w >= 100 ? "rgba(52, 211, 153, 0.22)" : "rgba(249, 123, 92, 0.16)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();
    }

    // Draw theoretical median curve (Time Average)
    const isGrowing = timeGrowthRate > 0.0005;
    const isFlat = Math.abs(timeGrowthRate) <= 0.0005;
    ctx.save();
    ctx.strokeStyle = isGrowing ? "#34D399" : isFlat ? "#E9A16B" : "#F97B5C";
    ctx.lineWidth = 2.8;
    ctx.shadowColor = isGrowing ? "rgba(52,211,153,0.6)" : "rgba(249,123,92,0.5)";
    ctx.shadowBlur = 8;
    ctx.beginPath();
    for (let s = 0; s <= STEPS; s++) {
      const val = 100 * Math.pow(1 + timeGrowthRate, s);
      const x = toX(s);
      const y = toY(val);
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    // Draw ensemble average curve
    ctx.strokeStyle = "rgba(233,161,107,0.75)";
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    for (let s = 0; s <= STEPS; s++) {
      const val = 100 * Math.pow(1 + ensembleRate, s);
      const x = toX(s);
      const y = toY(val);
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }, [flipMatrix, winMult, lossMult, timeGrowthRate, ensembleRate]);

  const regimeBadge =
    betFraction === 0
      ? { text: "NO EXPOSURE", color: "text-white/60" }
      : Math.abs(betFraction - 0.25) <= 0.05
      ? { text: "★ KELLY OPTIMUM (+0.62%/FLIP)", color: "text-symposium-emerald" }
      : betFraction < 0.5
      ? { text: "COMPOUNDING ZONE", color: "text-symposium-teal" }
      : Math.abs(betFraction - 0.5) <= 0.03
      ? { text: "BREAK-EVEN CLIFF (0% MEDIAN)", color: "text-symposium-amber" }
      : { text: "OVER-BETTING → GUARANTEED DECAY", color: "text-symposium-coral" };

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 select-none">
      <div className="flex items-center justify-between gap-2 mb-1">
        <div className="text-[11px] font-mono">
          <span className="text-white/55">STAKE: </span>
          <span className="text-white font-bold">{Math.round(betFraction * 100)}% of wealth</span>
        </div>
        <button
          onClick={() => setSeed((s) => s + 1)}
          className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-white/80 transition-colors"
          title="Re-roll 60 universes"
        >
          <RefreshCw className="w-3 h-3" /> Re-roll
        </button>
      </div>

      <div className={`text-[11px] font-mono font-semibold mb-1 ${regimeBadge.color}`}>
        {regimeBadge.text}
      </div>

      <canvas ref={canvasRef} className="w-full flex-1 min-h-[125px]" />

      {/* Slider + Quick Presets */}
      <div className="space-y-2 pt-2">
        <div className="flex items-center gap-2">
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={betFraction}
            onChange={(e) => setBetFraction(parseFloat(e.target.value))}
            aria-label="Fraction of bankroll wagered per flip"
            className="symposium-slider flex-1"
          />
        </div>
        <div className="flex items-center justify-between gap-1.5 text-[10px] font-mono">
          {[
            { label: "25% Kelly ★", val: 0.25 },
            { label: "50% Cliff", val: 0.5 },
            { label: "100% All-In", val: 1.0 },
          ].map((preset) => (
            <button
              key={preset.label}
              onClick={() => setBetFraction(preset.val)}
              className={`px-2 py-1 rounded border transition-colors ${
                Math.abs(betFraction - preset.val) < 0.02
                  ? "bg-symposium-teal/20 border-symposium-teal text-symposium-teal"
                  : "bg-white/5 border-white/10 text-white/60 hover:text-white"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-1.5 pt-1 text-center font-mono text-[10px]">
          <div className="rounded bg-white/5 py-1 px-1">
            <span className="text-white/45 block">TIME RATE</span>
            <span className={timeGrowthRate >= 0 ? "text-symposium-emerald font-bold" : "text-symposium-coral font-bold"}>
              {(timeGrowthRate * 100).toFixed(2)}%
            </span>
          </div>
          <div className="rounded bg-white/5 py-1 px-1">
            <span className="text-white/45 block">MEDIAN @ 60</span>
            <span className="text-white font-bold">${expectedFinalMedian.toFixed(0)}</span>
          </div>
          <div className="rounded bg-white/5 py-1 px-1">
            <span className="text-white/45 block">SURVIVORS &gt;$100</span>
            <span className="text-symposium-teal font-bold">{stats.pctProfitable}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export const AbsorbingBarrierVisual: React.FC = () => {
  return (
    <div className="w-full h-full flex flex-col justify-between p-4 select-none">
      <div className="text-[11px] font-mono text-white/65">MULTIPLICATIVE RUIN: ONE ZERO ERASES EVERYTHING</div>
      <svg viewBox="0 0 280 135" className="w-full flex-1">
        {/* Danger floor */}
        <rect x="16" y="102" width="248" height="22" rx="4" fill="rgba(249,123,92,0.16)" stroke="rgba(249,123,92,0.45)" />
        <text x="140" y="116" textAnchor="middle" fill="#F97B5C" fontSize="8.5" fontFamily="JetBrains Mono" fontWeight="600">
          ABSORBING BARRIER ($0 / RUIN — NO RESPAWN)
        </text>
        {/* Additive vs Multiplicative path */}
        <path
          d="M 24 72 L 62 56 L 100 44 L 138 30 L 176 22 L 204 102 L 260 102"
          fill="none"
          stroke="#F97B5C"
          strokeWidth="2.4"
        />
        <circle cx="204" cy="102" r="5" fill="#F97B5C" />
        <text x="195" y="92" textAnchor="end" fill="#F97B5C" fontSize="8" fontFamily="JetBrains Mono">× 0 = GAME OVER</text>

        <path
          d="M 24 72 L 62 66 L 100 60 L 138 54 L 176 47 L 214 38 L 256 26"
          fill="none"
          stroke="#34D399"
          strokeWidth="2.4"
          strokeDasharray="5 3"
        />
        <text x="252" y="19" textAnchor="end" fill="#34D399" fontSize="8" fontFamily="JetBrains Mono">SURVIVAL-SIZED BETS</text>
      </svg>
      <div className="text-[10px] font-mono text-white/55 text-center">
        1.5 × 1.5 × 1.5 × 1.5 × 0 = 0
      </div>
    </div>
  );
};
