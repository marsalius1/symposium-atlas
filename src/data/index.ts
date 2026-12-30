import { newIdeas } from "./newIdeas";
import { originalIdeas } from "./originalIdeas";
import type { SymposiumIdea } from "../types/idea";

/**
 * Curated Symposium catalog:
 * Leads with the 4 brand-new interactive visual essays & heuristics,
 * followed by the 4 upgraded original Symposium classics.
 */
export const curatedIdeas: SymposiumIdea[] = [...newIdeas, ...originalIdeas];

export const DISCIPLINES = [
  "All",
  "Probability & Risk",
  "Game Theory",
  "Complex Systems",
  "Decision Theory",
  "Political Science",
  "Ethics & Economics",
  "Physics",
  "Mathematics",
] as const;
