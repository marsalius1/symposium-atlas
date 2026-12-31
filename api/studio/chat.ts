import type { VercelRequest, VercelResponse } from "@vercel/node";
import type { SymposiumIdea } from "../../src/types/idea.js";
import {
  callIsolatedAiProvider,
  extractJsonResponse,
  resolveProviderConfig,
  type ChatTurnInput,
} from "../_lib/aiProvider.js";
import {
  buildBudgetStatus,
  checkRateLimit,
  estimateTurnCostUsd,
  extractClientIp,
  reconcileBudget,
  reserveBudget,
  sanitizeIdeaDraft,
  verifyOptionalAccessCode,
  verifyOrigin,
} from "../_lib/security.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  // 1. Origin check (prevents cross-site API hijacking)
  if (!verifyOrigin(req)) {
    res.status(403).json({ error: "Forbidden origin" });
    return;
  }

  // 2. Optional owner passcode gate (if STUDIO_ACCESS_CODE is configured)
  if (!verifyOptionalAccessCode(req)) {
    res.status(401).json({ error: "Invalid studio access passcode." });
    return;
  }

  // 3. Check provider configuration
  const cfg = resolveProviderConfig();
  if (cfg.provider === "none") {
    res.status(503).json({
      error:
        "AI Studio token is not activated on the server yet. Add OPENAI_API_KEY (or GEMINI_API_KEY) in Vercel Environment Variables.",
    });
    return;
  }

  // 4. Validate request payload size & shape
  const body = (req.body || {}) as {
    messages?: ChatTurnInput[];
    currentDraft?: SymposiumIdea | null;
  };
  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    res.status(400).json({ error: "Please provide at least one message." });
    return;
  }
  const serializedSize = JSON.stringify(body).length;
  if (serializedSize > 32_000) {
    res.status(413).json({ error: "Payload too large. Please keep messages concise." });
    return;
  }

  // 5. Per-IP & global burst rate limiting
  const ipHash = extractClientIp(req);
  const rate = await checkRateLimit(ipHash);
  if (!rate.allowed) {
    res.status(429).json({ error: rate.retryMessage || "Rate limit exceeded." });
    return;
  }

  // 6. Hard $10 cumulative expenditure reservation (BEFORE calling AI!)
  const reservation = await reserveBudget(cfg.model);
  if (!reservation.allowed) {
    const budget = await buildBudgetStatus(cfg.provider, cfg.model);
    res.status(402).json({
      error: `Community AI spend cap ($${reservation.maxBudgetUsd.toFixed(
        2
      )}) has been reached. No further tokens can be spent.`,
      budget,
    });
    return;
  }

  try {
    // 7. Stateless isolated AI invocation
    const aiResult = await callIsolatedAiProvider(
      cfg,
      body.messages,
      body.currentDraft || null
    );

    const actualCostUsd = estimateTurnCostUsd(
      aiResult.model,
      aiResult.inputTokens,
      aiResult.outputTokens
    );
    await reconcileBudget(reservation.reservedUsd, actualCostUsd);

    const parsed = extractJsonResponse(aiResult.rawText);
    const sanitizedDraft = parsed.draft ? sanitizeIdeaDraft(parsed.draft) : null;
    const budget = await buildBudgetStatus(cfg.provider, cfg.model);

    res.status(200).json({
      reply: parsed.reply,
      draft: sanitizedDraft,
      budget,
      model: aiResult.model,
      estimatedCostUsd: actualCostUsd,
    });
  } catch (err) {
    // Refund worst-case reservation if upstream provider call errored out
    await reconcileBudget(reservation.reservedUsd, 0);
    const message =
      err instanceof Error ? err.message : "AI generation failed. Please retry.";
    res.status(502).json({ error: message });
  }
}
