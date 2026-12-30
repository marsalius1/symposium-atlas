import type { BudgetStatus, StudioMessage, SymposiumIdea } from "../types/idea";

export interface StudioChatResponse {
  reply: string;
  draft: SymposiumIdea | null;
  budget: BudgetStatus;
  model: string;
  estimatedCostUsd: number;
}

export async function fetchStudioStatus(): Promise<BudgetStatus> {
  try {
    const res = await fetch("/api/studio/status");
    if (!res.ok) throw new Error("Status unavailable");
    return (await res.json()) as BudgetStatus;
  } catch {
    return {
      configured: false,
      provider: "none",
      model: "gemini-2.5-flash",
      maxBudgetUsd: 10,
      spentUsd: 0,
      remainingUsd: 10,
      budgetExhausted: false,
      requestsPerHourLimit: 15,
      storageMode: "memory",
    };
  }
}

export async function sendStudioTurn(params: {
  messages: Pick<StudioMessage, "role" | "content">[];
  currentDraft: SymposiumIdea | null;
  accessCode?: string;
}): Promise<StudioChatResponse> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (params.accessCode) {
    headers["x-studio-code"] = params.accessCode;
  }

  const res = await fetch("/api/studio/chat", {
    method: "POST",
    headers,
    body: JSON.stringify({
      messages: params.messages.slice(-12),
      currentDraft: params.currentDraft,
    }),
  });

  const payload = (await res.json().catch(() => ({}))) as {
    error?: string;
    code?: string;
  } & Partial<StudioChatResponse>;

  if (!res.ok) {
    throw new Error(payload.error || `Studio API returned ${res.status}`);
  }

  return payload as StudioChatResponse;
}
