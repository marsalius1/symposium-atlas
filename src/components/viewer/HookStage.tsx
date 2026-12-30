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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10 flex flex-col items-center text-center">
      {/* Metadata badges */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
        {idea.badge && (
          <span
            className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full font-semibold"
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
        <span className="text-[11px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/8 text-white/80 border border-white/10">
          {idea.discipline}
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2.5 py-1 rounded-full bg-white/5 text-white/60 border border-white/10">
          <Layers className="w-3 h-3" /> Depth {idea.complexity}/10
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2.5 py-1 rounded-full bg-white/5 text-white/60 border border-white/10">
          <Clock className="w-3 h-3" /> {idea.readMinutes} min
        </span>
      </div>

      {/* Title */}
      <h2 className="text-xs sm:text-sm font-mono uppercase tracking-[0.2em] text-symposium-teal mb-3">
        {idea.title}
      </h2>

      {/* Animated Hero Stage */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45 }}
        className="w-full max-w-lg h-64 sm:h-72 rounded-2xl glass-panel overflow-hidden mb-7 relative"
        style={{
          boxShadow: `0 18px 60px ${idea.accentColor}22, inset 0 1px 0 rgba(255,255,255,0.12)`,
        }}
      >
        <IdeaVisual spec={idea.hook.visual} />
      </motion.div>

      {/* Sharp Hook Headline */}
      <h1 className="font-serif text-2xl sm:text-4xl font-medium tracking-tight leading-snug text-white max-w-3xl mb-6">
        {idea.hook.headline}
      </h1>

      {/* Provocative Quote */}
      <blockquote
        className="relative max-w-2xl w-full rounded-xl px-6 py-4 mb-7 text-left glass-panel"
        style={{ borderLeft: `3px solid ${idea.accentColor}` }}
      >
        <p className="font-serif italic text-base sm:text-lg text-white/85 leading-relaxed">
          &ldquo;{idea.hook.quote}&rdquo;
        </p>
        <div className="mt-2 text-xs font-mono text-white/45">
          — {idea.creator}
          {idea.creatorRole ? ` · ${idea.creatorRole}` : ""}
        </div>
      </blockquote>

      {/* Primary Unfold Action */}
      {!previewMode && (
        <div className="flex flex-col items-center gap-2">
          <button
            onClick={onGoDeeper}
            className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-full text-sm font-semibold text-symposium-obsidian transition-all hover:scale-[1.03] active:scale-[0.98]"
            style={{
              background: `linear-gradient(135deg, ${idea.accentColor}, ${idea.secondaryColor})`,
              boxShadow: `0 10px 30px ${idea.accentColor}38`,
            }}
          >
            <span>Unfold Interactive Breakdown</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
          {idea.hook.promptHint && (
            <p className="text-xs text-white/50 font-mono">{idea.hook.promptHint}</p>
          )}
        </div>
      )}
    </div>
  );
};
