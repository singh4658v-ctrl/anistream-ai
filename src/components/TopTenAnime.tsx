import React, { useState, useMemo } from "react";
import { type Anime } from "../types";
import { Play, Flame, Star, Trophy, Sparkles, Tv, Check, Volume2, Bookmark } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { playHoverSoundLocal, playClickSoundLocal } from "../utils/soundEffects";

interface TopTenAnimeProps {
  animes: Anime[];
  onPlay: (anime: Anime) => void;
  onGenreSelect?: (genre: string) => void;
}

export function TopTenAnime({ animes, onPlay, onGenreSelect }: TopTenAnimeProps) {
  const [activeSegment, setActiveSegment] = useState<"Today" | "Week" | "Month">("Today");

  // Multi-state ranking scores to provide a highly interactive real-time broadcast feel
  const currentChart = useMemo(() => {
    // 10 exact high performance references representing all items requested
    const chartMapping = [
      { rank: "01", key: "Ao Ashi", subCount: 24, dubCount: 24, score: 8.3 },
      { rank: "02", key: "No Game No Life: Zero", subCount: 12, dubCount: 12, score: 8.5 },
      { rank: "03", key: "Akira", subCount: 8, dubCount: 8, score: 8.2 },
      { rank: "04", key: "Scissor Seven", subCount: 10, dubCount: 10, score: 8.4 },
      { rank: "05", key: "One Piece", subCount: 1100, dubCount: 1100, score: 8.73 },
      { rank: "06", key: "Classroom of the Elite 4th Season", subCount: 1, dubCount: 1, score: 1.0 },
      { rank: "07", key: "My Hero Academia: More", subCount: 1, dubCount: 1, score: 8.8 },
      { rank: "08", key: "All You Need Is Kill", subCount: 1, dubCount: 1, score: 9.1 },
      { rank: "09", key: "Solo Leveling", subCount: 12, dubCount: 12, score: 9.1 },
      { rank: "10", key: "Wistoria: Wand and Sword S2", subCount: 6, dubCount: 6, score: 8.7 },
    ];

    return chartMapping.map((item) => {
      // Find matching item in anime database for visual synchronization and smooth play controls
      const match = animes.find(a => a.title.toLowerCase().includes(item.key.toLowerCase()));
      
      // Let's modify scores dynamically depending on segment choice to show simulated real-time drift
      let displayScore = item.score;
      if (activeSegment === "Today" && item.rank === "05") displayScore = 8.73;
      if (activeSegment === "Today" && item.rank === "06") displayScore = 1.0;
      if (activeSegment === "Week") {
        displayScore = displayScore + (displayScore > 5 ? 0.05 : 0.4);
      }
      if (activeSegment === "Month") {
        displayScore = displayScore - (displayScore > 5 ? 0.1 : 0.2);
      }

      return {
        ...item,
        anime: match || animes[0], // fallback as safe guard
        displayScore,
      };
    });
  }, [animes, activeSegment]);

  // Precise styling rule colors mapped for matching requested HTML nth-child(1..12) rules perfectly:
  const genreColors: Record<number, string> = {
    0: "#ff5f6d", // Action
    1: "#5b8cff", // Adventure
    2: "#22d36e", // Cars
    3: "#ffb703", // Comedy
    4: "#bb6cff", // Demons
    5: "#ff4fa3", // Drama
    6: "#11c5bf", // Ecchi
    7: "#ff7b00", // Fantasy
    8: "#ff5f6d", // Game
    9: "#3b82f6", // Harem
    10: "#22d36e", // Horror
    11: "#facc15", // Magic
  };

  const requestedGenres = [
    "Action",
    "Adventure",
    "Cars",
    "Comedy",
    "Demons",
    "Drama",
    "Ecchi",
    "Fantasy",
    "Game",
    "Harem",
    "Horror",
    "Magic",
  ];

  // We have a fully detailed show more block for general genres if they wish to unlock them
  const [showAllGenres, setShowAllGenres] = useState(false);
  const extraGenres = ["School", "Military", "Music", "Suspense", "Sci-Fi", "Mystery", "Cyberpunk", "Martial Arts", "Historical", "Samurai", "Mecha", "Supernatural"];

  const listToRender = showAllGenres ? [...requestedGenres, ...extraGenres] : requestedGenres;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative">
      
      {/* SECTION 1: TOP 10 ANIME GRID */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-[10px] uppercase font-mono font-black tracking-widest text-[#f5a7cf] bg-[#f5a7cf]/5 px-3 py-1 rounded-full border border-[#f5a7cf]/20 shadow-[0_0_15px_rgba(245,167,207,0.1)] inline-flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5" />
            Voted By Stream Frequency
          </span>
          <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter mt-1 hover:text-[#f5a7cf] transition-all">
            Top 10 Anime
          </h2>
        </div>

        {/* Customized exact high fidelity tabs as requested */}
        <div className="flex bg-[#1f2340]/60 p-1 rounded-2xl border border-neutral-900 shadow-inner overflow-hidden self-start md:self-center">
          {(["Today", "Week", "Month"] as const).map((seg) => {
            const isActive = activeSegment === seg;
            return (
              <button
                key={seg}
                onClick={() => {
                  playClickSoundLocal();
                  setActiveSegment(seg);
                }}
                className={`px-6 py-2.5 rounded-xl font-black text-xs transition-all tracking-wider cursor-pointer relative ${
                  isActive
                    ? "bg-[#f5a7cf] text-neutral-950 font-extrabold shadow-[0_0_15px_rgba(245,167,207,0.25)]"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                {seg}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid structure matching the requested aesthetic */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <AnimatePresence mode="popLayout">
          {currentChart.map((item, index) => (
            <motion.div
              layout
              key={item.rank}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.35, ease: "easeOut", delay: index * 0.03 }}
              whileHover={{ y: -8, scale: 1.02 }}
              onClick={() => {
                playClickSoundLocal();
                onPlay(item.anime);
              }}
              onMouseEnter={playHoverSoundLocal}
              className="bg-[#24243f]/75 hover:bg-[#2c2c4d] border border-white/5 hover:border-[#f5a7cf]/35 rounded-[22px] p-5 flex items-center gap-4 transition-all duration-300 cursor-pointer relative overflow-hidden shadow-lg select-none group"
            >
              {/* Backglow element on hover */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#f5a7cf]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

              {/* Bold Rank Block with line below */}
              <div className="flex flex-col justify-start shrink-0">
                <span className="text-4xl md:text-5xl font-black text-neutral-400 group-hover:text-[#f5a7cf] transition-all leading-none font-mono tracking-tighter relative">
                  {item.rank}
                  <span className="absolute left-0 -bottom-1.5 w-10 h-[4px] bg-[#f5a7cf] rounded-full transition-all group-hover:w-14" />
                </span>
              </div>

              {/* Cover Artwork Thumbnail */}
              <div className="w-20 h-28 rounded-xl overflow-hidden relative border border-black/30 shrink-0 bg-neutral-950 shadow-inner">
                <img 
                  src={item.anime?.coverImage || "https://images.unsplash.com/photo-1578632767115-351597fd24ec?auto=format&fit=crop&q=80&w=600"} 
                  alt={item.key} 
                  className="w-full h-full object-cover select-none pointer-events-none group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              {/* Info Column */}
              <div className="min-w-0 flex-1 flex flex-col justify-center">
                <h3 className="text-sm font-black text-white group-hover:text-[#f5a7cf] transition-colors leading-tight line-clamp-2 uppercase">
                  {item.key}
                </h3>

                {/* Badges container */}
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  <span className="bg-[#6ef0a8] text-neutral-950 font-black text-[9px] px-2 py-0.5 rounded-md flex items-center gap-1 uppercase tracking-wider">
                    CC {item.subCount}
                  </span>
                  <span className="bg-[#72c9ff] text-neutral-950 font-black text-[9px] px-2 py-0.5 rounded-md flex items-center gap-1 uppercase tracking-wider">
                    🎤 {item.dubCount}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 mt-2 text-[10px] text-neutral-400 font-mono">
                  <span>★ {item.displayScore.toFixed(2)}</span>
                  <span>•</span>
                  <span className="text-neutral-500 uppercase">{item.anime?.originalLanguage}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>


      {/* SECTION 2: GENRES GRID */}
      <section className="mt-20">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-[2px] w-12 bg-indigo-500" />
          <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter uppercase">
            Genres
          </h2>
        </div>
        
        <div className="bg-[#24243f]/40 border border-neutral-900/60 rounded-[25px] p-6 sm:p-10 backdrop-blur-xl relative overflow-hidden shadow-2xl">
          {/* Subtle color highlight in the background */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#f5a7cf]/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {listToRender.map((genre, idx) => {
              // Select deterministic color matching user's exact nth-child styles
              const textColor = genreColors[idx % 12];
              
              return (
                <motion.div
                  key={genre}
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    playClickSoundLocal();
                    if (onGenreSelect) onGenreSelect(genre);
                  }}
                  className="bg-[#2d2d4d] hover:bg-[#3a3a61] p-4 sm:p-5 rounded-2xl text-center cursor-pointer transition-all duration-200 select-none border border-white/5 flex items-center justify-center font-black group h-16"
                >
                  <span 
                    className="text-base sm:text-lg tracking-wide uppercase transition-transform group-hover:scale-105"
                    style={{ color: textColor }}
                  >
                    {genre}
                  </span>
                </motion.div>
              );
            })}
          </div>

          {/* Fully expanding toggle */}
          <button
            onClick={() => {
              playClickSoundLocal();
              setShowAllGenres(!showAllGenres);
            }}
            className="mt-8 w-full p-5 border-none rounded-2xl bg-[#3a3f5f] hover:bg-[#4b5177] text-white text-base sm:text-lg font-black tracking-widest uppercase transition-all shadow-md active:scale-[0.99] cursor-pointer"
          >
            {showAllGenres ? "Show Less Categories" : "Show More Categories"}
          </button>
        </div>
      </section>

    </div>
  );
}
