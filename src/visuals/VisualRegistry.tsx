import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import type { VisualSpec } from "../types/idea";
import { PresetVisual } from "./PresetVisuals";
import { SandboxedVisual } from "./SandboxedVisual";
import {
  BlockUniverseInteractive,
  TimeFlowVsEntropyVisual,
  TimeHookVisual,
} from "./originals/TimeVisuals";
import {
  AdversarialBalanceVisual,
  ComplexSystemsHookVisual,
  ScarcityOfGoodMovesVisual,
} from "./originals/ComplexSystemsVisuals";
import {
  MoralTrolleyHookVisual,
  OpportunityCostAllocator,
  ProximityBiasRadar,
} from "./originals/MoralEconomicsVisuals";
import {
  EarlyWarningOutbreakVisual,
  FriendshipHookVisual,
  FriendshipInteractiveNetwork,
} from "./originals/FriendshipParadoxVisuals";
import {
  AbsorbingBarrierVisual,
  ErgodicityAdditiveVsMultVisual,
  ErgodicityFourUniversesVisual,
  ErgodicityHookVisual,
  KellyCriterionLab,
  KellyParabolaVisual,
} from "./heuristics/ErgodicityVisuals";
import {
  BraessHookVisual,
  BraessInteractiveLab,
  BraessTollLab,
} from "./heuristics/BraessVisuals";
import {
  SchellingDiversityLab,
  SchellingDominoInspector,
  SchellingFrictionVisual,
  SchellingHookVisual,
  SchellingInteractiveLab,
  SchellingPhaseCurve,
} from "./heuristics/SchellingVisuals";
import {
  OptimalStoppingGame,
  StoppingEulerCurveVisual,
  StoppingHookVisual,
  StoppingPlannerVisual,
  StoppingStrategyCurve,
} from "./heuristics/OptimalStoppingVisuals";

export interface VisualDisplayContextValue {
  compact: boolean;
  isVisible: boolean;
}

const VisualDisplayContext = createContext<VisualDisplayContextValue>({
  compact: false,
  isVisible: true,
});

export function useVisualDisplay(): VisualDisplayContextValue {
  return useContext(VisualDisplayContext);
}

const BUILTIN_MAP: Record<string, React.ComponentType> = {
  // Original 4 Symposium ideas
  "time-hook": TimeHookVisual,
  "time-block": BlockUniverseInteractive,
  "time-entropy": TimeFlowVsEntropyVisual,
  "systems-hook": ComplexSystemsHookVisual,
  "systems-moves": ScarcityOfGoodMovesVisual,
  "systems-adversarial": AdversarialBalanceVisual,
  "trolley-hook": MoralTrolleyHookVisual,
  "moral-allocation": OpportunityCostAllocator,
  "moral-proximity": ProximityBiasRadar,
  "friendship-hook": FriendshipHookVisual,
  "friendship-interactive": FriendshipInteractiveNetwork,
  "friendship-outbreak": EarlyWarningOutbreakVisual,

  // Flagship Essay 1: The Ergodicity Trap
  "ergodicity-hook": ErgodicityHookVisual,
  "ergodicity-kelly": KellyCriterionLab,
  "ergodicity-universes": ErgodicityFourUniversesVisual,
  "ergodicity-barrier": AbsorbingBarrierVisual,
  "ergodicity-additive-vs-mult": ErgodicityAdditiveVsMultVisual,
  "ergodicity-parabola": KellyParabolaVisual,

  // Flagship Essay 2: Braess's Paradox
  "braess-hook": BraessHookVisual,
  "braess-lab": BraessInteractiveLab,
  "braess-toll-lab": BraessTollLab,

  // Flagship Essay 3: Schelling's Tipping Point
  "schelling-hook": SchellingHookVisual,
  "schelling-lab": SchellingInteractiveLab,
  "schelling-phase-curve": SchellingPhaseCurve,
  "schelling-friction": SchellingFrictionVisual,
  "schelling-domino": SchellingDominoInspector,
  "schelling-diversity": SchellingDiversityLab,

  // Flagship Essay 4: Optimal Stopping
  "stopping-hook": StoppingHookVisual,
  "stopping-game": OptimalStoppingGame,
  "stopping-math-chart": StoppingStrategyCurve,
  "stopping-euler-curve": StoppingEulerCurveVisual,
  "stopping-planner": StoppingPlannerVisual,
};

export const IdeaVisual: React.FC<{
  spec: VisualSpec;
  className?: string;
  compact?: boolean;
}> = ({ spec, className = "", compact = false }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState<boolean>(true);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        setIsVisible(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.05 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  let content: React.ReactNode;
  if (spec.kind === "sandbox" && spec.sandboxHtml) {
    content = <SandboxedVisual html={spec.sandboxHtml} title={spec.description} />;
  } else if (spec.kind === "builtin" && spec.visualId && BUILTIN_MAP[spec.visualId]) {
    const BuiltinComp = BUILTIN_MAP[spec.visualId];
    content = <BuiltinComp />;
  } else {
    content = <PresetVisual spec={spec} />;
  }

  return (
    <VisualDisplayContext.Provider value={{ compact, isVisible }}>
      <div ref={containerRef} className={`w-full h-full ${className}`}>
        {content}
      </div>
    </VisualDisplayContext.Provider>
  );
};
