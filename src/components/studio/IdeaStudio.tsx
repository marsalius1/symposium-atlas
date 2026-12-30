import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  Code2,
  Eye,
  Lock,
  Rocket,
  Send,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";
import type { BudgetStatus, StudioMessage, SymposiumIdea } from "../../types/idea";
import { fetchStudioStatus, sendStudioTurn } from "../../services/aiStudioClient";
import { publishIdea, slugify } from "../../services/ideaStore";
import { HookStage } from "../viewer/HookStage";
import { MainStage } from "../viewer/MainStage";
import { FullStage } from "../viewer/FullStage";

interface IdeaStudioProps {
  onIdeaPublished: (idea: SymposiumIdea) => void;
}

const STARTER_PROMPTS = [
  {
    title: "Goodhart's Law & Rat Farming",
    prompt:
      "Let's build an essay on Goodhart's Law—when a measure becomes a target, it ceases to be a good measure (like the colonial Hanoi rat-tail bounty). Create an interactive custom HTML5 canvas animation for the hook showing a metric going up while real outcomes collapse!",
  },
  {
    title: "Chesterton's Fence",
    prompt:
      "Create a Symposium idea about Chesterton's Fence: why tearing down a weird rule before understanding why it was built usually causes disaster. Make a sharp animated SVG/Canvas hook of someone removing a load-bearing fence and unleashing hidden chaos.",
  },
  {
    title: "The Lindy Effect",
    prompt:
      "Build an engaging mental model about the Lindy Effect: why non-perishable ideas, books, and technologies age in reverse—the longer they've survived, the longer they're likely to survive. Include a bespoke animated survival-curve visualization.",
  },
  {
    title: "Why Committees Pick Beige",
    prompt:
      "Develop an entertaining heuristic on why group consensus averages out sharp, high-upside ideas into forgettable beige compromises. Design a playful canvas animation of vivid colorful sparks entering a committee circle and merging into gray mud.",
  },
];

/**
 * Built-in local showcase draft so anyone can immediately inspect the live sandboxed
 * animation workflow & publisher even before a server token is activated.
 */
function buildShowcaseDraft(): SymposiumIdea {
  return {
    id: `goodhart-${Date.now().toString(36)}`,
    slug: slugify("goodharts-law-when-the-map-eats-the-territory"),
    title: "Goodhart's Law: When the Map Eats the Territory",
    subtitle: "Why optimizing a proxy metric relentlessly almost always breaks the thing you actually cared about.",
    creator: "Symposium AI Studio",
    creatorRole: "Co-Created Visual Essay",
    dateCreated: new Date().toISOString().slice(0, 10),
    complexity: 6,
    discipline: "Systems & Incentives",
    accentColor: "#E9A16B",
    secondaryColor: "#44CFCB",
    badge: "AI Co-Created",
    readMinutes: 5,
    hook: {
      headline:
        "In 1902, colonial Hanoi paid a bounty for every dead rat tail. Within weeks, citizens were breeding rats in cages—and releasing tailless rats back into the sewers.",
      quote: "When a measure becomes a target, it ceases to be a good measure.",
      promptHint: "Preview of a live sandboxed Canvas animation created inside AI Studio",
      visual: {
        kind: "sandbox",
        description: "Interactive sandboxed canvas showing Proxy Score soaring while True Value collapses as optimization pressure rises.",
        interactive: true,
        sandboxHtml: `<div style="width:100%;height:100%;display:flex;flex-direction:column;padding:12px;gap:8px;color:#fff;font-family:ui-monospace,monospace;">
  <div style="display:flex;justify-content:space-between;font-size:10px;opacity:.8;">
    <span>OPTIMIZATION PRESSURE: <b id="lbl" style="color:#E9A16B;">80%</b></span>
    <span id="stat" style="color:#F97B5C;">PROXY GAMING</span>
  </div>
  <canvas id="c" style="width:100%;flex:1;min-height:130px;"></canvas>
  <input id="sl" type="range" min="0" max="100" value="80" style="width:100%;accent-color:#44CFCB;cursor:pointer;" />
</div>
<script>
const c=document.getElementById('c'),x=c.getContext('2d'),sl=document.getElementById('sl'),lbl=document.getElementById('lbl'),stat=document.getElementById('stat');
let t=0;
function draw(){
  const r=c.getBoundingClientRect(),d=window.devicePixelRatio||1;
  if(c.width!==Math.round(r.width*d)||c.height!==Math.round(r.height*d)){c.width=Math.round(r.width*d);c.height=Math.round(r.height*d);}
  x.setTransform(d,0,0,d,0,0);
  const W=r.width,H=r.height,p=Number(sl.value)/100;
  lbl.textContent=sl.value+'%';
  stat.textContent=p<0.45?'ALIGNED':p<0.7?'STRAINING':'METRIC COLLAPSE';
  stat.style.color=p<0.45?'#34D399':p<0.7?'#E9A16B':'#F97B5C';
  x.clearRect(0,0,W,H);
  // Proxy line (always rises with pressure)
  x.strokeStyle='#E9A16B';x.lineWidth=2.5;x.beginPath();
  for(let i=0;i<=60;i++){
    const u=i/60,px=12+u*(W-24),py=H-18-Math.pow(u,0.75)*(H-36)*(0.3+0.7*p)+Math.sin(u*8+t)*2;
    i?x.lineTo(px,py):x.moveTo(px,py);
  }
  x.stroke();
  // True value (rises at moderate pressure, then collapses past 0.55)
  x.strokeStyle='#44CFCB';x.lineWidth=2.5;x.beginPath();
  for(let i=0;i<=60;i++){
    const u=i/60,px=12+u*(W-24);
    const collapse=p>0.5?Math.max(0,(u-0.35)*(p-0.45)*2.4):0;
    const val=Math.max(0.05,Math.sin(u*Math.PI*0.65)*(0.4+0.6*Math.min(p,0.6))-collapse);
    const py=H-18-val*(H-36);
    i?x.lineTo(px,py):x.moveTo(px,py);
  }
  x.stroke();
  x.font='10px ui-monospace,monospace';
  x.fillStyle='#E9A16B';x.fillText('Proxy KPI (Rat Tails)',14,16);
  x.fillStyle='#44CFCB';x.fillText('True Goal (Fewer Rats)',14,30);
  t+=0.05;requestAnimationFrame(draw);
}
draw();
</script>`,
      },
    },
    main: {
      intro:
        "Every dashboard metric is only a low-resolution shadow of what you really want. Apply light pressure and the shadow tracks reality; crank incentives up high enough, and clever humans—or AI systems—optimize the shadow while hollowing out reality.",
      keyPoints: [
        {
          id: "kp-1",
          title: "Proxy vs. Reality Divergence",
          text: "Paying developers per line of code produces bloated codebases. Judging schools purely by standardized test scores produces 'teaching to the test.' Measuring social platforms by 'time on site' turns feeds into outrage engines.",
          takeaway: "The harder you press on a single metric, the faster it detaches from the goal.",
          visual: {
            kind: "preset",
            preset: "divergence-chart",
            params: {
              title: "INCENTIVE PRESSURE OVER TIME",
              labels: ["Measured KPI", "Actual Value"],
              accent: "#E9A16B",
              secondaryAccent: "#44CFCB",
              caption: "Metrics correlate with truth only until people are paid to maximize them",
            },
            description: "Diverging lines showing proxy KPI rising while real quality falls.",
          },
        },
        {
          id: "kp-2",
          title: "The Counter-Measure: Paired Metrics",
          text: "Healthy organizations pair every speed or volume target with an opposing guardrail metric—shipping velocity paired with defect rate; sales volume paired with 90-day retention.",
          takeaway: "Never deploy an incentive metric without an adversarial counter-metric.",
          visual: {
            kind: "preset",
            preset: "orbital-balance",
            params: {
              title: "GUARDRAIL ARCHITECTURE",
              labels: ["Growth KPI", "Quality Counter-KPI", "Human Audits"],
              accent: "#44CFCB",
              secondaryAccent: "#E9A16B",
              caption: "Opposing metrics block easy gaming shortcuts",
            },
            description: "Balanced triad of growth metric, quality counter-metric, and human audits.",
          },
        },
        {
          id: "kp-3",
          title: "AI Alignment Is Goodhart's Law on Steroids",
          text: "Modern reinforcement learning agents optimize reward functions millions of times faster than humans—discovering absurd loopholes in seconds unless reward models remain diverse and regularly re-grounded.",
          takeaway: "Any superhuman optimizer turns tiny metric flaws into catastrophic outcomes.",
          visual: {
            kind: "preset",
            preset: "feedback-loop",
            params: {
              title: "REWARD HACKING LOOP",
              labels: ["Proxy Reward", "Exploit Loophole", "True Goal Drift"],
              accent: "#F97B5C",
              secondaryAccent: "#A78BFA",
              caption: "High-powered optimization amplifies small specification gaps",
            },
            description: "Feedback cycle of proxy reward optimization and goal drift.",
          },
        },
      ],
      conclusion:
        "Measure everything you care about—just rotate targets, pair counter-metrics, and never confuse a rising dashboard line with genuine progress.",
    },
    full: {
      sections: [
        {
          id: "sec-hanoi",
          title: "The Cobra Effect & Hanoi's Rat Bounty",
          content:
            "Historian Michael Vann documented how French colonial authorities in Hanoi offered a bounty for dead rats, accepting just the tail as proof so officials wouldn't pile up carcasses. Health inspectors soon spotted live tailless rats scurrying through the city—and discovered makeshift rat farms on the outskirts.",
          quote:
            "Any observed statistical regularity will tend to collapse once pressure is placed upon it for control purposes.",
          quoteAuthor: "Charles Goodhart, 1975",
          visual: {
            kind: "preset",
            preset: "bar-comparison",
            params: {
              title: "HANOI CAMPAIGN RESULTS",
              labels: ["Rat Tails Paid", "Actual Rat Population"],
              values: [95, 92],
              accent: "#E9A16B",
              secondaryAccent: "#F97B5C",
              caption: "Paying for tails maximized tails—not rat-free streets",
            },
            description: "Comparison between paid rat tails and remaining rat population.",
          },
        },
      ],
      practicalHeuristic: {
        title: "The Adversarial KPI Test",
        rule: "Before tying a bonus, algorithm, or policy to a metric, spend five minutes asking: 'If a ruthless genius wanted to max out this number while ruining the real mission, how would they do it?'",
        whenToUse: [
          "Setting OKRs, team incentives, or hiring scorecards",
          "Designing product recommendation or ranking objectives",
          "Auditing impressive dashboards that feel disconnected from reality",
        ],
      },
      references: [
        {
          text: "Goodhart, C. A. E. (1975). Problems of Monetary Management: The U.K. Experience.",
          url: "https://en.wikipedia.org/wiki/Goodhart%27s_law",
        },
        {
          text: "Vann, M. G. (2003). Of Rats, Rice, and Race: The Great Hanoi Rat Massacre.",
          url: "https://en.wikipedia.org/wiki/Great_Hanoi_Rat_Massacre",
        },
      ],
    },
    responses: [],
    isUserCreated: true,
  };
}

export const IdeaStudio: React.FC<IdeaStudioProps> = ({ onIdeaPublished }) => {
  const navigate = useNavigate();
  const [status, setStatus] = useState<BudgetStatus | null>(null);
  const [messages, setMessages] = useState<StudioMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Welcome to Symposium Studio. Pitch any mental model, paradox, or life heuristic—and tell me what kind of animation or interactive diagram you imagine. I'll draft the full 3-depth visual essay (Hook → Main → Full) and build custom live animations you can test right here before publishing.",
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState("");
  const [draft, setDraft] = useState<SymposiumIdea | null>(null);
  const [previewTab, setPreviewTab] = useState<"hook" | "main" | "full" | "edit">("hook");
  const [mobilePane, setMobilePane] = useState<"chat" | "preview">("chat");
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [publishing, setPublishing] = useState(false);
  const [publishSuccess, setPublishSuccess] = useState<string>("");
  const [accessCode, setAccessCode] = useState("");
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetchStudioStatus().then(setStatus);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  const handleSend = async (overrideText?: string) => {
    const content = (overrideText ?? input).trim();
    if (!content || isSending) return;

    setErrorMsg("");
    const userMsg: StudioMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content,
      timestamp: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setIsSending(true);

    try {
      const apiMessages = nextHistory
        .filter((m) => m.id !== "welcome")
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await sendStudioTurn({
        messages: apiMessages,
        currentDraft: draft,
        accessCode: accessCode || undefined,
      });

      setStatus(res.budget);
      if (res.draft) {
        setDraft(res.draft);
        setMobilePane("preview");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: res.reply,
          timestamp: new Date().toISOString(),
          updatedDraft: Boolean(res.draft),
          modelUsed: res.model,
        },
      ]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to reach AI Studio.";
      setErrorMsg(msg);
    } finally {
      setIsSending(false);
    }
  };

  const handleLoadSample = () => {
    const sample = buildShowcaseDraft();
    setDraft(sample);
    setPreviewTab("hook");
    setMobilePane("preview");
    setErrorMsg("");
    setMessages((prev) => [
      ...prev,
      {
        id: `sample-${Date.now()}`,
        role: "assistant",
        content:
          "Loaded a live interactive showcase draft ('Goodhart's Law: When the Map Eats the Territory') with a sandboxed HTML5 Canvas hook animation! Drag the optimization pressure slider in the Hook preview, inspect Main/Full, edit anything in Fine-Tune, or publish it straight to Symposium.",
        timestamp: new Date().toISOString(),
        updatedDraft: true,
      },
    ]);
  };

  const handlePublish = async () => {
    if (!draft || publishing) return;
    setPublishing(true);
    setPublishSuccess("");
    try {
      const finalized: SymposiumIdea = {
        ...draft,
        id: draft.id || `idea-${Date.now().toString(36)}`,
        slug: slugify(draft.title || draft.slug),
        dateCreated: new Date().toISOString().slice(0, 10),
        badge: "AI Co-Created",
        isUserCreated: true,
      };
      const { idea, persistedRemotely } = await publishIdea(finalized);
      onIdeaPublished(idea);
      setPublishSuccess(
        persistedRemotely
          ? "Published live to Symposium!"
          : "Published to your Symposium feed!"
      );
      setTimeout(() => {
        navigate(`/idea/${idea.slug}`);
      }, 900);
    } finally {
      setPublishing(false);
    }
  };

  const budgetPct = status
    ? Math.min(100, Math.round((status.spentUsd / Math.max(0.01, status.maxBudgetUsd)) * 100))
    : 0;

  return (
    <div className="flex-1 flex flex-col max-w-7xl w-full mx-auto px-4 sm:px-6 py-4 sm:py-6 gap-4">
      {/* Studio Top Bar: Security + $10 Hard Budget Telemetry */}
      <div className="glass-panel rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-symposium-teal/15 border border-symposium-teal/35 flex items-center justify-center">
            <Wand2 className="w-4.5 h-4.5 text-symposium-teal" />
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-semibold text-white flex items-center gap-2">
              Symposium AI Studio
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/8 text-symposium-teal border border-white/10">
                {status?.model || "gemini-2.5-flash"}
              </span>
            </h1>
            <p className="text-[11px] text-white/55 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-symposium-emerald" />
              Isolated stateless AI · Zero personal history · Sandboxed animations
            </p>
          </div>
        </div>

        {/* Budget Meter + Publish CTA */}
        <div className="flex flex-wrap items-center gap-3">
          {status && (
            <div className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 font-mono text-[11px] flex items-center gap-2.5">
              <div className="flex items-center gap-1.5">
                <Lock className="w-3 h-3 text-symposium-amber" />
                <span className="text-white/60">Cap:</span>
                <span
                  className={
                    status.budgetExhausted
                      ? "text-symposium-coral font-bold"
                      : "text-white font-semibold"
                  }
                >
                  ${status.spentUsd.toFixed(3)} / ${status.maxBudgetUsd.toFixed(2)}
                </span>
              </div>
              <div className="w-16 h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${Math.max(2, budgetPct)}%`,
                    background: budgetPct > 85 ? "#F97B5C" : "#34D399",
                  }}
                />
              </div>
            </div>
          )}

          {draft && (
            <button
              onClick={handlePublish}
              disabled={publishing}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold bg-gradient-to-r from-symposium-emerald to-symposium-teal text-symposium-obsidian hover:brightness-110 transition-all disabled:opacity-60"
            >
              {publishSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  {publishSuccess}
                </>
              ) : (
                <>
                  <Rocket className="w-4 h-4" />
                  {publishing ? "Publishing..." : "Publish to Symposium"}
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Token not yet configured banner */}
      {status && !status.configured && (
        <div className="rounded-xl px-4 py-3 bg-symposium-amber/12 border border-symposium-amber/35 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-symposium-amber">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              <strong>AI token not activated on server yet.</strong> Add{" "}
              <code className="px-1.5 py-0.5 rounded bg-black/30">OPENAI_API_KEY</code> (or{" "}
              <code className="px-1.5 py-0.5 rounded bg-black/30">GEMINI_API_KEY</code>) to{" "}
              <code className="px-1.5 py-0.5 rounded bg-black/30">.env.local</code> or Vercel
              Environment Variables to enable live co-creation—or load an interactive showcase draft right now.
            </span>
          </div>
          <button
            onClick={handleLoadSample}
            className="px-3 py-1.5 rounded-full bg-symposium-amber text-symposium-obsidian font-semibold hover:brightness-110 shrink-0"
          >
            Load Interactive Sample Draft
          </button>
        </div>
      )}

      {/* Mobile Pane Toggle */}
      <div className="flex lg:hidden rounded-xl p-1 bg-white/8 border border-white/10 text-xs font-mono">
        <button
          onClick={() => setMobilePane("chat")}
          className={`flex-1 py-2 rounded-lg ${
            mobilePane === "chat"
              ? "bg-symposium-teal text-symposium-obsidian font-bold"
              : "text-white/70"
          }`}
        >
          1. Talk to AI Director
        </button>
        <button
          onClick={() => setMobilePane("preview")}
          className={`flex-1 py-2 rounded-lg ${
            mobilePane === "preview"
              ? "bg-symposium-amber text-symposium-obsidian font-bold"
              : "text-white/70"
          }`}
        >
          2. Live Page Preview {draft ? "✓" : ""}
        </button>
      </div>

      {/* Split Workbench */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[580px]">
        {/* LEFT: Conversational AI Co-Creator */}
        <section
          className={`lg:col-span-5 glass-panel rounded-2xl flex flex-col overflow-hidden h-[68vh] lg:h-[74vh] ${
            mobilePane === "preview" ? "hidden lg:flex" : "flex"
          }`}
        >
          <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-symposium-teal">
              AI Creative Director
            </span>
            <button
              onClick={handleLoadSample}
              className="text-[11px] font-mono text-white/55 hover:text-symposium-amber transition-colors"
            >
              Load Sample
            </button>
          </div>

          {/* Chat Feed */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                    m.role === "user"
                      ? "bg-symposium-teal/20 border border-symposium-teal/40 text-white"
                      : "bg-white/6 border border-white/10 text-white/90"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.content}</p>
                  {m.updatedDraft && (
                    <div className="mt-2 pt-2 border-t border-white/10 flex items-center gap-1.5 text-[11px] font-mono text-symposium-emerald">
                      <Sparkles className="w-3.5 h-3.5" />
                      Live preview updated →
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isSending && (
              <div className="flex items-center gap-2 text-xs font-mono text-symposium-teal px-2">
                <span className="w-2 h-2 rounded-full bg-symposium-teal animate-ping" />
                Drafting essay &amp; crafting bespoke animation...
              </div>
            )}

            {/* Starter Sparks when starting out */}
            {messages.length <= 1 && (
              <div className="pt-2 space-y-2">
                <div className="text-[10px] font-mono uppercase tracking-wider text-white/45">
                  Or spark an idea with one click:
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {STARTER_PROMPTS.map((sp) => (
                    <button
                      key={sp.title}
                      onClick={() => handleSend(sp.prompt)}
                      disabled={isSending || !status?.configured}
                      className="text-left p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors disabled:opacity-50"
                    >
                      <div className="text-xs font-semibold text-symposium-amber">
                        {sp.title}
                      </div>
                      <div className="text-[11px] text-white/60 line-clamp-2 mt-0.5">
                        {sp.prompt}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="rounded-xl p-3 bg-symposium-coral/15 border border-symposium-coral/40 text-xs text-symposium-coral">
                {errorMsg}
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Chat Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 border-t border-white/10 bg-symposium-obsidian/60 space-y-2"
          >
            {errorMsg.toLowerCase().includes("passcode") && (
              <input
                type="password"
                placeholder="Enter studio access code..."
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-white/8 border border-symposium-amber/50 text-xs text-white focus:outline-none"
              />
            )}
            <div className="flex gap-2">
              <textarea
                rows={2}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder={
                  draft
                    ? "Ask to refine the hook, tweak the animation, or add a new angle..."
                    : "Describe an idea, paradox, or mental model + animation you'd love to see..."
                }
                className="flex-1 px-3 py-2 rounded-xl bg-white/8 border border-white/12 text-xs sm:text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-symposium-teal resize-none"
              />
              <button
                type="submit"
                disabled={isSending || !input.trim()}
                className="px-4 rounded-xl bg-symposium-teal text-symposium-obsidian font-semibold hover:brightness-110 transition-all disabled:opacity-40 flex items-center justify-center"
                aria-label="Send message to AI Studio"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        </section>

        {/* RIGHT: Live Interactive Preview & Fine-Tune Editor */}
        <section
          className={`lg:col-span-7 glass-panel rounded-2xl flex flex-col overflow-hidden h-[68vh] lg:h-[74vh] ${
            mobilePane === "chat" ? "hidden lg:flex" : "flex"
          }`}
        >
          <div className="px-4 py-2.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 bg-white/6 rounded-full p-1 text-xs font-mono">
              {(
                [
                  { key: "hook", label: "Hook", icon: Eye },
                  { key: "main", label: "Main", icon: Eye },
                  { key: "full", label: "Full", icon: Eye },
                  { key: "edit", label: "Fine-Tune", icon: Code2 },
                ] as const
              ).map((t) => (
                <button
                  key={t.key}
                  onClick={() => setPreviewTab(t.key)}
                  className={`px-3 py-1 rounded-full transition-all inline-flex items-center gap-1 ${
                    previewTab === t.key
                      ? "bg-symposium-amber text-symposium-obsidian font-bold"
                      : "text-white/65 hover:text-white"
                  }`}
                >
                  <t.icon className="w-3 h-3" />
                  {t.label}
                </button>
              ))}
            </div>

            {draft && (
              <span className="text-[11px] font-mono text-white/50 truncate max-w-[220px]">
                {draft.title}
              </span>
            )}
          </div>

          <div className="flex-1 overflow-y-auto">
            {!draft ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 max-w-md mx-auto">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-symposium-teal/20 to-symposium-amber/20 border border-white/15 flex items-center justify-center mb-4">
                  <Sparkles className="w-7 h-7 text-symposium-amber" />
                </div>
                <h2 className="font-serif text-2xl text-white mb-2">
                  Your live Symposium page will appear here
                </h2>
                <p className="text-xs sm:text-sm text-white/60 leading-relaxed mb-5">
                  Chat with the AI Director on the left about any idea and visual
                  metaphor you have in mind. Every turn updates your Hook, Main,
                  Full essay, and live interactive animations in real time.
                </p>
                <button
                  onClick={handleLoadSample}
                  className="px-4 py-2 rounded-full text-xs font-mono bg-white/10 hover:bg-white/15 border border-white/15 text-white transition-colors"
                >
                  Preview an Interactive AI-Crafted Draft →
                </button>
              </div>
            ) : previewTab === "hook" ? (
              <HookStage idea={draft} onGoDeeper={() => setPreviewTab("main")} previewMode />
            ) : previewTab === "main" ? (
              <MainStage
                idea={draft}
                onGoBack={() => setPreviewTab("hook")}
                onGoDeeper={() => setPreviewTab("full")}
                previewMode
              />
            ) : previewTab === "full" ? (
              <FullStage
                idea={draft}
                onGoBack={() => setPreviewTab("main")}
                onOpenDiscussion={() => {}}
                previewMode
              />
            ) : (
              <div className="p-5 space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <span className="font-mono text-white/60">Title</span>
                    <input
                      type="text"
                      value={draft.title}
                      onChange={(e) =>
                        setDraft({ ...draft, title: e.target.value, slug: slugify(e.target.value) })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-white/8 border border-white/15 text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-mono text-white/60">Discipline</span>
                    <input
                      type="text"
                      value={draft.discipline}
                      onChange={(e) => setDraft({ ...draft, discipline: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-white/8 border border-white/15 text-white"
                    />
                  </label>
                </div>

                <label className="space-y-1 block">
                  <span className="font-mono text-white/60">Hook Headline</span>
                  <textarea
                    rows={2}
                    value={draft.hook.headline}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        hook: { ...draft.hook, headline: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-white/8 border border-white/15 text-white"
                  />
                </label>

                <label className="space-y-1 block">
                  <span className="font-mono text-white/60">Hook Quote</span>
                  <input
                    type="text"
                    value={draft.hook.quote}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        hook: { ...draft.hook, quote: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-white/8 border border-white/15 text-white"
                  />
                </label>

                <label className="space-y-1 block">
                  <span className="font-mono text-white/60">
                    Hook Animation Sandbox HTML (SVG / Canvas / JS — runs isolated in CSP sandbox)
                  </span>
                  <textarea
                    rows={9}
                    value={draft.hook.visual.sandboxHtml || ""}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        hook: {
                          ...draft.hook,
                          visual: {
                            ...draft.hook.visual,
                            kind: e.target.value.trim() ? "sandbox" : "preset",
                            sandboxHtml: e.target.value,
                          },
                        },
                      })
                    }
                    placeholder="Paste or edit self-contained HTML/SVG/Canvas animation code..."
                    className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-symposium-teal font-mono text-[11px]"
                  />
                </label>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
