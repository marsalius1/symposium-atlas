import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Share2,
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
  bookmarkedIds: string[];
  onToggleBookmark: (ideaId: string) => void;
}

const DEPTH_LABELS: { level: DepthLevel; label: string; shortLabel: string }[] = [
  { level: 0, label: "01 Hook", shortLabel: "Hook" },
  { level: 1, label: "02 Playground", shortLabel: "Lab" },
  { level: 2, label: "03 Deep Dive", shortLabel: "Deep" },
];

export const IdeaExperience: React.FC<IdeaExperienceProps> = ({
  ideas,
  onAddResponse,
  bookmarkedIds,
  onToggleBookmark,
}) => {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();

  // Track active idea by stable ID so async catalog prepends never swap the essay mid-read!
  const [activeIdeaId, setActiveIdeaId] = useState<string>(() => {
    if (slug) {
      const found = ideas.find((i) => i.slug === slug || i.id === slug);
      if (found) return found.id;
    }
    return ideas[0]?.id || "";
  });

  const [depth, setDepth] = useState<DepthLevel>(0);
  const [discussionOpen, setDiscussionOpen] = useState(false);
  const [quotedSnippet, setQuotedSnippet] = useState<string>("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number; ignore: boolean } | null>(null);
  const pillRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const prevSlugRef = useRef<string | undefined>(slug);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2200);
  }, []);

  useEffect(() => {
    const slugChanged = slug !== prevSlugRef.current;
    prevSlugRef.current = slug;
    if (!slug) {
      // Navigating back to `/` (Browser Back or clicking Explore/Brand) returns cleanly to Essay 1
      if (slugChanged && ideas[0]) {
        setActiveIdeaId(ideas[0].id);
        setDepth(0);
        setDiscussionOpen(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }
    const found = ideas.find((i) => i.slug === slug || i.id === slug);
    if (found) {
      setActiveIdeaId(found.id);
      if (slugChanged) {
        setDepth(0);
        setDiscussionOpen(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  }, [slug, ideas]);

  const currentIndex = useMemo(() => {
    const idx = ideas.findIndex((i) => i.id === activeIdeaId);
    return idx >= 0 ? idx : 0;
  }, [ideas, activeIdeaId]);

  const currentIdea = ideas[currentIndex] || ideas[0];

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
      const target = ideas[bounded];
      if (!target) return;
      setActiveIdeaId(target.id);
      setDepth(0);
      setDiscussionOpen(false);
      prevSlugRef.current = target.slug;
      // Preserve browser Back history across essays!
      navigate(`/idea/${target.slug}`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [ideas, navigate]
  );

  const changeDepth = useCallback((next: DepthLevel) => {
    setDepth(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Keyboard shortcuts: bare Left/Right = Depth, Alt+Up/Down = Prev/Next Idea (never hijack Cmd/Alt+Left Back!)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable ||
        discussionOpen
      ) {
        return;
      }

      const hasModifier = e.metaKey || e.ctrlKey || e.altKey || e.shiftKey;
      if (!hasModifier && e.key === "ArrowRight" && depth < 2) {
        e.preventDefault();
        changeDepth((depth + 1) as DepthLevel);
      } else if (!hasModifier && e.key === "ArrowLeft" && depth > 0) {
        e.preventDefault();
        changeDepth((depth - 1) as DepthLevel);
      } else if (e.key === "ArrowDown" && e.altKey && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        selectIdea(currentIndex + 1);
      } else if (e.key === "ArrowUp" && e.altKey && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        selectIdea(currentIndex - 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [depth, currentIndex, discussionOpen, changeDepth, selectIdea]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (discussionOpen) {
      touchStartRef.current = null;
      return;
    }
    const target = e.target as HTMLElement;
    const isInteractive = Boolean(
      target.closest("input, button, a, canvas, iframe, textarea, svg, [data-no-swipe]")
    );
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      ignore: isInteractive,
    };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (discussionOpen || !touchStartRef.current || touchStartRef.current.ignore) return;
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
  const isBookmarked = bookmarkedIds.includes(currentIdea.id);

  const handleBookmarkClick = () => {
    onToggleBookmark(currentIdea.id);
    showToast(isBookmarked ? "Removed from Saved" : "Saved — view anytime in Atlas");
  };

  const handleCopyShareLink = async () => {
    const shareUrl = `${window.location.origin}/idea/${currentIdea.slug}`;
    let copied = false;
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        copied = true;
      } catch {
        copied = false;
      }
    }
    if (!copied) {
      try {
        const ta = document.createElement("textarea");
        ta.value = shareUrl;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch {
        copied = false;
      }
    }
    if (copied) {
      setCopiedLink(true);
      showToast("Shareable link copied!");
      window.setTimeout(() => setCopiedLink(false), 1800);
    } else {
      showToast("Copy unavailable — share the URL from your address bar");
    }
  };

  return (
    <div
      className="flex-1 flex flex-col relative"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Idea Pill Strip */}
      <div
        data-no-swipe="true"
        className="border-b border-white/[0.08] bg-symposium-obsidian/50 backdrop-blur-md"
      >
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
                {(idea.badge === "Featured" || idea.badge === "New Original") && (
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
                nextIdea={nextIdea}
                isLastEssay={currentIndex === ideas.length - 1}
                onOpenDiscussion={(quote) => {
                  setQuotedSnippet(quote || "");
                  setDiscussionOpen(true);
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Subtle Toast Banner — anchored near top below header so it never collides with bottom Quote bar */}
      {toastMessage && (
        <div className="fixed top-16 sm:top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-1.5 rounded-full glass-panel-strong border border-symposium-teal/40 text-xs font-mono text-white shadow-xl pointer-events-none max-w-[calc(100vw-2rem)] text-center">
          {toastMessage}
        </div>
      )}

      {/* Floating Bottom Control Dock — compact mobile fit (<= 330px) + distinct Essay Switcher */}
      <div className="fixed bottom-4 inset-x-0 z-30 pointer-events-none px-2.5 sm:px-4">
        <div className="max-w-2xl mx-auto pointer-events-auto glass-panel-strong rounded-full px-2 sm:px-3 py-1.5 sm:py-2 shadow-2xl border border-white/15 flex items-center justify-between gap-1 sm:gap-2">
          {/* Depth Stepper */}
          <div className="flex items-center gap-0.5 sm:gap-1 bg-white/[0.06] rounded-full p-0.5 sm:p-1 shrink-0">
            {DEPTH_LABELS.map((item) => {
              const active = depth === item.level;
              return (
                <button
                  key={item.level}
                  onClick={() => changeDepth(item.level)}
                  className={`px-2 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-mono whitespace-nowrap transition-all ${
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

          {/* Utility Actions + Distinct Essay Switcher */}
          <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
            <button
              onClick={handleBookmarkClick}
              className={`p-1.5 sm:p-2 rounded-full transition-colors ${
                isBookmarked
                  ? "text-symposium-amber bg-symposium-amber/15"
                  : "text-white/75 hover:text-symposium-amber hover:bg-white/10"
              }`}
              title={isBookmarked ? "Remove from Saved" : "Save essay to Atlas"}
              aria-label={isBookmarked ? "Remove from Saved" : "Save essay to Atlas"}
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? "fill-current" : ""}`} />
            </button>
            <button
              onClick={handleCopyShareLink}
              className="p-1.5 sm:p-2 rounded-full text-white/75 hover:text-symposium-teal hover:bg-white/10 transition-colors"
              title="Copy shareable link"
              aria-label="Copy shareable link"
            >
              {copiedLink ? (
                <Check className="w-4 h-4 text-symposium-emerald" />
              ) : (
                <Share2 className="w-4 h-4" />
              )}
            </button>
            <button
              onClick={() => {
                setQuotedSnippet("");
                setDiscussionOpen(true);
              }}
              className="p-1.5 sm:p-2 rounded-full text-white/75 hover:text-symposium-amber hover:bg-white/10 transition-colors relative"
              title="Open discussion"
              aria-label="Open discussion"
            >
              <MessageSquare className="w-4 h-4" />
              {currentIdea.responses.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-symposium-amber text-symposium-obsidian text-[9px] font-mono font-bold flex items-center justify-center">
                  {currentIdea.responses.length}
                </span>
              )}
            </button>

            <span className="h-4 w-px bg-white/15 mx-0.5" aria-hidden="true" />

            {/* Grouped Essay Switcher — keeps 1/12 counter visible on mobile so < > is unmistakably Essay Switcher */}
            <div
              className="flex items-center gap-0.5 bg-white/[0.05] rounded-full px-0.5 sm:px-1 py-0.5 border border-white/10"
              aria-label="Switch essay"
            >
              <button
                type="button"
                onClick={() => selectIdea(currentIndex - 1)}
                className="p-1 sm:p-1.5 rounded-full text-white/75 hover:text-white hover:bg-white/10 transition-colors"
                title={`Previous essay: ${prevIdea?.title || ""}`}
                aria-label={`Previous essay: ${prevIdea?.title || ""}`}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-[9.5px] sm:text-[10px] font-mono text-white/70 px-0.5 sm:px-1 tabular-nums whitespace-nowrap">
                {currentIndex + 1}/{ideas.length}
              </span>
              <button
                type="button"
                onClick={() => selectIdea(currentIndex + 1)}
                className="p-1 sm:p-1.5 rounded-full text-white/75 hover:text-white hover:bg-white/10 transition-colors"
                title={`Next essay: ${nextIdea?.title || ""}`}
                aria-label={`Next essay: ${nextIdea?.title || ""}`}
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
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
