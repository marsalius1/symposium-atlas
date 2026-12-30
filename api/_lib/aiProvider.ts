import type { BudgetStatus, SymposiumIdea } from "../../src/types/idea.js";
import { SYMPOSIUM_SYSTEM_PROMPT } from "./systemPrompt.js";

export interface ProviderConfig {
  provider: BudgetStatus["provider"];
  model: string;
  apiKey: string;
}

export interface ChatTurnInput {
  role: "user" | "assistant";
  content: string;
}

export interface ProviderTurnResult {
  rawText: string;
  inputTokens: number;
  outputTokens: number;
  model: string;
}

/**
 * Resolves active AI provider purely from server-side environment variables.
 * Priority: Gemini (default) -> Anthropic -> OpenAI.
 */
export function resolveProviderConfig(): ProviderConfig {
  if (process.env.OPENAI_API_KEY?.trim()) {
    return {
      provider: "openai",
      model: process.env.SYMPOSIUM_AI_MODEL?.trim() || "gpt-5.4",
      apiKey: process.env.OPENAI_API_KEY.trim(),
    };
  }
  if (process.env.GEMINI_API_KEY?.trim()) {
    return {
      provider: "gemini",
      model: process.env.SYMPOSIUM_AI_MODEL?.trim() || "gemini-2.5-flash",
      apiKey: process.env.GEMINI_API_KEY.trim(),
    };
  }
  if (process.env.ANTHROPIC_API_KEY?.trim()) {
    return {
      provider: "anthropic",
      model: process.env.SYMPOSIUM_AI_MODEL?.trim() || "claude-sonnet-4-5",
      apiKey: process.env.ANTHROPIC_API_KEY.trim(),
    };
  }
  return {
    provider: "none",
    model: process.env.SYMPOSIUM_AI_MODEL?.trim() || "gpt-5.4",
    apiKey: "",
  };
}

function buildConversationMessages(
  messages: ChatTurnInput[],
  currentDraft: SymposiumIdea | null
): ChatTurnInput[] {
  const sanitized = messages.slice(-10).map((m) => ({
    role: m.role,
    content: String(m.content || "").slice(0, 2500),
  }));

  if (currentDraft) {
    const compactDraft = JSON.stringify(currentDraft).slice(0, 12000);
    return [
      {
        role: "user",
        content: `[CURRENT SYMPOSIUM DRAFT STATE]\n${compactDraft}\n\nPlease refine or expand this draft based on the conversation below, preserving untouched sections unless asked to change them.`,
      },
      ...sanitized,
    ];
  }
  return sanitized;
}

/**
 * Stateless AI call — zero personal history, zero Claude/Codex context, strict token ceiling.
 */
export async function callIsolatedAiProvider(
  cfg: ProviderConfig,
  messages: ChatTurnInput[],
  currentDraft: SymposiumIdea | null
): Promise<ProviderTurnResult> {
  const prepared = buildConversationMessages(messages, currentDraft);

  if (cfg.provider === "gemini") {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      cfg.model
    )}:generateContent`;

    const contents = prepared.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": cfg.apiKey,
      },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: SYMPOSIUM_SYSTEM_PROMPT }],
        },
        contents,
        generationConfig: {
          temperature: 0.75,
          maxOutputTokens: 4096,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      console.error("[gemini-error]", res.status, errBody.slice(0, 300));
      throw new Error(`Gemini API request failed (${res.status}). Check API key & quota.`);
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      usageMetadata?: {
        promptTokenCount?: number;
        candidatesTokenCount?: number;
        thoughtsTokenCount?: number;
      };
    };

    const rawText =
      data.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
    const inputTokens = data.usageMetadata?.promptTokenCount || 2000;
    const outputTokens =
      (data.usageMetadata?.candidatesTokenCount || 1500) +
      (data.usageMetadata?.thoughtsTokenCount || 0);

    return { rawText, inputTokens, outputTokens, model: cfg.model };
  }

  if (cfg.provider === "anthropic") {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": cfg.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: cfg.model,
        max_tokens: 4096,
        temperature: 0.75,
        system: SYMPOSIUM_SYSTEM_PROMPT,
        messages: prepared.map((m) => ({ role: m.role, content: m.content })),
      }),
    });

    if (!res.ok) {
      throw new Error(`Anthropic API request failed (${res.status}).`);
    }

    const data = (await res.json()) as {
      content?: Array<{ type: string; text?: string }>;
      usage?: { input_tokens?: number; output_tokens?: number };
    };
    const rawText =
      data.content?.filter((c) => c.type === "text").map((c) => c.text || "").join("") || "";
    return {
      rawText,
      inputTokens: data.usage?.input_tokens || 2000,
      outputTokens: data.usage?.output_tokens || 1500,
      model: cfg.model,
    };
  }

  if (cfg.provider === "openai") {
    const isReasoningSeries = /^(gpt-5|o1|o3|o4)/.test(cfg.model);
    const payload: Record<string, unknown> = {
      model: cfg.model,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYMPOSIUM_SYSTEM_PROMPT },
        ...prepared.map((m) => ({ role: m.role, content: m.content })),
      ],
    };

    if (isReasoningSeries) {
      payload.max_completion_tokens = 5000;
      payload.reasoning_effort = "none";
      payload.temperature = 0.75;
    } else {
      payload.max_tokens = 4096;
      payload.temperature = 0.75;
    }

    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${cfg.apiKey}`,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      console.error("[openai-error]", res.status, errBody.slice(0, 300));
      throw new Error(`OpenAI API request failed (${res.status}).`);
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };
    return {
      rawText: data.choices?.[0]?.message?.content || "",
      inputTokens: data.usage?.prompt_tokens || 2000,
      outputTokens: data.usage?.completion_tokens || 1800,
      model: cfg.model,
    };
  }

  throw new Error("No AI provider key configured on server.");
}

export function extractJsonResponse(rawText: string): { reply: string; draft: unknown } {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    const parsed = JSON.parse(cleaned) as { reply?: string; draft?: unknown };
    return {
      reply:
        typeof parsed.reply === "string" && parsed.reply.trim()
          ? parsed.reply.trim()
          : "I've updated your Symposium draft—take a look at the live preview!",
      draft: parsed.draft ?? null,
    };
  } catch {
    // Attempt substring extraction if model added conversational text outside JSON
    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        const parsed = JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as {
          reply?: string;
          draft?: unknown;
        };
        return {
          reply:
            typeof parsed.reply === "string"
              ? parsed.reply
              : "Updated your live Symposium preview!",
          draft: parsed.draft ?? null,
        };
      } catch {
        // Fall through
      }
    }
    return {
      reply: cleaned.slice(0, 1200) || "Could you describe the idea and animation you'd like to build?",
      draft: null,
    };
  }
}
