import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import type { IncomingMessage, ServerResponse } from "node:http";
import fs from "node:fs";
import path from "node:path";

/**
 * Loads `.env.local` into process.env on the Node server side ONLY
 * (never exposed to client bundle because keys are not prefixed with VITE_).
 */
function loadLocalServerEnv(rootDir: string) {
  for (const file of [".env.local", ".env"]) {
    const fullPath = path.join(rootDir, file);
    if (!fs.existsSync(fullPath)) continue;
    const raw = fs.readFileSync(fullPath, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
      if (key && !(key in process.env)) {
        process.env[key] = val;
      }
    }
  }
}

/**
 * Local dev bridge for Vercel `/api/*` serverless functions so `npm run dev`
 * runs the exact same security & AI handlers as production Vercel.
 */
function vercelApiDevBridge(): Plugin {
  return {
    name: "symposium-vercel-api-dev",
    configureServer(server) {
      loadLocalServerEnv(server.config.root);

      server.middlewares.use(async (req: IncomingMessage, res: ServerResponse, next) => {
        const urlPath = (req.url || "").split("?")[0];
        if (!urlPath.startsWith("/api/")) {
          next();
          return;
        }

        const routeMap: Record<string, string> = {
          "/api/studio/status": "/api/studio/status.ts",
          "/api/studio/chat": "/api/studio/chat.ts",
          "/api/ideas": "/api/ideas/index.ts",
        };

        const targetModule = routeMap[urlPath];
        if (!targetModule) {
          res.statusCode = 404;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: "API route not found" }));
          return;
        }

        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
          }
          const rawBody = Buffer.concat(chunks).toString("utf8");
          let parsedBody: unknown = undefined;
          if (rawBody) {
            try {
              parsedBody = JSON.parse(rawBody);
            } catch {
              parsedBody = rawBody;
            }
          }

          const urlObj = new URL(req.url || "/", "http://localhost:5173");
          const query: Record<string, string> = {};
          urlObj.searchParams.forEach((v, k) => {
            query[k] = v;
          });

          const vercelReq = Object.assign(req, {
            body: parsedBody,
            query,
            cookies: {},
          });

          const vercelRes = Object.assign(res, {
            status(code: number) {
              res.statusCode = code;
              return vercelRes;
            },
            json(payload: unknown) {
              if (!res.headersSent) {
                res.setHeader("Content-Type", "application/json; charset=utf-8");
              }
              res.end(JSON.stringify(payload));
              return vercelRes;
            },
            send(payload: unknown) {
              if (typeof payload === "object" && payload !== null) {
                return vercelRes.json(payload);
              }
              res.end(String(payload ?? ""));
              return vercelRes;
            },
          });

          const mod = await server.ssrLoadModule(targetModule);
          await mod.default(vercelReq, vercelRes);
        } catch (err) {
          console.error("[dev-api-bridge] Error:", err);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ error: "Internal API error" }));
          }
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), vercelApiDevBridge()],
  build: {
    outDir: "dist",
    sourcemap: false,
  },
  server: {
    port: 5173,
  },
});
