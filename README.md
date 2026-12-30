# Symposium Atlas

An interactive visual-essay platform for mental models, paradoxes, and decision heuristics that unfold across three progressive depths (**Hook → Main → Full**)—paired with an isolated **AI Idea Studio** for co-creating new essays and live interactive animations.

## What Was Built in This Fork

- **Clean Modern Stack**: Migrated from a 5,520-line monolithic Create React App prototype to **Vite 6 + React 19 + TypeScript + Tailwind CSS + Framer Motion + Vercel Serverless Functions (`/api/*`)**.
- **4 Brand-New Interactive Visual Essays** (each with a distinct bespoke animation engine):
  1. **The Ergodicity Trap** (*Probability & Risk*) — Live 60fps multi-universe stochastic canvas + interactive **Kelly Criterion Lab** showing how sizing stake from 100% down to 25% flips guaranteed ruin into exponential compounding.
  2. **Braess's Paradox & The Price of Anarchy** (*Game Theory*) — Real-time particle-flow road network simulator where building a 0-minute shortcut jams every commuter from 65 min → 80 min.
  3. **The Tipping Point of Tolerance** (*Complex Systems*) — Live 12×12 **Schelling Cellular Automaton** illustrating the 33% tolerance phase-transition cliff.
  4. **Optimal Stopping: When to Commit** (*Decision Theory*) — Playable 12-apartment sequential decision game + analytical `37% (1/e)` vs. `√N` expected-rank curve.
- **4 Upgraded Original Symposium Classics**: *Complex Systems & Resistance to Change*, *The Price of Moral Decisions*, *The Illusion of Time* (interactive Minkowski simultaneity slice), and *The Friendship Paradox* (clickable social network inspector).
- **Symposium AI Idea Studio (`/studio`)**: Conversational AI Creative Director + live Hook/Main/Full preview + one-click publishing. Custom AI-generated HTML5 Canvas/SVG animations execute inside a strictly isolated `<iframe sandbox="allow-scripts">` with `Content-Security-Policy: default-src 'none'`.
- **Defense-in-Depth AI Security & \$10 Cap**:
  - Server-side only API key (`GEMINI_API_KEY`, defaulting to `gemini-2.5-flash`).
  - Pre-call worst-case budget reservation + post-call token reconciliation capped at `MAX_BUDGET_USD=10.00`.
  - Per-IP hourly/daily + global burst rate limiting, strict Origin validation, payload/output caps, and HTML/URL sanitization.
  - 100% stateless prompts with zero personal or chat history.

## Local Development

```bash
npm install
cp .env.example .env.local   # Add GEMINI_API_KEY to .env.local
npm run dev                  # Serves frontend + local /api/* bridge at http://localhost:5173
npm run build                # Typechecks & builds production bundle
npm run test:security        # Verifies budget cap, rate limiter, origin & XSS guards
```
