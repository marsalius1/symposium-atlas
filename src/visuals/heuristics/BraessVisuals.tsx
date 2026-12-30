import React, { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { useVisualDisplay } from "../VisualRegistry";

interface CarParticle {
  t: number;
  route: "top" | "bottom" | "shortcut";
}

function getBraessNodes(W: number, H: number) {
  return {
    S: [W * 0.12, H * 0.5] as [number, number],
    A: [W * 0.5, H * 0.18] as [number, number],
    B: [W * 0.5, H * 0.82] as [number, number],
    E: [W * 0.88, H * 0.5] as [number, number],
  };
}

function pointOnRoute(route: CarParticle["route"], t: number, W: number, H: number): [number, number] {
  const { S, A, B, E } = getBraessNodes(W, H);

  const lerp = (p1: [number, number], p2: [number, number], u: number): [number, number] => [
    p1[0] + (p2[0] - p1[0]) * u,
    p1[1] + (p2[1] - p1[1]) * u,
  ];

  if (route === "top") {
    return t < 0.5 ? lerp(S, A, t * 2) : lerp(A, E, (t - 0.5) * 2);
  }
  if (route === "bottom") {
    return t < 0.5 ? lerp(S, B, t * 2) : lerp(B, E, (t - 0.5) * 2);
  }
  if (t < 0.46) return lerp(S, A, t / 0.46);
  if (t < 0.54) return lerp(A, B, (t - 0.46) / 0.08);
  return lerp(B, E, (t - 0.54) / 0.46);
}

/**
 * Seamlessly updates car route quotas without teleporting particles mid-road!
 */
function reconcileCarRoutes(cars: CarParticle[], targetShortcutRatio: number, bridgeOpen: boolean) {
  const targetShortcut = bridgeOpen ? Math.round(cars.length * targetShortcutRatio) : 0;

  // 1. If bridge is closed, safely divert any car currently on shortcut onto shared top/bottom legs
  if (!bridgeOpen) {
    for (const car of cars) {
      if (car.route === "shortcut") {
        if (car.t < 0.46) {
          car.route = "top";
          car.t = Math.min(0.49, car.t / 0.92);
        } else if (car.t > 0.54) {
          car.route = "bottom";
          car.t = 0.5 + ((car.t - 0.54) / 0.46) * 0.5;
        } else {
          car.route = "top";
          car.t = 0.5;
        }
      }
    }
    return;
  }

  // 2. Smoothly hand off cars still on S->A (top, t < 0.5) into shortcut when increasing defection
  let currentShortcut = cars.filter((c) => c.route === "shortcut").length;
  if (currentShortcut < targetShortcut) {
    for (const car of cars) {
      if (currentShortcut >= targetShortcut) break;
      if (car.route === "top" && car.t < 0.48) {
        car.route = "shortcut";
        car.t = car.t * 0.92; // Exact same (x,y) on S->A!
        currentShortcut++;
      }
    }
  }
}

/**
 * 1. HOOK VISUAL: 3-Phase Auto-Story (65m Split -> 40m Shortcut Temptation -> 80m Nash Jam)
 * Persistent RAF loop (no particle teleporting!), unified node coords, 3-pass z-order, off-screen pause.
 */
export const BraessHookVisual: React.FC = () => {
  const { compact, isVisible } = useVisualDisplay();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<0 | 1 | 2>(0);
  const phaseRef = useRef<0 | 1 | 2>(0);
  const carsRef = useRef<CarParticle[]>(
    Array.from({ length: 28 }, (_, i) => ({
      t: i / 28,
      route: i % 2 === 0 ? "top" : "bottom",
    }))
  );

  useEffect(() => {
    phaseRef.current = phase;
    const ratio = phase === 0 ? 0 : phase === 1 ? 0.25 : 1;
    reconcileCarRoutes(carsRef.current, ratio, phase > 0);
  }, [phase]);

  useEffect(() => {
    if (!isVisible) return;
    const interval = setInterval(() => {
      setPhase((prev) => ((prev + 1) % 3) as 0 | 1 | 2);
    }, 3900);
    return () => clearInterval(interval);
  }, [isVisible]);

  useEffect(() => {
    if (!isVisible) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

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

      const curPhase = phaseRef.current;
      const targetRatio = curPhase === 0 ? 0 : curPhase === 1 ? 0.25 : 1;
      const { S, A, B, E } = getBraessNodes(W, H);
      const narrowColor = curPhase === 2 ? "#F97B5C" : "#44CFCB";
      // Phase 1 shows 20m narrow + 0m bridge = 40m shortcut (matches header!)
      const narrowLabel = curPhase === 2 ? "40m JAM" : "20m";

      // PASS 1: Road strokes
      const drawStroke = (p1: [number, number], p2: [number, number], color: string, width: number, dashed = false) => {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        if (dashed) ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(p1[0], p1[1]);
        ctx.lineTo(p2[0], p2[1]);
        ctx.stroke();
        ctx.restore();
      };

      drawStroke(S, A, narrowColor, curPhase === 2 ? 5 : 3);
      drawStroke(B, E, narrowColor, curPhase === 2 ? 5 : 3);
      drawStroke(A, E, "rgba(255,255,255,0.38)", 2);
      drawStroke(S, B, "rgba(255,255,255,0.38)", 2);
      if (curPhase > 0) drawStroke(A, B, "#E9A16B", 3.5);
      else drawStroke(A, B, "rgba(233,161,107,0.2)", 1.5, true);

      // PASS 2: Smooth continuous particle motion (respawn routes cleanly at S!)
      const cars = carsRef.current;
      const speed = curPhase === 2 ? 0.0028 : 0.0064;
      let shortcutCount = cars.filter((c) => c.route === "shortcut").length;
      const targetShortcut = Math.round(cars.length * targetRatio);

      for (let i = 0; i < cars.length; i++) {
        const car = cars[i];
        car.t += speed;
        if (car.t >= 1) {
          car.t -= 1;
          if (curPhase > 0 && shortcutCount < targetShortcut && car.route !== "shortcut") {
            car.route = "shortcut";
            shortcutCount++;
          } else if (curPhase === 0 || (car.route === "shortcut" && shortcutCount > targetShortcut)) {
            car.route = i % 2 === 0 ? "top" : "bottom";
            if (curPhase > 0) shortcutCount--;
          }
        }
        const [x, y] = pointOnRoute(car.route, car.t, W, H);
        ctx.fillStyle =
          car.route === "shortcut" ? (curPhase === 1 ? "#E9A16B" : "#F97B5C") : "#44CFCB";
        ctx.beginPath();
        ctx.arc(x, y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // PASS 3: Junction nodes & opaque road pill badges ABOVE cars
      const drawPill = (p1: [number, number], p2: [number, number], text: string, color: string, off: [number, number]) => {
        const mx = (p1[0] + p2[0]) / 2 + off[0];
        const my = (p1[1] + p2[1]) / 2 + off[1];
        const pw = compact ? 54 : 66;
        const ph = compact ? 14 : 16;
        ctx.fillStyle = "rgba(9,9,22,0.92)";
        ctx.strokeStyle = "rgba(255,255,255,0.12)";
        ctx.lineWidth = 1;
        ctx.fillRect(mx - pw / 2, my - ph / 2, pw, ph);
        ctx.strokeRect(mx - pw / 2, my - ph / 2, pw, ph);
        ctx.fillStyle = color;
        ctx.font = compact ? "600 8px JetBrains Mono, monospace" : "600 8.5px JetBrains Mono, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text, mx, my);
      };

      drawPill(S, A, narrowLabel, narrowColor, [-14, -12]);
      drawPill(B, E, narrowLabel, narrowColor, [14, 12]);
      drawPill(A, E, "Wide 45m", "rgba(255,255,255,0.7)", [14, -12]);
      drawPill(S, B, "Wide 45m", "rgba(255,255,255,0.7)", [-14, 12]);
      if (curPhase > 0) drawPill(A, B, "0m ⚡", "#E9A16B", [32, 0]);

      for (const [p, code, sub] of [
        [S, "S", "HOME"],
        [A, "A", ""],
        [B, "B", ""],
        [E, "E", "WORK"],
      ] as [[number, number], string, string][]) {
        ctx.fillStyle = "#0C0B1A";
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(p[0], p[1], 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "bold 8px JetBrains Mono, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(code, p[0], p[1]);
        if (sub && !compact) {
          ctx.fillStyle = "rgba(255,255,255,0.5)";
          ctx.font = "7.5px JetBrains Mono, monospace";
          ctx.fillText(sub, p[0], p[1] + 17);
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [isVisible, compact]);

  const phaseMeta = [
    { tag: "1. NO BRIDGE", time: "65 min avg", color: "text-symposium-teal", note: "Drivers split 50/50: 20m narrow + 45m wide = 65m" },
    { tag: "2. BRIDGE OPENS ⚡", time: "Shortcut = 40 min!", color: "text-symposium-amber", note: "First defectors cut 25m via 20m + 0m + 20m = 40m!" },
    { tag: "3. NASH GRIDLOCK", time: "80 min (+23% slower!)", color: "text-symposium-coral", note: "All 4,000 jam both narrow roads (40m + 0m + 40m = 80m)" },
  ][phase];

  return (
    <div className={`w-full h-full flex flex-col justify-between select-none ${compact ? "p-2.5 gap-1" : "p-3.5 sm:p-4 gap-1"}`}>
      <div className="flex items-center justify-between font-mono text-[10px] sm:text-[10.5px] gap-1">
        <span className={`${phaseMeta.color} font-bold truncate`}>{phaseMeta.tag}</span>
        <span className={`${phaseMeta.color} font-bold shrink-0`}>{phaseMeta.time}</span>
      </div>
      <canvas ref={canvasRef} className="w-full flex-1 min-h-0" />
      {!compact && <div className="text-[10px] font-mono text-center text-white/60">{phaseMeta.note}</div>}
    </div>
  );
};

/**
 * 2. MAIN BEAT 1 — INTERACTIVE BRAESS DEFECTION CASCADE LAB
 * - Unified node coordinates with `pointOnRoute` (zero off-road driving!).
 * - Persistent RAF loop via refs (zero 95ms teleportation flicker!).
 * - 3-pass z-order so pills & nodes always sit crisply above cars.
 */
export const BraessInteractiveLab: React.FC = () => {
  const [bridgeOpen, setBridgeOpen] = useState<boolean>(true);
  const [defectPct, setDefectPct] = useState<number>(0);
  const [cascading, setCascading] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const p = bridgeOpen ? defectPct / 100 : 0;
  const narrowCars = Math.round(4000 * (p + (1 - p) / 2));
  const narrowMin = Math.round(narrowCars / 100);
  const shortcutTime = narrowMin + 0 + narrowMin;
  const outerTime = narrowMin + 45;
  const avgCommute = Math.round(p * shortcutTime + (1 - p) * outerTime);

  const simRef = useRef({ bridgeOpen, p, narrowMin, narrowCars });
  const carsRef = useRef<CarParticle[]>(
    Array.from({ length: 32 }, (_, i) => ({
      t: i / 32,
      route: i % 2 === 0 ? "top" : "bottom",
    }))
  );

  useEffect(() => {
    simRef.current = { bridgeOpen, p, narrowMin, narrowCars };
    reconcileCarRoutes(carsRef.current, p, bridgeOpen);
  }, [bridgeOpen, p, narrowMin, narrowCars]);

  // Clean cascade timer (no setState inside updater!)
  useEffect(() => {
    if (!cascading) return;
    if (defectPct >= 100) {
      setCascading(false);
      return;
    }
    const timer = setTimeout(() => {
      setDefectPct((prev) => Math.min(100, prev + 4));
    }, 95);
    return () => clearTimeout(timer);
  }, [cascading, defectPct]);

  // Single persistent RAF loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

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

      const { bridgeOpen: open, p: curP, narrowMin: nMin, narrowCars: nCars } = simRef.current;
      const { S, A, B, E } = getBraessNodes(W, H);
      const bottleneckCol = curP >= 0.7 ? "#F97B5C" : curP >= 0.3 ? "#E9A16B" : "#44CFCB";

      // PASS 1: Road strokes
      const drawStroke = (p1: [number, number], p2: [number, number], color: string, width: number, dashed = false) => {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        if (dashed) ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(p1[0], p1[1]);
        ctx.lineTo(p2[0], p2[1]);
        ctx.stroke();
        ctx.restore();
      };

      drawStroke(S, A, bottleneckCol, 2.5 + curP * 3);
      drawStroke(B, E, bottleneckCol, 2.5 + curP * 3);
      drawStroke(A, E, "rgba(255,255,255,0.42)", 2);
      drawStroke(S, B, "rgba(255,255,255,0.42)", 2);
      if (open) drawStroke(A, B, "#E9A16B", 3.5);
      else drawStroke(A, B, "rgba(255,255,255,0.14)", 1.5, true);

      // PASS 2: Cars moving continuously along the exact unified roads
      const cars = carsRef.current;
      const speed = 0.0068 - curP * 0.0038;
      let shortcutCount = cars.filter((c) => c.route === "shortcut").length;
      const targetShortcut = open ? Math.round(cars.length * curP) : 0;

      for (let i = 0; i < cars.length; i++) {
        const car = cars[i];
        car.t += speed;
        if (car.t >= 1) {
          car.t -= 1;
          if (open && shortcutCount < targetShortcut && car.route !== "shortcut") {
            car.route = "shortcut";
            shortcutCount++;
          } else if (!open || (car.route === "shortcut" && shortcutCount > targetShortcut)) {
            car.route = i % 2 === 0 ? "top" : "bottom";
            if (open) shortcutCount--;
          }
        }
        const [x, y] = pointOnRoute(car.route, car.t, W, H);
        ctx.fillStyle = car.route === "shortcut" ? bottleneckCol : "#44CFCB";
        ctx.beginPath();
        ctx.arc(x, y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // PASS 3: Road label pills & junction nodes ABOVE cars
      const drawPill = (
        p1: [number, number],
        p2: [number, number],
        color: string,
        topLine: string,
        subLine: string,
        off: [number, number]
      ) => {
        const mx = (p1[0] + p2[0]) / 2 + off[0];
        const my = (p1[1] + p2[1]) / 2 + off[1];
        ctx.fillStyle = "rgba(9,9,22,0.93)";
        ctx.strokeStyle = "rgba(255,255,255,0.12)";
        ctx.lineWidth = 1;
        ctx.fillRect(mx - 42, my - 13, 84, 26);
        ctx.strokeRect(mx - 42, my - 13, 84, 26);
        ctx.fillStyle = color;
        ctx.font = "bold 9px JetBrains Mono, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(topLine, mx, my - 5);
        ctx.fillStyle = "rgba(255,255,255,0.58)";
        ctx.font = "7.5px JetBrains Mono, monospace";
        ctx.fillText(subLine, mx, my + 6);
      };

      drawPill(S, A, bottleneckCol, `Narrow: ${nMin}m`, `${nCars.toLocaleString()} cars`, [-18, -14]);
      drawPill(B, E, bottleneckCol, `Narrow: ${nMin}m`, `${nCars.toLocaleString()} cars`, [18, 14]);
      drawPill(A, E, "rgba(255,255,255,0.8)", "Wide: 45m", "Always fixed", [20, -14]);
      drawPill(S, B, "rgba(255,255,255,0.8)", "Wide: 45m", "Always fixed", [-20, 14]);
      if (open) drawPill(A, B, "#E9A16B", "Bridge: 0m ⚡", "Shortcut A→B", [44, 0]);

      for (const [pt, label] of [
        [S, "S"],
        [A, "A"],
        [B, "B"],
        [E, "E"],
      ] as [[number, number], string][]) {
        ctx.fillStyle = "#121028";
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "bold 8.5px JetBrains Mono, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, pt[0], pt[1]);
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const verdict = !bridgeOpen
    ? "Bridge demolished → Split 50/50 at 65 min (Optimal!)"
    : defectPct < 100
    ? `Your best move: Take Shortcut (${shortcutTime}m beats Outer ${outerTime}m by ${outerTime - shortcutTime}m!)`
    : "NASH TRAP! Everyone is stuck at 80m — switching back alone takes 85m!";

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 select-none gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[10.5px] font-mono text-white/65">4,000 DRIVERS · NARROW = CARS÷100</span>
        <span
          className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-full ${
            avgCommute > 65
              ? "bg-symposium-coral/20 text-symposium-coral"
              : "bg-symposium-teal/20 text-symposium-teal"
          }`}
        >
          Avg Trip: {avgCommute} min
        </span>
      </div>

      <canvas ref={canvasRef} className="w-full flex-1 min-h-[155px]" />

      <div
        className={`rounded-lg px-3 py-1.5 font-mono text-[10.5px] border ${
          !bridgeOpen
            ? "bg-symposium-teal/10 border-symposium-teal/35 text-symposium-teal"
            : defectPct === 100
            ? "bg-symposium-coral/15 border-symposium-coral/40 text-symposium-coral"
            : "bg-symposium-amber/[0.12] border-symposium-amber/35 text-symposium-amber"
        }`}
      >
        {verdict}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[10.5px] font-mono text-white/65">
          <span>% Drivers Taking Shortcut:</span>
          <strong className="text-white">{bridgeOpen ? `${defectPct}%` : "Bridge Closed"}</strong>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          disabled={!bridgeOpen}
          value={bridgeOpen ? defectPct : 0}
          onChange={(e) => {
            setCascading(false);
            setDefectPct(parseInt(e.target.value, 10));
          }}
          aria-label="Percentage of drivers using the shortcut bridge"
          className="symposium-slider w-full disabled:opacity-35"
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => {
            setCascading(false);
            setBridgeOpen((b) => !b);
          }}
          className={`px-3 py-2 rounded-lg text-xs font-mono font-semibold border transition-all ${
            bridgeOpen
              ? "bg-white/[0.08] border-white/15 text-white/85 hover:bg-white/15"
              : "bg-symposium-amber/20 border-symposium-amber text-symposium-amber"
          }`}
        >
          {bridgeOpen ? "Demolish Bridge (→ 65m)" : "+ Rebuild 0-Min Bridge"}
        </button>

        <button
          onClick={() => {
            setBridgeOpen(true);
            setDefectPct(0);
            setCascading(true);
          }}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono font-semibold bg-symposium-amber text-symposium-obsidian hover:brightness-110 transition-all"
        >
          <Play className="w-3.5 h-3.5" /> Watch Selfish Cascade
        </button>
      </div>
    </div>
  );
};

/**
 * 3. FULL SECTION 1 — Congestion Toll Mechanism Design Lab (Honest 64m–80m Scale + 4-Regime Narration)
 */
export const BraessTollLab: React.FC = () => {
  const [tollMin, setTollMin] = useState<number>(0);

  // Exact Wardrop equilibrium: 40 + 40p + T = 65 + 20p => p = clamp((25 - T) / 20, 0, 1)
  const p = Math.max(0, Math.min(1, (25 - tollMin) / 20));
  const narrowMin = 20 + 20 * p;
  const actualDriveTime = p * (2 * narrowMin) + (1 - p) * (narrowMin + 45);
  const barPct = Math.max(4, Math.min(100, ((actualDriveTime - 64) / 16) * 100));

  const regimeNote =
    tollMin === 0
      ? "Free bridge → 100% defect → 80.0m Nash jam. Drag right to add a Pigouvian toll →"
      : tollMin <= 5
      ? `Still cheaper than Outer (80m + ${tollMin}m toll ≤ 85m)! A tiny toll ≤ 5m deters nobody—keep dragging past 5m →`
      : tollMin <= 20
      ? `Toll deters excess defectors (${Math.round(p * 100)}% on bridge) → actual drive melts to ${actualDriveTime.toFixed(1)}m!`
      : tollMin <= 24
      ? `Sweet spot! At ~${Math.round(p * 100)}% bridge usage, avg drive hits ${actualDriveTime.toFixed(1)}m—even faster than demolishing it (65.0m)!`
      : "Optimal Pigouvian ceiling: 0% shortcut defection, back to 65.0m without demolishing concrete.";

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 sm:p-5 select-none gap-3">
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className="text-white/75">CONGESTION TOLL ON BRIDGE A→B</span>
        <span className={actualDriveTime <= 66 ? "text-symposium-emerald font-bold" : "text-symposium-coral font-bold"}>
          Actual Drive: {actualDriveTime.toFixed(1)} min
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 font-mono text-xs my-auto">
        <div className="rounded-xl p-3 bg-white/5 border border-white/10">
          <div className="text-[9.5px] text-white/50">BRIDGE TOLL</div>
          <div className="text-xl font-bold text-symposium-amber mt-0.5">${(tollMin * 0.5).toFixed(2)}</div>
          <div className="text-[9.5px] text-white/45">({tollMin} min-equiv friction)</div>
        </div>
        <div className="rounded-xl p-3 bg-white/5 border border-white/10">
          <div className="text-[9.5px] text-white/50">SHORTCUT USERS</div>
          <div className="text-xl font-bold text-symposium-teal mt-0.5">{Math.round(p * 100)}%</div>
          <div className="text-[9.5px] text-white/45">of 4,000 commuters</div>
        </div>
      </div>

      <div className="space-y-1.5 font-mono text-[10.5px]">
        <div className="flex justify-between">
          <span className="text-white/70">Actual Travel Time (excluding toll)</span>
          <span className={actualDriveTime <= 66 ? "text-symposium-emerald font-bold" : "text-symposium-coral font-bold"}>
            {actualDriveTime.toFixed(1)} min
          </span>
        </div>
        <div className="h-3 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-150"
            style={{
              width: `${barPct}%`,
              background: actualDriveTime <= 66 ? "#34D399" : actualDriveTime < 74 ? "#E9A16B" : "#F97B5C",
            }}
          />
        </div>
        <div className="flex justify-between text-[9px] text-white/45">
          <span>64.7m Best</span>
          <span>80m Free-Bridge Jam</span>
        </div>
      </div>

      <div className="space-y-1.5">
        <input
          type="range"
          min={0}
          max={30}
          step={1}
          value={tollMin}
          onChange={(e) => setTollMin(parseInt(e.target.value, 10))}
          aria-label="Congestion toll level"
          className="symposium-slider w-full"
        />
        <div className="text-[10px] font-mono text-center text-white/65 leading-snug">
          {regimeNote}
        </div>
      </div>
    </div>
  );
};
