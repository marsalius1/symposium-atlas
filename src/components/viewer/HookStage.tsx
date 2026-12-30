import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Clock, Layers, Sparkles } from "lucide-react";
import type { SymposiumIdea } from "../../types/idea";
import { IdeaVisual } from "../../visuals/VisualRegistry";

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
  return (
    <div
      className={`mx-auto px-4 sm:px-6 py-6 sm:py-9 ${
        previewMode ? "max-w-3xl" : "max-w-6xl"
      }`}
    >
      <div
        className={
          previewMode
            ? "flex flex-col gap-5"
            : "grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center"
        }
      >
        {/* LEFT COLUMN: Context & Thesis First (so reader understands the puzzle before reading the graph) */}
        <div
          className={
            previewMode
              ? "flex flex-col items-center text-center"
              : "lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left"
          }
        >
          {/* Compact Metadata Strip */}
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
              <Layers className="w-3 h-3" /> {idea.complexity}/10
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-full bg-white/5 text-white/65 border border-white/10">
              <Clock className="w-3 h-3" /> {idea.readMinutes} min
            </span>
          </div>

          <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-symposium-teal mb-2">
            {idea.title}
          </h2>

          <h1 className="font-serif text-2xl sm:text-3xl lg:text-[34px] font-medium tracking-tight leading-[1.24] text-white mb-5">
            {idea.hook.headline}
          </h1>

          <blockquote
            className="w-full rounded-xl px-5 py-3.5 mb-6 text-left glass-panel"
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

          {!previewMode && (
            <div className="flex flex-col items-center lg:items-start gap-2">
              <button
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
          )}
        </div>

        {/* RIGHT COLUMN: Generous Centerpiece Animated Stage */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className={`w-full rounded-2xl glass-panel overflow-hidden relative flex flex-col ${
            previewMode
              ? "h-[300px]"
              : "lg:col-span-6 h-[320px] sm:h-[370px]"
          }`}
          style={{
            boxShadow: `0 20px 65px ${idea.accentColor}22, inset 0 1px 0 rgba(255,255,255,0.12)`,
          }}
        >
          <IdeaVisual spec={idea.hook.visual} />
        </motion.div>
      </div>
    </div>
  );
};
