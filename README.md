# Symposium Atlas

An interactive visual-essay platform for mental models, paradoxes, and decision heuristics that unfold across three progressive depths (**Hook → Main → Full**)—paired with an isolated **AI Idea Studio** for co-creating new essays and live interactive animations.

## What Was Built in This Fork

- **Clean Modern Stack**: Migrated from a 5,520-line monolithic Create React App prototype to **Vite 6 + React 19 + TypeScript + Tailwind CSS + Framer Motion + Vercel Serverless Functions (`/api/*`)**.
- **14 Interactive Visual Essays** (36+ bespoke interactive simulation engines across Hook → Playground → Deep Dive):
  - **2 Best Ideas Adapted & Expanded from Claude Symposium**:
    1. **33 Bits: How 33 Questions Find You** (*Information & Privacy*) — Geometric binary-halving hook, 7-question global crowd shrinker, local-only live browser fingerprint inspector, playable 16-face deduction game, Governor Weld's 365-day birthday calendar, and Shannon's binary entropy arch.
    2. **The Shouting Lesson** (*Psychology & Statistics*) — Live 8-landing scorecard, Normal/Opposite/Silence words swapper, 200-player Skill-vs-Luck regression lab, playable 30-crossroads Speed Camera town map, real 1886 Galton heights read forwards & backwards, and 600-pilot Randomized Control Group lab.
  - **2 Brand-New Originals**:
    3. **Simpson's Paradox: The Reversing Evidence** (*Statistics & Causality*) — Live 700-patient Charig case-mix mixer, 2D slope-reversal regression scatter, all 6 UC Berkeley 1973 departments, Judea Pearl's Confounder vs. Mediator SVG causal graph switcher, and 3 real-world audits.
    4. **The Inspection Paradox: Why Your Bus Is Always Late** (*Probability & Risk*) — 60-minute random-rider bus simulator, 4-domain Participant vs. Brochure calculator, Variance Tax quadratic curve, 3-curve Bayesian remaining-wait paradox lab, and transit operations leverage chart.
  - **2 Best Ideas Adapted & Expanded from Codex Symposium**:
    5. **The Second Person to Stand** (*Social Dynamics*) — 12-seat Granovetter threshold simulator, true 1:1 45° cobweb cutoff plot, balanced 5.5-avg fragility comparisons, front-to-back 8-row theater visibility lab, and first-follower catalyst lab.
    6. **Where Did the Third Star Go?** (*Perception & Mind*) — Live Bonneh (2001) Motion-Induced Blindness canvas with Freeze Proof & eyes-free vanishing logger, retina-vs-cortex suppression model, everyday visual edits, live Static/Jitter/Coherent experimental control, and metacognitive blind-spot model.
  - **4 Flagship Heuristics**: *The Ergodicity Trap*, *Braess's Paradox & The Price of Anarchy*, *The Tipping Point of Tolerance* (Schelling), and *Optimal Stopping: When to Commit*.
  - **4 Upgraded Symposium Classics**: *Complex Systems & Resistance to Change*, *The Price of Moral Decisions*, *The Illusion of Time*, and *The Friendship Paradox*.
- **Platform UX Upgrades** (synthesized from cross-version review & hardened through multi-round unfamiliar-reader Antithesis reviews):
  - **Predict-Before-Reveal** intuition checks on Hook stages.
  - **"Where This Model Breaks"** boundary cards & one-click **Copy Rule + Link** on Deep Dive heuristics.
  - **"Where Could This Go Next?" Sparks → AI Idea Studio handoff** (with conflict protection for existing Studio drafts) + **Next Essay** Deep Dive handoff cards.
  - **Bookmarks, Full-Catalog Search, Shareable Links, Clean Reader mode, and truthful Pause/Freeze controls** on pausable animations.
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
