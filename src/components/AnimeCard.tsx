import React from "react";
import { type Anime } from "../types";
import { Play, Download } from "lucide-react";
import { motion } from "motion/react";
import { playHoverSoundLocal, playClickSoundLocal } from "../utils/soundEffects";

interface AnimeCardProps {
  anime: Anime;
  onClick: (anime: Anime) => void;
}

export const AnimeCard = React.memo(function AnimeCard({ anime, onClick }: AnimeCardProps) {
  return (
    <motion.div 
      whileHover={{ scale: 1.05 }}
      transition={{ duration: 0.2 }}
      className="group relative rounded-xl overflow-hidden cursor-pointer bg-neutral-900 border border-neutral-800/50 hover:border-indigo-500/50 transition-colors shadow-xl anime-card-glow"
      onClick={() => onClick(anime)}
      onMouseEnter={playHoverSoundLocal}
      onMouseDown={playClickSoundLocal}
    >
      <div className="aspect-[2/3] w-full relative">
        <img 
          src={anime.coverImage} 
          alt={anime.title} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 no-drag"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-90" />
      </div>
      
      <div className="absolute top-3 right-3 flex flex-col gap-2 items-end">
        <div className="bg-black/70 backdrop-blur-md px-2.5 py-1.5 rounded-md text-xs font-black text-amber-400 border border-white/5 shadow-lg">
          ★ {anime.score}
        </div>
        {anime.status === "Ongoing" && (
           <div className="bg-indigo-600/90 backdrop-blur-md px-2 py-1 rounded text-[10px] font-bold text-white uppercase tracking-wider shadow-lg">
             Simulcast
           </div>
        )}
      </div>

      <div className="absolute inset-x-0 bottom-0 p-4 transform translate-y-2 opacity-90 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
        <div className="flex justify-center gap-4 mb-4 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 delay-100">
          <div className="w-12 h-12 rounded-full bg-indigo-500 flex items-center justify-center text-white shadow-[0_0_20px_rgba(99,102,241,0.4)]">
             <Play className="w-6 h-6 fill-current ml-1" />
          </div>
          <div className="w-12 h-12 rounded-full bg-neutral-800/80 flex items-center justify-center text-white border border-neutral-700 hover:bg-neutral-700 transition-colors">
             <Download className="w-6 h-6" />
          </div>
        </div>
        <h3 className="text-white font-bold text-base line-clamp-2 leading-tight drop-shadow-md">{anime.title}</h3>
        {anime.originalTitle && anime.originalTitle !== anime.title && (
          <p className="text-neutral-400 text-[10px] mt-1 line-clamp-1 font-medium tracking-wide">{anime.originalTitle}</p>
        )}
        <div className="flex flex-wrap gap-1 mt-2">
          {anime.genres.slice(0, 2).map((genre) => (
             <span key={genre} className="text-[9px] font-bold tracking-wider uppercase bg-white/10 text-neutral-300 px-1.5 py-0.5 rounded backdrop-blur-sm border border-white/5">
               {genre}
             </span>
          ))}
          <span className="text-[9px] font-bold tracking-wider uppercase bg-indigo-500/20 text-indigo-300 px-1.5 py-0.5 rounded backdrop-blur-sm border border-indigo-500/20">
            {anime.originalLanguage} 
          </span>
          {anime.dubLanguages.length > 0 && (
            <span className="text-[9px] font-bold tracking-wider uppercase bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded backdrop-blur-sm border border-emerald-500/20">
              + {anime.dubLanguages.length} Dubs
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
});
