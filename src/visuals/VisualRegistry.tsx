import React from "react";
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
  ErgodicityHookVisual,
  KellyCriterionLab,
} from "./heuristics/ErgodicityVisuals";
import {
  BraessHookVisual,
  BraessInteractiveLab,
} from "./heuristics/BraessVisuals";
import {
  SchellingHookVisual,
  SchellingInteractiveLab,
} from "./heuristics/SchellingVisuals";
import {
  OptimalStoppingGame,
  StoppingHookVisual,
} from "./heuristics/OptimalStoppingVisuals";

const BUILTIN_MAP: Record<string, React.ComponentType> = {
  // Original 4 Symposium ideas (upgraded & interactive)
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

  // New 4 Interactive Heuristic Engines
  "ergodicity-hook": ErgodicityHookVisual,
  "ergodicity-kelly": KellyCriterionLab,
  "ergodicity-barrier": AbsorbingBarrierVisual,
  "braess-hook": BraessHookVisual,
  "braess-lab": BraessInteractiveLab,
  "schelling-hook": SchellingHookVisual,
  "schelling-lab": SchellingInteractiveLab,
  "stopping-hook": StoppingHookVisual,
  "stopping-game": OptimalStoppingGame,
};

export const IdeaVisual: React.FC<{ spec: VisualSpec; className?: string }> = ({
  spec,
  className = "",
}) => {
  if (spec.kind === "sandbox" && spec.sandboxHtml) {
    return (
      <div className={`w-full h-full ${className}`}>
        <SandboxedVisual html={spec.sandboxHtml} title={spec.description} />
      </div>
    );
  }

  if (spec.kind === "builtin" && spec.visualId && BUILTIN_MAP[spec.visualId]) {
    const BuiltinComp = BUILTIN_MAP[spec.visualId];
    return (
      <div className={`w-full h-full ${className}`}>
        <BuiltinComp />
      </div>
    );
  }

  return (
    <div className={`w-full h-full ${className}`}>
      <PresetVisual spec={spec} />
    </div>
  );
};
