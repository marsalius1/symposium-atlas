import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Compass, LayoutGrid, Sparkles } from "lucide-react";

interface AppShellProps {
  children: React.ReactNode;
  ideaCount: number;
}

export const AppShell: React.FC<AppShellProps> = ({ children, ideaCount }) => {
  const location = useLocation();
  const isExplore = location.pathname === "/" || location.pathname.startsWith("/idea/");
  const isAtlas = location.pathname === "/atlas";
  const isStudio = location.pathname === "/studio";

  return (
    <div className="min-h-screen flex flex-col symposium-bg text-white">
      <header className="sticky top-0 z-40 glass-panel-strong border-b border-white/10">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-1.5 sm:gap-4">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-1.5 sm:gap-2.5 group shrink-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-br from-symposium-teal/30 to-symposium-amber/30 border border-white/20 flex items-center justify-center shadow-glowTeal group-hover:scale-105 transition-transform">
              <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-symposium-teal" fill="none">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7" />
                <circle cx="12" cy="12" r="3" fill="#E9A16B" />
                <path d="M12 3v3M12 18v3M3 12h3M18 12h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>
            <div className="leading-tight">
              <div className="text-sm sm:text-base font-semibold tracking-tight text-white flex items-center gap-1.5 whitespace-nowrap">
                Symposium
                <span className="hidden sm:inline-block text-[10px] font-mono uppercase tracking-widest px-1.5 py-0.5 rounded bg-white/10 text-symposium-teal">
                  Atlas
                </span>
              </div>
              <div className="hidden md:block text-[11px] text-white/50">
                Interactive Mental Models
              </div>
            </div>
          </Link>

          {/* Navigation — tuned to fit cleanly inside 360px screens with zero right-edge clipping */}
          <nav className="flex items-center gap-1 sm:gap-2 shrink-0">
            <Link
              to="/"
              className={`inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-full text-[11px] sm:text-sm font-medium transition-all whitespace-nowrap ${
                isExplore
                  ? "bg-white/[0.12] text-white border border-white/15"
                  : "text-white/70 hover:text-white hover:bg-white/[0.06]"
              }`}
            >
              <Compass className="hidden sm:inline-block w-4 h-4 text-symposium-teal shrink-0" />
              <span>Explore</span>
            </Link>

            <Link
              to="/atlas"
              className={`inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-full text-[11px] sm:text-sm font-medium transition-all whitespace-nowrap ${
                isAtlas
                  ? "bg-white/[0.12] text-white border border-white/15"
                  : "text-white/70 hover:text-white hover:bg-white/[0.06]"
              }`}
            >
              <LayoutGrid className="hidden sm:inline-block w-4 h-4 text-symposium-violet shrink-0" />
              <span>Atlas</span>
              <span className="hidden sm:inline text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-white/10 text-white/80">
                {ideaCount}
              </span>
            </Link>

            <Link
              to="/studio"
              className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-sm font-semibold transition-all whitespace-nowrap ${
                isStudio
                  ? "bg-symposium-teal text-symposium-obsidian shadow-glowTeal"
                  : "bg-gradient-to-r from-symposium-amber to-[#f3b583] text-symposium-obsidian hover:brightness-110 shadow-glowAmber"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="sm:hidden">Create</span>
              <span className="hidden sm:inline">Create with AI</span>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 flex flex-col">{children}</main>
    </div>
  );
};
