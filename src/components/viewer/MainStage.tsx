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
    <div
      className={`mx-auto px-4 sm:px-6 py-6 sm:py-10 ${
        previewMode ? "max-w-3xl" : "max-w-6xl"
      }`}
    >
      {/* Section Header */}
      <div className="mb-8 max-w-4xl">
        <div className="text-xs font-mono uppercase tracking-[0.18em] text-symposium-teal mb-2">
          02 · Interactive Playground — {idea.title}
        </div>
        <p className="font-serif text-xl sm:text-2xl text-white/95 leading-relaxed">
          {idea.main.intro}
        </p>
      </div>

      {/* Interactive Key Points */}
      <div className="space-y-8 sm:space-y-10">
        {idea.main.keyPoints.map((point, index) => {
          const isEven = index % 2 === 0;
          const isInteractive = Boolean(point.visual.interactive);
          const visualColClass = previewMode
            ? "w-full"
            : isInteractive
            ? `lg:col-span-7 ${isEven ? "lg:order-1" : "lg:order-2"}`
            : `lg:col-span-6 ${isEven ? "lg:order-1" : "lg:order-2"}`;
          const narrativeColClass = previewMode
            ? "w-full"
            : isInteractive
            ? `lg:col-span-5 ${isEven ? "lg:order-2" : "lg:order-1"}`
            : `lg:col-span-6 ${isEven ? "lg:order-2" : "lg:order-1"}`;

          return (
            <motion.article
              key={point.id || index}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08, duration: 0.35 }}
              className={`glass-panel rounded-2xl p-5 sm:p-6 grid gap-6 lg:gap-8 items-center ${
                previewMode ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-12"
              }`}
            >
              {/* Spacious Visual Panel — zero floating badge overlays, never clips controls */}
              <div
                className={`${visualColClass} ${
                  isInteractive
                    ? "min-h-[370px] sm:min-h-[410px]"
                    : "min-h-[280px] sm:min-h-[310px]"
                } flex flex-col rounded-xl bg-[#090916]/85 border border-white/10`}
                style={{
                  boxShadow: isEven
                    ? `0 12px 38px ${idea.accentColor}1c`
                    : `0 12px 38px ${idea.secondaryColor}1c`,
                }}
              >
                <IdeaVisual spec={point.visual} className="flex-1 flex flex-col" />
              </div>

              {/* Narrative Column */}
              <div className={`${narrativeColClass} space-y-3.5`}>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-bold text-symposium-obsidian shrink-0"
                    style={{
                      background: isEven ? idea.accentColor : idea.secondaryColor,
                    }}
                  >
                    {index + 1}
                  </span>
                  {isInteractive && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-symposium-teal/15 border border-symposium-teal/40 text-symposium-teal">
                      <Sliders className="w-3 h-3" /> Interactive Lab
                    </span>
                  )}
                </div>

                <h3 className="text-lg sm:text-xl font-semibold text-white leading-snug">
                  {point.title}
                </h3>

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
        style={{ borderLeft: `3px solid ${idea.secondaryColor}` }}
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
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium bg-white/[0.08] hover:bg-white/15 border border-white/10 text-white/85 transition-colors"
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
            Full Deep Dive &amp; Mental Model
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
