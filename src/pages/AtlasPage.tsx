import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Bookmark, Clock, Layers, Search, Sparkles, X } from "lucide-react";
import type { SymposiumIdea } from "../types/idea";
import { IdeaVisual } from "../visuals/VisualRegistry";

interface AtlasPageProps {
  ideas: SymposiumIdea[];
  bookmarkedIds: string[];
  onToggleBookmark: (ideaId: string) => void;
}

export const AtlasPage: React.FC<AtlasPageProps> = ({
  ideas,
  bookmarkedIds,
  onToggleBookmark,
}) => {
  const [selectedDiscipline, setSelectedDiscipline] = useState<string>("All");
  const [savedOnly, setSavedOnly] = useState(false);
  const [query, setQuery] = useState("");

  // Subset matching search + saved toggle (used so discipline pill counts are always honest!)
  const baseMatching = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ideas.filter((i) => {
      if (savedOnly && !bookmarkedIds.includes(i.id)) return false;
      if (q) {
        const hay = [
          i.id,
          i.slug,
          i.title,
          i.subtitle,
          i.discipline,
          i.hook.headline,
          i.main.intro,
          i.full.practicalHeuristic?.title || "",
          ...i.main.keyPoints.map((kp) => kp.title),
          ...i.full.sections.map((s) => `${s.title} ${s.quoteAuthor || ""}`),
          ...i.full.references.map((r) => r.text),
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [ideas, savedOnly, bookmarkedIds, query]);

  const savedCount = useMemo(
    () => ideas.filter((i) => bookmarkedIds.includes(i.id)).length,
    [ideas, bookmarkedIds]
  );

  // Derive discipline pills case-insensitively so AI co-created disciplines never duplicate
  const disciplines = useMemo(() => {
    const seen = new Map<string, string>();
    ideas.forEach((i) => {
      const label = i.discipline?.trim();
      if (!label) return;
      const key = label.toLowerCase();
      if (!seen.has(key)) seen.set(key, label);
    });
    return ["All", ...Array.from(seen.values())];
  }, [ideas]);

  const filtered = useMemo(() => {
    if (selectedDiscipline === "All") return baseMatching;
    return baseMatching.filter(
      (i) => i.discipline.toLowerCase() === selectedDiscipline.toLowerCase()
    );
  }, [baseMatching, selectedDiscipline]);

  const hasActiveFilter = selectedDiscipline !== "All" || savedOnly || query.trim().length > 0;

  const clearAllFilters = () => {
    setSelectedDiscipline("All");
    setSavedOnly(false);
    setQuery("");
  };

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
            Every entry unfolds in three reading depths—from a 30-second animated hook to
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

      {/* Search + Saved + Dynamic Discipline Filter Pills */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search paradoxes, mental models, or disciplines..."
            className="w-full pl-10 pr-9 py-2 rounded-full bg-white/[0.06] border border-white/10 text-xs sm:text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-symposium-teal/60"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/45 hover:text-white"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setSavedOnly((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-mono transition-all border self-start sm:self-auto ${
            savedOnly
              ? "bg-symposium-amber text-symposium-obsidian border-symposium-amber font-bold"
              : "bg-white/5 text-white/75 border-white/10 hover:bg-white/10 hover:text-white"
          }`}
        >
          <Bookmark className={`w-3.5 h-3.5 ${savedOnly ? "fill-current" : ""}`} />
          Saved ({savedCount})
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {disciplines.map((disc) => {
          const active = selectedDiscipline.toLowerCase() === disc.toLowerCase();
          const count =
            disc === "All"
              ? baseMatching.length
              : baseMatching.filter((i) => i.discipline.toLowerCase() === disc.toLowerCase()).length;
          return (
            <button
              key={disc}
              type="button"
              onClick={() => setSelectedDiscipline(disc)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-mono transition-all border ${
                active
                  ? "bg-symposium-teal text-symposium-obsidian border-symposium-teal font-bold"
                  : count === 0
                  ? "bg-white/[0.02] text-white/35 border-white/5 hover:text-white/60"
                  : "bg-white/5 text-white/75 border-white/10 hover:bg-white/10 hover:text-white"
              }`}
            >
              {disc} <span className="opacity-70">({count})</span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="glass-panel rounded-2xl p-10 text-center text-white/70 space-y-3">
          <p className="text-sm">
            {savedOnly
              ? "No saved essays match your current filters yet. Tap the bookmark icon on any card to keep it here."
              : "No essays matched your current search and discipline filters."}
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="px-4 py-1.5 rounded-full text-xs font-mono bg-symposium-teal/20 border border-symposium-teal/50 text-symposium-teal hover:bg-symposium-teal/30 transition-colors"
            >
              Clear all filters
            </button>
          )}
        </div>
      )}

      {/* Card Grid — Bookmark button is a sibling outside <Link> (valid HTML5!) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((idea, idx) => {
          const saved = bookmarkedIds.includes(idea.id);
          return (
            <motion.div
              key={idea.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="relative group transition-transform hover:-translate-y-1"
            >
              <Link
                to={`/idea/${idea.slug}`}
                className="glass-panel rounded-2xl overflow-hidden flex flex-col h-full group-hover:border-white/25 transition-colors"
              >
                {/* Spacious preview frame in compact mode with zero overlapping badges */}
                <div
                  aria-hidden="true"
                  className="h-56 bg-[#090916]/85 border-b border-white/[0.08] overflow-hidden flex flex-col pointer-events-none select-none"
                >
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

                  <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs font-mono pr-10">
                    <span className="inline-flex items-center gap-1 text-white/55">
                      <Layers className="w-3.5 h-3.5" /> Level {idea.complexity}/10
                    </span>
                    <span className="inline-flex items-center gap-1 text-symposium-amber group-hover:translate-x-0.5 transition-transform">
                      Open <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>

              {/* Sibling Bookmark Toggle (lifts together with card wrapper!) */}
              <button
                type="button"
                onClick={() => onToggleBookmark(idea.id)}
                className={`absolute bottom-3.5 right-4 z-10 p-1.5 rounded-full border transition-colors ${
                  saved
                    ? "bg-symposium-amber/20 border-symposium-amber/60 text-symposium-amber"
                    : "bg-symposium-obsidian/80 border-white/15 text-white/50 hover:text-symposium-amber hover:border-symposium-amber/40"
                }`}
                aria-label={saved ? `Remove ${idea.title} from Saved` : `Save ${idea.title}`}
                title={saved ? "Saved (click to remove)" : "Save for later"}
              >
                <Bookmark className={`w-3.5 h-3.5 ${saved ? "fill-current" : ""}`} />
              </button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
