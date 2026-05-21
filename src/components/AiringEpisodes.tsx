import React from "react";
import { type Anime } from "../types";
import { Play, Sparkles, Flame, Clock } from "lucide-react";
import { motion } from "motion/react";
import { playHoverSoundLocal, playClickSoundLocal } from "../utils/soundEffects";

interface AiringEpisodesProps {
  animes: Anime[];
  onPlay: (anime: Anime) => void;
}

export function AiringEpisodes({ animes, onPlay }: AiringEpisodesProps) {
  // Ordered mapping of requested airing items to display exactly:
  // - My Hero Academia: More -> Episode 1
  // - All You Need Is Kill -> Episode 1
  // - Dandelion -> Episode 7
  // - Candy Caries -> Episode 1
  // - I Want to End this Love Game -> Episode 6
  // - The Classroom of a Black Cat and a Witch -> Episode 6
  // - Mission: Yozakura Family Season 2 -> Episode 6
  // - Wistoria: Wand and Sword Season 2 -> Episode 6
  // - Kill Blue -> Episode 6
  // - Onegai AiPri -> Episode 2
  const airingMapping = [
    { key: "My Hero Academia: More", ep: "Episode 1" },
    { key: "All You Need Is Kill", ep: "Episode 1" },
    { key: "Dandelion", ep: "Episode 7" },
    { key: "Candy Caries", ep: "Episode 1" },
    { key: "I Want to End this Love Game", ep: "Episode 6" },
    { key: "The Classroom of a Black Cat and a Witch", ep: "Episode 6" },
    { key: "Mission: Yozakura Family Season 2", ep: "Episode 6" },
    { key: "Wistoria: Wand and Sword Season 2", ep: "Episode 6" },
    { key: "Kill Blue", ep: "Episode 6" },
    { key: "Onegai AiPri", ep: "Episode 2" },
  ];

  // Resolve matching full loaded anime objects
  const resolvedAiring = airingMapping.map(({ key, ep }) => {
    const match = animes.find(a => a.title.toLowerCase().includes(key.toLowerCase()));
    return {
      anime: match || animes[0], // fallback dynamically if missing
      customTitle: key,
      episodeLabel: ep,
    };
  }).filter(item => item.anime !== undefined);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-indigo-500/20 to-rose-500/20 rounded-xl border border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.15)]">
            <Flame className="w-5 h-5 text-rose-500 animate-pulse" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-white tracking-tight uppercase">
              Now Airing Episodes
            </h2>
            <p className="text-[11px] text-neutral-500 font-mono">
              REAL-TIME SIMULCAST SATLINK FEED • ACTIVE SECURE STREAMS
            </p>
          </div>
        </div>
        <span className="text-[10px] font-mono bg-neutral-900 border border-neutral-800 text-neutral-400 px-3 py-1 rounded-full uppercase font-black tracking-widest">
          LIVE BUFFER OK
        </span>
      </div>

      {/* Grid of highly polished compact glass-cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {resolvedAiring.map(({ anime, customTitle, episodeLabel }, index) => (
          <motion.div
            key={index}
            whileHover={{ y: -6, scale: 1.02 }}
            onClick={() => {
              playClickSoundLocal();
              onPlay(anime);
            }}
            onMouseEnter={playHoverSoundLocal}
            className="group block bg-[#0a0a0f]/80 hover:bg-[#0f0f18] border border-neutral-900 hover:border-[var(--accent,#00D9FF)]/40 rounded-2xl p-3 relative overflow-hidden transition-all duration-350 cursor-pointer shadow-lg hover:shadow-[0_0_20px_var(--accent)]/5"
          >
            {/* Visual background neon beam trace on hover */}
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--accent,#00D9FF)]/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

            <div className="aspect-[4/5] rounded-xl overflow-hidden relative border border-neutral-950 bg-neutral-900 mb-3 shadow-inner">
              <img 
                src={anime.coverImage} 
                alt={customTitle} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 select-none pointer-events-none filter brightness-90 group-hover:brightness-100"
              />
              
              {/* Floating Episode Badge */}
              <div className="absolute top-2.5 left-2.5 bg-black/75 backdrop-blur-md border border-neutral-800 text-white rounded-lg px-2.5 py-1 text-[9px] font-black tracking-wider uppercase font-mono shadow-[0_4px_10px_black]">
                <span className="text-[var(--accent,#00D9FF)] font-extrabold mr-1">●</span>
                {episodeLabel}
              </div>

              {/* Hover quick action overlay */}
              <div className="absolute inset-0 bg-neutral-950/65 opacity-0 group-hover:opacity-100 transition-opacity duration-350 flex items-center justify-center">
                <motion.div
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.85 }}
                  className="w-12 h-12 rounded-full bg-gradient-to-r from-[var(--accent,#00D9FF)] to-[#9D4EDD] flex items-center justify-center text-black font-bold shadow-lg"
                >
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                </motion.div>
              </div>
            </div>

            {/* Information details */}
            <div className="px-1 min-w-0">
              <h3 className="text-xs font-black text-neutral-200 group-hover:text-[var(--accent,#00D9FF)] transition-colors truncate">
                {customTitle}
              </h3>
              <div className="flex items-center justify-between mt-1 text-[10px] text-neutral-500 font-mono">
                <span className="truncate max-w-[80px]">
                  {anime.genres[0]}
                </span>
                <span className="text-amber-400 font-bold">
                  ★ {anime.score}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
