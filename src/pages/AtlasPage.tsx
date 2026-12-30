import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Clock, Layers, Sparkles } from "lucide-react";
import type { SymposiumIdea } from "../types/idea";
import { DISCIPLINES } from "../data";
import { IdeaVisual } from "../visuals/VisualRegistry";

interface AtlasPageProps {
  ideas: SymposiumIdea[];
}

export const AtlasPage: React.FC<AtlasPageProps> = ({ ideas }) => {
  const [selectedDiscipline, setSelectedDiscipline] = useState<string>("All");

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

      {/* Discipline Filter Pills */}
      <div className="flex flex-wrap gap-2 mb-8">
        {DISCIPLINES.map((disc) => {
          const active = selectedDiscipline === disc;
          return (
            <button
              key={disc}
              onClick={() => setSelectedDiscipline(disc)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-mono transition-all border ${
                active
                  ? "bg-symposium-teal text-symposium-obsidian border-symposium-teal font-bold"
                  : "bg-white/5 text-white/70 border-white/10 hover:bg-white/10 hover:text-white"
              }`}
            >
              {disc}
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
              {/* Mini live visual preview */}
              <div className="h-44 bg-symposium-obsidian/70 border-b border-white/8 overflow-hidden relative pointer-events-none">
                <IdeaVisual spec={idea.hook.visual} />
                {idea.badge && (
                  <span
                    className="absolute top-3 left-3 text-[10px] font-mono uppercase px-2 py-0.5 rounded-full font-semibold backdrop-blur-md"
                    style={{
                      background: `${idea.accentColor}26`,
                      color: idea.accentColor,
                      border: `1px solid ${idea.accentColor}55`,
                    }}
                  >
                    {idea.badge}
                  </span>
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-white/50 mb-1.5">
                    <span>{idea.discipline}</span>
                    <span className="inline-flex items-center gap-1">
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

                <div className="mt-4 pt-3 border-t border-white/8 flex items-center justify-between text-xs font-mono">
                  <span className="inline-flex items-center gap-1 text-white/50">
                    <Layers className="w-3.5 h-3.5" /> Complexity {idea.complexity}/10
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
