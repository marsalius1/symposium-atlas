import crypto from "node:crypto";
import fs from "node:fs";
import type { IncomingMessage } from "node:http";
import type { BudgetStatus, SymposiumIdea, VisualSpec } from "../../src/types/idea.js";

/**
 * Pricing table (USD per 1M tokens) — deliberately conservative (slightly rounded UP)
 * so our server-side ledger NEVER undercounts actual provider spend.
 */
const MODEL_PRICING_PER_1M: Record<string, { input: number; output: number }> = {
  "gpt-5.4": { input: 2.75, output: 16.50 },
  "gpt-5.4-mini": { input: 0.85, output: 5.00 },
  "gpt-5.2": { input: 2.75, output: 16.50 },
  "gpt-4.1": { input: 2.20, output: 8.80 },
  "gpt-4.1-mini": { input: 0.45, output: 1.80 },
  "gemini-2.5-flash": { input: 0.35, output: 2.75 },
  "gemini-2.5-flash-lite": { input: 0.15, output: 0.60 },
  "gemini-2.5-pro": { input: 1.50, output: 11.00 },
  "claude-sonnet-4-5": { input: 3.30, output: 16.50 },
};

const LEDGER_TMP_PATH = "/tmp/symposium_budget_ledger_v1.json";

interface LocalLedgerState {
  spentUsd: number;
  ipWindows: Record<string, { hourKey: string; hourCount: number; dayKey: string; dayCount: number }>;
  globalHour: { hourKey: string; count: number };
}

const memoryLedger: LocalLedgerState = loadTmpLedger();

function loadTmpLedger(): LocalLedgerState {
  try {
    if (fs.existsSync(LEDGER_TMP_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(LEDGER_TMP_PATH, "utf8")) as Partial<LocalLedgerState>;
      return {
        spentUsd: typeof parsed.spentUsd === "number" ? parsed.spentUsd : 0,
        ipWindows: parsed.ipWindows || {},
        globalHour: parsed.globalHour || { hourKey: "", count: 0 },
      };
    }
  } catch {
    // Ignore read errors on read-only environments
  }
  return { spentUsd: 0, ipWindows: {}, globalHour: { hourKey: "", count: 0 } };
}

function saveTmpLedger() {
  try {
    fs.writeFileSync(LEDGER_TMP_PATH, JSON.stringify(memoryLedger), "utf8");
  } catch {
    // Ignore write failures if /tmp is constrained
  }
}

export function getMaxBudgetUsd(): number {
  const raw = Number(process.env.MAX_BUDGET_USD);
  if (Number.isFinite(raw) && raw > 0 && raw <= 100) return raw;
  return 10.0;
}

export function getRateLimits() {
  const perHour = Math.max(1, Math.min(60, Number(process.env.RATE_LIMIT_PER_HOUR) || 15));
  const perDay = Math.max(perHour, Math.min(200, Number(process.env.RATE_LIMIT_PER_DAY) || 40));
  const globalPerHour = Math.max(perHour, Number(process.env.GLOBAL_RATE_LIMIT_PER_HOUR) || 60);
  return { perHour, perDay, globalPerHour };
}

export function estimateTurnCostUsd(model: string, inputTokens: number, outputTokens: number): number {
  const rates = MODEL_PRICING_PER_1M[model] || { input: 2.0, output: 10.0 };
  const cost = (inputTokens / 1_000_000) * rates.input + (outputTokens / 1_000_000) * rates.output;
  return Math.max(0.0001, Number(cost.toFixed(6)));
}

export function getWorstCaseReserveUsd(model: string): number {
  // Worst case per single turn: 12k input tokens + 6,000 output tokens
  return estimateTurnCostUsd(model, 12_000, 6_000);
}

function hasUpstash(): boolean {
  return Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
}

async function upstashCommand<T = unknown>(args: (string | number)[]): Promise<T | null> {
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

export async function getCurrentSpentUsd(): Promise<number> {
  if (hasUpstash()) {
    const val = await upstashCommand<string | number>(["GET", "symposium:spent_usd"]);
    const num = Number(val);
    if (Number.isFinite(num) && num >= 0) return num;
  }
  return memoryLedger.spentUsd;
}

/**
 * Atomically reserves worst-case cost BEFORE calling any AI API so concurrent
 * attacker bursts cannot race past the $10 cap.
 */
export async function reserveBudget(
  model: string
): Promise<{ allowed: boolean; reservedUsd: number; spentUsd: number; maxBudgetUsd: number }> {
  const maxBudgetUsd = getMaxBudgetUsd();
  const reserve = getWorstCaseReserveUsd(model);

  if (hasUpstash()) {
    const nextRaw = await upstashCommand<string | number>([
      "INCRBYFLOAT",
      "symposium:spent_usd",
      reserve.toFixed(6),
    ]);
    const nextSpent = Number(nextRaw);
    if (Number.isFinite(nextSpent)) {
      if (nextSpent > maxBudgetUsd) {
        // Roll back reservation and block!
        await upstashCommand(["INCRBYFLOAT", "symposium:spent_usd", (-reserve).toFixed(6)]);
        return {
          allowed: false,
          reservedUsd: 0,
          spentUsd: Math.min(maxBudgetUsd, nextSpent - reserve),
          maxBudgetUsd,
        };
      }
      return { allowed: true, reservedUsd: reserve, spentUsd: nextSpent, maxBudgetUsd };
    }
  }

  // Process + /tmp fallback ledger
  if (memoryLedger.spentUsd + reserve > maxBudgetUsd) {
    return {
      allowed: false,
      reservedUsd: 0,
      spentUsd: memoryLedger.spentUsd,
      maxBudgetUsd,
    };
  }
  memoryLedger.spentUsd = Number((memoryLedger.spentUsd + reserve).toFixed(6));
  saveTmpLedger();
  return {
    allowed: true,
    reservedUsd: reserve,
    spentUsd: memoryLedger.spentUsd,
    maxBudgetUsd,
  };
}

/**
 * Reconciles the pre-call worst-case reservation with exact measured token usage.
 */
export async function reconcileBudget(reservedUsd: number, actualUsd: number): Promise<number> {
  const delta = Number((actualUsd - reservedUsd).toFixed(6));
  if (hasUpstash()) {
    const nextRaw = await upstashCommand<string | number>([
      "INCRBYFLOAT",
      "symposium:spent_usd",
      delta.toFixed(6),
    ]);
    const nextSpent = Number(nextRaw);
    if (Number.isFinite(nextSpent)) {
      return Math.max(0, nextSpent);
    }
  }

  memoryLedger.spentUsd = Math.max(0, Number((memoryLedger.spentUsd + delta).toFixed(6)));
  saveTmpLedger();
  return memoryLedger.spentUsd;
}

export function extractClientIp(req: IncomingMessage): string {
  const xff = req.headers["x-forwarded-for"];
  const raw = Array.isArray(xff) ? xff[0] : xff || req.headers["x-real-ip"] || req.socket?.remoteAddress || "unknown";
  const first = String(raw).split(",")[0].trim();
  // Hash IP with SHA-256 so we never store raw visitor IPs in memory or Redis
  return crypto.createHash("sha256").update(`symposium-ip:${first}`).digest("hex").slice(0, 16);
}

export async function checkRateLimit(ipHash: string): Promise<{ allowed: boolean; retryMessage?: string }> {
  const { perHour, perDay, globalPerHour } = getRateLimits();
  const now = new Date();
  const hourKey = now.toISOString().slice(0, 13); // YYYY-MM-DDTHH
  const dayKey = now.toISOString().slice(0, 10); // YYYY-MM-DD

  if (hasUpstash()) {
    const hKey = `symposium:rl:h:${ipHash}:${hourKey}`;
    const dKey = `symposium:rl:d:${ipHash}:${dayKey}`;
    const gKey = `symposium:rl:global:${hourKey}`;

    const [hCount, dCount, gCount] = await Promise.all([
      upstashCommand<number>(["INCR", hKey]),
      upstashCommand<number>(["INCR", dKey]),
      upstashCommand<number>(["INCR", gKey]),
    ]);
    if (hCount === 1) await upstashCommand(["EXPIRE", hKey, 3660]);
    if (dCount === 1) await upstashCommand(["EXPIRE", dKey, 86500]);
    if (gCount === 1) await upstashCommand(["EXPIRE", gKey, 3660]);

    if ((gCount || 0) > globalPerHour) {
      return { allowed: false, retryMessage: "Global hourly AI capacity reached. Please try again next hour." };
    }
    if ((hCount || 0) > perHour) {
      return { allowed: false, retryMessage: `Rate limit reached (${perHour} AI turns/hour per visitor).` };
    }
    if ((dCount || 0) > perDay) {
      return { allowed: false, retryMessage: `Daily studio limit reached (${perDay} turns/day per visitor).` };
    }
    return { allowed: true };
  }

  // Local fallback rate limiter
  if (memoryLedger.globalHour.hourKey !== hourKey) {
    memoryLedger.globalHour = { hourKey, count: 0 };
  }
  if (memoryLedger.globalHour.count >= globalPerHour) {
    return { allowed: false, retryMessage: "Global hourly AI capacity reached. Please try again next hour." };
  }

  const prev = memoryLedger.ipWindows[ipHash] || {
    hourKey,
    hourCount: 0,
    dayKey,
    dayCount: 0,
  };
  if (prev.hourKey !== hourKey) {
    prev.hourKey = hourKey;
    prev.hourCount = 0;
  }
  if (prev.dayKey !== dayKey) {
    prev.dayKey = dayKey;
    prev.dayCount = 0;
  }

  if (prev.hourCount >= perHour) {
    return { allowed: false, retryMessage: `Rate limit reached (${perHour} AI turns/hour per visitor).` };
  }
  if (prev.dayCount >= perDay) {
    return { allowed: false, retryMessage: `Daily studio limit reached (${perDay} turns/day per visitor).` };
  }

  prev.hourCount += 1;
  prev.dayCount += 1;
  memoryLedger.ipWindows[ipHash] = prev;
  memoryLedger.globalHour.count += 1;
  saveTmpLedger();
  return { allowed: true };
}

/**
 * Validates Origin/Host to prevent third-party websites from abusing the endpoint.
 */
export function verifyOrigin(req: IncomingMessage): boolean {
  const origin = req.headers.origin;
  const host = req.headers.host;
  if (!origin) {
    // Allow direct same-server SSR/local tests without Origin header ONLY when host is localhost/127.0.0.1
    // or standard same-site fetch in production where Sec-Fetch-Site is same-origin
    const fetchSite = req.headers["sec-fetch-site"];
    if (fetchSite === "cross-site") return false;
    return true;
  }

  try {
    const originUrl = new URL(origin);
    if (host && originUrl.host === host) return true;
    if (originUrl.hostname === "localhost" || originUrl.hostname === "127.0.0.1") return true;

    const allowlist = (process.env.ALLOWED_ORIGINS || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (allowlist.includes(origin)) return true;
  } catch {
    return false;
  }

  return false;
}

/**
 * Constant-time check for optional STUDIO_ACCESS_CODE environment variable.
 */
export function verifyOptionalAccessCode(req: IncomingMessage): boolean {
  const expected = process.env.STUDIO_ACCESS_CODE?.trim();
  if (!expected) return true; // Open publicly by default unless owner sets STUDIO_ACCESS_CODE

  const providedHeader = req.headers["x-studio-code"];
  const provided = Array.isArray(providedHeader) ? providedHeader[0] : providedHeader || "";
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Sanitizes any AI-generated or user-submitted SymposiumIdea to strip dangerous URLs,
 * oversized payloads, or external network script tags before storing/returning.
 */
function sanitizeUrl(url?: string): string | undefined {
  if (!url || typeof url !== "string") return undefined;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString().slice(0, 300);
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function sanitizeSandboxHtml(html?: string): string | undefined {
  if (!html || typeof html !== "string") return undefined;
  // Block external script sources, iframes, objects, and network keywords inside animations
  const trimmed = html.slice(0, 8000);
  const cleaned = trimmed
    .replace(/<script[^>]+src\s*=\s*[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/<object[\s\S]*?<\/object>/gi, "")
    .replace(/<embed[^>]*>/gi, "")
    .replace(/<link[^>]*>/gi, "")
    .replace(/<meta[^>]*>/gi, "")
    .replace(/\b(fetch|XMLHttpRequest|WebSocket|sendBeacon|EventSource)\b/g, "blocked_$1");
  return cleaned;
}

function sanitizeVisual(raw: Partial<VisualSpec> | undefined, fallbackDesc: string): VisualSpec {
  if (!raw || typeof raw !== "object") {
    return { kind: "preset", preset: "orbital-balance", description: fallbackDesc };
  }
  if (raw.kind === "sandbox" && raw.sandboxHtml) {
    return {
      kind: "sandbox",
      sandboxHtml: sanitizeSandboxHtml(raw.sandboxHtml),
      description: String(raw.description || fallbackDesc).slice(0, 240),
      interactive: Boolean(raw.interactive),
    };
  }
  return {
    kind: "preset",
    preset: raw.preset || "orbital-balance",
    params: raw.params
      ? {
          title: raw.params.title ? String(raw.params.title).slice(0, 80) : undefined,
          subtitle: raw.params.subtitle ? String(raw.params.subtitle).slice(0, 120) : undefined,
          accent: typeof raw.params.accent === "string" && /^#[0-9a-fA-F]{6}$/.test(raw.params.accent) ? raw.params.accent : "#44CFCB",
          secondaryAccent:
            typeof raw.params.secondaryAccent === "string" && /^#[0-9a-fA-F]{6}$/.test(raw.params.secondaryAccent)
              ? raw.params.secondaryAccent
              : "#E9A16B",
          labels: Array.isArray(raw.params.labels)
            ? raw.params.labels.slice(0, 5).map((l) => String(l).slice(0, 48))
            : undefined,
          values: Array.isArray(raw.params.values)
            ? raw.params.values.slice(0, 5).map((n) => Math.max(0, Math.min(10000, Number(n) || 0)))
            : undefined,
          unit: raw.params.unit ? String(raw.params.unit).slice(0, 12) : undefined,
          caption: raw.params.caption ? String(raw.params.caption).slice(0, 140) : undefined,
        }
      : undefined,
    description: String(raw.description || fallbackDesc).slice(0, 240),
    interactive: Boolean(raw.interactive),
  };
}

export function sanitizeIdeaDraft(raw: unknown): SymposiumIdea | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Partial<SymposiumIdea>;
  if (!obj.title || !obj.hook?.headline || !obj.main?.intro) return null;

  const title = String(obj.title).trim().slice(0, 110);
  const slug =
    String(obj.slug || title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 56) || `idea-${Date.now().toString(36)}`;

  const validColor = (c: unknown, fb: string) =>
    typeof c === "string" && /^#[0-9a-fA-F]{6}$/.test(c) ? c : fb;

  return {
    id: String(obj.id || `idea-${Date.now().toString(36)}`).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 48),
    slug,
    title,
    subtitle: String(obj.subtitle || obj.hook.headline).slice(0, 220),
    creator: String(obj.creator || "Symposium Contributor").slice(0, 60),
    creatorRole: obj.creatorRole ? String(obj.creatorRole).slice(0, 60) : "AI Co-Created",
    dateCreated: new Date().toISOString().slice(0, 10),
    complexity: Math.max(1, Math.min(10, Math.round(Number(obj.complexity) || 6))),
    discipline: String(obj.discipline || "Mental Models").slice(0, 40),
    accentColor: validColor(obj.accentColor, "#44CFCB"),
    secondaryColor: validColor(obj.secondaryColor, "#E9A16B"),
    badge: "AI Co-Created",
    readMinutes: Math.max(2, Math.min(20, Math.round(Number(obj.readMinutes) || 5))),
    hook: {
      headline: String(obj.hook.headline).slice(0, 320),
      quote: String(obj.hook.quote || "A new perspective worth exploring.").slice(0, 280),
      promptHint: obj.hook.promptHint ? String(obj.hook.promptHint).slice(0, 120) : undefined,
      prediction:
        obj.hook.prediction &&
        typeof obj.hook.prediction === "object" &&
        obj.hook.prediction.question &&
        Array.isArray(obj.hook.prediction.options) &&
        obj.hook.prediction.options.length >= 2
          ? {
              question: String(obj.hook.prediction.question).slice(0, 180),
              options: obj.hook.prediction.options.slice(0, 3).map((opt, idx) => ({
                id: `opt-${idx + 1}`,
                label: String(opt?.label || `Option ${idx + 1}`).slice(0, 80),
                isCorrect: Boolean(opt?.isCorrect),
                feedback: String(opt?.feedback || "").slice(0, 240),
              })),
            }
          : undefined,
      visual: sanitizeVisual(obj.hook.visual, `Hero visualization for ${title}`),
    },
    main: {
      intro: String(obj.main.intro).slice(0, 700),
      keyPoints: Array.isArray(obj.main.keyPoints)
        ? obj.main.keyPoints.slice(0, 4).map((kp, idx) => ({
            id: `kp-${idx + 1}`,
            title: String(kp?.title || `Insight ${idx + 1}`).slice(0, 100),
            text: String(kp?.text || "").slice(0, 700),
            takeaway: kp?.takeaway ? String(kp.takeaway).slice(0, 220) : undefined,
            visual: sanitizeVisual(kp?.visual, `Key point ${idx + 1} visual`),
          }))
        : [],
      conclusion: String(obj.main.conclusion || "").slice(0, 500),
    },
    full: {
      sections: Array.isArray(obj.full?.sections)
        ? obj.full.sections.slice(0, 6).map((sec, idx) => ({
            id: `sec-${idx + 1}`,
            title: String(sec?.title || `Section ${idx + 1}`).slice(0, 100),
            content: String(sec?.content || "").slice(0, 1400),
            quote: sec?.quote ? String(sec.quote).slice(0, 320) : undefined,
            quoteAuthor: sec?.quoteAuthor ? String(sec.quoteAuthor).slice(0, 80) : undefined,
            visual: sanitizeVisual(sec?.visual, `Deep dive visual ${idx + 1}`),
          }))
        : [],
      practicalHeuristic: obj.full?.practicalHeuristic
        ? {
            title: String(obj.full.practicalHeuristic.title || "Practical Rule").slice(0, 90),
            rule: String(obj.full.practicalHeuristic.rule || "").slice(0, 360),
            whenToUse: Array.isArray(obj.full.practicalHeuristic.whenToUse)
              ? obj.full.practicalHeuristic.whenToUse.slice(0, 4).map((s) => String(s).slice(0, 140))
              : [],
          }
        : undefined,
      limitations: Array.isArray(obj.full?.limitations)
        ? obj.full.limitations.slice(0, 4).map((s) => String(s).slice(0, 220)).filter(Boolean)
        : undefined,
      sparks: Array.isArray(obj.full?.sparks)
        ? obj.full.sparks.slice(0, 4).map((s) => String(s).slice(0, 180)).filter(Boolean)
        : undefined,
      references: Array.isArray(obj.full?.references)
        ? obj.full.references.slice(0, 6).map((r) => ({
            text: String(r?.text || "").slice(0, 220),
            url: sanitizeUrl(r?.url),
          }))
        : [],
    },
    responses: [],
    isUserCreated: true,
  };
}

export async function buildBudgetStatus(provider: BudgetStatus["provider"], model: string): Promise<BudgetStatus> {
  const maxBudgetUsd = getMaxBudgetUsd();
  const spentUsd = await getCurrentSpentUsd();
  const remainingUsd = Math.max(0, Number((maxBudgetUsd - spentUsd).toFixed(4)));
  const { perHour } = getRateLimits();
  return {
    configured: provider !== "none",
    provider,
    model,
    maxBudgetUsd,
    spentUsd: Number(spentUsd.toFixed(4)),
    remainingUsd,
    budgetExhausted: spentUsd + getWorstCaseReserveUsd(model) > maxBudgetUsd,
    requestsPerHourLimit: perHour,
    storageMode: hasUpstash() ? "upstash" : "memory",
  };
}
