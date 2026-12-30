import React, { useEffect, useRef, useState } from "react";

interface CarParticle {
  t: number; // 0..1 progress along assigned route
  speed: number;
  route: "top" | "bottom" | "shortcut";
}

function pointOnRoute(route: CarParticle["route"], t: number, W: number, H: number): [number, number] {
  const S: [number, number] = [W * 0.12, H * 0.5];
  const A: [number, number] = [W * 0.5, H * 0.18];
  const B: [number, number] = [W * 0.5, H * 0.82];
  const E: [number, number] = [W * 0.88, H * 0.5];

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
  // shortcut: S -> A -> B -> E
  if (t < 0.38) return lerp(S, A, t / 0.38);
  if (t < 0.62) return lerp(A, B, (t - 0.38) / 0.24);
  return lerp(B, E, (t - 0.62) / 0.38);
}

/**
 * HOOK VISUAL: Auto-cycling live particle flow network demonstrating Braess's Paradox.
 * Every 4.5s the 0-minute Express Bridge opens, drawing all particles into a coral traffic jam (65m -> 80m)!
 */
export const BraessHookVisual: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [bridgeOpen, setBridgeOpen] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setBridgeOpen((prev) => !prev);
    }, 4400);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cars: CarParticle[] = Array.from({ length: 26 }, (_, i) => ({
      t: i / 26,
      speed: 0.0055,
      route: bridgeOpen ? "shortcut" : i % 2 === 0 ? "top" : "bottom",
    }));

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

      const S = [W * 0.12, H * 0.5];
      const A = [W * 0.5, H * 0.18];
      const B = [W * 0.5, H * 0.82];
      const E = [W * 0.88, H * 0.5];

      const drawEdge = (p1: number[], p2: number[], color: string, width: number, dashed = false) => {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        if (dashed) ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(p1[0], p1[1]);
        ctx.lineTo(p2[0], p2[1]);
        ctx.stroke();
        ctx.restore();
      };

      const bottleneckColor = bridgeOpen ? "rgba(249,123,92,0.85)" : "rgba(68,207,203,0.65)";
      const highwayColor = bridgeOpen ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.28)";

      // Narrow variable roads (S->A and B->E)
      drawEdge(S, A, bottleneckColor, bridgeOpen ? 5 : 3);
      drawEdge(B, E, bottleneckColor, bridgeOpen ? 5 : 3);
      // Wide fixed highways (A->E and S->B)
      drawEdge(A, E, highwayColor, 2.2);
      drawEdge(S, B, highwayColor, 2.2);

      // Express bridge (A->B)
      if (bridgeOpen) {
        drawEdge(A, B, "#E9A16B", 3.5);
      } else {
        drawEdge(A, B, "rgba(233,161,107,0.18)", 1.5, true);
      }

      // Move & draw particles
      const baseSpeed = bridgeOpen ? 0.0033 : 0.0068; // Literally slower when bridge is open!
      for (const car of cars) {
        car.t = (car.t + baseSpeed) % 1;
        const [x, y] = pointOnRoute(car.route, car.t, W, H);
        ctx.fillStyle = bridgeOpen ? "#F97B5C" : "#44CFCB";
        ctx.shadowColor = bridgeOpen ? "rgba(249,123,92,0.8)" : "rgba(68,207,203,0.8)";
        ctx.shadowBlur = 7;
        ctx.beginPath();
        ctx.arc(x, y, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // Nodes
      const nodes = [
        { p: S, label: "START", color: "#FFFFFF" },
        { p: A, label: "A", color: "#E9A16B" },
        { p: B, label: "B", color: "#E9A16B" },
        { p: E, label: "END", color: "#FFFFFF" },
      ];
      for (const n of nodes) {
        ctx.fillStyle = "#0C0B1A";
        ctx.strokeStyle = n.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(n.p[0], n.p[1], 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = n.color;
        ctx.font = "bold 8px JetBrains Mono, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(n.label === "START" ? "S" : n.label === "END" ? "E" : n.label, n.p[0], n.p[1]);
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [bridgeOpen]);

  return (
    <div className="w-full h-full flex flex-col justify-between p-3.5 select-none">
      <div className="flex items-center justify-between font-mono text-[10px]">
        <span className={bridgeOpen ? "text-symposium-amber font-semibold" : "text-white/55"}>
          {bridgeOpen ? "⚡ 0-MIN SHORTCUT OPEN" : "SHORTCUT CLOSED"}
        </span>
        <span className={bridgeOpen ? "text-symposium-coral font-bold" : "text-symposium-teal font-bold"}>
          AVG TRIP: {bridgeOpen ? "80 MIN (+23% SLOWER)" : "65 MIN"}
        </span>
      </div>
      <canvas ref={canvasRef} className="w-full flex-1 min-h-[150px]" />
      <div className="text-[10px] font-mono text-center text-white/55">
        {bridgeOpen
          ? "Every selfish driver defects to S → A → B → E, jamming both narrow legs"
          : "Traffic splits cleanly 50/50 across Top and Bottom routes"}
      </div>
    </div>
  );
};

/**
 * INTERACTIVE BRAESS LAB:
 * Toggle the 0-minute Express Bridge ON/OFF AND toggle Selfish Nash Equilibrium vs Coordinated Optimum!
 */
export const BraessInteractiveLab: React.FC = () => {
  const [bridgeOpen, setBridgeOpen] = useState<boolean>(false);
  const [selfishMode, setSelfishMode] = useState<boolean>(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Commuters = 4,000
  const useShortcut = bridgeOpen && selfishMode;
  const avgCommute = useShortcut ? 80 : 65;
  const saTime = useShortcut ? 40 : 20;
  const beTime = useShortcut ? 40 : 20;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cars: CarParticle[] = Array.from({ length: 32 }, (_, i) => ({
      t: i / 32,
      speed: 0.005,
      route: useShortcut ? "shortcut" : i % 2 === 0 ? "top" : "bottom",
    }));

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

      const S = [W * 0.11, H * 0.5];
      const A = [W * 0.5, H * 0.17];
      const B = [W * 0.5, H * 0.83];
      const E = [W * 0.89, H * 0.5];

      const drawRoad = (p1: number[], p2: number[], color: string, width: number, label: string, offset: [number, number], dashed = false) => {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        if (dashed) ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(p1[0], p1[1]);
        ctx.lineTo(p2[0], p2[1]);
        ctx.stroke();
        ctx.restore();

        const mx = (p1[0] + p2[0]) / 2 + offset[0];
        const my = (p1[1] + p2[1]) / 2 + offset[1];
        ctx.fillStyle = "rgba(12,11,26,0.88)";
        ctx.fillRect(mx - 26, my - 9, 52, 18);
        ctx.fillStyle = color;
        ctx.font = "600 9px JetBrains Mono, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, mx, my);
      };

      const bottleneckCol = useShortcut ? "#F97B5C" : "#44CFCB";
      drawRoad(S, A, bottleneckCol, useShortcut ? 5 : 3, `${saTime} min`, [-12, -10]);
      drawRoad(B, E, bottleneckCol, useShortcut ? 5 : 3, `${beTime} min`, [12, 12]);
      drawRoad(A, E, "rgba(255,255,255,0.45)", 2.2, "45 min", [14, -10]);
      drawRoad(S, B, "rgba(255,255,255,0.45)", 2.2, "45 min", [-14, 12]);

      if (bridgeOpen) {
        drawRoad(A, B, "#E9A16B", 3.5, "0 min ⚡", [28, 0]);
      } else {
        ctx.save();
        ctx.strokeStyle = "rgba(255,255,255,0.12)";
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        ctx.moveTo(A[0], A[1]);
        ctx.lineTo(B[0], B[1]);
        ctx.stroke();
        ctx.restore();
      }

      const speed = useShortcut ? 0.0028 : 0.0065;
      for (const car of cars) {
        car.t = (car.t + speed) % 1;
        const [x, y] = pointOnRoute(car.route, car.t, W, H);
        ctx.fillStyle = useShortcut ? "#F97B5C" : "#44CFCB";
        ctx.beginPath();
        ctx.arc(x, y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const [p, label] of [
        [S, "START"],
        [A, "A"],
        [B, "B"],
        [E, "END"],
      ] as [number[], string][]) {
        ctx.fillStyle = "#121028";
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(p[0], p[1], 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "bold 8px JetBrains Mono, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label[0], p[0], p[1]);
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [bridgeOpen, useShortcut, saTime, beTime]);

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 select-none">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-mono text-white/60">4,000 DRIVERS • LIVE SIM</span>
        <span
          className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
            avgCommute > 65
              ? "bg-symposium-coral/20 text-symposium-coral"
              : "bg-symposium-teal/20 text-symposium-teal"
          }`}
        >
          {avgCommute} min avg
        </span>
      </div>

      <canvas ref={canvasRef} className="w-full flex-1 min-h-[140px]" />

      <div className="grid grid-cols-2 gap-2 pt-2">
        <button
          onClick={() => setBridgeOpen((b) => !b)}
          className={`px-3 py-2 rounded-lg text-xs font-mono font-semibold border transition-all ${
            bridgeOpen
              ? "bg-symposium-amber/20 border-symposium-amber text-symposium-amber"
              : "bg-white/5 border-white/15 text-white/80 hover:bg-white/10"
          }`}
        >
          {bridgeOpen ? "Demolish Bridge (A→B)" : "+ Build 0-Min Bridge"}
        </button>
        <button
          onClick={() => setSelfishMode((s) => !s)}
          className={`px-3 py-2 rounded-lg text-xs font-mono font-semibold border transition-all ${
            selfishMode
              ? "bg-symposium-coral/15 border-symposium-coral/50 text-symposium-coral"
              : "bg-symposium-teal/20 border-symposium-teal text-symposium-teal"
          }`}
        >
          {selfishMode ? "Selfish Nash Drivers" : "Coordinated Optimum"}
        </button>
      </div>
    </div>
  );
};
