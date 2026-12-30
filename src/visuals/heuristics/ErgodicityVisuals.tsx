import React, { useEffect, useMemo, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import { useVisualDisplay } from "../VisualRegistry";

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

function formatDollar(v: number): string {
  if (v >= 10000) return `$${(v / 1000).toFixed(0)}k`;
  if (v >= 1000) return `$${(v / 1000).toFixed(1)}k`;
  if (v >= 10) return `$${Math.round(v)}`;
  if (v >= 0.1) return `$${v.toFixed(2)}`;
  return `<$0.10`;
}

/**
 * Helper: Draws a crisp pill-backed canvas callout label so text never clashes with gridlines or curves.
 */
function drawCanvasPillLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  align: CanvasTextAlign,
  color: string
) {
  ctx.font = "bold 9.5px JetBrains Mono, monospace";
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  const metrics = ctx.measureText(text);
  const padX = 5;
  const w = metrics.width + padX * 2;
  const h = 14;
  const left = align === "right" ? x - w : align === "center" ? x - w / 2 : x;

  ctx.fillStyle = "rgba(9, 9, 22, 0.85)";
  ctx.fillRect(left, y - h / 2, w, h);
  ctx.fillStyle = color;
  ctx.fillText(text, align === "right" ? x - padX : align === "center" ? x : x + padX, y);
}

/**
 * Ensures vertical non-overlap among labeled callouts (minimum 16px separation within [minY, maxY]).
 */
function resolveLabelYs(items: { id: string; y: number }[], minY: number, maxY: number, minGap = 16) {
  const sorted = [...items]
    .map((it) => ({ ...it, y: Math.max(minY, Math.min(maxY, it.y)) }))
    .sort((a, b) => a.y - b.y);

  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i].y - sorted[i - 1].y < minGap) {
      sorted[i].y = sorted[i - 1].y + minGap;
    }
  }
  // Push back upward if bottom overflowed
  if (sorted.length > 0 && sorted[sorted.length - 1].y > maxY) {
    sorted[sorted.length - 1].y = maxY;
    for (let i = sorted.length - 2; i >= 0; i--) {
      if (sorted[i + 1].y - sorted[i].y < minGap) {
        sorted[i].y = Math.max(minY, sorted[i + 1].y - minGap);
      }
    }
  }
  const map: Record<string, number> = {};
  sorted.forEach((s) => {
    map[s.id] = s.y;
  });
  return map;
}

/**
 * 1. HOOK VISUAL: Labeled Log-Scale Canvas showing 56 parallel lives on +50% / -40%.
 * - Pauses when off-screen via VisualContext (`isVisible`), preserving `frameRef`.
 * - Adapts cleanly in Atlas `compact` mode.
 * - Zero X-axis clipping, zero Y-axis overlap, pill-backed non-overlapping callouts.
 */
export const ErgodicityHookVisual: React.FC = () => {
  const { compact, isVisible } = useVisualDisplay();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameRef = useRef<number>(0);
  const [readout, setReadout] = useState({ step: 1, ensemble: 105, median: 95, pctBelow: 50 });

  const simData = useMemo(() => {
    const STEPS = 50;
    const UNIVERSES = 56;
    const rng = mulberry32(2026);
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
    let outlierIdx = 0;
    let bestEnd = 0;
    paths.forEach((p, idx) => {
      if (p[STEPS] > bestEnd) {
        bestEnd = p[STEPS];
        outlierIdx = idx;
      }
    });
    const ensemblePath = Array.from({ length: STEPS + 1 }, (_, s) => 100 * Math.pow(1.05, s));
    const medianPath = Array.from({ length: STEPS + 1 }, (_, s) => 100 * Math.pow(Math.sqrt(0.9), s));
    return { STEPS, UNIVERSES, paths, outlierIdx, ensemblePath, medianPath };
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { STEPS, UNIVERSES, paths, outlierIdx, ensemblePath, medianPath } = simData;
    let rafId = 0;

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) {
        rafId = requestAnimationFrame(draw);
        return;
      }
      if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const W = rect.width;
      const H = rect.height;
      ctx.clearRect(0, 0, W, H);

      const cycleFrames = 430;
      const f = frameRef.current % cycleFrames;
      const progress = Math.min(1, f / 300);
      const currentStep = Math.max(1, Math.floor(progress * STEPS));

      const padL = 40;
      const padR = 10;
      const padT = 12;
      const padB = 20;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;

      const minLog = Math.log10(1);
      const maxLog = Math.log10(10000);
      const toX = (s: number) => padL + (s / STEPS) * plotW;
      const toY = (val: number) => {
        const clamped = Math.max(1, Math.min(10000, val));
        const norm = (Math.log10(clamped) - minLog) / (maxLog - minLog);
        return padT + (1 - norm) * plotH;
      };

      // Y-Axis Gridlines (skip intermediate labels on very compact Atlas heights)
      const ticks =
        H < 130
          ? [
              { val: 10000, label: "$10k" },
              { val: 100, label: "$100" },
              { val: 1, label: "$1" },
            ]
          : [
              { val: 10000, label: "$10k" },
              { val: 1000, label: "$1k" },
              { val: 100, label: "$100" },
              { val: 10, label: "$10" },
              { val: 1, label: "$1" },
            ];
      ctx.font = "9.5px JetBrains Mono, monospace";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (const tk of ticks) {
        const y = toY(tk.val);
        ctx.strokeStyle = tk.val === 100 ? "rgba(255,255,255,0.28)" : "rgba(255,255,255,0.08)";
        ctx.setLineDash(tk.val === 100 ? [4, 4] : []);
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(W - padR, y);
        ctx.stroke();
        ctx.fillStyle = tk.val === 100 ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.45)";
        ctx.fillText(tk.label, padL - 5, y);
      }
      ctx.setLineDash([]);

      // X-axis ticks (strictly edge-aligned so "50 flips" NEVER clips off right!)
      ctx.textBaseline = "top";
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.textAlign = "left";
      ctx.fillText("0", toX(0), H - padB + 5);
      ctx.textAlign = "center";
      ctx.fillText("25", toX(25), H - padB + 5);
      ctx.textAlign = "right";
      ctx.fillText("50 flips", toX(50), H - padB + 5);

      // Parallel universes
      ctx.lineWidth = 1;
      for (let u = 0; u < UNIVERSES; u++) {
        if (u === outlierIdx) continue;
        const path = paths[u];
        ctx.strokeStyle =
          path[currentStep] > 100 ? "rgba(68, 207, 203, 0.17)" : "rgba(167, 139, 250, 0.12)";
        ctx.beginPath();
        for (let s = 0; s <= currentStep; s++) {
          const x = toX(s);
          const y = toY(path[s]);
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Highlighted #1 lucky outlier
      const outPath = paths[outlierIdx];
      ctx.save();
      ctx.strokeStyle = "rgba(68, 207, 203, 0.78)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      for (let s = 0; s <= currentStep; s++) {
        const x = toX(s);
        const y = toY(outPath[s]);
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // Ensemble Average (Gold soaring)
      ctx.save();
      ctx.strokeStyle = "#E9A16B";
      ctx.lineWidth = 2.6;
      ctx.shadowColor = "rgba(233,161,107,0.55)";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      for (let s = 0; s <= currentStep; s++) {
        const x = toX(s);
        const y = toY(ensemblePath[s]);
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // Typical Player Median (Coral sinking smoothly)
      ctx.save();
      ctx.strokeStyle = "#F97B5C";
      ctx.lineWidth = 2.8;
      ctx.shadowColor = "rgba(249,123,92,0.55)";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      for (let s = 0; s <= currentStep; s++) {
        const x = toX(s);
        const y = toY(medianPath[s]);
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // Endpoint dots
      const ex = toX(currentStep);
      const ey = toY(ensemblePath[currentStep]);
      const my = toY(medianPath[currentStep]);
      const oy = toY(outPath[currentStep]);

      ctx.fillStyle = "#E9A16B";
      ctx.beginPath();
      ctx.arc(ex, ey, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#F97B5C";
      ctx.beginPath();
      ctx.arc(ex, my, 4, 0, Math.PI * 2);
      ctx.fill();

      // Non-overlapping pill-backed callouts (suppressed only on ultra-cramped compact heights)
      if (!compact && H >= 130 && currentStep >= 10) {
        const flipLeft = ex < padL + plotW * 0.54;
        const align: CanvasTextAlign = flipLeft ? "left" : "right";
        const lx = flipLeft ? ex + 8 : Math.min(ex - 6, W - padR - 2);

        const ys = resolveLabelYs(
          [
            { id: "out", y: oy - 6 },
            { id: "avg", y: ey },
            { id: "med", y: my + 8 },
          ],
          padT + 8,
          H - padB - 10,
          17
        );

        drawCanvasPillLabel(ctx, "1 lucky outlier ↑", lx, ys.out, align, "#44CFCB");
        drawCanvasPillLabel(ctx, `Group avg: ${formatDollar(ensemblePath[currentStep])}`, lx, ys.avg, align, "#E9A16B");
        drawCanvasPillLabel(ctx, `Typical: ${formatDollar(medianPath[currentStep])}`, lx, ys.med, align, "#F97B5C");
      }

      if (frameRef.current % 6 === 0) {
        const belowCount = paths.filter((p) => p[currentStep] < 100).length;
        setReadout({
          step: currentStep,
          ensemble: ensemblePath[currentStep],
          median: medianPath[currentStep],
          pctBelow: Math.round((belowCount / UNIVERSES) * 100),
        });
      }

      frameRef.current += 1;
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [simData, isVisible, compact]);

  return (
    <div className={`w-full h-full flex flex-col justify-between select-none ${compact ? "p-2.5 gap-1" : "p-3.5 sm:p-4 gap-1.5"}`}>
      <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[10.5px] font-mono">
        <span className="text-white/75 truncate">56 LIVES · FLIP #{readout.step}/50</span>
        <span className="text-symposium-coral font-semibold shrink-0">{readout.pctBelow}% losing</span>
      </div>

      <canvas ref={canvasRef} className="w-full flex-1 min-h-0" />

      <div className="space-y-1">
        <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px] sm:text-[10.5px]">
          <div className="rounded-md px-2 py-1 bg-symposium-amber/10 border border-symposium-amber/30 flex items-center justify-between">
            <span className="text-white/70">Group Avg</span>
            <span className="text-symposium-amber font-bold">{formatDollar(readout.ensemble)}</span>
          </div>
          <div className="rounded-md px-2 py-1 bg-symposium-coral/10 border border-symposium-coral/35 flex items-center justify-between">
            <span className="text-white/70">Typical</span>
            <span className="text-symposium-coral font-bold">{formatDollar(readout.median)}</span>
          </div>
        </div>
        {!compact && (
          <div className="text-[10px] font-mono text-center text-white/55">
            Why? 1 Head (+50%) + 1 Tail (−40%): $100 → $150 → <span className="text-symposium-coral font-semibold">$90 (−10%)</span>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * 2. MAIN BEAT 1 — INTERACTIVE KELLY CRITERION LAB (200 Flips + Labeled Log Scale + Live 1H+1T Strip)
 */
export const KellyCriterionLab: React.FC = () => {
  const [betFraction, setBetFraction] = useState<number>(1.0);
  const [seed, setSeed] = useState<number>(42);
  const [resizeTick, setResizeTick] = useState<number>(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const STEPS = 200;
  const UNIVERSES = 60;

  const winMult = 1 + 0.5 * betFraction;
  const lossMult = 1 - 0.4 * betFraction;
  const twoFlipResult = 100 * winMult * lossMult;
  const twoFlipDeltaPct = twoFlipResult - 100;
  const ensembleRate = 0.5 * winMult + 0.5 * lossMult - 1;
  const timeGrowthRate = Math.sqrt(winMult * lossMult) - 1;
  const expectedFinalMedian = 100 * Math.pow(1 + timeGrowthRate, STEPS);

  const flipMatrix = useMemo(() => {
    const rng = mulberry32(seed);
    return Array.from({ length: UNIVERSES }, () =>
      Array.from({ length: STEPS }, () => (rng() < 0.5 ? 1 : 0))
    );
  }, [seed]);

  const pctProfitable = useMemo(() => {
    let winners = 0;
    for (let u = 0; u < UNIVERSES; u++) {
      let w = 100;
      for (let s = 0; s < STEPS; s++) {
        w *= flipMatrix[u][s] === 1 ? winMult : lossMult;
      }
      if (w > 100) winners++;
    }
    return Math.round((winners / UNIVERSES) * 100);
  }, [flipMatrix, winMult, lossMult]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => setResizeTick((t) => t + 1));
    ro.observe(canvas);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const W = rect.width;
    const H = rect.height;
    ctx.clearRect(0, 0, W, H);

    const padL = 42;
    const padR = 10;
    const padT = 12;
    const padB = 22;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const minLog = Math.log10(0.1);
    const maxLog = Math.log10(10000);
    const toX = (s: number) => padL + (s / STEPS) * plotW;
    const toY = (v: number) => {
      const clamped = Math.max(0.1, Math.min(10000, v));
      const norm = (Math.log10(clamped) - minLog) / (maxLog - minLog);
      return padT + (1 - norm) * plotH;
    };

    const yTicks = [
      { val: 10000, label: "$10k" },
      { val: 1000, label: "$1k" },
      { val: 100, label: "$100" },
      { val: 10, label: "$10" },
      { val: 1, label: "$1" },
      { val: 0.1, label: "$0.1" },
    ];
    ctx.font = "9.5px JetBrains Mono, monospace";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (const tk of yTicks) {
      const y = toY(tk.val);
      ctx.strokeStyle = tk.val === 100 ? "rgba(255,255,255,0.28)" : "rgba(255,255,255,0.07)";
      ctx.setLineDash(tk.val === 100 ? [4, 4] : []);
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(W - padR, y);
      ctx.stroke();
      ctx.fillStyle = tk.val === 100 ? "#FFFFFF" : "rgba(255,255,255,0.45)";
      ctx.fillText(tk.label, padL - 6, y);
    }
    ctx.setLineDash([]);

    // X-axis ticks (edge-aligned so "200 flips" never clips!)
    ctx.textBaseline = "top";
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.textAlign = "left";
    ctx.fillText("0", toX(0), H - padB + 6);
    ctx.textAlign = "center";
    ctx.fillText("100", toX(100), H - padB + 6);
    ctx.textAlign = "right";
    ctx.fillText("200 flips", toX(200), H - padB + 6);

    // Parallel paths
    for (let u = 0; u < UNIVERSES; u++) {
      let w = 100;
      const pts: [number, number][] = [[toX(0), toY(w)]];
      for (let s = 0; s < STEPS; s++) {
        w *= flipMatrix[u][s] === 1 ? winMult : lossMult;
        pts.push([toX(s + 1), toY(w)]);
      }
      ctx.strokeStyle = w >= 100 ? "rgba(52, 211, 153, 0.22)" : "rgba(249, 123, 92, 0.16)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();
    }

    // Ensemble mean (dashed amber)
    ctx.strokeStyle = "rgba(233,161,107,0.85)";
    ctx.lineWidth = 1.7;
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

    // Typical Player / Median (solid glowing emerald/amber/coral)
    const isGrowing = timeGrowthRate > 0.0005;
    const isFlat = Math.abs(timeGrowthRate) <= 0.0005;
    const medColor = isGrowing ? "#34D399" : isFlat ? "#E9A16B" : "#F97B5C";
    ctx.save();
    ctx.strokeStyle = medColor;
    ctx.lineWidth = 2.8;
    ctx.shadowColor = isGrowing ? "rgba(52,211,153,0.55)" : "rgba(249,123,92,0.55)";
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

    // Properly spaced pill-backed end labels (with explicit textBaseline reset!)
    const ensEndY = toY(100 * Math.pow(1 + ensembleRate, STEPS));
    const medEndY = toY(expectedFinalMedian);
    const labelYs = resolveLabelYs(
      [
        { id: "ens", y: ensEndY - 8 },
        { id: "med", y: medEndY - 8 },
      ],
      padT + 9,
      H - padB - 10,
      18
    );
    drawCanvasPillLabel(ctx, "Group Avg (dashed)", W - padR - 2, labelYs.ens, "right", "#E9A16B");
    drawCanvasPillLabel(
      ctx,
      `Typical Player: ${formatDollar(expectedFinalMedian)}`,
      W - padR - 2,
      labelYs.med,
      "right",
      medColor
    );
  }, [flipMatrix, winMult, lossMult, timeGrowthRate, ensembleRate, expectedFinalMedian, resizeTick]);

  const regimeBadge =
    betFraction === 0
      ? { text: "NO BET (0% RISK, 0% GROWTH)", color: "text-white/65" }
      : Math.abs(betFraction - 0.25) <= 0.04
      ? { text: "★ KELLY OPTIMUM: +0.62% / FLIP", color: "text-symposium-emerald" }
      : betFraction < 0.5
      ? { text: "COMPOUNDING ZONE", color: "text-symposium-teal" }
      : Math.abs(betFraction - 0.5) <= 0.03
      ? { text: "BREAK-EVEN CLIFF (0% TYPICAL)", color: "text-symposium-amber" }
      : { text: "OVER-BETTING → DECAY", color: "text-symposium-coral" };

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 select-none gap-2">
      <div className="flex items-center justify-between gap-2">
        <div className="text-xs font-mono">
          <span className="text-white/55">STAKE PER FLIP: </span>
          <span className="text-white font-bold">{Math.round(betFraction * 100)}% of wealth</span>
        </div>
        <button
          onClick={() => setSeed((s) => s + 1)}
          className="inline-flex items-center gap-1 text-[10.5px] font-mono px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 text-white/85 transition-colors"
        >
          <RefreshCw className="w-3 h-3" /> New 60 Lives
        </button>
      </div>

      {/* Live 1-Head + 1-Tail Arithmetic Strip */}
      <div className="rounded-lg px-3 py-1.5 bg-white/[0.05] border border-white/10 font-mono text-[10.5px] flex flex-wrap items-center justify-between gap-1">
        <span className="text-white/75">
          1H + 1T: $100 × {Math.abs(winMult * 100 - Math.round(winMult * 100)) < 1e-6 ? winMult.toFixed(2) : winMult.toFixed(3)} ×{" "}
          {Math.abs(lossMult * 100 - Math.round(lossMult * 100)) < 1e-6 ? lossMult.toFixed(2) : lossMult.toFixed(3)} ={" "}
          <strong className={twoFlipDeltaPct >= 0 ? "text-symposium-emerald" : "text-symposium-coral"}>
            ${twoFlipResult.toFixed(2)} ({twoFlipDeltaPct >= 0 ? "+" : ""}
            {twoFlipDeltaPct.toFixed(2).replace(/\.00$/, ".0")}%)
          </strong>
        </span>
        <span className={`font-semibold ${regimeBadge.color}`}>{regimeBadge.text}</span>
      </div>

      <canvas ref={canvasRef} className="w-full flex-1 min-h-[155px]" />

      <div className="space-y-2">
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={betFraction}
          onChange={(e) => setBetFraction(parseFloat(e.target.value))}
          aria-label="Fraction of wealth staked per coin flip"
          className="symposium-slider w-full"
        />

        <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10.5px] font-mono">
          <span className="text-white/45">Try:</span>
          <div className="flex items-center gap-1.5">
            {[
              { label: "25% Kelly ★", val: 0.25 },
              { label: "50% Cliff", val: 0.5 },
              { label: "100% All-In", val: 1.0 },
            ].map((preset) => (
              <button
                key={preset.label}
                onClick={() => setBetFraction(preset.val)}
                className={`px-2.5 py-1 rounded-md border transition-colors ${
                  Math.abs(betFraction - preset.val) < 0.02
                    ? "bg-symposium-teal/20 border-symposium-teal text-symposium-teal font-bold"
                    : "bg-white/5 border-white/10 text-white/65 hover:text-white"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center font-mono text-[10.5px]">
          <div className="rounded-lg bg-white/5 border border-white/[0.08] py-1.5 px-1">
            <span className="text-white/50 block text-[9.5px]">TYPICAL / FLIP</span>
            <span className={timeGrowthRate >= 0 ? "text-symposium-emerald font-bold" : "text-symposium-coral font-bold"}>
              {timeGrowthRate >= 0 ? "+" : ""}
              {(timeGrowthRate * 100).toFixed(2)}%
            </span>
          </div>
          <div className="rounded-lg bg-white/5 border border-white/[0.08] py-1.5 px-1">
            <span className="text-white/50 block text-[9.5px]">MEDIAN @ 200</span>
            <span className="text-white font-bold">{formatDollar(expectedFinalMedian)}</span>
          </div>
          <div className="rounded-lg bg-white/5 border border-white/[0.08] py-1.5 px-1">
            <span className="text-white/50 block text-[9.5px]">PROFITABLE (&gt;$100)</span>
            <span className="text-symposium-teal font-bold">{pctProfitable}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * 3. MAIN BEAT 2 — Concrete 2-Flip / 4-Universe Proof + Mathematically Exact 100-Flip Log View
 */
export const ErgodicityFourUniversesVisual: React.FC = () => {
  const [view, setView] = useState<"two-flip" | "hundred">("two-flip");

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 sm:p-5 select-none gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-mono uppercase tracking-wider text-white/70">
          {view === "two-flip" ? "THE 2-FLIP PROOF (4 EQUAL UNIVERSES)" : "AFTER 100 FLIPS (EXACT LOG SCALE)"}
        </span>
        <div className="inline-flex shrink-0 rounded-full bg-white/[0.08] p-0.5 border border-white/10 text-[10px] font-mono">
          <button
            onClick={() => setView("two-flip")}
            className={`px-2.5 py-0.5 rounded-full transition-colors whitespace-nowrap ${
              view === "two-flip" ? "bg-symposium-teal text-symposium-obsidian font-bold" : "text-white/70"
            }`}
          >
            2 Flips
          </button>
          <button
            onClick={() => setView("hundred")}
            className={`px-2.5 py-0.5 rounded-full transition-colors whitespace-nowrap ${
              view === "hundred" ? "bg-symposium-amber text-symposium-obsidian font-bold" : "text-white/70"
            }`}
          >
            100 Flips
          </button>
        </div>
      </div>

      {view === "two-flip" ? (
        <div className="flex-1 flex flex-col justify-between gap-3">
          <svg viewBox="0 0 340 162" className="w-full flex-1">
            <rect x="6" y="64" width="54" height="34" rx="8" fill="rgba(255,255,255,0.08)" stroke="#FFFFFF" strokeOpacity="0.4" />
            <text x="33" y="79" textAnchor="middle" fill="rgba(255,255,255,0.55)" fontSize="8" fontFamily="JetBrains Mono">START</text>
            <text x="33" y="92" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontFamily="JetBrains Mono" fontWeight="700">$100</text>

            <path d="M 60 76 L 106 42" stroke="#34D399" strokeWidth="1.8" />
            <path d="M 60 86 L 106 120" stroke="#F97B5C" strokeWidth="1.8" />
            <text x="68" y="45" fill="#34D399" fontSize="8" fontFamily="JetBrains Mono">H +50%</text>
            <text x="62" y="128" fill="#F97B5C" fontSize="8" fontFamily="JetBrains Mono">T −40%</text>

            <rect x="108" y="25" width="58" height="32" rx="7" fill="rgba(52,211,153,0.12)" stroke="#34D399" strokeOpacity="0.6" />
            <text x="137" y="45" textAnchor="middle" fill="#34D399" fontSize="11" fontFamily="JetBrains Mono" fontWeight="700">$150</text>

            <rect x="108" y="105" width="58" height="32" rx="7" fill="rgba(249,123,92,0.12)" stroke="#F97B5C" strokeOpacity="0.6" />
            <text x="137" y="125" textAnchor="middle" fill="#F97B5C" fontSize="11" fontFamily="JetBrains Mono" fontWeight="700">$60</text>

            {[
              { fromY: 36, toY: 18, code: "HH", val: "$225", delta: "+125%", win: true },
              { fromY: 46, toY: 59, code: "HT", val: "$90", delta: "−10%", win: false },
              { fromY: 116, toY: 101, code: "TH", val: "$90", delta: "−10%", win: false },
              { fromY: 126, toY: 142, code: "TT", val: "$36", delta: "−64%", win: false },
            ].map((u) => (
              <g key={u.code}>
                <path d={`M 166 ${u.fromY} L 210 ${u.toY}`} stroke={u.win ? "#34D399" : "#F97B5C"} strokeOpacity="0.7" strokeWidth="1.6" />
                <rect
                  x="212"
                  y={u.toY - 14}
                  width="122"
                  height="28"
                  rx="7"
                  fill={u.win ? "rgba(52,211,153,0.16)" : "rgba(249,123,92,0.12)"}
                  stroke={u.win ? "#34D399" : "rgba(249,123,92,0.5)"}
                />
                <text x="224" y={u.toY + 3.5} fill="rgba(255,255,255,0.65)" fontSize="9" fontFamily="JetBrains Mono">{u.code}</text>
                <text x="270" y={u.toY + 4} textAnchor="middle" fill="#FFFFFF" fontSize="11" fontFamily="JetBrains Mono" fontWeight="700">{u.val}</text>
                <text x="326" y={u.toY + 3.5} textAnchor="end" fill={u.win ? "#34D399" : "#F97B5C"} fontSize="9" fontFamily="JetBrains Mono">{u.delta}</text>
              </g>
            ))}
          </svg>

          <div className="grid grid-cols-2 gap-2 font-mono text-[10.5px]">
            <div className="rounded-lg p-2 bg-symposium-amber/10 border border-symposium-amber/35">
              <span className="text-white/60 block text-[9.5px]">GROUP AVERAGE (4 PEOPLE)</span>
              <span className="text-symposium-amber font-bold">$110.25 (+10.3%)</span>
            </div>
            <div className="rounded-lg p-2 bg-symposium-coral/10 border border-symposium-coral/35">
              <span className="text-white/60 block text-[9.5px]">3 OF 4 INDIVIDUALS LOSE</span>
              <span className="text-symposium-coral font-bold">Median = $90 (−10%)</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-between gap-2">
          <div className="space-y-3 my-auto">
            {[
              { label: "1-in-25,000 Outlier (70+ Heads)", display: "$46.9M+", logPct: 100, color: "#34D399" },
              { label: "Ensemble Mean (All Players)", display: "$13,150", logPct: 59, color: "#E9A16B" },
              { label: "Starting Wealth", display: "$100", logPct: 35, color: "rgba(255,255,255,0.55)" },
              { label: "Median Player (Your Likely Reality)", display: "$0.52", logPct: 8, color: "#F97B5C" },
            ].map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex justify-between font-mono text-[11px] gap-2">
                  <span className="text-white/80 truncate">{row.label}</span>
                  <span style={{ color: row.color }} className="font-bold shrink-0">{row.display}</span>
                </div>
                <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${row.logPct}%`, background: row.color }} />
                </div>
              </div>
            ))}
          </div>
          <div className="text-[10px] font-mono text-center text-white/60 leading-snug">
            Log scale · 86% finish below $100 (Top 1% = $30.7k at 62+ heads), yet rare 70+ head outliers pull the mean to $13,150
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * 4. MAIN BEAT 3 — Absorbing Barriers (Zero Label Collisions, Exact 4-Step Ramp)
 */
export const AbsorbingBarrierVisual: React.FC = () => {
  return (
    <div className="w-full h-full flex flex-col justify-between p-4 sm:p-5 select-none">
      <div className="text-[11px] font-mono uppercase tracking-wider text-white/70">
        ABSORBING BARRIER: ONE ZERO ERASES EVERY PRIOR WIN
      </div>
      <svg viewBox="0 0 310 158" className="w-full flex-1">
        <line x1="36" y1="18" x2="36" y2="114" stroke="rgba(255,255,255,0.22)" />
        <line x1="36" y1="114" x2="294" y2="114" stroke="rgba(255,255,255,0.22)" />
        <text x="30" y="34" textAnchor="end" fill="rgba(255,255,255,0.45)" fontSize="8.5" fontFamily="JetBrains Mono">$500</text>
        <text x="30" y="81" textAnchor="end" fill="rgba(255,255,255,0.75)" fontSize="8.5" fontFamily="JetBrains Mono">$100</text>
        <text x="30" y="116" textAnchor="end" fill="#F97B5C" fontSize="8.5" fontFamily="JetBrains Mono">$0</text>

        <rect x="36" y="114" width="258" height="22" rx="4" fill="rgba(249,123,92,0.16)" stroke="rgba(249,123,92,0.45)" />
        <text x="165" y="128" textAnchor="middle" fill="#F97B5C" fontSize="8.5" fontFamily="JetBrains Mono" fontWeight="700">
          RUIN FLOOR ($0 — GAME OVER, NO RESPAWN)
        </text>

        {/* 4 clear rising wins (+50% x4 -> $506) followed by sudden ruin */}
        <path
          d="M 42 78 L 73 68 L 104 57 L 135 45 L 166 30 L 204 114 L 288 114"
          fill="none"
          stroke="#F97B5C"
          strokeWidth="2.5"
        />
        <circle cx="204" cy="114" r="5" fill="#F97B5C" />
        <text x="42" y="20" textAnchor="start" fill="#F97B5C" fontSize="8.5" fontFamily="JetBrains Mono" fontWeight="600">
          All-In (+50% ×4 → $506)
        </text>
        <text x="212" y="104" fill="#F97B5C" fontSize="8.5" fontFamily="JetBrains Mono" fontWeight="700">
          × 0 = $0
        </text>

        {/* Survival-sized steady path — completely clear of the red peak */}
        <path
          d="M 42 78 L 88 73 L 134 67 L 180 61 L 226 53 L 286 44"
          fill="none"
          stroke="#34D399"
          strokeWidth="2.5"
          strokeDasharray="5 3"
        />
        <text x="288" y="34" textAnchor="end" fill="#34D399" fontSize="8.5" fontFamily="JetBrains Mono" fontWeight="600">
          Insured / Sized Bets ↑
        </text>

        <text x="165" y="150" textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="8.5" fontFamily="JetBrains Mono">
          SEQUENTIAL ROUNDS →
        </text>
      </svg>
    </div>
  );
};

/**
 * 5. FULL SECTION 1 — Interactive Additive (Ergodic) vs. Multiplicative (Non-Ergodic) Toggle
 * Expanded viewBox with clean Y-ticks ($200/$100/$0), FLIPS → X-axis, zero label overlap!
 */
export const ErgodicityAdditiveVsMultVisual: React.FC = () => {
  const [mode, setMode] = useState<"additive" | "multiplicative">("multiplicative");
  const isAdd = mode === "additive";

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 sm:p-5 select-none gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[10.5px] font-mono text-white/65">COMPARE GAME RULES</span>
        <div className="inline-flex rounded-full bg-white/[0.08] p-0.5 border border-white/10 text-[10px] font-mono">
          <button
            onClick={() => setMode("additive")}
            className={`px-2.5 py-1 rounded-full transition-colors ${
              isAdd ? "bg-symposium-teal text-symposium-obsidian font-bold" : "text-white/70"
            }`}
          >
            Additive (+$50/−$40)
          </button>
          <button
            onClick={() => setMode("multiplicative")}
            className={`px-2.5 py-1 rounded-full transition-colors ${
              !isAdd ? "bg-symposium-coral text-symposium-obsidian font-bold" : "text-white/70"
            }`}
          >
            Multiplicative (+50%/−40%)
          </button>
        </div>
      </div>

      <div className="rounded-xl p-3 bg-white/[0.05] border border-white/10 font-mono text-xs space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-1">
          <span className="text-white/60">1 Head + 1 Tail from $100:</span>
          <span className={isAdd ? "text-symposium-emerald font-bold" : "text-symposium-coral font-bold"}>
            {isAdd ? "$100 + $50 − $40 = $110 (+10%)" : "$100 × 1.50 × 0.60 = $90 (−10%)"}
          </span>
        </div>
        <div className="text-[11px] text-white/70 leading-relaxed">
          {isAdd
            ? "Fixed-dollar steps never shrink your base—so Group Average and Your Timeline climb together."
            : "Percentage steps scale with wealth—so −40% after +50% cuts $60 (not $40), splitting Your Timeline from the Group Average."}
        </div>
      </div>

      <svg viewBox="0 0 300 128" className="w-full flex-1">
        {/* Axes & Y-ticks */}
        <line x1="34" y1="16" x2="34" y2="104" stroke="rgba(255,255,255,0.2)" />
        <line x1="34" y1="104" x2="288" y2="104" stroke="rgba(255,255,255,0.2)" />
        <line x1="34" y1="66" x2="288" y2="66" stroke="rgba(255,255,255,0.16)" strokeDasharray="3 3" />
        <text x="29" y="24" textAnchor="end" fill="rgba(255,255,255,0.45)" fontSize="8" fontFamily="JetBrains Mono">$200+</text>
        <text x="29" y="69" textAnchor="end" fill="rgba(255,255,255,0.75)" fontSize="8" fontFamily="JetBrains Mono">$100</text>
        <text x="29" y="106" textAnchor="end" fill="rgba(255,255,255,0.45)" fontSize="8" fontFamily="JetBrains Mono">$0</text>
        <text x="160" y="120" textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="8" fontFamily="JetBrains Mono">FLIPS OVER TIME →</text>

        {/* Group Average */}
        <path d="M 38 66 Q 150 48, 284 22" fill="none" stroke="#E9A16B" strokeWidth="2.4" strokeDasharray="5 3" />
        <text x="284" y="14" textAnchor="end" fill="#E9A16B" fontSize="8.5" fontFamily="JetBrains Mono" fontWeight="600">
          Group Avg ↑
        </text>

        {/* Personal Timeline */}
        <path
          d={isAdd ? "M 38 66 Q 150 52, 284 27" : "M 38 66 Q 128 92, 284 99"}
          fill="none"
          stroke={isAdd ? "#34D399" : "#F97B5C"}
          strokeWidth="2.8"
        />

        {/* Label placed cleanly in open negative space below $100 line and above coral curve */}
        <text
          x="284"
          y={isAdd ? 85 : 78}
          textAnchor="end"
          fill={isAdd ? "#34D399" : "#F97B5C"}
          fontSize="8"
          fontFamily="JetBrains Mono"
          fontWeight="700"
        >
          {isAdd ? "Your Timeline = Group Avg (ERGODIC ✓)" : "Your Timeline → $0 (NON-ERGODIC ✗)"}
        </text>
      </svg>
    </div>
  );
};

/**
 * 6. FULL SECTION 2 — Interactive Kelly Growth Parabola (Bet Fraction 0–100% vs Median Growth Rate)
 */
export const KellyParabolaVisual: React.FC = () => {
  const [f, setF] = useState<number>(0.25);

  const growthAt = (frac: number) => (Math.sqrt((1 + 0.5 * frac) * (1 - 0.4 * frac)) - 1) * 100;
  const gCurrent = growthAt(f);

  const padL = 40;
  const padR = 16;
  const padT = 18;
  const padB = 26;
  const W = 310;
  const H = 165;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const toX = (frac: number) => padL + frac * plotW;
  const toY = (gPct: number) => {
    const norm = (gPct - -6) / (1.2 - -6);
    return padT + (1 - norm) * plotH;
  };

  const pathD = Array.from({ length: 51 }, (_, i) => {
    const frac = i / 50;
    const x = toX(frac);
    const y = toY(growthAt(frac));
    return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");

  const yZero = toY(0);

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 sm:p-5 select-none gap-2">
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className="text-white/70">KELLY GROWTH CURVE</span>
        <span className={gCurrent >= 0 ? "text-symposium-emerald font-bold" : "text-symposium-coral font-bold"}>
          Stake {Math.round(f * 100)}% → {gCurrent >= 0 ? "+" : ""}
          {gCurrent.toFixed(2)}% / flip
        </span>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full flex-1">
        <rect x={padL} y={yZero} width={plotW} height={H - padB - yZero} fill="rgba(249,123,92,0.08)" />
        <line x1={padL} y1={yZero} x2={W - padR} y2={yZero} stroke="rgba(255,255,255,0.35)" strokeDasharray="4 3" />
        {[1, 0, -2, -5].map((tick) => (
          <text key={tick} x={padL - 6} y={toY(tick) + 3} textAnchor="end" fill="rgba(255,255,255,0.5)" fontSize="8.5" fontFamily="JetBrains Mono">
            {tick > 0 ? `+${tick}%` : `${tick}%`}
          </text>
        ))}
        {[0, 0.25, 0.5, 1].map((frac) => (
          <text key={frac} x={toX(frac)} y={H - 7} textAnchor="middle" fill={frac === 0.25 ? "#34D399" : frac === 0.5 ? "#E9A16B" : "rgba(255,255,255,0.45)"} fontSize="8.5" fontFamily="JetBrains Mono">
            {Math.round(frac * 100)}%
          </text>
        ))}

        <line x1={toX(0.25)} y1={padT} x2={toX(0.25)} y2={H - padB} stroke="rgba(52,211,153,0.35)" strokeDasharray="2 3" />
        <line x1={toX(0.5)} y1={padT} x2={toX(0.5)} y2={H - padB} stroke="rgba(233,161,107,0.35)" strokeDasharray="2 3" />
        <text x={toX(0.25)} y={padT - 4} textAnchor="middle" fill="#34D399" fontSize="8" fontFamily="JetBrains Mono">PEAK 25%</text>
        <text x={toX(0.5)} y={padT - 4} textAnchor="middle" fill="#E9A16B" fontSize="8" fontFamily="JetBrains Mono">2× = 0%</text>

        <path d={pathD} fill="none" stroke="#44CFCB" strokeWidth="2.6" />
        <circle
          cx={toX(f)}
          cy={toY(gCurrent)}
          r="5.5"
          fill={gCurrent > 0.01 ? "#34D399" : Math.abs(gCurrent) <= 0.01 ? "#E9A16B" : "#F97B5C"}
          stroke="#FFFFFF"
          strokeWidth="1.5"
        />
      </svg>

      <div className="space-y-1.5">
        <input
          type="range"
          min={0}
          max={1}
          step={0.025}
          value={f}
          onChange={(e) => setF(parseFloat(e.target.value))}
          aria-label="Inspect bet fraction on Kelly parabola"
          className="symposium-slider w-full"
        />
        <div className="flex justify-between gap-1 text-[10px] font-mono">
          {[
            { l: "12.5% Half", v: 0.125 },
            { l: "25% Peak", v: 0.25 },
            { l: "50% Zero", v: 0.5 },
            { l: "100% Ruin", v: 1.0 },
          ].map((p) => (
            <button
              key={p.l}
              onClick={() => setF(p.v)}
              className={`px-2 py-0.5 rounded border ${
                Math.abs(f - p.v) < 0.02
                  ? "bg-symposium-teal/20 border-symposium-teal text-symposium-teal font-bold"
                  : "bg-white/5 border-white/10 text-white/60 hover:text-white"
              }`}
            >
              {p.l}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
