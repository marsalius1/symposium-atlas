import { claudeIdeas } from "./claudeIdeas";
import { expandedIdeas } from "./expandedIdeas";
import { newIdeas } from "./newIdeas";
import { originalIdeas } from "./originalIdeas";
import type { SymposiumIdea } from "../types/idea";

/**
 * Curated Symposium catalog (14 interactive visual essays):
 *  - 2 Best Ideas Synthesized from Claude Symposium (33 Bits, The Shouting Lesson)
 *  - 2 Brand-New Originals (Simpson's Paradox, The Inspection Paradox)
 *  - 2 Best Ideas Synthesized from Codex Symposium (Second Person to Stand, Motion-Induced Blindness)
 *  - 4 Flagship Atlas Heuristics (Ergodicity, Schelling, Braess, Optimal Stopping)
 *  - 4 Upgraded Original Symposium Classics
 */
export const curatedIdeas: SymposiumIdea[] = [
  ...claudeIdeas,
  ...expandedIdeas,
  ...newIdeas,
  ...originalIdeas,
];

export const DISCIPLINES = [
  "All",
  "Information & Privacy",
  "Psychology & Statistics",
  "Statistics & Causality",
  "Probability & Risk",
  "Social Dynamics",
  "Perception & Mind",
  "Game Theory",
  "Complex Systems",
  "Decision Theory",
  "Political Science",
  "Ethics & Economics",
  "Physics",
  "Mathematics",
] as const;
