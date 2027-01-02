import { curatedIdeas } from "../data";
import type { ResponseItem, SymposiumIdea } from "../types/idea";

const USER_IDEAS_KEY = "symposium_user_ideas_v2";
const USER_RESPONSES_KEY = "symposium_user_responses_v2";
const USER_BOOKMARKS_KEY = "symposium_bookmarks_v1";

export function getBookmarkedIds(): string[] {
  return safeParse<string[]>(localStorage.getItem(USER_BOOKMARKS_KEY), []);
}

export function toggleBookmarkId(ideaId: string): string[] {
  const current = getBookmarkedIds();
  const next = current.includes(ideaId)
    ? current.filter((id) => id !== ideaId)
    : [ideaId, ...current];
  localStorage.setItem(USER_BOOKMARKS_KEY, JSON.stringify(next));
  return next;
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function getLocalUserIdeas(): SymposiumIdea[] {
  return safeParse<SymposiumIdea[]>(localStorage.getItem(USER_IDEAS_KEY), []);
}

export function saveLocalUserIdea(idea: SymposiumIdea): void {
  const existing = getLocalUserIdeas().filter((i) => i.id !== idea.id);
  localStorage.setItem(USER_IDEAS_KEY, JSON.stringify([idea, ...existing]));
}

export function getLocalResponsesMap(): Record<string, ResponseItem[]> {
  return safeParse<Record<string, ResponseItem[]>>(
    localStorage.getItem(USER_RESPONSES_KEY),
    {}
  );
}

export function addLocalResponse(ideaId: string, response: ResponseItem): void {
  const map = getLocalResponsesMap();
  const prev = map[ideaId] || [];
  map[ideaId] = [response, ...prev];
  localStorage.setItem(USER_RESPONSES_KEY, JSON.stringify(map));
}

/**
 * Fetches community-published ideas from `/api/ideas` (when online / configured)
 * and merges them seamlessly with local user ideas and the curated catalog.
 */
export async function loadAllIdeas(): Promise<SymposiumIdea[]> {
  let serverIdeas: SymposiumIdea[] = [];
  try {
    const res = await fetch("/api/ideas");
    if (res.ok) {
      const data = (await res.json()) as { ideas?: SymposiumIdea[] };
      if (Array.isArray(data.ideas)) {
        serverIdeas = data.ideas;
      }
    }
  } catch {
    // Gracefully fall back to local + curated catalog when offline
  }

  const localIdeas = getLocalUserIdeas();
  const responsesMap = getLocalResponsesMap();

  // Deduplicate by id (local user ideas + server ideas + curated)
  const seen = new Set<string>();
  const merged: SymposiumIdea[] = [];

  for (const item of [...localIdeas, ...serverIdeas, ...curatedIdeas]) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    const extraResponses = responsesMap[item.id] || [];
    merged.push({
      ...item,
      responses: [...extraResponses, ...(item.responses || [])],
    });
  }

  return merged;
}

/**
 * Publishes an idea both locally (instant UI feedback) and to `/api/ideas`
 * (shared across visitors on the public site when server storage is enabled).
 */
export async function publishIdea(
  idea: SymposiumIdea
): Promise<{ idea: SymposiumIdea; persistedRemotely: boolean }> {
  const normalized: SymposiumIdea = {
    ...idea,
    isUserCreated: true,
    dateCreated: idea.dateCreated || new Date().toISOString().slice(0, 10),
    badge: idea.badge || "AI Co-Created",
  };

  saveLocalUserIdea(normalized);

  try {
    const res = await fetch("/api/ideas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idea: normalized }),
    });
    if (res.ok) {
      const data = (await res.json()) as { persisted?: boolean };
      return { idea: normalized, persistedRemotely: Boolean(data.persisted) };
    }
  } catch {
    // Saved locally even if server storage isn't configured
  }

  return { idea: normalized, persistedRemotely: false };
}

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || `idea-${Date.now().toString(36)}`
  );
}
