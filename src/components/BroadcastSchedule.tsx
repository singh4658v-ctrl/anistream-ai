import React, { useState, useMemo } from "react";
import { type Anime } from "../types";
import { Calendar, Flame, Play, Clock, Sparkles, Tv, Star } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { playHoverSoundLocal, playClickSoundLocal } from "../utils/soundEffects";

interface BroadcastScheduleProps {
  animes: Anime[];
  onPlay: (anime: Anime) => void;
}

export function BroadcastSchedule({ animes, onPlay }: BroadcastScheduleProps) {
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  
  // Get active day of the week
  const todayIndex = new Date().getDay(); // 0 is Sunday, 1 is Monday...
  const initialDay = days[todayIndex === 0 ? 6 : todayIndex - 1];
  const [activeDay, setActiveDay] = useState<string>(initialDay);

  // High performance deterministic schedule mapper
  const scheduleData = useMemo(() => {
    // Map anime to weekdays deterministically using their IDs or Titles so it stays stable
    const mapping: Record<string, string[]> = {
      Monday: ["1", "6"], // Shadows of the Void, Blade of the Fallen
      Tuesday: ["7"], // Solo Leveling
      Wednesday: ["8", "10"], // Arcane Origins, One Piece
      Thursday: ["9", "4"], // Hunter's Ascent, Whispering Hearts
      Friday: ["3", "5"], // Neon City Rumble, Soul Weaver
      Saturday: ["2"], // Echoes in the Mist
      Sunday: ["global_7", "global_8", "global_9", "global_10"] // Avatar, Ramayana, Hanuman, Wakfu
    };

    // Include other anime dynamically so everything is guaranteed to be present somewhere
    animes.forEach((anime) => {
      const alreadyScheduled = Object.values(mapping).flat().includes(anime.id);
      if (!alreadyScheduled) {
        // Assign to a day based on title hash
        const charCodeSum = anime.title.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
        const targetDay = days[charCodeSum % days.length];
        mapping[targetDay].push(anime.id);
      }
    });

    return mapping;
  }, [animes]);

  const activeAnimeList = useMemo(() => {
    const ids = scheduleData[activeDay] || [];
    return animes.filter((anime) => ids.includes(anime.id));
  }, [activeDay, scheduleData, animes]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-[var(--accent,#00D9FF)] bg-[var(--accent,#00D9FF)]/10 px-3 py-1 rounded-full border border-[var(--accent,#00D9FF)]/20 shadow-[0_0_12px_var(--accent)]/10 inline-flex items-center gap-1">
            <Tv className="w-3.5 h-3.5" />
            Live Broadcasting Schedule
          </span>
          <h2 className="text-3xl font-black text-white mt-1.5 tracking-tight flex items-center gap-2">
            Simulcast Airing Matrix
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Real-time secure DRM-encrypted global stream pipelines. Click on any block to initiate session.
          </p>
        </div>
        
        {/* Current Active Week Selector Capsule tabs */}
        <div className="flex flex-wrap items-center gap-1.5 bg-neutral-950 p-1.5 rounded-2xl border border-neutral-900 shadow-inner">
          {days.map((day) => {
            const isActive = day === activeDay;
            const animeCount = (scheduleData[day] || []).length;
            return (
              <button
                key={day}
                onClick={() => {
                  playClickSoundLocal();
                  setActiveDay(day);
                }}
                className={`px-3 py-1.5 rounded-xl font-black text-xs transition-all tracking-wider relative cursor-pointer ${
                  isActive
                    ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-[0_0_15px_rgba(99,102,241,0.25)]"
                    : "text-neutral-400 hover:text-white hover:bg-neutral-900/40"
                }`}
              >
                {day.substring(0, 3)}
                <span className={`ml-1 text-[9px] px-1 py-0.2 rounded-full leading-none font-bold ${
                  isActive ? "bg-white/20 text-white" : "bg-neutral-900 text-neutral-500"
                }`}>
                  {animeCount}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid of Scheduled elements with smooth stagger animation */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeDay}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {activeAnimeList.length === 0 ? (
            <div className="col-span-full py-12 text-center bg-neutral-950/40 border border-neutral-900 rounded-2xl">
              <span className="text-xl">💤</span>
              <p className="text-neutral-400 font-mono text-xs mt-2 uppercase tracking-widest">Airing Matrix Offline For This Epoch</p>
            </div>
          ) : (
            activeAnimeList.map((anime, index) => {
              // Construct a realistic schedule timer (e.g. 18:30 Tokyo Time, 11:30 local etc.)
              const baseHours = 14 + (index * 2);
              const formattedTime = `${baseHours}:30 UTC`;
              
              return (
                <motion.div
                  key={anime.id}
                  whileHover={{ y: -4, scale: 1.02 }}
                  className="bg-[#0b0b10] border border-neutral-900/80 hover:border-indigo-500/35 rounded-xl p-4 flex flex-col justify-between transition-all duration-300 relative group overflow-hidden shadow-lg"
                >
                  {/* Subtle top sweeping gradient on hover */}
                  <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-indigo-500/0 to-transparent group-hover:via-indigo-500/60 transition-all duration-500" />
                  
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-mono text-indigo-400 font-black flex items-center gap-1 bg-indigo-950/40 px-2 py-0.5 rounded border border-indigo-900/30">
                        <Clock className="w-3 h-3" />
                        {formattedTime}
                      </span>
                      <span className={`text-[9px] font-mono uppercase font-black px-1.5 py-0.5 rounded ${
                        anime.status === "Ongoing" 
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                          : "bg-neutral-900 text-neutral-500"
                      }`}>
                        {anime.status}
                      </span>
                    </div>

                    <div className="flex gap-3 mb-3">
                      <div className="w-12 h-16 rounded overflow-hidden shrink-0 relative border border-neutral-900 bg-neutral-900">
                        <img 
                          src={anime.coverImage} 
                          alt={anime.title} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 pointer-events-none select-none"
                        />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs font-black text-white group-hover:text-[var(--accent,#00D9FF)] transition-colors line-clamp-2 leading-tight">
                          {anime.title}
                        </h4>
                        <p className="text-[9px] text-neutral-500 font-medium font-mono block mt-1 uppercase">
                          Language: <span className="text-neutral-400 font-semibold">{anime.originalLanguage}</span>
                        </p>
                      </div>
                    </div>

                    <p className="text-[11px] text-neutral-400 line-clamp-2 leading-relaxed mb-3 font-medium">
                      {anime.synopsis}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-auto pt-3 border-t border-neutral-950">
                    <div className="flex gap-1">
                      {anime.genres.slice(0, 2).map((g) => (
                        <span key={g} className="text-[8px] font-black uppercase tracking-wider text-neutral-500 bg-neutral-950 px-1.5 py-0.5 rounded border border-neutral-900">
                          {g}
                        </span>
                      ))}
                    </div>
                    
                    <button
                      onClick={() => onPlay(anime)}
                      className="p-1.5 rounded-lg bg-neutral-900 hover:bg-indigo-600 text-neutral-400 hover:text-white transition active:scale-90 flex items-center justify-center cursor-pointer shadow-md"
                      title="Play episode"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </button>
                  </div>
                </motion.div>
              );
            })
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
