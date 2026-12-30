import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import type { SymposiumIdea } from "../../types/idea";
import { IdeaVisual } from "../../visuals/VisualRegistry";

interface FullStageProps {
  idea: SymposiumIdea;
  onGoBack: () => void;
  onOpenDiscussion: (quotedText?: string) => void;
  previewMode?: boolean;
}

export const FullStage: React.FC<FullStageProps> = ({
  idea,
  onGoBack,
  onOpenDiscussion,
  previewMode = false,
}) => {
  const [readerMode, setReaderMode] = useState<"visual" | "essay">("visual");
  const sectionSignature = idea.full.sections.map((s) => s.id).join("|");
  const [openIds, setOpenIds] = useState<string[]>(() =>
    idea.full.sections.map((s) => s.id)
  );
  const [selectedQuote, setSelectedQuote] = useState<string>("");

  // Keep openIds synced whenever the idea or AI draft sections update
  useEffect(() => {
    setOpenIds(idea.full.sections.map((s) => s.id));
  }, [idea.id, sectionSignature]);

  const toggleSection = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleTextSelect = () => {
    const sel = window.getSelection()?.toString().trim() || "";
    if (sel.length >= 12 && sel.length <= 280) {
      setSelectedQuote(sel);
    } else {
      setSelectedQuote("");
    }
  };

  const renderParagraphs = (text: string, className: string) =>
    text
      .split(/\n\n+/)
      .filter((p) => p.trim().length > 0)
      .map((para, pIdx) => (
        <p key={pIdx} className={className}>
          {para.trim()}
        </p>
      ));

  return (
    <div
      className={`mx-auto px-4 sm:px-6 py-6 sm:py-10 ${
        previewMode ? "max-w-3xl" : "max-w-6xl"
      }`}
      onMouseUp={handleTextSelect}
    >
      {/* Header + Mode toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.18em] text-symposium-amber mb-1">
            03 · Deep Dive Essay
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-white">
            {idea.title}
          </h2>
        </div>

        <div className="inline-flex rounded-full p-1 bg-white/[0.08] border border-white/10 self-start">
          <button
            onClick={() => setReaderMode("visual")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
              readerMode === "visual"
                ? "bg-symposium-teal text-symposium-obsidian font-semibold"
                : "text-white/70 hover:text-white"
            }`}
          >
            Visual Essay
          </button>
          <button
            onClick={() => setReaderMode("essay")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all inline-flex items-center gap-1.5 ${
              readerMode === "essay"
                ? "bg-symposium-amber text-symposium-obsidian font-semibold"
                : "text-white/70 hover:text-white"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" /> Clean Reader
          </button>
        </div>
      </div>

      {/* Sections */}
      {readerMode === "visual" ? (
        <div className="space-y-6">
          {idea.full.sections.map((section, idx) => {
            const isOpen = openIds.includes(section.id);
            return (
              <section
                key={section.id || idx}
                className="glass-panel rounded-2xl overflow-hidden transition-all"
                style={{
                  borderLeft: `3px solid ${
                    idx % 2 === 0 ? idea.accentColor : idea.secondaryColor
                  }`,
                }}
              >
                <button
                  onClick={() => toggleSection(section.id)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
                >
                  <h3 className="text-lg sm:text-xl font-semibold text-white">
                    {section.title}
                  </h3>
                  <ChevronDown
                    className={`w-5 h-5 text-white/60 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div
                    className={`px-6 pb-6 grid gap-6 items-start ${
                      previewMode ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-12"
                    }`}
                  >
                    <div
                      className={`${
                        previewMode ? "w-full" : "lg:col-span-6"
                      } min-h-[320px] sm:min-h-[350px] flex flex-col rounded-xl bg-[#090916]/85 border border-white/10`}
                    >
                      <IdeaVisual spec={section.visual} className="flex-1 flex flex-col" />
                    </div>

                    <div
                      className={`${
                        previewMode ? "w-full" : "lg:col-span-6"
                      } space-y-4`}
                    >
                      <div className="space-y-3">
                        {renderParagraphs(
                          section.content,
                          "text-sm sm:text-base text-white/85 leading-relaxed"
                        )}
                      </div>

                      {section.quote && (
                        <blockquote className="rounded-xl p-4 bg-white/5 border-l-2 border-symposium-amber">
                          <p className="font-serif italic text-white/90 text-base">
                            &ldquo;{section.quote}&rdquo;
                          </p>
                          {section.quoteAuthor && (
                            <footer className="mt-1.5 text-xs font-mono text-white/50">
                              — {section.quoteAuthor}
                            </footer>
                          )}
                        </blockquote>
                      )}
                    </div>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      ) : (
        <article className="glass-panel rounded-2xl p-6 sm:p-10 max-w-3xl mx-auto space-y-8">
          <p className="font-serif text-xl text-white/95 leading-relaxed">
            {idea.main.intro}
          </p>
          {idea.full.sections.map((section, idx) => (
            <div key={section.id || idx} className="space-y-3.5">
              <h3 className="font-serif text-2xl text-symposium-amber">
                {section.title}
              </h3>
              <div className="space-y-3.5">
                {renderParagraphs(section.content, "text-base text-white/85 leading-8")}
              </div>
              {section.quote && (
                <blockquote className="pl-4 border-l-2 border-symposium-teal my-4">
                  <p className="font-serif italic text-white/90">
                    &ldquo;{section.quote}&rdquo;
                  </p>
                  {section.quoteAuthor && (
                    <footer className="text-xs font-mono text-white/50 mt-1">
                      — {section.quoteAuthor}
                    </footer>
                  )}
                </blockquote>
              )}
            </div>
          ))}
        </article>
      )}

      {/* Practical Heuristic Takeaway Box */}
      {idea.full.practicalHeuristic && (
        <div
          className="mt-10 rounded-2xl p-6 sm:p-7 border"
          style={{
            background:
              "linear-gradient(135deg, rgba(68,207,203,0.10), rgba(233,161,107,0.09))",
            borderColor: "rgba(68,207,203,0.32)",
          }}
        >
          <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-symposium-teal mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Mental Model to Keep
          </div>
          <h3 className="text-xl font-bold text-white mb-2">
            {idea.full.practicalHeuristic.title}
          </h3>
          <p className="font-serif text-lg text-white/95 leading-relaxed mb-4">
            {idea.full.practicalHeuristic.rule}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {idea.full.practicalHeuristic.whenToUse.map((item, i) => (
              <div
                key={i}
                className="rounded-xl p-3 bg-symposium-obsidian/55 border border-white/10 text-xs text-white/85 flex items-start gap-2"
              >
                <CheckCircle2 className="w-4 h-4 text-symposium-emerald shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* References */}
      {idea.full.references.length > 0 && (
        <div className="mt-8 glass-panel rounded-2xl p-6">
          <h4 className="text-xs font-mono uppercase tracking-widest text-white/55 mb-3">
            Sources &amp; Further Reading
          </h4>
          <ul className="space-y-2 text-sm text-white/80">
            {idea.full.references.map((ref, i) => (
              <li key={i} className="flex items-start justify-between gap-3">
                <span>
                  <span className="font-mono text-white/40 mr-2">[{i + 1}]</span>
                  {ref.text}
                </span>
                {ref.url && (
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-mono text-symposium-teal hover:underline shrink-0"
                  >
                    Read <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Floating Highlight-to-Respond Helper */}
      {!previewMode && selectedQuote && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40 glass-panel-strong rounded-full px-4 py-2 shadow-2xl border border-symposium-teal/40 flex items-center gap-3 max-w-[92vw]">
          <span className="text-xs text-white/75 max-w-[180px] truncate italic">
            &ldquo;{selectedQuote}&rdquo;
          </span>
          <button
            onClick={() => {
              onOpenDiscussion(selectedQuote);
              setSelectedQuote("");
            }}
            className="text-xs font-semibold px-3 py-1 rounded-full bg-symposium-teal text-symposium-obsidian shrink-0"
          >
            Quote in Discussion
          </button>
        </div>
      )}

      {/* Footer Actions */}
      {!previewMode && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <button
            onClick={onGoBack}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium bg-white/[0.08] hover:bg-white/15 border border-white/10 text-white/85 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Playground
          </button>

          <button
            onClick={() => onOpenDiscussion()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-white/[0.12] hover:bg-white/20 border border-white/15 text-white transition-all"
          >
            <MessageSquare className="w-4 h-4 text-symposium-amber" />
            Discussion ({idea.responses.length})
          </button>
        </div>
      )}
    </div>
  );
};
