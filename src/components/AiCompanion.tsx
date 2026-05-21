import React, { useState } from "react";
import { Sparkles, X, ChevronRight, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { type Recommendation } from "../types";

interface AiCompanionProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AiCompanion({ isOpen, onClose }: AiCompanionProps) {
  const [prompt, setPrompt] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      if (!response.ok) {
        throw new Error("Failed to get recommendations");
      }

      const data = await response.json();
      setRecommendations(data.recommendations || []);
    } catch (err: any) {
      setError("AI Service is temporarily unavailable. Please try again in a few moments.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-neutral-950/90 backdrop-blur-md z-[90]"
          />
          <motion.div 
            initial={{ opacity: 0, x: 400 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 400 }}
            className="fixed right-0 top-0 bottom-0 w-full md:w-[450px] bg-neutral-950 border-l border-indigo-500/20 z-[100] flex flex-col shadow-[0_0_50px_rgba(99,102,241,0.15)]"
          >
            <div className="p-6 border-b border-indigo-500/10 flex items-center justify-between bg-gradient-to-r from-neutral-900 to-neutral-950 relative overflow-hidden">
              <div className="absolute inset-0 bg-indigo-500/5 opacity-50 blur-xl" />
              <div className="flex items-center gap-4 relative z-10">
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.4)]">
                  <Sparkles className="w-6 h-6 text-indigo-400" />
                </div>
                <div>
                  <h3 className="text-white font-black text-xl tracking-tight flex items-center gap-2">
                    AniStream Nexus <span className="w-2 h-2 rounded-full bg-green-400 shadow-[0_0_10px_rgba(74,222,128,0.8)] animate-pulse" />
                  </h3>
                  <p className="text-[10px] uppercase tracking-widest text-indigo-400/80 font-bold">Powered by Advanced Gemini Core</p>
                </div>
              </div>
              <button onClick={onClose} className="p-2.5 text-neutral-400 hover:text-white rounded-full hover:bg-neutral-800 transition relative z-10 border border-transparent hover:border-neutral-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 flex flex-col custom-scrollbar">
              {recommendations.length === 0 && !isLoading && !error && (
                <div className="text-center my-auto px-4">
                  <div className="w-20 h-20 rounded-full bg-indigo-500/5 border border-indigo-500/20 flex items-center justify-center mx-auto mb-6 shadow-[inset_0_0_20px_rgba(99,102,241,0.1)] relative">
                    <div className="absolute inset-0 rounded-full border border-indigo-400/20 animate-[ping_3s_infinite]" />
                    <Sparkles className="w-10 h-10 text-indigo-400/50" />
                  </div>
                  <h4 className="text-white font-bold text-lg mb-3 tracking-wide">Cognitive Empathy Engine Online</h4>
                  <p className="text-neutral-500 text-sm leading-relaxed">
                    Analyzing emotional resonance and human interest patterns...<br />
                    <span className="text-indigo-300 font-medium italic mt-2 inline-block">"E.g., I desire a narrative exploring the depths of human resilience and moral ambiguity..."</span>
                  </p>
                </div>
              )}

              {isLoading && (
                 <div className="flex flex-col items-center justify-center py-16 text-indigo-400">
                    <div className="relative mb-6">
                      <div className="absolute inset-0 bg-indigo-500 rounded-full blur-xl opacity-20 animate-pulse" />
                      <Loader2 className="w-10 h-10 animate-spin text-indigo-400 relative z-10" />
                    </div>
                    <p className="text-sm font-mono tracking-widest uppercase">Connecting to Neural Matrix...</p>
                 </div>
              )}

              {error && (
                 <div className="p-4 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg text-sm flex items-start gap-3 shadow-[0_0_15px_rgba(239,68,68,0.1)]">
                    <X className="w-5 h-5 shrink-0 mt-0.5" />
                    <p className="leading-relaxed font-medium">{error}</p>
                 </div>
              )}

              {!isLoading && recommendations.map((rec, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: i * 0.1, duration: 0.3 }}
                  key={i} 
                  className="bg-neutral-900 rounded-xl p-5 border border-neutral-800 hover:border-indigo-500/50 transition-all hover:bg-neutral-800/80 shadow-lg group relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-indigo-500/5 to-purple-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-3 gap-4">
                      <h5 className="text-white font-bold leading-tight text-lg group-hover:text-indigo-300 transition-colors">{rec.title}</h5>
                      <span className="text-amber-400 text-xs font-black bg-amber-500/10 px-2.5 py-1 rounded border border-amber-500/20 shrink-0">★ {rec.score}</span>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-4">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 bg-neutral-800 px-2 py-0.5 rounded">{rec.year}</span>
                      {rec.genre.map(g => (
                        <span key={g} className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded">{g}</span>
                      ))}
                    </div>
                    <p className="text-sm text-neutral-400 leading-relaxed group-hover:text-neutral-300 transition-colors">{rec.synopsis}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="p-5 bg-neutral-950 border-t border-indigo-500/20 relative z-10">
              <form onSubmit={handleAsk} className="relative">
                <input 
                  type="text" 
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Transmit viewing parameters..."
                  className="w-full bg-neutral-900 border border-neutral-700/50 rounded-xl py-3.5 pl-4 pr-14 text-white placeholder-neutral-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner"
                />
                <button 
                  type="submit"
                  disabled={isLoading || !prompt.trim()}
                  className="absolute right-2 top-2 bottom-2 aspect-square bg-indigo-600 hover:bg-indigo-500 disabled:bg-neutral-800 disabled:text-neutral-600 text-white rounded-lg items-center justify-center flex transition-all disabled:shadow-none shadow-[0_0_15px_rgba(99,102,241,0.4)]"
                >
                  <ChevronRight className="w-5 h-5 font-bold" />
                </button>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
