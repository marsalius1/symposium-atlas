import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import type { DepthLevel, ResponseItem, SymposiumIdea } from "../../types/idea";
import { HookStage } from "./HookStage";
import { MainStage } from "./MainStage";
import { FullStage } from "./FullStage";
import { ResponsesDrawer } from "./ResponsesDrawer";

interface IdeaExperienceProps {
  ideas: SymposiumIdea[];
  onAddResponse: (ideaId: string, response: ResponseItem) => void;
}

const DEPTH_LABELS: { level: DepthLevel; label: string; shortLabel: string }[] = [
  { level: 0, label: "01 Hook", shortLabel: "Hook" },
  { level: 1, label: "02 Playground", shortLabel: "Play" },
  { level: 2, label: "03 Deep Dive", shortLabel: "Deep" },
];

export const IdeaExperience: React.FC<IdeaExperienceProps> = ({
  ideas,
  onAddResponse,
}) => {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();

  const matchedIndex = slug
    ? Math.max(
        0,
        ideas.findIndex((i) => i.slug === slug || i.id === slug)
      )
    : 0;

  const [currentIndex, setCurrentIndex] = useState<number>(matchedIndex);
  const [depth, setDepth] = useState<DepthLevel>(0);
  const [discussionOpen, setDiscussionOpen] = useState(false);
  const [quotedSnippet, setQuotedSnippet] = useState<string>("");
  const touchStartRef = useRef<{ x: number; y: number; ignore: boolean } | null>(null);
  const pillRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const prevSlugRef = useRef<string | undefined>(slug);

  useEffect(() => {
    const slugChanged = slug !== prevSlugRef.current;
    prevSlugRef.current = slug;
    if (!slug) return;
    const idx = ideas.findIndex((i) => i.slug === slug || i.id === slug);
    if (idx !== -1) {
      setCurrentIndex(idx);
      // ONLY reset depth & scroll when navigating to a genuinely different slug — NOT when posting comments!
      if (slugChanged) {
        setDepth(0);
        setDiscussionOpen(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  }, [slug, ideas]);

  const currentIdea = ideas[currentIndex] || ideas[0];

  // Auto-scroll active top pill into view
  useEffect(() => {
    if (!currentIdea) return;
    pillRefs.current[currentIdea.id]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }, [currentIdea]);

  const selectIdea = useCallback(
    (idx: number) => {
      const bounded = ((idx % ideas.length) + ideas.length) % ideas.length;
      setCurrentIndex(bounded);
      setDepth(0);
      setDiscussionOpen(false);
      prevSlugRef.current = ideas[bounded].slug;
      navigate(`/idea/${ideas[bounded].slug}`, { replace: true });
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [ideas, navigate]
  );

  const changeDepth = useCallback((next: DepthLevel) => {
    setDepth(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Keyboard shortcuts: Left/Right = Depth, Alt+Up/Down = Prev/Next Idea
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || discussionOpen) return;

      if (e.key === "ArrowRight" && depth < 2) {
        e.preventDefault();
        changeDepth((depth + 1) as DepthLevel);
      } else if (e.key === "ArrowLeft" && depth > 0) {
        e.preventDefault();
        changeDepth((depth - 1) as DepthLevel);
      } else if (e.key === "ArrowDown" && e.altKey) {
        e.preventDefault();
        selectIdea(currentIndex + 1);
      } else if (e.key === "ArrowUp" && e.altKey) {
        e.preventDefault();
        selectIdea(currentIndex - 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [depth, currentIndex, discussionOpen, changeDepth, selectIdea]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const target = e.target as HTMLElement;
    const isInteractive = Boolean(
      target.closest("input, button, a, canvas, iframe, textarea, svg")
    );
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      ignore: isInteractive,
    };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || touchStartRef.current.ignore) return;
    const dx = touchStartRef.current.x - e.changedTouches[0].clientX;
    const dy = touchStartRef.current.y - e.changedTouches[0].clientY;
    touchStartRef.current = null;

    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 65) {
      if (dx > 0 && depth < 2) changeDepth((depth + 1) as DepthLevel);
      if (dx < 0 && depth > 0) changeDepth((depth - 1) as DepthLevel);
    }
  };

  if (!currentIdea) return null;

  const prevIdea = ideas[(currentIndex - 1 + ideas.length) % ideas.length];
  const nextIdea = ideas[(currentIndex + 1) % ideas.length];

  return (
    <div
      className="flex-1 flex flex-col relative"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Idea Pill Strip */}
      <div className="border-b border-white/[0.08] bg-symposium-obsidian/50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {ideas.map((idea, idx) => {
            const active = idx === currentIndex;
            return (
              <button
                key={idea.id}
                ref={(el) => {
                  pillRefs.current[idea.id] = el;
                }}
                onClick={() => selectIdea(idx)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                  active
                    ? "bg-white/[0.14] text-white border-white/25 shadow-sm"
                    : "bg-white/[0.04] text-white/65 border-transparent hover:text-white hover:bg-white/[0.08]"
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ background: idea.accentColor }}
                />
                <span className="max-w-[180px] truncate">{idea.title}</span>
                {idea.badge === "Featured" && (
                  <Sparkles className="w-3 h-3 text-symposium-emerald" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Stage */}
      <div className="flex-1 pb-28">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${currentIdea.id}-${depth}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
          >
            {depth === 0 && (
              <HookStage
                idea={currentIdea}
                onGoDeeper={() => changeDepth(1)}
              />
            )}
            {depth === 1 && (
              <MainStage
                idea={currentIdea}
                onGoBack={() => changeDepth(0)}
                onGoDeeper={() => changeDepth(2)}
              />
            )}
            {depth === 2 && (
              <FullStage
                idea={currentIdea}
                onGoBack={() => changeDepth(1)}
                onOpenDiscussion={(quote) => {
                  setQuotedSnippet(quote || "");
                  setDiscussionOpen(true);
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Floating Bottom Control Dock */}
      <div className="fixed bottom-4 inset-x-0 z-30 pointer-events-none px-4">
        <div className="max-w-2xl mx-auto pointer-events-auto glass-panel-strong rounded-full px-3 py-2 shadow-2xl border border-white/15 flex items-center justify-between gap-2">
          {/* Prev Idea */}
          <button
            onClick={() => selectIdea(currentIndex - 1)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-mono text-white/75 hover:text-white hover:bg-white/10 transition-colors"
            title={`Previous: ${prevIdea?.title || ""}`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Prev</span>
          </button>

          {/* Depth Stepper */}
          <div className="flex items-center gap-1 bg-white/[0.06] rounded-full p-1">
            {DEPTH_LABELS.map((item) => {
              const active = depth === item.level;
              return (
                <button
                  key={item.level}
                  onClick={() => changeDepth(item.level)}
                  className={`px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-mono whitespace-nowrap transition-all ${
                    active
                      ? "bg-symposium-teal text-symposium-obsidian font-bold shadow"
                      : "text-white/70 hover:text-white"
                  }`}
                >
                  <span className="sm:hidden">{item.shortLabel}</span>
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Count + Discussion + Next Idea */}
          <div className="flex items-center gap-1">
            <span className="hidden md:inline text-[10px] font-mono text-white/45 px-1.5">
              {currentIndex + 1}/{ideas.length}
            </span>
            <button
              onClick={() => {
                setQuotedSnippet("");
                setDiscussionOpen(true);
              }}
              className="p-2 rounded-full text-white/75 hover:text-symposium-amber hover:bg-white/10 transition-colors relative"
              title="Open discussion"
            >
              <MessageSquare className="w-4 h-4" />
              {currentIdea.responses.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-symposium-amber text-symposium-obsidian text-[9px] font-mono font-bold flex items-center justify-center">
                  {currentIdea.responses.length}
                </span>
              )}
            </button>
            <button
              onClick={() => selectIdea(currentIndex + 1)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-mono text-white/75 hover:text-white hover:bg-white/10 transition-colors"
              title={`Next: ${nextIdea?.title || ""}`}
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Discussion Drawer */}
      <ResponsesDrawer
        open={discussionOpen}
        onClose={() => setDiscussionOpen(false)}
        ideaTitle={currentIdea.title}
        responses={currentIdea.responses}
        initialQuote={quotedSnippet}
        onClearQuote={() => setQuotedSnippet("")}
        onAddResponse={(resp) => onAddResponse(currentIdea.id, resp)}
      />
    </div>
  );
};
