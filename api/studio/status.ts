import type { VercelRequest, VercelResponse } from "@vercel/node";
import { resolveProviderConfig } from "../_lib/aiProvider.js";
import { buildBudgetStatus } from "../_lib/security.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const cfg = resolveProviderConfig();
  const status = await buildBudgetStatus(cfg.provider, cfg.model);
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json(status);
}
