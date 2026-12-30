import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Clock, Layers, Sparkles } from "lucide-react";
import type { SymposiumIdea } from "../types/idea";
import { IdeaVisual } from "../visuals/VisualRegistry";

interface AtlasPageProps {
  ideas: SymposiumIdea[];
}

export const AtlasPage: React.FC<AtlasPageProps> = ({ ideas }) => {
  const [selectedDiscipline, setSelectedDiscipline] = useState<string>("All");

  // Derive discipline pills dynamically so AI co-created disciplines always appear
  const disciplines = useMemo(() => {
    const unique = Array.from(new Set(ideas.map((i) => i.discipline).filter(Boolean)));
    return ["All", ...unique];
  }, [ideas]);

  const filtered = useMemo(() => {
    if (selectedDiscipline === "All") return ideas;
    return ideas.filter(
      (i) => i.discipline.toLowerCase() === selectedDiscipline.toLowerCase()
    );
  }, [ideas, selectedDiscipline]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-symposium-teal mb-2">
            The Symposium Atlas
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-medium text-white tracking-tight">
            Ideas you can play with.
          </h1>
          <p className="text-sm sm:text-base text-white/65 max-w-2xl mt-2">
            Every entry unfolds in three depths—from a 30-second animated hook to
            hands-on simulations and practical heuristics you&apos;ll actually use.
          </p>
        </div>

        <Link
          to="/studio"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold bg-gradient-to-r from-symposium-amber to-[#f3b583] text-symposium-obsidian shadow-glowAmber hover:brightness-110 transition-all self-start md:self-auto shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          Co-Create an Idea with AI
        </Link>
      </div>

      {/* Dynamic Discipline Filter Pills */}
      <div className="flex flex-wrap gap-2 mb-8">
        {disciplines.map((disc) => {
          const active = selectedDiscipline === disc;
          const count =
            disc === "All"
              ? ideas.length
              : ideas.filter((i) => i.discipline === disc).length;
          return (
            <button
              key={disc}
              onClick={() => setSelectedDiscipline(disc)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-mono transition-all border ${
                active
                  ? "bg-symposium-teal text-symposium-obsidian border-symposium-teal font-bold"
                  : "bg-white/5 text-white/75 border-white/10 hover:bg-white/10 hover:text-white"
              }`}
            >
              {disc} <span className="opacity-70">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((idea, idx) => (
          <motion.div
            key={idea.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.04 }}
          >
            <Link
              to={`/idea/${idea.slug}`}
              className="group glass-panel rounded-2xl overflow-hidden flex flex-col h-full hover:border-white/25 transition-all hover:-translate-y-1"
            >
              {/* Spacious preview frame in compact mode with zero overlapping badges */}
              <div className="h-56 bg-[#090916]/85 border-b border-white/[0.08] overflow-hidden flex flex-col pointer-events-none">
                <IdeaVisual spec={idea.hook.visual} compact className="flex-1 flex flex-col" />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-white/55 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {idea.badge && (
                        <span
                          className="text-[10px] uppercase px-2 py-0.5 rounded-full font-semibold shrink-0"
                          style={{
                            background: `${idea.accentColor}24`,
                            color: idea.accentColor,
                            border: `1px solid ${idea.accentColor}50`,
                          }}
                        >
                          {idea.badge}
                        </span>
                      )}
                      <span className="truncate">{idea.discipline}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 shrink-0">
                      <Clock className="w-3 h-3" /> {idea.readMinutes}m
                    </span>
                  </div>
                  <h2 className="font-serif text-xl font-medium text-white group-hover:text-symposium-teal transition-colors">
                    {idea.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-white/65 mt-2 line-clamp-3 leading-relaxed">
                    {idea.subtitle}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs font-mono">
                  <span className="inline-flex items-center gap-1 text-white/55">
                    <Layers className="w-3.5 h-3.5" /> Depth {idea.complexity}/10
                  </span>
                  <span className="inline-flex items-center gap-1 text-symposium-amber group-hover:translate-x-0.5 transition-transform">
                    Open <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
