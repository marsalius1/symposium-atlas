import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageSquare, Send, ThumbsUp, X } from "lucide-react";
import type { ResponseItem } from "../../types/idea";

interface ResponsesDrawerProps {
  open: boolean;
  onClose: () => void;
  ideaTitle: string;
  responses: ResponseItem[];
  initialQuote?: string;
  onClearQuote?: () => void;
  onAddResponse: (resp: ResponseItem) => void;
}

export const ResponsesDrawer: React.FC<ResponsesDrawerProps> = ({
  open,
  onClose,
  ideaTitle,
  responses,
  initialQuote,
  onClearQuote,
  onAddResponse,
}) => {
  const [author, setAuthor] = useState("");
  const [text, setText] = useState("");
  const [citationText, setCitationText] = useState("");
  const [votedIds, setVotedIds] = useState<Record<string, boolean>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const item: ResponseItem = {
      id: `resp-${Date.now().toString(36)}`,
      author: author.trim() || "Curious Reader",
      text: text.trim(),
      citations: citationText.trim() ? [{ text: citationText.trim() }] : [],
      dateCreated: new Date().toISOString().slice(0, 10),
      votes: 1,
      highlightedQuote: initialQuote || undefined,
    };
    onAddResponse(item);
    setText("");
    setCitationText("");
    onClearQuote?.();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Symposium Discussion"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="fixed right-0 top-0 h-[100dvh] w-full max-w-md z-50 glass-panel-strong border-l border-white/15 flex flex-col overflow-hidden"
          >
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <MessageSquare className="w-4 h-4 text-symposium-teal" />
                  Symposium Discussion
                </div>
                <p className="text-xs text-white/50 mt-0.5 truncate max-w-[280px]">
                  {ideaTitle}
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-full bg-white/[0.08] hover:bg-white/15 text-white/80"
                aria-label="Close discussion"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {responses.length === 0 ? (
                <p className="text-sm text-white/55 text-center py-8">
                  No responses yet. Challenge an assumption or share an example below.
                </p>
              ) : (
                responses.map((resp) => {
                  const voted = Boolean(votedIds[resp.id]);
                  return (
                    <div
                      key={resp.id}
                      className="rounded-xl p-4 bg-white/5 border border-white/10 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-symposium-teal/40 to-symposium-amber/40 flex items-center justify-center text-xs font-mono font-bold text-white">
                            {resp.author.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="text-xs font-semibold text-white">
                              {resp.author}
                            </div>
                            <div className="text-[10px] font-mono text-white/45">
                              {resp.dateCreated}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() =>
                            setVotedIds((prev) => ({
                              ...prev,
                              [resp.id]: !prev[resp.id],
                            }))
                          }
                          className={`inline-flex items-center gap-1 text-xs font-mono px-2 py-1 rounded-full border transition-colors ${
                            voted
                              ? "bg-symposium-teal/20 border-symposium-teal text-symposium-teal"
                              : "bg-white/5 border-white/10 text-white/65 hover:text-white"
                          }`}
                        >
                          <ThumbsUp className="w-3 h-3" />
                          {resp.votes + (voted ? 1 : 0)}
                        </button>
                      </div>

                      {resp.highlightedQuote && (
                        <div className="text-xs italic text-symposium-amber/90 pl-3 border-l-2 border-symposium-amber/60">
                          &ldquo;{resp.highlightedQuote}&rdquo;
                        </div>
                      )}

                      <p className="text-sm text-white/85 leading-relaxed">
                        {resp.text}
                      </p>

                      {resp.citations.length > 0 && (
                        <div className="pt-2 border-t border-white/10 text-[11px] font-mono text-white/55">
                          Source: {resp.citations[0].text}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-4 border-t border-white/10 space-y-2.5 bg-symposium-obsidian/65"
            >
              {initialQuote && (
                <div className="flex items-center justify-between gap-2 text-[11px] italic text-symposium-teal bg-symposium-teal/10 border border-symposium-teal/30 rounded-lg px-3 py-1.5">
                  <span className="truncate">Quoting: &ldquo;{initialQuote}&rdquo;</span>
                  {onClearQuote && (
                    <button
                      type="button"
                      onClick={onClearQuote}
                      className="text-white/60 hover:text-white shrink-0"
                      aria-label="Clear quote"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Your name (optional)"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="w-full min-w-0 px-3 py-2 rounded-lg bg-white/[0.08] border border-white/10 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-symposium-teal"
                />
                <input
                  type="text"
                  placeholder="Citation (optional)"
                  value={citationText}
                  onChange={(e) => setCitationText(e.target.value)}
                  className="w-full min-w-0 px-3 py-2 rounded-lg bg-white/[0.08] border border-white/10 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-symposium-teal"
                />
              </div>
              <div className="flex gap-2 items-stretch">
                <textarea
                  rows={2}
                  placeholder="Add a counterpoint, edge case, or real-world example..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-white/[0.08] border border-white/10 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-symposium-teal resize-none"
                />
                <button
                  type="submit"
                  className="shrink-0 px-4 rounded-lg bg-symposium-teal text-symposium-obsidian font-semibold hover:brightness-110 transition-all flex items-center justify-center"
                  aria-label="Post response"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
