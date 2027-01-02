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
import {
  OvationCatalystLab,
  OvationFragilityChart,
  OvationHookVisual,
  OvationInteractiveLab,
  OvationStaircaseChart,
  OvationVisibilityLab,
} from "./heuristics/ThresholdOvationVisuals";
import {
  ConfidenceVsDetectionLab,
  MibVsTroxlerLab,
  MotionBlindnessHookVisual,
  MotionBlindnessLab,
  PredictiveSuppressionDiagram,
  ThreeBrainEditsVisual,
} from "./heuristics/MotionBlindnessVisuals";
import {
  SimpsonBerkeleyVisual,
  SimpsonCaseMixLab,
  SimpsonCausalDagLab,
  SimpsonHookVisual,
  SimpsonRealWorldAudit,
  SimpsonSlopeLab,
} from "./heuristics/SimpsonsParadoxVisuals";
import {
  InspectionDomainsLab,
  InspectionHookVisual,
  InspectionReliabilityVisual,
  InspectionRemainingWaitLab,
  InspectionTimelineLab,
  InspectionVarianceCurve,
} from "./heuristics/InspectionParadoxVisuals";
import {
  BrowserFreeFactsLab,
  GoodQuestionGame,
  ShannonEntropyArchLab,
  ThirtyThreeBitsHookVisual,
  WeldBirthdayCalendarLab,
  YourCrowdLab,
} from "./heuristics/ThirtyThreeBitsVisuals";
import {
  FairControlGroupLab,
  GaltonHeightsLab,
  SameLandingsSwapLab,
  ShoutingHookVisual,
  SkillAndLuckLab,
  SpeedCameraTownLab,
} from "./heuristics/ShoutingLessonVisuals";

export interface VisualDisplayContextValue {
  compact: boolean;
  isVisible: boolean;
  paused: boolean;
}

const VisualDisplayContext = createContext<VisualDisplayContextValue>({
  compact: false,
  isVisible: true,
  paused: false,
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

  // New Original Essay 5: Simpson's Paradox
  "simpson-hook": SimpsonHookVisual,
  "simpson-lab": SimpsonCaseMixLab,
  "simpson-slope": SimpsonSlopeLab,
  "simpson-berkeley": SimpsonBerkeleyVisual,
  "simpson-causal": SimpsonCausalDagLab,
  "simpson-audit": SimpsonRealWorldAudit,

  // New Original Essay 6: The Inspection Paradox
  "inspection-hook": InspectionHookVisual,
  "inspection-lab": InspectionTimelineLab,
  "inspection-domains": InspectionDomainsLab,
  "inspection-curve": InspectionVarianceCurve,
  "inspection-remaining": InspectionRemainingWaitLab,
  "inspection-reliability": InspectionReliabilityVisual,

  // Synthesized Essay 7: The Second Person to Stand (Granovetter Thresholds)
  "ovation-hook": OvationHookVisual,
  "ovation-lab": OvationInteractiveLab,
  "ovation-staircase": OvationStaircaseChart,
  "ovation-fragility": OvationFragilityChart,
  "ovation-visibility": OvationVisibilityLab,
  "ovation-catalyst": OvationCatalystLab,

  // Synthesized Essay 8: Where Did the Third Star Go? (Motion-Induced Blindness)
  "mib-hook": MotionBlindnessHookVisual,
  "mib-lab": MotionBlindnessLab,
  "mib-suppression": PredictiveSuppressionDiagram,
  "mib-edits": ThreeBrainEditsVisual,
  "mib-troxler": MibVsTroxlerLab,
  "mib-confidence": ConfidenceVsDetectionLab,

  // Synthesized Essay 9 (from Claude Symposium): 33 Bits (Information Theory & Privacy)
  "bits-hook": ThirtyThreeBitsHookVisual,
  "bits-crowd": YourCrowdLab,
  "bits-browser": BrowserFreeFactsLab,
  "bits-question": GoodQuestionGame,
  "bits-birthdays": WeldBirthdayCalendarLab,
  "bits-arch": ShannonEntropyArchLab,

  // Synthesized Essay 10 (from Claude Symposium): The Shouting Lesson (Regression to the Mean)
  "coach-hook": ShoutingHookVisual,
  "coach-swap": SameLandingsSwapLab,
  "coach-luck": SkillAndLuckLab,
  "coach-cameras": SpeedCameraTownLab,
  "coach-galton": GaltonHeightsLab,
  "coach-control": FairControlGroupLab,
};

// Built-in Hook visuals that genuinely freeze their timers/rAF loops via useVisualDisplay()
const PAUSABLE_BUILTINS = new Set<string>([
  "ergodicity-hook",
  "braess-hook",
  "schelling-hook",
  "simpson-hook",
  "inspection-hook",
  "ovation-hook",
  "mib-hook",
  "bits-hook",
  "coach-hook",
]);

export function isPausableVisual(spec: VisualSpec): boolean {
  return spec.kind === "builtin" && Boolean(spec.visualId && PAUSABLE_BUILTINS.has(spec.visualId));
}

export const IdeaVisual: React.FC<{
  spec: VisualSpec;
  className?: string;
  compact?: boolean;
  paused?: boolean;
}> = ({ spec, className = "", compact = false, paused = false }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [measuredVisible, setMeasuredVisible] = useState<boolean>(true);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        setMeasuredVisible(entries[0]?.isIntersecting ?? true);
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
    <VisualDisplayContext.Provider
      value={{ compact, isVisible: measuredVisible && !paused, paused }}
    >
      <div ref={containerRef} className={`w-full h-full ${className}`}>
        {content}
      </div>
    </VisualDisplayContext.Provider>
  );
};
