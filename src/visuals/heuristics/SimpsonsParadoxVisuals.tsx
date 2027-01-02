import React, { useEffect, useMemo, useState } from "react";
import { GitBranch } from "lucide-react";
import { useVisualDisplay } from "../VisualRegistry";

/**
 * Exact 1986 Charig et al. (BMJ) kidney-stone clinical trial data:
 * Treatment A (Open Surgery): Small 81/87 (93.1%), Large 192/263 (73.0%) -> Total 273/350 (78.0%)
 * Treatment B (Keyhole):      Small 234/270 (86.7%), Large 55/80 (68.8%) -> Total 289/350 (82.6%)
 */

/**
 * 1. HOOK VISUAL: Clean 2-phase proof of Simpson's Paradox without spoiling the explanation.
 * Interactive Subgroups / Combined phase tabs let paused readers inspect either step manually.
 */
export const SimpsonHookVisual: React.FC = () => {
  const { compact, isVisible, paused } = useVisualDisplay();
  const [phase, setPhase] = useState<0 | 1>(0);
  const [manualOverride, setManualOverride] = useState(false);
  const prevPausedRef = React.useRef(paused);

  // Clicking Resume in HookStage clears manual tab lock so auto-cycling genuinely resumes!
  useEffect(() => {
    if (prevPausedRef.current && !paused) {
      setManualOverride(false);
    }
    prevPausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    if (!isVisible || manualOverride) return;
    const id = setInterval(() => {
      setPhase((p) => (p === 0 ? 1 : 0));
    }, 4200);
    return () => clearInterval(id);
  }, [isVisible, manualOverride]);

  const renderBarRow = (
    label: string,
    rateA: number,
    fracA: string,
    rateB: number,
    fracB: string,
    highlight: boolean,
    revealed = true
  ) => {
    const aWins = rateA >= rateB;
    return (
      <div
        className={`rounded-xl border transition-all duration-500 ${
          compact ? "px-2 py-1" : "p-2.5 sm:p-3"
        } ${
          !revealed
            ? "bg-white/[0.02] border-dashed border-white/15"
            : highlight
            ? aWins
              ? "bg-symposium-teal/[0.08] border-symposium-teal/45"
              : "bg-symposium-coral/[0.10] border-symposium-coral/55"
            : "bg-white/[0.03] border-white/10 opacity-75"
        }`}
      >
        <div
          className={`flex items-center justify-between gap-2 font-mono ${
            compact ? "text-[9px] mb-1" : "text-[10px] sm:text-[11px] mb-1.5"
          }`}
        >
          <span className="text-white font-semibold truncate">{label}</span>
          {revealed ? (
            <span
              className={`px-1.5 sm:px-2 py-0.5 rounded-full font-bold shrink-0 ${
                compact ? "text-[8.5px]" : "text-[10px]"
              } ${
                aWins
                  ? "bg-symposium-teal/15 text-symposium-teal"
                  : "bg-symposium-coral/20 text-symposium-coral"
              }`}
            >
              {aWins ? "A wins" : compact ? "B WINS!" : "B WINS! (FLIP)"}
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-white/5 text-white/50 shrink-0">
              Next step…
            </span>
          )}
        </div>

        {revealed ? (
          <div className={compact ? "space-y-0.5 font-mono text-[9px]" : "space-y-1 font-mono text-[10px]"}>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className={`${compact ? "w-3" : "w-12"} text-symposium-teal shrink-0`}>
                {compact ? "A" : "Treat A"}
              </span>
              <div className={`flex-1 ${compact ? "h-1.5" : "h-2.5"} rounded-full bg-white/10 overflow-hidden`}>
                <div
                  className="h-full rounded-full bg-symposium-teal transition-all duration-500"
                  style={{ width: `${rateA}%` }}
                />
              </div>
              <span className={`${compact ? "w-[88px]" : "w-[108px]"} text-right text-white/95 shrink-0 whitespace-nowrap`}>
                <strong>{rateA.toFixed(1)}%</strong>{" "}
                <span className="text-white/75">({fracA})</span>
              </span>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className={`${compact ? "w-3" : "w-12"} text-symposium-amber shrink-0`}>
                {compact ? "B" : "Treat B"}
              </span>
              <div className={`flex-1 ${compact ? "h-1.5" : "h-2.5"} rounded-full bg-white/10 overflow-hidden`}>
                <div
                  className="h-full rounded-full bg-symposium-amber transition-all duration-500"
                  style={{ width: `${rateB}%` }}
                />
              </div>
              <span className={`${compact ? "w-[88px]" : "w-[108px]"} text-right text-white/95 shrink-0 whitespace-nowrap`}>
                <strong>{rateB.toFixed(1)}%</strong>{" "}
                <span className="text-white/75">({fracB})</span>
              </span>
            </div>
          </div>
        ) : (
          <div className="py-1.5 text-[11px] font-mono text-white/50 text-center">
            Pool all 700 patients together → Tap &ldquo;Combined&rdquo; to see the flip
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className={`w-full h-full flex flex-col justify-between select-none ${
        compact ? "p-2" : "p-3 sm:p-4"
      }`}
    >
      <div className={`flex flex-wrap items-center justify-between gap-1.5 ${compact ? "mb-1" : "mb-2"}`}>
        <span
          className={`font-mono uppercase tracking-wider text-white/80 leading-snug ${
            compact ? "text-[9px]" : "text-[10px]"
          }`}
        >
          {compact
            ? "1986 Trial · Cure Rate (%)"
            : phase === 0
            ? "Step 1 · Cure Rate (%): Inside BOTH subgroups, Treatment A wins"
            : "Step 2 · Cure Rate (%): Pool the exact same 700 patients → B wins!"}
        </span>
        {!compact && (
          <div className="inline-flex rounded-full bg-white/[0.06] border border-white/10 p-0.5 text-[10px] font-mono shrink-0">
            <button
              type="button"
              onClick={() => {
                setManualOverride(true);
                setPhase(0);
              }}
              className={`px-2 py-0.5 rounded-full transition-colors ${
                phase === 0 ? "bg-symposium-teal text-symposium-obsidian font-bold" : "text-white/65 hover:text-white"
              }`}
            >
              Subgroups
            </button>
            <button
              type="button"
              onClick={() => {
                setManualOverride(true);
                setPhase(1);
              }}
              className={`px-2 py-0.5 rounded-full transition-colors ${
                phase === 1 ? "bg-symposium-coral text-symposium-obsidian font-bold" : "text-white/65 hover:text-white"
              }`}
            >
              Combined
            </button>
          </div>
        )}
      </div>

      <div className={`flex-1 min-h-0 flex flex-col justify-center ${compact ? "gap-1" : "gap-2"}`}>
        {renderBarRow(compact ? "Small Stones" : "Easy Cases (Small Stones)", 93.1, "81/87", 86.7, "234/270", phase === 0, true)}
        {renderBarRow(compact ? "Large Stones" : "Hard Cases (Large Stones)", 73.0, "192/263", 68.8, "55/80", phase === 0, true)}
        {renderBarRow(
          compact ? "Combined (350 each)" : "Combined Total (350 each)",
          78.0,
          "273/350",
          82.6,
          "289/350",
          phase === 1,
          compact || phase === 1
        )}
      </div>

      {!compact && (
        <div className="mt-2 pt-1.5 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-1.5 text-[10px] font-mono text-white/55">
          <span>Charig et al. (1986, BMJ) · % cured (cured/total)</span>
          <span className="text-symposium-amber">Look closely at the patient counts (bottom numbers)!</span>
        </div>
      )}
    </div>
  );
};

/**
 * 2. MAIN KP 1 (Interactive): The Case-Mix Mixer.
 * Supports smooth symmetric skew slider (50%..85%) AND exact 1986 Charig trial preset
 * (A: 87 easy / 263 hard; B: 270 easy / 80 hard -> exact 273/350 vs 289/350!).
 * Displays visual Easy/Hard workload stacked bars and honest 3-state badge (A leads / Tie / B leads).
 */
export const SimpsonCaseMixLab: React.FC = () => {
  // mode = "exact1986" reproduces Charig's exact 357 small / 343 large split;
  // mode = "slider" smoothly shifts hard-case share from 50% (fair baseline) to 85%.
  const [mode, setMode] = useState<"slider" | "exact1986">("slider");
  const [hardPctA, setHardPctA] = useState<number>(50);

  const N = 350;
  // Exact Charig subgroup rates
  const rEasyA = 81 / 87; // 93.103%
  const rHardA = 192 / 263; // 73.004%
  const rEasyB = 234 / 270; // 86.667%
  const rHardB = 55 / 80; // 68.750%

  const hardA = mode === "exact1986" ? 263 : Math.round((N * hardPctA) / 100);
  const easyA = N - hardA;
  const hardB = mode === "exact1986" ? 80 : N - hardA;
  const easyB = N - hardB;

  const actualHardPctA = Math.round((hardA / N) * 100);
  const actualHardPctB = Math.round((hardB / N) * 100);

  const winEasyA = mode === "exact1986" ? 81 : Math.round(easyA * rEasyA);
  const winHardA = mode === "exact1986" ? 192 : Math.round(hardA * rHardA);
  const totalWinA = winEasyA + winHardA;
  const pctA = ((totalWinA / N) * 100).toFixed(1);

  const winEasyB = mode === "exact1986" ? 234 : Math.round(easyB * rEasyB);
  const winHardB = mode === "exact1986" ? 55 : Math.round(hardB * rHardB);
  const totalWinB = winEasyB + winHardB;
  const pctB = ((totalWinB / N) * 100).toFixed(1);

  const state: "a-leads" | "tie" | "b-leads" =
    totalWinB > totalWinA ? "b-leads" : totalWinB === totalWinA ? "tie" : "a-leads";

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-3 select-none">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-teal">
            Live Case-Mix Mixer · Cure Rate (%) Across 700 Patients
          </div>
          <div className="text-[11px] text-white/65">
            Both A&apos;s and B&apos;s subgroup cure rates are <strong className="text-white">frozen</strong>. Only who gets the hard cases changes.
          </div>
        </div>
        <span
          className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-bold shrink-0 ${
            state === "b-leads"
              ? "bg-symposium-coral/20 text-symposium-coral border border-symposium-coral/50"
              : state === "tie"
              ? "bg-symposium-amber/20 text-symposium-amber border border-symposium-amber/50"
              : "bg-symposium-emerald/15 text-symposium-emerald border border-symposium-emerald/45"
          }`}
        >
          {state === "b-leads"
            ? "PARADOX ACTIVE: B Leads Overall!"
            : state === "tie"
            ? `Exact Tie (${pctA}% vs ${pctB}%)`
            : "Aligned: A Leads Overall"}
        </span>
      </div>

      {/* Frozen Subgroup Truth Strip */}
      <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
        <div className="rounded-lg p-2.5 bg-white/[0.04] border border-white/10">
          <div className="text-[10px] text-white/50 uppercase">Easy (Small Stones · Locked)</div>
          <div className="mt-1 flex items-center justify-between">
            <span className="text-symposium-teal font-bold">A: 93.1%</span>
            <span className="text-white/40">&gt;</span>
            <span className="text-symposium-amber">B: 86.7%</span>
          </div>
          <div className="text-[10px] text-white/55 mt-1 flex flex-wrap justify-between gap-x-2 gap-y-0.5">
            <span className="whitespace-nowrap">A: {winEasyA}/{easyA}</span>
            <span className="whitespace-nowrap">B: {winEasyB}/{easyB}</span>
          </div>
        </div>
        <div className="rounded-lg p-2.5 bg-white/[0.04] border border-white/10">
          <div className="text-[10px] text-white/50 uppercase">Hard (Large Stones · Locked)</div>
          <div className="mt-1 flex items-center justify-between">
            <span className="text-symposium-teal font-bold">A: 73.0%</span>
            <span className="text-white/40">&gt;</span>
            <span className="text-symposium-amber">B: 68.8%</span>
          </div>
          <div className="text-[10px] text-white/55 mt-1 flex flex-wrap justify-between gap-x-2 gap-y-0.5">
            <span className="whitespace-nowrap">A: {winHardA}/{hardA}</span>
            <span className="whitespace-nowrap">B: {winHardB}/{hardB}</span>
          </div>
        </div>
      </div>

      {/* Visual Workload Mix Bars (so the reader SEES the easy/hard split!) */}
      <div className="rounded-xl p-3 bg-white/[0.03] border border-white/10 space-y-2 font-mono text-[10px]">
        <div className="flex flex-wrap items-center justify-between gap-1 text-white/60">
          <span className="uppercase tracking-wider">Workload Mix (350 Patients Each)</span>
          <span>
            <span className="text-symposium-emerald">■ Easy</span>{" "}
            <span className="text-symposium-coral ml-2">■ Hard</span>
          </span>
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="w-14 text-symposium-teal shrink-0">A&apos;s load</span>
            <div className="flex-1 h-2.5 rounded-full overflow-hidden flex bg-white/10">
              <div className="bg-symposium-emerald/80 transition-all" style={{ width: `${100 - actualHardPctA}%` }} />
              <div className="bg-symposium-coral/85 transition-all" style={{ width: `${actualHardPctA}%` }} />
            </div>
            <span className="w-20 text-right text-white/75 shrink-0">{actualHardPctA}% hard</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-14 text-symposium-amber shrink-0">B&apos;s load</span>
            <div className="flex-1 h-2.5 rounded-full overflow-hidden flex bg-white/10">
              <div className="bg-symposium-emerald/80 transition-all" style={{ width: `${100 - actualHardPctB}%` }} />
              <div className="bg-symposium-coral/85 transition-all" style={{ width: `${actualHardPctB}%` }} />
            </div>
            <span className="w-20 text-right text-white/75 shrink-0">{actualHardPctB}% hard</span>
          </div>
        </div>
      </div>

      {/* Overall Combined Scoreboard */}
      <div
        className={`rounded-xl p-3 border transition-colors ${
          state === "b-leads"
            ? "bg-symposium-coral/[0.08] border-symposium-coral/45"
            : "bg-white/[0.04] border-white/10"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-mono mb-2">
          <span className="text-white font-semibold uppercase tracking-wider">
            Combined Cure Rate Scoreboard
          </span>
          <span className="text-[10px] text-white/55">Flips at 65% hard-case load (tie at 63–64%)</span>
        </div>

        <div className="space-y-2 font-mono text-xs">
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-symposium-teal font-semibold">Treatment A Overall</span>
              <span className="text-white font-bold">
                {pctA}% <span className="text-white/50 font-normal">({totalWinA}/350)</span>
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-symposium-teal rounded-full transition-all duration-200"
                style={{ width: `${Number(pctA)}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="text-symposium-amber font-semibold">Treatment B Overall</span>
              <span className="text-white font-bold">
                {pctB}% <span className="text-white/50 font-normal">({totalWinB}/350)</span>
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-symposium-amber rounded-full transition-all duration-200"
                style={{ width: `${Number(pctB)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="pt-2 border-t border-white/10 space-y-2" data-no-swipe="true">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <span className="text-white/80">
            {mode === "exact1986"
              ? "Exact 1986 counts (357 easy / 343 hard): A = 75% hard, B = 23% hard"
              : (
                <>
                  Swap hard cases B → A (350 easy / 350 hard):{" "}
                  <strong className="text-symposium-coral">{actualHardPctA}% hard on A</strong>
                </>
              )}
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setMode("slider");
                setHardPctA(50);
              }}
              className={`px-2.5 py-0.5 rounded-full text-[10px] border ${
                mode === "slider" && hardPctA === 50
                  ? "bg-symposium-emerald/20 border-symposium-emerald text-symposium-emerald font-semibold"
                  : "bg-white/5 border-white/15 text-white/70 hover:text-white"
              }`}
            >
              50% Fair Mix
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("exact1986");
                setHardPctA(75);
              }}
              className={`px-2.5 py-0.5 rounded-full text-[10px] border ${
                mode === "exact1986"
                  ? "bg-symposium-coral/20 border-symposium-coral text-symposium-coral font-semibold"
                  : "bg-white/5 border-white/15 text-white/70 hover:text-white"
              }`}
            >
              Exact 1986 Trial (75% / 23%) ★
            </button>
          </div>
        </div>
        <input
          type="range"
          min={50}
          max={85}
          step={1}
          value={actualHardPctA}
          aria-label="Share of hard large-stone cases assigned to Treatment A"
          onChange={(e) => {
            setMode("slider");
            setHardPctA(Number(e.target.value));
          }}
          className="symposium-slider w-full"
        />
      </div>
    </div>
  );
};

/**
 * 3. MAIN KP 2 (Interactive): Slope-Reversal Geometry (2D Scatter & Regression).
 * At separation = 0%, all 3 cohorts sit along the EXACT same +4.2 pts/hr line (Pooled = +4.2 pts/hr!).
 * Dragging separation upward shifts tougher courses right (more hours) and down (harder grading scale),
 * cleanly flipping the pooled trend negative while every group stays +4.2 pts/hr.
 */
export const SimpsonSlopeLab: React.FC = () => {
  const [separation, setSeparation] = useState<number>(0);

  const cohorts = useMemo(() => {
    const slope = 4.2; // Strictly positive within every single course!
    const s = separation / 100;
    const groups = [
      { name: "Intro", color: "#34D399", dir: -1 },
      { name: "Mid", color: "#44CFCB", dir: 0 },
      { name: "Advanced", color: "#E9A16B", dir: 1 },
    ];
    const pts: { x: number; y: number; color: string }[] = [];
    const lines: { name: string; color: string; x1: number; y1: number; x2: number; y2: number }[] = [];

    groups.forEach((g) => {
      // At s=0: groups sit cleanly along y = 60 + 4.2*(x - 5) with ZERO duplicate coordinates!
      const cx = 5.0 + g.dir * (2.25 + 0.75 * s);
      const baseAlignedY = 60 + slope * (cx - 5.0);
      // As s increases, tougher courses grade on stricter raw curves (lower baseline scores)
      const cy = baseAlignedY - g.dir * (42 * s);

      const localXs = [-1.0, -0.5, 0, 0.5, 1.0];
      // Strictly even-symmetric, zero-mean, zero-slope-bias jitter: sum(j)=0, sum(dx*j)=0 -> exact +4.20 pts/hr!
      const jitter = [0.9, -1.8, 1.8, -1.8, 0.9];
      localXs.forEach((dx, j) => {
        const x = Math.max(0.5, Math.min(9.5, cx + dx));
        const y = Math.max(14, Math.min(96, cy + slope * dx + jitter[j]));
        pts.push({ x, y, color: g.color });
      });

      const x1 = Math.max(0.5, cx - 1.1);
      const x2 = Math.min(9.5, cx + 1.1);
      lines.push({
        name: g.name,
        color: g.color,
        x1,
        y1: Math.max(14, Math.min(96, cy + slope * (x1 - cx))),
        x2,
        y2: Math.max(14, Math.min(96, cy + slope * (x2 - cx))),
      });
    });

    // Exact Ordinary Least Squares (OLS) on pooled students
    const mx = pts.reduce((a, p) => a + p.x, 0) / pts.length;
    const my = pts.reduce((a, p) => a + p.y, 0) / pts.length;
    let num = 0;
    let den = 0;
    for (const p of pts) {
      num += (p.x - mx) * (p.y - my);
      den += (p.x - mx) * (p.x - mx);
    }
    const pooledSlope = den > 0 ? num / den : 0;
    const pooledIntercept = my - pooledSlope * mx;

    return { pts, lines, pooledSlope, pooledIntercept };
  }, [separation]);

  const W = 420;
  const H = 230;
  const padL = 46;
  const padR = 18;
  const padT = 18;
  const padB = 36;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const toX = (x: number) => padL + (x / 10) * plotW;
  // Honest zero baseline (0..100 pts) — no unlabeled truncated y=10 axis!
  const toY = (y: number) => padT + plotH - (y / 100) * plotH;

  const pX1 = 0.8;
  const pX2 = 9.2;
  const pY1 = Math.max(2, Math.min(98, cohorts.pooledIntercept + cohorts.pooledSlope * pX1));
  const pY2 = Math.max(2, Math.min(98, cohorts.pooledIntercept + cohorts.pooledSlope * pX2));
  const flipped = cohorts.pooledSlope < 0;

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-2 select-none">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-amber">
            Geometry of Reversal · Study Hours vs. Raw Exam Score
          </div>
          <div className="text-[11px] text-white/65">
            Inside every course, extra study adds <strong className="text-symposium-emerald">+4.2 pts/hr</strong>—even when harder courses have stricter grading curves.
          </div>
        </div>
        <span
          className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold shrink-0 ${
            flipped
              ? "bg-symposium-coral/20 text-symposium-coral border border-symposium-coral/50"
              : "bg-symposium-emerald/15 text-symposium-emerald border border-symposium-emerald/45"
          }`}
        >
          Pooled: {cohorts.pooledSlope >= 0 ? "+" : ""}
          {cohorts.pooledSlope.toFixed(1)} pts/hr
        </span>
      </div>

      {/* Dedicated clean top legend (eliminates all overlapping SVG tip labels!) */}
      <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono text-white/75 pt-0.5">
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-symposium-emerald" /> Intro
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-symposium-teal" /> Mid
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-symposium-amber" /> Advanced
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className={`w-4 border-t-2 border-dashed ${
              flipped ? "border-symposium-coral" : "border-white/70"
            }`}
          />
          <span className={flipped ? "text-symposium-coral font-semibold" : ""}>Pooled Trend</span>
        </span>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full flex-1 min-h-[175px]">
        {[0, 20, 40, 60, 80, 100].map((v) => (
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
              x={padL - 8}
              y={toY(v) + 3.5}
              textAnchor="end"
              fill="rgba(255,255,255,0.6)"
              fontSize="10.5"
              fontFamily="JetBrains Mono, monospace"
            >
              {v}
            </text>
          </g>
        ))}

        {[0, 2, 4, 6, 8, 10].map((h) => (
          <text
            key={h}
            x={toX(h)}
            y={H - padB + 15}
            textAnchor="middle"
            fill="rgba(255,255,255,0.6)"
            fontSize="10.5"
            fontFamily="JetBrains Mono, monospace"
          >
            {h}h
          </text>
        ))}

        <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="rgba(255,255,255,0.28)" />
        <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="rgba(255,255,255,0.28)" />

        {/* Group trendlines first, then scatter points, then Pooled OLS ON TOP so dashed line is always visible! */}
        {cohorts.lines.map((ln) => (
          <line
            key={ln.name}
            x1={toX(ln.x1)}
            y1={toY(ln.y1)}
            x2={toX(ln.x2)}
            y2={toY(ln.y2)}
            stroke={ln.color}
            strokeWidth="2.4"
          />
        ))}

        {cohorts.pts.map((p, idx) => (
          <circle key={idx} cx={toX(p.x)} cy={toY(p.y)} r="3.4" fill={p.color} fillOpacity="0.9" />
        ))}

        <line
          x1={toX(pX1)}
          y1={toY(pY1)}
          x2={toX(pX2)}
          y2={toY(pY2)}
          stroke={flipped ? "#F97B5C" : "#FFFFFF"}
          strokeWidth="2.4"
          strokeDasharray="6 4"
        />

        <text
          x={padL + plotW / 2}
          y={H - 4}
          textAnchor="middle"
          fill="rgba(255,255,255,0.7)"
          fontSize="10.5"
          fontFamily="JetBrains Mono, monospace"
        >
          Weekly Study Hours
        </text>
        <text
          x={13}
          y={padT + plotH / 2}
          textAnchor="middle"
          transform={`rotate(-90 13 ${padT + plotH / 2})`}
          fill="rgba(255,255,255,0.7)"
          fontSize="10.5"
          fontFamily="JetBrains Mono, monospace"
        >
          Raw Exam Score (pts)
        </text>
      </svg>

      <div className="pt-2 border-t border-white/10 space-y-1.5" data-no-swipe="true">
        <div className="flex flex-wrap justify-between gap-1.5 text-xs font-mono">
          <span className="text-white/80">
            Course Difficulty Gap: <strong className="text-symposium-amber">{separation}%</strong>
          </span>
          <span className="text-[10px] text-white/60">
            {separation === 0
              ? "Aligned at +4.2 pts/hr — drag right to add stricter grading curves →"
              : !flipped
              ? "Pooled slope is flattening — drag past 30% to flip it negative!"
              : "Pooled trend slopes DOWN even though every course slopes UP!"}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={separation}
          aria-label="Course difficulty grading gap percentage"
          onChange={(e) => setSeparation(Number(e.target.value))}
          className="symposium-slider w-full"
        />
      </div>
    </div>
  );
};

/**
 * 4. MAIN KP 3: ALL SIX published major 1973 UC Berkeley departments (Bickel et al., Science 1975).
 * Consistent M / W order everywhere + visible applicant-share bars showing the volume skew.
 */
export const SimpsonBerkeleyVisual: React.FC = () => {
  // Exact Bickel et al. (Science, 1975) 6 largest departments (total: 2,691 men, 1,835 women)
  const depts = [
    { dept: "Dept A", label: "Open", men: 62, women: 82, mApps: 825, wApps: 108 },
    { dept: "Dept B", label: "Open", men: 63, women: 68, mApps: 560, wApps: 25 },
    { dept: "Dept C", label: "Tight", men: 37, women: 34, mApps: 325, wApps: 593 },
    { dept: "Dept D", label: "Tight", men: 33, women: 35, mApps: 417, wApps: 375 },
    { dept: "Dept E", label: "Tight", men: 28, women: 24, mApps: 191, wApps: 393 },
    { dept: "Dept F", label: "Brutal", men: 6, women: 7, mApps: 373, wApps: 341 },
  ];
  const totalMen = 2691;
  const totalWomen = 1835;

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-2 select-none">
      <div>
        <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-teal">
          UC Berkeley 1973 Admissions · 6 Largest Departments (Bickel et al.)
        </div>
        <div className="text-[11px] text-white/70 mt-0.5">
          All 85 depts: Men 44% vs Women 35% (6 largest below: 44.5% vs 30.4%). Yet women had higher rates in 4 of the 6!
        </div>
      </div>

      {/* Real stacked application-share summary bars showing the true causal skew! */}
      <div className="rounded-lg p-2.5 bg-white/[0.03] border border-white/10 space-y-1.5 font-mono text-[9.5px]">
        <div className="flex justify-between text-white/60">
          <span>WHERE EACH GENDER APPLIED</span>
          <span>
            <span className="text-symposium-emerald">■ Open A–B</span>{" "}
            <span className="text-symposium-coral ml-1.5">■ Tight C–F</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-11 text-symposium-teal shrink-0">Men</span>
          <div className="flex-1 h-2 rounded-full overflow-hidden flex bg-white/10">
            <div className="bg-symposium-emerald/85" style={{ width: "51.5%" }} />
            <div className="bg-symposium-coral/80" style={{ width: "48.5%" }} />
          </div>
          <span className="text-right text-white/80 shrink-0 whitespace-nowrap">51.5% Open · 48.5% Tight</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-11 text-symposium-amber shrink-0">Women</span>
          <div className="flex-1 h-2 rounded-full overflow-hidden flex bg-white/10">
            <div className="bg-symposium-emerald/85" style={{ width: "7.2%" }} />
            <div className="bg-symposium-coral/80" style={{ width: "92.8%" }} />
          </div>
          <span className="text-right text-white/80 shrink-0 whitespace-nowrap">7.2% Open · 92.8% Tight</span>
        </div>
      </div>

      <div className="space-y-1.5 my-auto font-mono text-[10px]">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[9px] text-white/55 uppercase tracking-wider px-0.5">
          <span>Admit Rate (M vs W)</span>
          <span>Applicants (Share)</span>
        </div>
        {depts.map((d) => {
          const mOfMen = Math.round((d.mApps / totalMen) * 100);
          const wOfWomen = Math.round((d.wApps / totalWomen) * 100);
          const wHigher = d.women > d.men;
          return (
            <div key={d.dept} className="rounded-lg px-2.5 py-1.5 bg-white/[0.04] border border-white/10">
              <div className="flex flex-wrap items-center justify-between gap-1 text-white/90 mb-1">
                <div className="flex items-center gap-1.5">
                  <strong>{d.dept}</strong>
                  <span className="text-white/45">({d.label})</span>
                  <span
                    className={`text-[9px] px-1.5 py-0.5 rounded-full font-semibold ${
                      wHigher
                        ? "bg-symposium-amber/15 text-symposium-amber"
                        : "bg-symposium-teal/15 text-symposium-teal"
                    }`}
                  >
                    {wHigher ? "W higher" : "M higher"}
                  </span>
                </div>
                <span className="text-[9.5px] text-white/65 whitespace-nowrap">
                  <span className="text-symposium-teal">{d.mApps} M ({mOfMen}%)</span> ·{" "}
                  <span className="text-symposium-amber">{d.wApps} W ({wOfWomen}%)</span>
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-white/60 w-4">M</span>
                  <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full bg-symposium-teal rounded-full" style={{ width: `${d.men}%` }} />
                  </div>
                  <span className="w-7 text-right text-symposium-teal font-semibold">{d.men}%</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-white/60 w-4">W</span>
                  <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full bg-symposium-amber rounded-full" style={{ width: `${d.women}%` }} />
                  </div>
                  <span className="w-7 text-right text-symposium-amber font-semibold">{d.women}%</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/**
 * 5. FULL SEC 1 (Interactive): Judea Pearl's Causal Graph Switch.
 * Draws TRUE SVG causal graphs (Confounder triangle fork vs Mediator two-path diamond)
 * AND dynamically relabels the exact same 700-patient numbers underneath so a total newcomer
 * can trace why Case 1 -> Split (pick A) and Case 2 -> Pool (pick B)!
 */
export const SimpsonCausalDagLab: React.FC = () => {
  const [story, setStory] = useState<"confounder" | "mediator">("confounder");

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-3 select-none">
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-violet">
            Same 700-Patient Table · Opposite Right Decisions
          </div>
          <div className="text-[11px] text-white/65">
            Numbers alone can&apos;t tell you whether to split or pool. The causal arrows decide.
          </div>
        </div>
        <GitBranch className="w-4 h-4 text-symposium-violet shrink-0" />
      </div>

      {/* Plain-English Toggle Buttons */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setStory("confounder")}
          className={`px-3 py-2 rounded-xl text-left border transition-all ${
            story === "confounder"
              ? "bg-symposium-teal/15 border-symposium-teal text-white"
              : "bg-white/[0.04] border-white/10 text-white/60 hover:text-white"
          }`}
        >
          <div className="text-[10px] font-mono uppercase text-symposium-teal">
            Case 1 · Pre-Existing Cause
          </div>
          <div className="text-xs font-semibold mt-0.5">Stone Size (Confounder)</div>
        </button>
        <button
          type="button"
          onClick={() => setStory("mediator")}
          className={`px-3 py-2 rounded-xl text-left border transition-all ${
            story === "mediator"
              ? "bg-symposium-amber/15 border-symposium-amber text-white"
              : "bg-white/[0.04] border-white/10 text-white/60 hover:text-white"
          }`}
        >
          <div className="text-[10px] font-mono uppercase text-symposium-amber">
            Case 2 · Drug Side Effect
          </div>
          <div className="text-xs font-semibold mt-0.5">Blood Pressure (Mediator)</div>
        </button>
      </div>

      {/* TRUE Responsive SVG Causal Graph */}
      <div className="rounded-xl p-3 bg-white/[0.04] border border-white/10 space-y-2.5 my-auto">
        <svg viewBox="0 0 380 128" className="w-full h-[118px]">
          <defs>
            <marker id="arr-coral" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#F97B5C" />
            </marker>
            <marker id="arr-teal" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#44CFCB" />
            </marker>
            <marker id="arr-amber" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#E9A16B" />
            </marker>
          </defs>

          {story === "confounder" ? (
            <>
              <rect x="130" y="6" width="120" height="28" rx="8" fill="rgba(249,123,92,0.18)" stroke="#F97B5C" strokeWidth="1.5" />
              <text x="190" y="24" textAnchor="middle" fill="#F97B5C" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                Stone Size
              </text>

              <rect x="16" y="76" width="114" height="28" rx="8" fill="rgba(68,207,203,0.18)" stroke="#44CFCB" strokeWidth="1.5" />
              <text x="73" y="94" textAnchor="middle" fill="#44CFCB" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                Treatment
              </text>

              <rect x="250" y="76" width="114" height="28" rx="8" fill="rgba(52,211,153,0.18)" stroke="#34D399" strokeWidth="1.5" />
              <text x="307" y="94" textAnchor="middle" fill="#34D399" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                Recovery
              </text>

              <line x1="158" y1="35" x2="94" y2="73" stroke="#F97B5C" strokeWidth="2" markerEnd="url(#arr-coral)" />
              <text x="106" y="54" textAnchor="end" fill="#F97B5C" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                skews choice
              </text>

              <line x1="222" y1="35" x2="286" y2="73" stroke="#F97B5C" strokeWidth="2" markerEnd="url(#arr-coral)" />
              <text x="274" y="54" textAnchor="start" fill="#F97B5C" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                harder to cure
              </text>

              <line x1="132" y1="90" x2="246" y2="90" stroke="#44CFCB" strokeWidth="2.2" markerEnd="url(#arr-teal)" />
              <text x="190" y="119" textAnchor="middle" fill="#44CFCB" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                A wins in both (+4–6% edge)
              </text>
            </>
          ) : (
            <>
              <rect x="115" y="6" width="150" height="28" rx="8" fill="rgba(249,123,92,0.18)" stroke="#F97B5C" strokeWidth="1.5" />
              <text x="190" y="24" textAnchor="middle" fill="#F97B5C" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                Blood Pressure
              </text>

              <rect x="16" y="76" width="114" height="28" rx="8" fill="rgba(233,161,107,0.18)" stroke="#E9A16B" strokeWidth="1.5" />
              <text x="73" y="94" textAnchor="middle" fill="#E9A16B" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                Drug Choice
              </text>

              <rect x="250" y="76" width="114" height="28" rx="8" fill="rgba(52,211,153,0.18)" stroke="#34D399" strokeWidth="1.5" />
              <text x="307" y="94" textAnchor="middle" fill="#34D399" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                Recovery
              </text>

              <line x1="94" y1="74" x2="156" y2="37" stroke="#E9A16B" strokeWidth="2.2" markerEnd="url(#arr-amber)" />
              <text x="108" y="52" textAnchor="end" fill="#E9A16B" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                75% get High BP
              </text>

              <line x1="224" y1="36" x2="286" y2="73" stroke="#F97B5C" strokeWidth="2.2" markerEnd="url(#arr-coral)" />
              <text x="274" y="52" textAnchor="start" fill="#F97B5C" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                hurts recovery
              </text>

              <line x1="132" y1="90" x2="246" y2="90" stroke="#44CFCB" strokeWidth="2" markerEnd="url(#arr-teal)" />
              <text x="190" y="119" textAnchor="middle" fill="#44CFCB" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                small direct benefit
              </text>
            </>
          )}
        </svg>

        {/* Identical 700-patient Recovery Rate table — stacked count on narrow screens so labels never crush! */}
        <div className="rounded-lg bg-symposium-obsidian/65 border border-white/10 p-2 font-mono text-[10px]">
          <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_minmax(0,1fr)] gap-x-2 text-white/55 pb-1 mb-1 border-b border-white/10">
            <span>{story === "confounder" ? "Subgroup (Recovery)" : "Post-Drug (Recovery)"}</span>
            <span className="text-right text-symposium-teal">
              {story === "confounder" ? "Treat A" : "Drug A"}
            </span>
            <span className="text-right text-symposium-amber">
              {story === "confounder" ? "Treat B" : "Drug B"}
            </span>
          </div>
          <div
            className={`grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_minmax(0,1fr)] gap-x-2 items-center py-1 px-1 rounded ${
              story === "confounder" ? "bg-symposium-teal/10 text-white" : "text-white/65"
            }`}
          >
            <span className="leading-tight">{story === "confounder" ? "Small Stones" : "Normal BP"}</span>
            <span className="text-right leading-tight">
              <span className="block sm:inline font-semibold">93.1%</span>{" "}
              <span className="text-[9px] text-white/60">(81/87)</span>
            </span>
            <span className="text-right leading-tight">
              <span className="block sm:inline font-semibold">86.7%</span>{" "}
              <span className="text-[9px] text-white/60">(234/270)</span>
            </span>
          </div>
          <div
            className={`grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_minmax(0,1fr)] gap-x-2 items-center py-1 px-1 rounded mt-0.5 ${
              story === "confounder" ? "bg-symposium-teal/10 text-white" : "text-white/65"
            }`}
          >
            <span className="leading-tight">{story === "confounder" ? "Large Stones" : "High BP (harm)"}</span>
            <span className="text-right leading-tight">
              <span className="block sm:inline font-semibold">73.0%</span>{" "}
              <span className="text-[9px] text-white/60">(192/263)</span>
            </span>
            <span className="text-right leading-tight">
              <span className="block sm:inline font-semibold">68.8%</span>{" "}
              <span className="text-[9px] text-white/60">(55/80)</span>
            </span>
          </div>
          <div
            className={`grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_minmax(0,1fr)] gap-x-2 items-center py-1 px-1 mt-1 border-t border-white/10 rounded font-bold ${
              story === "mediator" ? "bg-symposium-amber/15" : "opacity-75"
            }`}
          >
            <span className="text-white">Combined</span>
            <span className="text-right text-symposium-teal leading-tight">
              <span className="block sm:inline">78.0%</span>{" "}
              <span className="text-[9px] font-normal opacity-80">(273/350)</span>
            </span>
            <span className="text-right text-symposium-amber leading-tight">
              <span className="block sm:inline">82.6%</span>{" "}
              <span className="text-[9px] font-normal opacity-80">(289/350)</span>
            </span>
          </div>
        </div>

        <div
          className={`rounded-lg p-2.5 border text-xs leading-relaxed ${
            story === "confounder"
              ? "bg-symposium-teal/10 border-symposium-teal/40 text-white/90"
              : "bg-symposium-amber/10 border-symposium-amber/40 text-white/90"
          }`}
        >
          {story === "confounder" ? (
            <>
              <strong className="text-symposium-teal font-mono">READ SUBGROUPS → PICK A.</strong>{" "}
              Your stone size existed before seeing a doctor. Comparing equal stone sizes removes workload skew and reveals A&apos;s true edge.
            </>
          ) : (
            <>
              <strong className="text-symposium-amber font-mono">READ COMBINED → PICK B.</strong>{" "}
              Comparing only inside High BP throws away the fact that Drug A caused High BP in 75% of patients vs 23% on Drug B! Pooling captures Drug A&apos;s net harm (78.0% vs 82.6%).
            </>
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * 6. FULL SEC 2 (Interactive): Three Classic Real-World Reversals with visual comparison bars.
 */
export const SimpsonRealWorldAudit: React.FC = () => {
  const [tab, setTab] = useState<"baseball" | "abtest" | "hospitals">("baseball");

  const cases = {
    baseball: {
      tab: "Baseball (1995–96)",
      title: "Batting Avg (hits/at-bats) · David Justice vs. Derek Jeter",
      minTick: ".000",
      midTick: ".200",
      maxTick: ".400",
      rows: [
        { label: "1995 Season", aName: "Justice", aVal: ".253 (104/411)", bName: "Jeter", bVal: ".250 (12/48)", aPct: 63.3, bPct: 62.5, badge: "Justice leads" },
        { label: "1996 Season", aName: "Justice", aVal: ".321 (45/140)", bName: "Jeter", bVal: ".314 (183/582)", aPct: 80.3, bPct: 78.5, badge: "Justice leads" },
        { label: "Combined 2-Yr", aName: "Justice", aVal: ".270 (149/551)", bName: "Jeter", bVal: ".310 (195/630)", aPct: 67.5, bPct: 77.5, badge: "FLIP: Jeter wins!" },
      ],
      why: "Justice won BOTH individual seasons, yet Jeter won combined: Justice took 75% of his at-bats in his cold year (411 vs 140), while Jeter took 92% of his at-bats in his hot year (582 vs 48).",
    },
    abtest: {
      tab: "Website A/B Test",
      title: "Purchase Rate (Illustrative) · Friday Launch vs. Saturday Weekend Traffic",
      minTick: "0%",
      midTick: "7.5%",
      maxTick: "15%",
      // Teal consistently represents the subgroup leader (New B) across all 3 tabs!
      rows: [
        { label: "Friday (50/50 split)", aName: "New B", aVal: "12.0% (60/500)", bName: "Old A", bVal: "10.0% (50/500)", aPct: 80.0, bPct: 66.7, badge: "New B leads" },
        { label: "Saturday (90% to B)", aName: "New B", aVal: "4.0% (36/900)", bName: "Old A", bVal: "3.0% (3/100)", aPct: 26.7, bPct: 20.0, badge: "New B leads" },
        { label: "Combined 2-Day", aName: "New B", aVal: "6.9% (96/1400)", bName: "Old A", bVal: "8.8% (53/600)", aPct: 46.0, bPct: 58.7, badge: "FLIP: Old A wins!" },
      ],
      why: "New Design B beat Old A on Friday AND beat Old A on Saturday—yet lost overall because engineers ramped B up to 90% on Saturday, when casual weekend browsers rarely buy.",
    },
    hospitals: {
      tab: "Hospital Rankings",
      title: "Patient Survival Rate (Illustrative) · Trauma Center vs. Local Clinic",
      minTick: "0%",
      midTick: "50%",
      maxTick: "100%",
      rows: [
        { label: "Routine Cases", aName: "Trauma", aVal: "99.0% (99/100)", bName: "Clinic", bVal: "98.0% (490/500)", aPct: 99, bPct: 98, badge: "Trauma leads" },
        { label: "Critical Cases", aName: "Trauma", aVal: "80.0% (400/500)", bName: "Clinic", bVal: "70.0% (70/100)", aPct: 80, bPct: 70, badge: "Trauma leads" },
        { label: "Raw Survival", aName: "Trauma", aVal: "83.2% (499/600)", bName: "Clinic", bVal: "93.3% (560/600)", aPct: 83.2, bPct: 93.3, badge: "FLIP: Clinic wins!" },
      ],
      why: "The elite trauma center saves more patients in BOTH routine and critical categories—yet looks worse in raw survival rankings because ambulances send it 5× more critical emergencies.",
    },
  };

  const cur = cases[tab];

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-3 select-none">
      <div>
        <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-amber">
          Where Reversing Evidence Hides in Plain Sight
        </div>
        <div className="text-[11px] text-white/65">
          Tap a case to inspect equal-width zero-baseline comparison bars and the winner flip.
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(cases) as Array<keyof typeof cases>).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`px-2.5 py-1 rounded-full text-[11px] font-mono border transition-colors ${
              tab === k
                ? "bg-symposium-amber/20 border-symposium-amber text-symposium-amber font-semibold"
                : "bg-white/5 border-white/10 text-white/65 hover:text-white"
            }`}
          >
            {cases[k].tab}
          </button>
        ))}
      </div>

      <div className="rounded-xl p-3 bg-white/[0.04] border border-white/10 space-y-2.5 my-auto">
        <div className="text-[11px] font-semibold text-white">{cur.title}</div>
        <div className="space-y-2 font-mono text-[10px]">
          {cur.rows.map((r, i) => (
            <div
              key={r.label}
              className={`rounded-lg p-2 border space-y-1.5 ${
                i === 2
                  ? "bg-symposium-coral/[0.08] border-symposium-coral/40"
                  : "bg-symposium-obsidian/50 border-white/10"
              }`}
            >
              <div className="flex flex-wrap justify-between gap-1 text-white/85">
                <span className="font-semibold">{r.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[9.5px] font-bold ${
                    i === 2
                      ? "bg-symposium-coral/20 text-symposium-coral"
                      : "bg-symposium-teal/15 text-symposium-teal"
                  }`}
                >
                  {r.badge}
                </span>
              </div>
              {/* Stacked label-above-bar layout guarantees IDENTICAL 100% track width for both bars! */}
              <div className="space-y-1.5">
                <div>
                  <div className="flex justify-between gap-2 text-[9.5px] mb-0.5">
                    <span className="text-symposium-teal font-semibold">{r.aName}</span>
                    <span className="text-symposium-teal">{r.aVal}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full bg-symposium-teal rounded-full" style={{ width: `${r.aPct}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between gap-2 text-[9.5px] mb-0.5">
                    <span className="text-symposium-amber font-semibold">{r.bName}</span>
                    <span className="text-symposium-amber">{r.bVal}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full bg-symposium-amber rounded-full" style={{ width: `${r.bPct}%` }} />
                  </div>
                </div>
              </div>
            </div>
          ))}
          <div className="flex justify-between text-[9px] text-white/45 px-2 pt-0.5">
            <span>{cur.minTick}</span>
            <span>{cur.midTick}</span>
            <span>{cur.maxTick}</span>
          </div>
        </div>
        <p className="text-[11px] text-white/75 leading-relaxed">{cur.why}</p>
      </div>
    </div>
  );
};
