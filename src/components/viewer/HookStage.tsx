import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  HelpCircle,
  Layers,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";
import type { SymposiumIdea } from "../../types/idea";
import { IdeaVisual, isPausableVisual } from "../../visuals/VisualRegistry";

interface HookStageProps {
  idea: SymposiumIdea;
  onGoDeeper: () => void;
  previewMode?: boolean;
}

export const HookStage: React.FC<HookStageProps> = ({
  idea,
  onGoDeeper,
  previewMode = false,
}) => {
  const [selectedPredictionId, setSelectedPredictionId] = useState<string | null>(null);
  const [visualPaused, setVisualPaused] = useState(false);

  useEffect(() => {
    setSelectedPredictionId(null);
    setVisualPaused(false);
  }, [idea.id]);

  const prediction = idea.hook.prediction;
  const chosenOption = prediction?.options.find((o) => o.id === selectedPredictionId) || null;
  const pauseLabel = idea.hook.visual.pauseLabel || "Pause";
  const resumeLabel = idea.hook.visual.resumeLabel || "Resume";
  const isInteractiveHook = Boolean(idea.hook.visual.interactive);
  const canPause = isPausableVisual(idea.hook.visual);

  const footerCaption =
    canPause && visualPaused
      ? "Paused — inspect the frame closely"
      : idea.hook.visual.footerHint
      ? idea.hook.visual.footerHint
      : isInteractiveHook
      ? "Interactive preview · try controls directly above"
      : canPause
      ? "Animated preview · tap Pause to study a frame"
      : "Visual preview · open Playground below to experiment";

  return (
    <div
      className={`mx-auto px-4 sm:px-6 py-6 sm:py-9 ${
        previewMode ? "max-w-3xl" : "max-w-6xl"
      }`}
    >
      {/* Single-mount CSS Grid layout:
          - Mobile (< lg): stacks naturally in order: Headline+Quote -> SINGLE Visual -> Quiz+CTA
          - Desktop (>= lg): Left col (cols 1-6) = Headline+Quote (row 1) + Quiz+CTA (row 2);
                             Right col (cols 7-12, row-span-2 sticky) = SINGLE Visual!
          Zero duplicate DOM mounts, zero hidden canvases/iframes, zero SVG <defs> ID shadowing! */}
      <div
        className={
          previewMode
            ? "flex flex-col gap-5"
            : "grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-[auto_1fr] gap-5 lg:gap-x-10 lg:gap-y-5 items-start"
        }
      >
        {/* BLOCK 1: Metadata + Headline + Quote */}
        <div
          className={
            previewMode
              ? "flex flex-col items-center text-center"
              : "lg:col-span-6 lg:col-start-1 lg:row-start-1 flex flex-col items-center lg:items-start text-center lg:text-left"
          }
        >
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 mb-3.5">
            {idea.badge && (
              <span
                className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full font-semibold"
                style={{
                  background: `${idea.accentColor}24`,
                  color: idea.accentColor,
                  border: `1px solid ${idea.accentColor}55`,
                }}
              >
                <Sparkles className="w-3 h-3" />
                {idea.badge}
              </span>
            )}
            <span className="text-[11px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/[0.08] text-white/85 border border-white/10">
              {idea.discipline}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-full bg-white/5 text-white/65 border border-white/10">
              <Layers className="w-3 h-3" /> Level {idea.complexity}/10
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-full bg-white/5 text-white/65 border border-white/10">
              <Clock className="w-3 h-3" /> {idea.readMinutes} min
            </span>
          </div>

          <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-symposium-teal mb-2">
            {idea.title}
          </h2>

          <h1 className="font-serif text-2xl sm:text-3xl lg:text-[32px] font-medium tracking-tight leading-[1.26] text-white mb-5">
            {idea.hook.headline}
          </h1>

          <blockquote
            className="w-full rounded-xl px-5 py-3.5 text-left glass-panel"
            style={{ borderLeft: `3px solid ${idea.accentColor}` }}
          >
            <p className="font-serif italic text-base text-white/90 leading-relaxed">
              &ldquo;{idea.hook.quote}&rdquo;
            </p>
            <div className="mt-1.5 text-[11px] font-mono text-white/50">
              — {idea.creator}
              {idea.creatorRole ? ` · ${idea.creatorRole}` : ""}
            </div>
          </blockquote>
        </div>

        {/* BLOCK 2: SINGLE Centerpiece Visual Stage */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className={`w-full rounded-2xl glass-panel overflow-hidden relative flex flex-col ${
            previewMode
              ? "min-h-[300px]"
              : "lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-24 min-h-[370px] sm:min-h-[420px]"
          }`}
          style={{
            boxShadow: `0 20px 65px ${idea.accentColor}22, inset 0 1px 0 rgba(255,255,255,0.12)`,
          }}
        >
          <div className="flex-1 min-h-0 flex flex-col">
            <IdeaVisual
              spec={idea.hook.visual}
              paused={canPause ? visualPaused : false}
              compact={previewMode}
              className="flex-1 min-h-0 flex flex-col"
            />
          </div>
          {!previewMode && (
            <div className="shrink-0 px-3.5 py-2 border-t border-white/[0.08] bg-symposium-obsidian/65 flex items-center justify-between gap-2">
              <span className="text-[10px] font-mono text-white/60 leading-snug">
                {footerCaption}
              </span>
              {canPause && (
                <button
                  type="button"
                  onClick={() => setVisualPaused((p) => !p)}
                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono text-white/85 hover:text-white bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 transition-colors"
                  aria-label={visualPaused ? resumeLabel : pauseLabel}
                >
                  {visualPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                  <span>{visualPaused ? resumeLabel : pauseLabel}</span>
                </button>
              )}
            </div>
          )}
        </motion.div>

        {/* BLOCK 3: Intuition Check + Open Playground CTA */}
        {!previewMode && (
          <div className="lg:col-span-6 lg:col-start-1 lg:row-start-2 flex flex-col items-center lg:items-start text-center lg:text-left gap-5">
            {prediction && prediction.options.length > 0 && (
              <div className="w-full rounded-xl p-4 text-left bg-white/[0.04] border border-white/10">
                <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-symposium-amber mb-2">
                  <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Test Your Intuition First</span>
                </div>
                <p className="text-xs sm:text-sm text-white/90 font-medium mb-2.5 leading-snug">
                  {prediction.question}
                </p>
                <div className="flex flex-wrap gap-2">
                  {prediction.options.map((opt) => {
                    const isPicked = selectedPredictionId === opt.id;
                    const answered = Boolean(selectedPredictionId);
                    let cls =
                      "bg-white/[0.06] text-white/85 border-white/15 hover:bg-white/[0.12] hover:border-white/30";
                    if (answered) {
                      if (isPicked && opt.isCorrect) {
                        cls =
                          "bg-symposium-emerald/20 text-symposium-emerald border-symposium-emerald/60 font-semibold";
                      } else if (isPicked && !opt.isCorrect) {
                        cls =
                          "bg-symposium-coral/20 text-symposium-coral border-symposium-coral/60 font-semibold";
                      } else if (opt.isCorrect) {
                        cls =
                          "bg-symposium-emerald/10 text-symposium-emerald/90 border-symposium-emerald/40";
                      } else {
                        cls = "bg-white/[0.02] text-white/40 border-white/5";
                      }
                    }
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedPredictionId(opt.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs border transition-all text-left ${cls}`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                {chosenOption && (
                  <div
                    className={`mt-3 rounded-lg px-3 py-2 text-xs leading-relaxed border flex items-start gap-2 ${
                      chosenOption.isCorrect
                        ? "bg-symposium-emerald/10 border-symposium-emerald/35 text-white/90"
                        : "bg-symposium-amber/10 border-symposium-amber/35 text-white/90"
                    }`}
                  >
                    <CheckCircle2
                      className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                        chosenOption.isCorrect ? "text-symposium-emerald" : "text-symposium-amber"
                      }`}
                    />
                    <div>
                      <span
                        className={`font-mono font-semibold uppercase tracking-wide text-[10px] mr-1.5 ${
                          chosenOption.isCorrect ? "text-symposium-emerald" : "text-symposium-amber"
                        }`}
                      >
                        {chosenOption.isCorrect ? "Sharp intuition:" : "The paradox caught you:"}
                      </span>
                      {chosenOption.feedback}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-col items-center lg:items-start gap-2">
              <button
                type="button"
                onClick={onGoDeeper}
                className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-full text-sm font-semibold text-symposium-obsidian transition-all hover:scale-[1.02] active:scale-[0.98]"
                style={{
                  background: `linear-gradient(135deg, ${idea.accentColor}, ${idea.secondaryColor})`,
                  boxShadow: `0 10px 30px ${idea.accentColor}38`,
                }}
              >
                <span>Open Interactive Playground</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>
              {idea.hook.promptHint && (
                <p className="text-xs text-white/55 font-mono">{idea.hook.promptHint}</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
