import React, { useCallback, useEffect, useRef, useState } from "react";
import { Eye, EyeOff, RotateCcw } from "lucide-react";
import { useVisualDisplay } from "../VisualRegistry";

/**
 * Shared Bonneh (2001) Motion-Induced Blindness canvas renderer.
 * Draws a coherent rotating blue cross grid with a protective dark gap around
 * 3 stationary, 100%-constant gold stars so no cross EVER physically occludes a star.
 */
function drawMibFrame(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  angleRad: number,
  pulsePhase: number,
  starRadius: number,
  mode: "coherent" | "jitter" | "static" = "coherent"
) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = "#060814";
  ctx.fillRect(0, 0, W, H);

  const cx = W / 2;
  const cy = H / 2;
  const minDim = Math.min(W, H);
  const starOrbit = minDim * 0.31;

  const starAngles = [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6];
  const stars = starAngles.map((a) => ({
    x: cx + Math.cos(a) * starOrbit,
    y: cy + Math.sin(a) * starOrbit,
  }));

  const spacing = Math.max(16, minDim * 0.095);
  const crossArm = spacing * 0.24;
  const maxGrid = Math.ceil(Math.hypot(W / 2, H / 2) / spacing) + 1;
  // Proportional protective moat guarantees zero occlusion on all screens WITHOUT wiping out small preview canvases!
  const centerExclusion = Math.min(15, minDim * 0.11);
  const moatRadius = Math.max(starRadius * 2.4, starRadius + crossArm + Math.min(10, minDim * 0.055));

  ctx.save();
  ctx.strokeStyle = "#2563EB";
  ctx.lineWidth = Math.max(1.5, minDim * 0.0065);
  ctx.lineCap = "round";

  const effectiveAngle = mode === "coherent" ? angleRad : 0;
  const cosA = Math.cos(effectiveAngle);
  const sinA = Math.sin(effectiveAngle);

  for (let gx = -maxGrid; gx <= maxGrid; gx++) {
    for (let gy = -maxGrid; gy <= maxGrid; gy++) {
      let lx = gx * spacing;
      let ly = gy * spacing;
      let localCos = cosA;
      let localSin = sinA;
      if (mode === "jitter") {
        // Vigorous uncoordinated jitter with matched local motion energy to Coherent Rotation!
        const seed = gx * 31.7 + gy * 17.3;
        lx += Math.sin(angleRad * 8.5 + seed) * (spacing * 0.34);
        ly += Math.cos(angleRad * 7.2 + seed * 1.3) * (spacing * 0.34);
        const jitterRot = angleRad * ((gx + gy) % 2 === 0 ? 1.8 : -1.8) + seed;
        localCos = Math.cos(jitterRot);
        localSin = Math.sin(jitterRot);
      }
      const px = cx + lx * cosA - ly * sinA;
      const py = cy + lx * sinA + ly * cosA;

      if (px < -10 || px > W + 10 || py < -10 || py > H + 10) continue;
      if (Math.hypot(px - cx, py - cy) < centerExclusion) continue;

      let insideMoat = false;
      for (const s of stars) {
        if (Math.hypot(px - s.x, py - s.y) < moatRadius) {
          insideMoat = true;
          break;
        }
      }
      if (insideMoat) continue;

      ctx.beginPath();
      ctx.moveTo(px - crossArm * localCos, py - crossArm * localSin);
      ctx.lineTo(px + crossArm * localCos, py + crossArm * localSin);
      ctx.moveTo(px + crossArm * localSin, py - crossArm * localCos);
      ctx.lineTo(px - crossArm * localSin, py + crossArm * localCos);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Three completely stationary, 100%-constant gold stars
  for (const s of stars) {
    ctx.beginPath();
    ctx.arc(s.x, s.y, starRadius * 2.1, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(6, 8, 20, 0.72)";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(s.x, s.y, starRadius, 0, Math.PI * 2);
    ctx.fillStyle = "#FBBF24";
    ctx.fill();
  }

  // Central pulsing emerald fixation dot
  const pulse = 0.65 + 0.35 * Math.sin(pulsePhase * 4.2);
  ctx.beginPath();
  ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(52, 211, 153, ${pulse.toFixed(3)})`;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, 7.5, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(52, 211, 153, ${(pulse * 0.45).toFixed(3)})`;
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

/**
 * 1. HOOK VISUAL: Genuine Motion-Induced Blindness live experiment.
 * Fixed: Single source of truth for Pause/Freeze driven directly by HookStage's `paused` context
 * (eliminates two conflicting pause buttons!), ResizeObserver redraws while paused, clean Reset timer!
 */
export const MotionBlindnessHookVisual: React.FC = () => {
  const { compact, isVisible, paused } = useVisualDisplay();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  // Calm single-shot helper tip after 18s (avoids distracting per-second numeric flashing that breaks fixation!)
  const [showTip, setShowTip] = useState(false);
  const angleRef = useRef(0);
  const pulseRef = useRef(0);

  useEffect(() => {
    if (!isVisible || paused || compact) {
      setShowTip(false);
      return;
    }
    const id = window.setTimeout(() => setShowTip(true), 18000);
    return () => window.clearTimeout(id);
  }, [isVisible, paused, compact]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();

    const drawOnce = (dt: number) => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      if (
        canvas.width !== Math.round(rect.width * dpr) ||
        canvas.height !== Math.round(rect.height * dpr)
      ) {
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (isVisible && !paused) {
        angleRef.current += ((65 * Math.PI) / 180) * dt;
        pulseRef.current += dt;
      }
      drawMibFrame(ctx, rect.width, rect.height, angleRef.current, pulseRef.current, compact ? 4 : 5);
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      drawOnce(dt);
      if (isVisible && !paused) {
        rafId = requestAnimationFrame(render);
      }
    };

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => drawOnce(0)) : null;
    ro?.observe(canvas);

    render(performance.now());
    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [isVisible, paused, compact]);

  return (
    <div className="w-full h-full flex flex-col select-none">
      <div className="shrink-0 px-3 py-2 border-b border-white/10 bg-[#080a19] flex flex-wrap items-center justify-between gap-2">
        <span className="text-[10px] font-mono text-white/85 leading-snug">
          {compact
            ? "3 static gold stars · spinning blue grid"
            : paused
            ? "Grid frozen — all 3 gold stars stayed 100% lit & untouched"
            : showTip
            ? "Still seeing all 3? Relax blinking, hold phone closer, or try smaller stars in Playground"
            : "Hold gaze softly on the green center dot (10–15s) — let stars sit in periphery"}
        </span>
      </div>

      <div className="flex-1 min-h-0 relative">
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>
    </div>
  );
};

/**
 * 2. MAIN KP 1 (Interactive): Tune Your Own Blind Spot (Live MIB Lab).
 * Fixed:
 *  - Spacebar OR tapping directly on the dark canvas logs a vanishing WITHOUT taking your eyes off the green dot!
 *  - Disabled at 0 deg/s baseline, includes Reset count, honest speed-band cues, ResizeObserver.
 */
export const MotionBlindnessLab: React.FC = () => {
  const { isVisible } = useVisualDisplay();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasBoxRef = useRef<HTMLDivElement | null>(null);
  const [speedDeg, setSpeedDeg] = useState<number>(0);
  const [starSize, setStarSize] = useState<number>(4.5);
  const [vanishCount, setVanishCount] = useState<number>(0);
  const [lastFlash, setLastFlash] = useState<boolean>(false);

  const angleRef = useRef(0);
  const pulseRef = useRef(0);
  const speedRef = useRef(speedDeg);
  const sizeRef = useRef(starSize);
  const flashTimerRef = useRef<number | null>(null);

  useEffect(() => {
    speedRef.current = speedDeg;
    sizeRef.current = starSize;
  }, [speedDeg, starSize]);

  const recordVanish = useCallback(() => {
    if (speedRef.current <= 0) return;
    setVanishCount((c) => c + 1);
    setLastFlash(true);
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => setLastFlash(false), 900);
  }, []);

  // Safe eyes-free Spacebar logging: ignores key-repeat, modals, buttons/links/selects/text fields, and off-screen scrolls!
  useEffect(() => {
    if (!isVisible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Space" || e.repeat || speedRef.current <= 0) return;
      if (document.querySelector("[role='dialog']")) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        target &&
        target !== canvasBoxRef.current &&
        target.closest("button, a, select, textarea, [contenteditable='true']")
      ) {
        return;
      }
      if (tag === "INPUT" && (target as HTMLInputElement).type !== "range") return;
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect || rect.bottom < 120 || rect.top > window.innerHeight - 120) return;
      e.preventDefault();
      recordVanish();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isVisible, recordVanish]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();

    const drawOnce = (dt: number) => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      if (
        canvas.width !== Math.round(rect.width * dpr) ||
        canvas.height !== Math.round(rect.height * dpr)
      ) {
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (isVisible) {
        angleRef.current += ((speedRef.current * Math.PI) / 180) * dt;
        pulseRef.current += dt;
      }
      drawMibFrame(ctx, rect.width, rect.height, angleRef.current, pulseRef.current, sizeRef.current);
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      drawOnce(dt);
      if (isVisible) {
        rafId = requestAnimationFrame(render);
      }
    };

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => drawOnce(0)) : null;
    ro?.observe(canvas);

    render(performance.now());
    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [isVisible]);

  const speedCue =
    speedDeg === 0
      ? "Baseline (0°/s): stars stay rock-solid. Spin the blue grid to start →"
      : speedDeg < 30
      ? "Too slow to trigger strong erasure — try 65°/s (1 spin every 5.5s)"
      : "Keep staring at green dot · press Space or tap canvas when a star vanishes";

  return (
    <div className="w-full h-full flex flex-col select-none">
      <div className="px-3.5 py-2.5 border-b border-white/10 bg-[#080a19] flex flex-wrap items-center justify-between gap-2">
        <div className={`text-[11px] font-mono ${speedDeg >= 30 ? "text-symposium-emerald" : "text-white/75"}`}>
          {speedCue}
        </div>
        <div className="flex items-center gap-1.5 font-mono text-[10px]">
          <span className="px-2 py-0.5 rounded bg-symposium-amber/15 border border-symposium-amber/40 text-symposium-amber">
            Star Brightness: 100% Constant
          </span>
          <span
            className={`px-2 py-0.5 rounded border transition-colors ${
              lastFlash
                ? "bg-symposium-coral/30 border-symposium-coral text-white"
                : "bg-white/5 border-white/15 text-white/75"
            }`}
          >
            Vanishings: {vanishCount}
          </span>
          {vanishCount > 0 && (
            <button
              type="button"
              onClick={() => setVanishCount(0)}
              className="p-1 rounded bg-white/5 hover:bg-white/15 text-white/60 hover:text-white"
              aria-label="Reset vanishing count"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Focusable canvas container: tap anywhere (or tap Space once active) without looking away! */}
      <div
        ref={canvasBoxRef}
        tabIndex={0}
        className={`flex-1 min-h-[210px] relative focus:outline-none focus-visible:ring-1 focus-visible:ring-symposium-teal/60 ${
          speedDeg > 0 ? "cursor-pointer" : ""
        }`}
        onClick={recordVanish}
        aria-label="Motion-Induced Blindness live canvas — tap or press Space once when a star vanishes"
        title={speedDeg > 0 ? "Tap anywhere (or press Space once) when a star vanishes" : undefined}
      >
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>

      <div className="p-3.5 border-t border-white/10 bg-[#080a19] space-y-2.5" data-no-swipe="true">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <div className="flex justify-between text-[11px] font-mono mb-1">
              <span className="text-white/70">Spinning Grid Speed</span>
              <span className="text-symposium-teal font-bold">{speedDeg}°/s</span>
            </div>
            <input
              type="range"
              min={0}
              max={110}
              step={5}
              value={speedDeg}
              aria-label="Spinning grid speed in degrees per second"
              onChange={(e) => setSpeedDeg(Number(e.target.value))}
              className="symposium-slider w-full"
            />
          </div>
          <div>
            <div className="flex justify-between text-[11px] font-mono mb-1">
              <span className="text-white/70">Star Size (Smaller fades faster)</span>
              <span className="text-symposium-amber font-bold">{starSize.toFixed(1)} px</span>
            </div>
            <input
              type="range"
              min={3}
              max={8}
              step={0.5}
              value={starSize}
              aria-label="Gold star radius in pixels"
              onChange={(e) => setStarSize(Number(e.target.value))}
              className="symposium-slider w-full"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSpeedDeg(0)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-mono border ${
                speedDeg === 0
                  ? "bg-white/15 border-white/40 text-white font-semibold"
                  : "bg-white/5 border-white/10 text-white/65 hover:text-white"
              }`}
            >
              0°/s Baseline
            </button>
            <button
              type="button"
              onClick={() => {
                setSpeedDeg(65);
                setStarSize(4.5);
                // Move focus cleanly to the canvas so Space immediately logs vanishings without re-clicking the button!
                canvasBoxRef.current?.focus();
              }}
              className={`px-2.5 py-1 rounded-full text-[11px] font-mono border ${
                speedDeg === 65
                  ? "bg-symposium-teal/20 border-symposium-teal text-symposium-teal font-semibold"
                  : "bg-white/5 border-white/10 text-white/65 hover:text-white"
              }`}
            >
              65°/s Sweet Spot ★
            </button>
          </div>

          <button
            type="button"
            disabled={speedDeg === 0}
            onClick={recordVanish}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-symposium-amber text-symposium-obsidian hover:brightness-110 disabled:opacity-40 transition-all"
          >
            <EyeOff className="w-3.5 h-3.5" /> Log Vanishing (or Space)
          </button>
        </div>

        <div className="text-[10px] font-mono text-white/50">
          Still seeing all 3 after 15s? Shrink Star Size to 3.5px, dim glare slightly, and avoid blinking rapidly.
        </div>
      </div>
    </div>
  );
};

/**
 * 3. MAIN KP 2 (Interactive): Illustrative Signal Model — Eye Signal vs Conscious Sight.
 * Fixed:
 *  - Consistent °/s units matching KP 1 (0°/s..100°/s), clearly badged "Illustrative Model"
 *  - Explicit top legend, non-overlapping baseline offset
 *  - Honest 3-tier badge (Fully Visible >=85% / Partial Fading 25–84% / Star Erased <25%)
 *  - Dynamic callout showing actual computed minimum visibility cleanly outside stroke!
 */
export const PredictiveSuppressionDiagram: React.FC = () => {
  // Starts at 0°/s baseline (matching KP 1's 0..110°/s scale!)
  const [gridSpeed, setGridSpeed] = useState<number>(0);

  const W = 420;
  const H = 230;
  const padL = 50;
  const padR = 16;
  const padT = 22;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const toX = (t: number) => padL + (t / 20) * plotW;
  const toY = (pct: number) => padT + plotH - (pct / 100) * plotH;

  // Calibrated ramp: 25°/s -> 0, 65°/s (KP 1 Sweet Spot ★) -> full 100% erasure (0% seen)!
  const { points, minVis, troughT } = (() => {
    const list: { t: number; vis: number }[] = [];
    let bestMin = 100;
    let bestT = 10;
    for (let i = 0; i <= 80; i++) {
      const t = i * 0.25;
      let vis = 100;
      if (gridSpeed > 25) {
        const strength = Math.min(1, (gridSpeed - 25) / 40); // smooth 0 -> 1 from 25°/s to 65°/s!
        const dipStart = 10.5 - strength * 3.5; // earliest dipStart = 7.0s (toX = 173.9)
        const dipLen = 3.5 + strength * 2.5;
        const dipDepth = strength * 100;
        if (t >= dipStart && t <= dipStart + dipLen) {
          const u = (t - dipStart) / dipLen;
          vis = Math.max(0, 100 - Math.sin(u * Math.PI) * dipDepth);
        }
        // Secondary shallower rebound fade at high speed (never deeper than primary trough!)
        if (gridSpeed >= 75 && t >= dipStart + dipLen + 2.0 && t <= dipStart + dipLen + 4.8) {
          const u2 = (t - (dipStart + dipLen + 2.0)) / 2.8;
          vis = Math.min(vis, Math.max(8, 100 - Math.sin(u2 * Math.PI) * 85));
        }
      }
      if (vis < bestMin) {
        bestMin = vis;
        bestT = t;
      }
      list.push({ t, vis });
    }
    return { points: list, minVis: Math.round(bestMin), troughT: bestT };
  })();

  const visPath = points
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${toX(p.t).toFixed(1)} ${toY(p.vis).toFixed(1)}`)
    .join(" ");

  const tier = minVis < 25 ? "erased" : minVis < 85 ? "fading" : "visible";
  const accentStroke = tier === "erased" ? "#F97B5C" : tier === "fading" ? "#E9A16B" : "#44CFCB";
  // Strictly left of earliest dipStart (toX(7.0)=173.9) so the curve NEVER slices through this box!
  const pillX = padL + 8; // 58..168
  const pillW = 110;
  const pillY = padT + plotH - 42; // 154..184

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-2 select-none">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-teal">
            Illustrative Model · Eye Input vs. Conscious Sight
          </div>
          <div className="text-[11px] text-white/65">
            Your eye never stops detecting the gold star—your brain temporarily suppresses it.
          </div>
        </div>
        <span
          className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold shrink-0 ${
            tier === "erased"
              ? "bg-symposium-coral/15 text-symposium-coral border border-symposium-coral/45"
              : tier === "fading"
              ? "bg-symposium-amber/15 text-symposium-amber border border-symposium-amber/45"
              : "bg-symposium-emerald/15 text-symposium-emerald border border-symposium-emerald/45"
          }`}
        >
          {tier === "erased"
            ? `Erased (drops to ${minVis}%)`
            : tier === "fading"
            ? `Fading (dips to ${minVis}%)`
            : minVis === 100
            ? "Fully Visible (100%)"
            : `Visible (dips to ${minVis}%)`}
        </span>
      </div>

      {/* Explicit Top Legend */}
      <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono text-white/75">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 border-t-2 border-dashed border-symposium-amber" /> Eye&apos;s raw signal (always 100%)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className={`w-4 border-t-2 ${
              tier === "erased"
                ? "border-symposium-coral"
                : tier === "fading"
                ? "border-symposium-amber"
                : "border-symposium-teal"
            }`}
          />
          What you consciously see
        </span>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full flex-1 min-h-[175px]">
        {[0, 50, 100].map((v) => (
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
              {v}%
            </text>
          </g>
        ))}

        {[0, 5, 10, 15, 20].map((t) => (
          <text
            key={t}
            x={toX(t)}
            y={H - padB + 15}
            textAnchor="middle"
            fill="rgba(255,255,255,0.6)"
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
          >
            {t}s
          </text>
        ))}

        <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="rgba(255,255,255,0.28)" />
        <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="rgba(255,255,255,0.28)" />

        <line
          x1={toX(0)}
          y1={toY(100) - 2}
          x2={toX(20)}
          y2={toY(100) - 2}
          stroke="#FBBF24"
          strokeWidth="2.2"
          strokeDasharray="6 4"
        />

        <path d={visPath} fill="none" stroke={accentStroke} strokeWidth="2.8" />

        {/* Opaque dark callout badge strictly left of dipStart (58..168 < 173.9) — zero curve collision at any speed! */}
        {tier !== "visible" && (
          <g>
            <circle cx={toX(troughT)} cy={toY(minVis)} r="4" fill={accentStroke} />
            <line
              x1={pillX + pillW}
              y1={pillY + 15}
              x2={toX(troughT) - 4}
              y2={toY(minVis)}
              stroke={accentStroke}
              strokeWidth="1.2"
              strokeDasharray="2 2"
            />
            <rect
              x={pillX}
              y={pillY}
              width={pillW}
              height="30"
              rx="6"
              fill="#060814"
              stroke={accentStroke}
              strokeWidth="1.2"
            />
            <text
              x={pillX + pillW / 2}
              y={pillY + 12.5}
              textAnchor="middle"
              fill={accentStroke}
              fontSize="9"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              Brain suppresses
            </text>
            <text
              x={pillX + pillW / 2}
              y={pillY + 24}
              textAnchor="middle"
              fill={accentStroke}
              fontSize="9"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              ({minVis}% seen)
            </text>
          </g>
        )}

        <text
          x={padL + plotW / 2}
          y={H - 4}
          textAnchor="middle"
          fill="rgba(255,255,255,0.65)"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
        >
          Steady Fixation Time (seconds)
        </text>
        <text
          x={13}
          y={padT + plotH / 2}
          textAnchor="middle"
          transform={`rotate(-90 13 ${padT + plotH / 2})`}
          fill="rgba(255,255,255,0.65)"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
        >
          Visibility
        </text>
      </svg>

      <div className="pt-2 border-t border-white/10 space-y-1.5" data-no-swipe="true">
        <div className="flex flex-wrap justify-between gap-1.5 text-xs font-mono">
          <span className="text-white/80">
            Spinning Grid Speed: <strong className="text-symposium-teal">{gridSpeed}°/s</strong>
          </span>
          <span className="text-[10px] text-white/60">
            {gridSpeed === 0
              ? "Baseline (0°/s) — drag right to spin the grid →"
              : tier === "visible"
              ? "Too slow for strong suppression — drag toward 65°/s"
              : tier === "fading"
              ? "Partial suppression — keep dragging to 65°/s"
              : "Coherent spinning grid erases the static star!"}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={110}
          step={5}
          value={gridSpeed}
          aria-label="Simulated spinning grid speed in degrees per second"
          onChange={(e) => setGridSpeed(Number(e.target.value))}
          className="symposium-slider w-full"
        />
      </div>
    </div>
  );
};

/**
 * 4. MAIN KP 3: Visual Schematic of Three Everyday Cortical Edits.
 * Upgraded with actual visual mini-schematics + plain-English tangible scale!
 */
export const ThreeBrainEditsVisual: React.FC = () => {
  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-2.5 select-none">
      <div>
        <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-amber">
          Perception Is an Edited Model, Not a Camera
        </div>
        <div className="text-xs text-white/70 mt-0.5">
          Three verified moments where conscious sight quietly diverges from raw light hitting your eye.
        </div>
      </div>

      <div className="space-y-2.5 my-auto">
        {/* 1. MIB Schematic */}
        <div className="rounded-xl p-3 bg-white/[0.04] border border-white/10 flex items-center gap-3" style={{ borderLeft: "3px solid #FBBF24" }}>
          <svg viewBox="0 0 44 44" className="w-11 h-11 shrink-0 rounded-lg bg-[#060814] border border-white/10">
            <circle cx="22" cy="22" r="14" fill="none" stroke="#2563EB" strokeWidth="1.5" strokeDasharray="3 3" />
            <circle cx="22" cy="22" r="2.2" fill="#34D399" />
            <circle cx="22" cy="9" r="3" fill="#FBBF24" />
            <circle cx="11" cy="30" r="3" fill="#FBBF24" />
            <circle cx="33" cy="30" r="3" fill="none" stroke="#FBBF24" strokeWidth="1.2" strokeDasharray="2 2" />
          </svg>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="text-xs font-semibold text-white">Motion-Induced Blindness</span>
              <span className="text-[10px] font-mono font-bold text-symposium-amber">~8–15s to vanish</span>
            </div>
            <p className="text-[11px] text-white/70 mt-0.5 leading-snug">
              Static dots vanish behind a coherent spinning pattern—seamlessly painted over with dark background.
            </p>
          </div>
        </div>

        {/* 2. Eye-Jump Blanking Timeline (clean icon, zero microscopic text!) */}
        <div className="rounded-xl p-3 bg-white/[0.04] border border-white/10 flex items-center gap-3" style={{ borderLeft: "3px solid #44CFCB" }}>
          <svg viewBox="0 0 44 44" className="w-11 h-11 shrink-0 rounded-lg bg-[#060814] border border-white/10">
            <rect x="5" y="17" width="34" height="10" rx="5" fill="rgba(68,207,203,0.32)" />
            <rect x="11" y="17" width="4" height="10" fill="#060814" />
            <rect x="20" y="17" width="4" height="10" fill="#060814" />
            <rect x="30" y="17" width="4" height="10" fill="#060814" />
          </svg>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="text-xs font-semibold text-white">Eye-Jump Blanking (Saccades)</span>
              <span className="text-[10px] font-mono font-bold text-symposium-teal">~90 min / day</span>
            </div>
            <p className="text-[11px] text-white/70 mt-0.5 leading-snug">
              Your eyes dart ~3 times per second; your brain edits out the motion blur and stitches a smooth film.
            </p>
          </div>
        </div>

        {/* 3. Blind-Spot Hole Schematic (clean icon, zero overlapping text!) */}
        <div className="rounded-xl p-3 bg-white/[0.04] border border-white/10 flex items-center gap-3" style={{ borderLeft: "3px solid #A78BFA" }}>
          <svg viewBox="0 0 44 44" className="w-11 h-11 shrink-0 rounded-lg bg-[#060814] border border-white/10">
            <circle cx="22" cy="22" r="14" fill="none" stroke="rgba(167,139,250,0.45)" strokeWidth="1.6" />
            <circle cx="28" cy="22" r="5" fill="#A78BFA" fillOpacity="0.28" stroke="#A78BFA" strokeWidth="1.3" strokeDasharray="2 2" />
            <circle cx="19" cy="22" r="2" fill="#E2E8F0" />
          </svg>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="text-xs font-semibold text-white">Built-In Blind Spot</span>
              <span className="text-[10px] font-mono font-bold text-symposium-violet">~2 fingertips wide</span>
            </div>
            <p className="text-[11px] text-white/70 mt-0.5 leading-snug">
              Where the optic nerve exits each eye has zero light sensors (width of 2 fingertips at arm&apos;s length)—your brain fills it in.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * 5. FULL SEC 1 (Interactive): Live Experimental Control — Static vs Random Jitter vs Coherent Rotation.
 * Fixed:
 *  - Starts at Static baseline so reader triggers the jump to Coherent Rotation!
 *  - Renders an ACTUAL live mini-canvas of all 3 conditions!
 *  - Honest 0%–100% labeled bar scale (ZERO Lie Factor!) and explicit "Stylized from Bonneh et al., Nature 2001" badge.
 */
export const MibVsTroxlerLab: React.FC = () => {
  const { isVisible } = useVisualDisplay();
  const [condition, setCondition] = useState<"static" | "jitter" | "coherent">("static");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const angleRef = useRef(0);
  const pulseRef = useRef(0);
  const condRef = useRef(condition);

  useEffect(() => {
    condRef.current = condition;
  }, [condition]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (rect.width >= 10 && rect.height >= 10) {
        if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
          canvas.width = Math.round(rect.width * dpr);
          canvas.height = Math.round(rect.height * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (isVisible) {
          angleRef.current += ((65 * Math.PI) / 180) * dt;
          pulseRef.current += dt;
        }
        drawMibFrame(ctx, rect.width, rect.height, angleRef.current, pulseRef.current, 3.6, condRef.current);
      }
      if (isVisible) rafId = requestAnimationFrame(render);
    };

    render(performance.now());
    return () => cancelAnimationFrame(rafId);
  }, [isVisible]);

  const allConditions = [
    {
      key: "static" as const,
      short: "1. Static",
      name: "1. Static Grid (Control)",
      pctInvisible: 6,
      typicalDelay: "Rarely vanishes (~30s+)",
      explanation:
        "Sharp, bright stars rarely fade against a still background—unlike blurry faint shapes (Troxler fading), tired eye cells alone barely erase crisp stars.",
      color: "#34D399",
    },
    {
      key: "jitter" as const,
      short: "2. Random Jitter",
      name: "2. Random Jitter (Uncoordinated)",
      pctInvisible: 16,
      typicalDelay: "Slow / brief (~20s)",
      explanation:
        "Same energetic local blue motion, zero unified pattern: erasure stays weak, proving local eye fatigue isn't the real trigger.",
      color: "#E9A16B",
    },
    {
      key: "coherent" as const,
      short: "3. Coherent Spin ★",
      name: "3. Coherent Rotation (Motion-Induced Blindness ★)",
      pctInvisible: 42,
      typicalDelay: "Fast erasure (~8–15s)",
      explanation:
        "When every cross spins together as one rigid rotating surface, your brain flags stationary stars as defects on the eye itself and erases them!",
      color: "#F97B5C",
    },
  ];
  const stats = allConditions.find((c) => c.key === condition) || allConditions[0];

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-2.5 select-none">
      <div>
        <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-teal">
          Experimental Control · Stylized from Bonneh et al. (Nature, 2001)
        </div>
        <div className="text-[11px] text-white/65">
          Step from Static → Random Jitter → Coherent Spin to compare all 3 conditions side by side.
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {allConditions.map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => setCondition(c.key)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border transition-colors ${
              condition === c.key
                ? "bg-symposium-teal/20 border-symposium-teal text-symposium-teal font-semibold"
                : "bg-white/5 border-white/10 text-white/65 hover:text-white"
            }`}
          >
            {c.short}
          </button>
        ))}
      </div>

      {/* Live visual preview of the selected background condition (generous height so grid surrounds stars!) */}
      <div className="h-36 sm:h-40 rounded-xl overflow-hidden border border-white/10">
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>

      {/* Honest 0%–100% scale with full-width tracks + explicit tick marks */}
      <div className="rounded-xl p-3 bg-white/[0.04] border border-white/10 space-y-2 my-auto">
        <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] font-mono text-white/65">
          <span>% OF VIEWING TIME STAR VANISHES (0–100% SCALE)</span>
          <span>{stats.typicalDelay}</span>
        </div>

        <div className="space-y-2 font-mono text-[10px]">
          {allConditions.map((c) => {
            const active = c.key === condition;
            return (
              <div
                key={c.key}
                className={`px-2 py-1.5 rounded-lg transition-colors space-y-1 ${
                  active ? "bg-white/[0.07]" : "opacity-65"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-white/90 truncate">{c.short}</span>
                  <span className="font-bold shrink-0" style={{ color: c.color }}>
                    ~{c.pctInvisible}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${c.pctInvisible}%`, background: c.color }}
                  />
                </div>
              </div>
            );
          })}
          <div className="flex justify-between text-[9px] text-white/45 px-2">
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>

        <p className="text-[11px] text-white/80 leading-relaxed pt-1 border-t border-white/10">
          {stats.explanation}
        </p>
      </div>
    </div>
  );
};

/**
 * 6. FULL SEC 2 (Interactive): Illustrative Concept — Felt Confidence vs Actual Detection.
 * Fixed: explicitly labeled "Illustrative Concept", clean grammar at low load, synced colors & wrapping!
 */
export const ConfidenceVsDetectionLab: React.FC = () => {
  // Clean 0% baseline -> 94% vs 94% (zero blind gap!)
  const [load, setLoad] = useState<number>(0);

  const confidence = Math.round(94 - load * 0.06);
  const actualDetection = Math.round(94 - Math.pow(load / 100, 1.4) * 58);
  const blindGap = Math.max(0, confidence - actualDetection);

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-3 select-none">
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-amber">
            Illustrative Concept · The Confidence Blind Spot
          </div>
          <div className="text-[11px] text-white/65">
            Because your brain paints smoothly over anything it edits out, you get ZERO warning that you missed it.
          </div>
        </div>
        <Eye className="w-4 h-4 text-symposium-teal shrink-0" />
      </div>

      <div className="space-y-3 my-auto rounded-xl p-3.5 bg-white/[0.04] border border-white/10 font-mono">
        <div>
          <div className="flex flex-wrap justify-between gap-1 text-xs mb-1">
            <span className="text-symposium-amber">Felt Confidence (&ldquo;I&apos;d notice it&rdquo;)</span>
            <span className="text-symposium-amber font-bold">~{confidence}%</span>
          </div>
          <div className="h-3 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-symposium-amber rounded-full transition-all duration-200"
              style={{ width: `${confidence}%` }}
            />
          </div>
        </div>

        <div>
          <div className="flex flex-wrap justify-between gap-1 text-xs mb-1">
            <span className="text-symposium-teal">Actual Detection of Stationary Hazard</span>
            <span className="text-symposium-teal font-bold">~{actualDetection}%</span>
          </div>
          <div className="h-3 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-symposium-teal rounded-full transition-all duration-200"
              style={{ width: `${actualDetection}%` }}
            />
          </div>
        </div>

        <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-1 text-[11px]">
          <span className="text-white/60">Unnoticed Blind-Spot Gap:</span>
          <span
            className={
              blindGap > 20
                ? "text-symposium-coral font-bold"
                : blindGap > 5
                ? "text-symposium-amber font-bold"
                : "text-symposium-emerald font-bold"
            }
          >
            {blindGap <= 5
              ? "Well calibrated (minimal gap)"
              : `~${blindGap} percentage points overconfident`}
          </span>
        </div>
      </div>

      <div className="pt-2 border-t border-white/10 space-y-1.5" data-no-swipe="true">
        <div className="flex flex-wrap justify-between gap-1.5 text-xs font-mono">
          <span className="text-white/80">
            Scene Motion &amp; Focus Load: <strong className="text-symposium-teal">{load}%</strong>
          </span>
          <span className="text-[10px] text-white/60">
            {load === 0
              ? "Calm scene (0%) — drag right to raise motion & focus load →"
              : blindGap <= 5
              ? "Calm scene: sight matches confidence"
              : blindGap <= 20
              ? "Moderate load: silent blind gap opens"
              : "High motion / heavy focus (e.g., night highway, cockpit)"}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={load}
          aria-label="Scene motion and focus load percentage"
          onChange={(e) => setLoad(Number(e.target.value))}
          className="symposium-slider w-full"
        />
      </div>
    </div>
  );
};
