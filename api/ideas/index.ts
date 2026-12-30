import type { VercelRequest, VercelResponse } from "@vercel/node";
import type { SymposiumIdea } from "../../src/types/idea.js";
import { sanitizeIdeaDraft, verifyOrigin } from "../_lib/security.js";

const IDEAS_KEY = "symposium:community_ideas_v2";
const memoryIdeas: SymposiumIdea[] = [];

async function upstashCmd<T = unknown>(args: (string | number)[]): Promise<T | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { result?: T };
  return (data.result ?? null) as T | null;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "GET") {
    const rawList = await upstashCmd<string[]>(["LRANGE", IDEAS_KEY, 0, 29]);
    if (Array.isArray(rawList)) {
      const ideas = rawList
        .map((item) => {
          try {
            return sanitizeIdeaDraft(JSON.parse(item));
          } catch {
            return null;
          }
        })
        .filter((x): x is SymposiumIdea => Boolean(x));
      res.status(200).json({ ideas, persisted: true });
      return;
    }

    res.status(200).json({ ideas: memoryIdeas, persisted: false });
    return;
  }

  if (req.method === "POST") {
    if (!verifyOrigin(req)) {
      res.status(403).json({ error: "Forbidden origin" });
      return;
    }

    const body = (req.body || {}) as { idea?: unknown };
    const clean = sanitizeIdeaDraft(body.idea);
    if (!clean) {
      res.status(400).json({ error: "Invalid idea payload." });
      return;
    }

    const stored = await upstashCmd<number>([
      "LPUSH",
      IDEAS_KEY,
      JSON.stringify(clean),
    ]);
    if (stored !== null) {
      await upstashCmd(["LTRIM", IDEAS_KEY, 0, 49]);
      res.status(201).json({ idea: clean, persisted: true });
      return;
    }

    // Warm-instance memory fallback
    memoryIdeas.unshift(clean);
    if (memoryIdeas.length > 30) memoryIdeas.pop();
    res.status(201).json({ idea: clean, persisted: false });
    return;
  }

  res.status(405).json({ error: "Method not allowed" });
}
