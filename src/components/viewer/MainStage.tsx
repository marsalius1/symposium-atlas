import React from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Lightbulb, Sliders } from "lucide-react";
import type { SymposiumIdea } from "../../types/idea";
import { IdeaVisual } from "../../visuals/VisualRegistry";

interface MainStageProps {
  idea: SymposiumIdea;
  onGoBack: () => void;
  onGoDeeper: () => void;
  previewMode?: boolean;
}

export const MainStage: React.FC<MainStageProps> = ({
  idea,
  onGoBack,
  onGoDeeper,
  previewMode = false,
}) => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      {/* Section Header */}
      <div className="mb-8">
        <div className="text-xs font-mono uppercase tracking-[0.18em] text-symposium-teal mb-2">
          02 · Core Mechanism — {idea.title}
        </div>
        <p className="font-serif text-xl sm:text-2xl text-white/95 leading-relaxed">
          {idea.main.intro}
        </p>
      </div>

      {/* Interactive Key Points */}
      <div className="space-y-8 sm:space-y-10">
        {idea.main.keyPoints.map((point, index) => {
          const isEven = index % 2 === 0;
          return (
            <motion.article
              key={point.id || index}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08, duration: 0.38 }}
              className="glass-panel rounded-2xl p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
            >
              {/* Interactive / Animated Visual Panel */}
              <div
                className={`lg:col-span-6 h-72 sm:h-80 rounded-xl overflow-hidden bg-symposium-obsidian/65 border border-white/10 relative ${
                  isEven ? "lg:order-1" : "lg:order-2"
                }`}
                style={{
                  boxShadow: isEven
                    ? `0 12px 35px ${idea.accentColor}1c`
                    : `0 12px 35px ${idea.secondaryColor}1c`,
                }}
              >
                {point.visual.interactive && (
                  <span className="absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 text-[9.5px] font-mono uppercase px-2 py-0.5 rounded-full bg-symposium-teal/20 border border-symposium-teal/50 text-symposium-teal pointer-events-none">
                    <Sliders className="w-2.5 h-2.5" /> Interactive
                  </span>
                )}
                <IdeaVisual spec={point.visual} />
              </div>

              {/* Narrative Column */}
              <div
                className={`lg:col-span-6 space-y-3 ${
                  isEven ? "lg:order-2" : "lg:order-1"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-bold text-symposium-obsidian shrink-0"
                    style={{
                      background: isEven ? idea.accentColor : idea.secondaryColor,
                    }}
                  >
                    {index + 1}
                  </span>
                  <h3 className="text-lg sm:text-xl font-semibold text-white leading-snug">
                    {point.title}
                  </h3>
                </div>

                <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                  {point.text}
                </p>

                {point.takeaway && (
                  <div
                    className="mt-3 p-3.5 rounded-xl bg-white/5 border text-xs sm:text-sm text-white/90 flex items-start gap-2.5"
                    style={{
                      borderColor: isEven
                        ? `${idea.accentColor}44`
                        : `${idea.secondaryColor}44`,
                    }}
                  >
                    <Lightbulb
                      className="w-4 h-4 shrink-0 mt-0.5"
                      style={{ color: isEven ? idea.accentColor : idea.secondaryColor }}
                    />
                    <span>{point.takeaway}</span>
                  </div>
                )}
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Synthesis Card */}
      <div
        className="mt-10 rounded-2xl p-6 glass-panel"
        style={{
          borderLeft: `3px solid ${idea.secondaryColor}`,
        }}
      >
        <div className="text-[11px] font-mono uppercase tracking-widest text-symposium-amber mb-2">
          Synthesis
        </div>
        <p className="font-serif text-lg sm:text-xl text-white/95 leading-relaxed">
          {idea.main.conclusion}
        </p>
      </div>

      {/* Navigation Footer */}
      {!previewMode && (
        <div className="mt-8 flex items-center justify-between gap-4">
          <button
            onClick={onGoBack}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium bg-white/8 hover:bg-white/15 text-white/85 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Hook
          </button>

          <button
            onClick={onGoDeeper}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-symposium-obsidian transition-all hover:brightness-110"
            style={{
              background: `linear-gradient(135deg, ${idea.accentColor}, ${idea.secondaryColor})`,
            }}
          >
            Full Deep Dive &amp; Heuristics
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
