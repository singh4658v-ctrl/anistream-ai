import React, { useMemo } from "react";
import { useProfile } from "../hooks/useProfile";
import { AnimeGrid } from "./AnimeGrid";
import { Download, History, Heart, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { Anime } from "../types";
import { dummyAnime } from "../data";

export function Profile({ onPlay }: { onPlay: (anime: Anime) => void }) {
  const { profile } = useProfile();
  
  const recommendations = useMemo(() => {
    if (profile.favorites.length === 0) return [];
    
    // Simple recommendation engine based on favorite genres
    const favoriteGenres = new Set(profile.favorites.flatMap(a => a.genres));
    const favoriteIds = new Set(profile.favorites.map(a => a.id));
    
    return dummyAnime
      .filter(a => !favoriteIds.has(a.id))
      .filter(a => a.genres.some(g => favoriteGenres.has(g)))
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
  }, [profile.favorites]);

  return (
    <div className="pt-24 min-h-screen px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-16 pb-24">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-center md:items-start gap-6 border-b border-neutral-800 pb-10">
        <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center relative shadow-[0_0_30px_rgba(79,70,229,0.3)]">
          <span className="text-white text-4xl font-black">P</span>
        </div>
        <div className="text-center md:text-left">
          <h1 className="text-3xl font-black text-white mb-2">My Library</h1>
          <p className="text-neutral-400">Manage your watch history, favorites, and downloads.</p>
        </div>
      </div>

      {/* Stats/Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-neutral-900/50 border border-neutral-800 p-6 rounded-xl flex items-center space-x-4">
          <div className="p-3 bg-rose-500/10 rounded-lg text-rose-500">
            <Heart className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white">{profile.favorites.length}</div>
            <div className="text-sm text-neutral-400">Favorites</div>
          </div>
        </div>
        
        <div className="bg-neutral-900/50 border border-neutral-800 p-6 rounded-xl flex items-center space-x-4">
          <div className="p-3 bg-indigo-500/10 rounded-lg text-indigo-500">
            <History className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white">{Object.keys(profile.watchedEpisodes).length}</div>
            <div className="text-sm text-neutral-400">Started Watch</div>
          </div>
        </div>
        
        <div className="bg-neutral-900/50 border border-neutral-800 p-6 rounded-xl flex items-center space-x-4">
          <div className="p-3 bg-emerald-500/10 rounded-lg text-emerald-500">
            <Download className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white">{profile.downloadQueue.length}</div>
            <div className="text-sm text-neutral-400">In Download Queue</div>
          </div>
        </div>
      </div>

      {/* Content sections */}
      <div className="space-y-16">
        {recommendations.length > 0 && (
          <section>
             <div className="flex items-center gap-3 mb-6">
                <Sparkles className="w-6 h-6 text-indigo-400" />
                <h2 className="text-2xl font-black text-white tracking-tight">For You</h2>
             </div>
             <AnimeGrid title="" animes={recommendations} onPlay={onPlay} itemsPerPage={12} />
          </section>
        )}

        <section>
          <div className="flex items-center gap-3 mb-6">
            <Heart className="w-6 h-6 text-rose-500" />
            <h2 className="text-2xl font-black text-white tracking-tight">My Favorites</h2>
          </div>
          {profile.favorites.length > 0 ? (
            <AnimeGrid title="" animes={profile.favorites} onPlay={onPlay} itemsPerPage={12} />
          ) : (
            <div className="text-center py-10 bg-neutral-900/30 border border-neutral-800/50 rounded-xl">
              <Heart className="w-10 h-10 text-neutral-600 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-neutral-400">No favorites yet</h3>
              <p className="text-neutral-500">Start adding anime to your favorites!</p>
            </div>
          )}
        </section>

        <section>
          <div className="flex items-center gap-3 mb-6">
            <Download className="w-6 h-6 text-emerald-500" />
            <h2 className="text-2xl font-black text-white tracking-tight">Download Queue</h2>
          </div>
          {profile.downloadQueue.length > 0 ? (
             <AnimeGrid title="" animes={profile.downloadQueue} onPlay={onPlay} itemsPerPage={12} />
          ) : (
             <div className="text-center py-10 bg-neutral-900/30 border border-neutral-800/50 rounded-xl">
              <Download className="w-10 h-10 text-neutral-600 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-neutral-400">Empty Queue</h3>
              <p className="text-neutral-500">Your offline download queue is empty.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
