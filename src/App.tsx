import React, { useState, useMemo, useEffect, useCallback } from "react";
import { Navigation } from "./components/Navigation";
import { Hero } from "./components/Hero";
import { AnimeGrid } from "./components/AnimeGrid";
import { PlayerModal } from "./components/PlayerModal";
import { AiCompanion } from "./components/AiCompanion";
import { Profile } from "./components/Profile";
import { DynamicWallpaper } from "./components/DynamicWallpaper";
import { useProfile } from "./hooks/useProfile";
import { dummyAnime, allGenres, allYears, allLanguages } from "./data";
import { Anime } from "./types";
import { Filter, Loader2, Mic, Trophy, Calendar } from "lucide-react";
import { motion } from "motion/react";
import { BroadcastSchedule } from "./components/BroadcastSchedule";
import { AiringEpisodes } from "./components/AiringEpisodes";
import { TopTenAnime } from "./components/TopTenAnime";
import { fetchTopAnime, fetchTrendingAnime, searchAnime, fetchMonthlyFamous, fetchTopMovies } from "./api";

export default function App() {
  const [currentTheme, setCurrentTheme] = useState(() => {
    return localStorage.getItem("anistream_theme") || "cyber-neon";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", currentTheme);
    localStorage.setItem("anistream_theme", currentTheme);
  }, [currentTheme]);

  const { profile } = useProfile();
  const [activeTab, setActiveTab] = useState<string>("Home");
  const [activeAnime, setActiveAnime] = useState<Anime | null>(null);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState<string>("All");
  const [selectedYear, setSelectedYear] = useState<string>("All");
  const [selectedLang, setSelectedLang] = useState<string>("All");
  const [selectedOrigin, setSelectedOrigin] = useState<string>("All");

  const [trendingAnime, setTrendingAnime] = useState<Anime[]>([]);
  const [popularAnime, setPopularAnime] = useState<Anime[]>([]);
  const [monthlyAnime, setMonthlyAnime] = useState<Anime[]>([]);
  const [movies, setMovies] = useState<Anime[]>([]);
  const [searchedAnime, setSearchedAnime] = useState<Anime[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const handlePlay = useCallback((anime: Anime) => setActiveAnime(anime), []);

  const [isVoiceSearching, setIsVoiceSearching] = useState(false);
  const startLocalSpeech = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Web Speech API is not supported in this browser version. Please write your query manually.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.onstart = () => setIsVoiceSearching(true);
    recognition.onend = () => setIsVoiceSearching(false);
    recognition.onresult = (evt: any) => {
      const text = evt.results[0][0].transcript;
      setSearchQuery(text);
    };
    recognition.start();
  };

  useEffect(() => {
    const loadInitialData = async () => {
      setIsLoading(true);
      try {
        const trending = await fetchTrendingAnime();
        setTrendingAnime(trending);

        // Small delay to avoid Jikan API rate limit (3 per sec)
        await new Promise(resolve => setTimeout(resolve, 1000));

        const popular = await fetchTopAnime();
        setPopularAnime(popular);

        await new Promise(resolve => setTimeout(resolve, 500));

        const monthly = await fetchMonthlyFamous();
        setMonthlyAnime(monthly);

        await new Promise(resolve => setTimeout(resolve, 500));

        const topMovies = await fetchTopMovies();
        setMovies(topMovies);
      } catch (err) {
        console.error("Failed to load initial data", err);
      } finally {
        setIsLoading(false);
      }
    };
    loadInitialData();

    // Strict DRM: Prevent right click globally
    const handleContextMenu = (e: MouseEvent) => e.preventDefault();
    document.addEventListener("contextmenu", handleContextMenu);
    
    // Strict DRM: Prevent keyboard shortcuts for developer tools and copying
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey && e.shiftKey && (e.key === "I" || e.key === "J" || e.key === "C")) || 
        (e.ctrlKey && e.key === "U") ||
        e.key === "F12"
      ) {
        e.preventDefault();
      }
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!searchQuery) {
      setSearchedAnime([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const results = await searchAnime(searchQuery);
        setSearchedAnime(results);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const continueWatching = useMemo(() => {
    const pool = [...dummyAnime, ...popularAnime, ...trendingAnime, ...monthlyAnime, ...movies];
    const uniquePool = Array.from(new Map(pool.map(a => [a.id, a])).values());
    const watchedIds = Object.keys(profile.watchedEpisodes);
    
    return uniquePool
      .filter(a => watchedIds.includes(a.id))
      .map(a => ({
        ...a,
        lastEpisode: Math.max(...(profile.watchedEpisodes[a.id] || [0]))
      }))
      .sort((a, b) => b.lastEpisode - a.lastEpisode)
      .slice(0, 5);
  }, [profile.watchedEpisodes, popularAnime, trendingAnime, monthlyAnime, movies]);

  // Merge dynamic Jikan API responses with high-fidelity world releases in dummy dataset
  const popularFull = useMemo(() => {
    const globalRels = dummyAnime.filter(a => a.originalLanguage !== "Japanese");
    const merged = [...popularAnime];
    globalRels.forEach(ga => {
      if (!merged.some(m => m.id === ga.id)) {
        merged.push(ga);
      }
    });
    return merged;
  }, [popularAnime]);

  const trendingFull = useMemo(() => {
    const globalRels = dummyAnime.filter(a => a.originalLanguage !== "Japanese");
    const merged = [...trendingAnime];
    globalRels.forEach(ga => {
      if (!merged.some(m => m.id === ga.id)) {
        merged.unshift(ga);
      }
    });
    return merged;
  }, [trendingAnime]);

  const monthlyFull = useMemo(() => {
    const globalRels = dummyAnime.filter(a => a.originalLanguage !== "Japanese");
    const merged = [...monthlyAnime];
    globalRels.forEach(ga => {
      if (!merged.some(m => m.id === ga.id)) {
        merged.push(ga);
      }
    });
    return merged;
  }, [monthlyAnime]);

  const moviesFull = useMemo(() => {
    return movies;
  }, [movies]);

  // Compute live global broadcasting origin counts matching loaded dynamic and offline matrices
  const counts = useMemo(() => {
    const pool = [...dummyAnime, ...popularAnime, ...trendingAnime, ...monthlyAnime, ...movies];
    const uniquePool = Array.from(new Map(pool.map(a => [a.id, a])).values());
    
    return {
      All: uniquePool.length,
      Japanese: uniquePool.filter(a => a.originalLanguage === "Japanese").length,
      Chinese: uniquePool.filter(a => a.originalLanguage === "Chinese").length,
      Korean: uniquePool.filter(a => a.originalLanguage === "Korean").length,
      English: uniquePool.filter(a => a.originalLanguage === "English").length,
      Hindi: uniquePool.filter(a => a.originalLanguage === "Hindi").length,
      French: uniquePool.filter(a => a.originalLanguage === "French").length,
    };
  }, [popularAnime, trendingAnime, monthlyAnime, movies]);

  const featuredAnime = useMemo(() => {
    if (selectedOrigin !== "All") {
      const matches = trendingFull.filter(a => a.originalLanguage === selectedOrigin);
      if (matches.length > 0) return matches[0];
    }
    return trendingFull[0] || dummyAnime[0];
  }, [trendingFull, selectedOrigin]);

  const applyFilters = useCallback((animeList: Anime[]) => {
    return animeList.filter((anime) => {
      const matchGenre = selectedGenre === "All" || anime.genres.includes(selectedGenre);
      const matchYear = selectedYear === "All" || anime.year.toString() === selectedYear;
      const matchLang = selectedLang === "All" || anime.originalLanguage === selectedLang || anime.dubLanguages.includes(selectedLang);
      const matchOrigin = selectedOrigin === "All" || anime.originalLanguage === selectedOrigin;
      return matchGenre && matchYear && matchLang && matchOrigin;
    });
  }, [selectedGenre, selectedYear, selectedLang, selectedOrigin]);

  const filteredPopular = useMemo(() => applyFilters(popularFull), [popularFull, applyFilters]);
  const filteredTrending = useMemo(() => applyFilters(trendingFull), [trendingFull, applyFilters]);
  const filteredMonthly = useMemo(() => applyFilters(monthlyFull), [monthlyFull, applyFilters]);
  const filteredMovies = useMemo(() => applyFilters(moviesFull), [moviesFull, applyFilters]);
  const filteredSearch = useMemo(() => applyFilters(searchedAnime), [searchedAnime, applyFilters]);

  return (
    <div className="min-h-screen bg-[#07070a] font-sans text-neutral-200 select-none relative overflow-x-hidden">
      {/* Dynamic background gradient theme colors context */}
      <div className={`fixed inset-0 pointer-events-none transition-all duration-1000 z-[1] ${
        currentTheme === "cyber-neon" 
          ? "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-950/20 via-[#0B0F1A] to-[#0B0F1A]" 
          : currentTheme === "cinema" 
          ? "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-red-950/15 via-[#090909] to-[#090909]"
          : currentTheme === "sakura"
          ? "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[rgba(255,183,197,0.06)] via-[#13090a] to-[#13090a]"
          : currentTheme === "ultra-blue"
          ? "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-950/25 via-[#050816] to-[#050816]"
          : currentTheme === "demon-dark"
          ? "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-950/20 via-[#050505] to-[#050505]"
          : "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-950/30 via-[#020617] to-[#020617]"
      }`} />
      
      {/* Fully Configurable Dynamic Wallpaper Matrix Canvas System */}
      <DynamicWallpaper currentTheme={currentTheme} selectedGenre={selectedGenre} />
      
      <Navigation 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onSearchClick={() => {
          const el = document.getElementById("search-input");
          el?.focus();
        }} 
        onAiClick={() => setIsAiOpen(true)} 
        onVoiceSearch={(query) => {
          setSearchQuery(query);
          setActiveTab("Explore");
          setTimeout(() => {
            const el = document.getElementById("search-input");
            el?.focus();
          }, 300);
        }}
        currentTheme={currentTheme}
        onChangeTheme={setCurrentTheme}
      />

      <main className="pb-24 relative z-10">
        {activeTab === "Home" && (
          <>
            <Hero animes={trendingFull.length > 0 ? trendingFull : dummyAnime} onPlay={handlePlay} />
            
            <div className="space-y-16 mt-8 min-h-[30vh]">
              {isLoading ? (
                  <div className="max-w-7xl mx-auto px-4 py-32 flex flex-col justify-center items-center">
                    <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
                    <h3 className="text-xl text-neutral-400 font-medium">Loading vast anime database...</h3>
                  </div>
                ) : (
                  <>
                    {continueWatching.length > 0 && (
                      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mb-8">
                        <div className="bg-indigo-500/5 border border-indigo-500/10 rounded-3xl p-6 backdrop-blur-sm">
                           <AnimeGrid title="Continue Watching" animes={continueWatching as any} onPlay={handlePlay} />
                        </div>
                      </div>
                    )}

                    {filteredTrending.length === 0 && filteredPopular.length === 0 ? (
                      <div className="max-w-lg mx-auto py-16 text-center bg-neutral-950/60 border border-neutral-800 rounded-3xl px-8 shadow-2xl animate-pulse">
                        <span className="text-4xl filter drop-shadow">📺</span>
                        <h4 className="text-lg font-black text-white mt-4">Static in the Sector</h4>
                        <p className="text-xs text-neutral-400 mt-2 max-w-sm mx-auto">
                          We couldn't connect to any active {selectedOrigin !== "All" ? `${selectedOrigin} origin` : ""} broadcasts matching your criteria. Try resetting.
                        </p>
                        <button 
                          onClick={() => {
                            setSelectedOrigin("All");
                            setSelectedGenre("All");
                            setSelectedYear("All");
                            setSelectedLang("All");
                          }} 
                          className="mt-6 text-xs bg-indigo-500 hover:bg-gradient-to-r hover:from-cyan-400 hover:to-indigo-500 text-white font-extrabold px-6 py-3 rounded-xl transition duration-300 transform hover:scale-105"
                        >
                          Clear Sector Filters
                        </button>
                      </div>
                    ) : (
                      <>
                        {filteredTrending.length > 0 && (
                          <AnimeGrid title="Latest Anime (Simulcasts)" animes={filteredTrending.slice(0, 10)} onPlay={handlePlay} />
                        )}
                        {filteredPopular.length > 0 && (
                          <AnimeGrid title="Most Watched (Fan Favorites)" animes={filteredPopular.slice(0, 10)} onPlay={handlePlay} />
                        )}
                      </>
                    )}
                  </>
                )}
            </div>
          </>
        )}

        {activeTab === "Explore" && (
          <div className="pt-24">
            {/* Filters Section */}
            <div className="sticky top-16 z-40 bg-neutral-950/80 backdrop-blur-xl border-y border-neutral-800/50 py-4 mb-8 shadow-2xl">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col xl:flex-row items-center gap-4">
                <div className="flex items-center gap-2 text-indigo-400 w-full xl:w-auto">
                   <Filter className="w-5 h-5" />
                   <span className="text-sm font-bold uppercase tracking-widest">Library Matrix</span>
                </div>
                
                <div className="relative w-full xl:max-w-md xl:ml-4 group">
                  <input 
                    id="search-input"
                    type="text" 
                    placeholder="Search global database (e.g. Naruto, One Piece)..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-full bg-neutral-900/80 border rounded-xl pl-4 pr-16 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none transition-all shadow-inner group-hover:border-[var(--accent)]/40 ${
                      isVoiceSearching 
                        ? "border-rose-500 focus:border-rose-500 ring-1 ring-rose-500/30 shadow-[0_0_15px_rgba(239,68,68,0.25)]" 
                        : "border-[var(--accent)]/30 focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/50 shadow-[0_0_15px_var(--accent)]/5 focus:shadow-[0_0_25px_var(--accent)]/20"
                    }`}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                    <button 
                      onClick={startLocalSpeech}
                      className={`p-1.5 rounded-lg transition-all duration-300 ${
                        isVoiceSearching 
                          ? "text-rose-400 bg-rose-500/20 shadow-[0_0_10px_rgba(239,68,68,0.3)]" 
                          : "text-neutral-500 hover:text-indigo-400 hover:bg-neutral-800/80"
                      }`}
                      title="Dictate Search Term"
                    >
                      <Mic className={`w-3.5 h-3.5 ${isVoiceSearching ? "animate-pulse font-black" : ""}`} />
                    </button>
                    {!isVoiceSearching && (
                      <span className="text-[10px] font-bold tracking-widest text-neutral-500 uppercase bg-neutral-800 px-2 py-0.5 rounded border border-neutral-700 pointer-events-none hidden sm:inline">Cmd+K</span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap md:flex-nowrap gap-3 w-full xl:w-auto xl:ml-auto">
                  <select 
                    value={selectedGenre}
                    onChange={(e) => setSelectedGenre(e.target.value)}
                    className="flex-1 min-w-[140px] bg-neutral-900/80 border border-neutral-700/50 rounded-xl px-3 py-2.5 text-sm text-neutral-300 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all cursor-pointer hover:border-neutral-600"
                  >
                    <option value="All">All Genres</option>
                    {allGenres.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>

                  <select 
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                    className="flex-1 min-w-[120px] bg-neutral-900/80 border border-neutral-700/50 rounded-xl px-3 py-2.5 text-sm text-neutral-300 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all cursor-pointer hover:border-neutral-600"
                  >
                    <option value="All">All Years</option>
                    {allYears.map(y => <option key={y} value={y.toString()}>{y}</option>)}
                  </select>

                  <select 
                    value={selectedLang}
                    onChange={(e) => setSelectedLang(e.target.value)}
                    className="flex-1 min-w-[180px] bg-neutral-900/80 border border-neutral-700/50 rounded-xl px-3 py-2.5 text-sm text-neutral-300 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all cursor-pointer hover:border-neutral-600"
                  >
                    <option value="All">All Languages / Dubs</option>
                    {allLanguages.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
                
                {(searchQuery || selectedGenre !== "All" || selectedYear !== "All" || selectedLang !== "All") && (
                  <button 
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedGenre("All");
                      setSelectedYear("All");
                      setSelectedLang("All");
                    }}
                    className="text-xs font-bold uppercase tracking-wider text-rose-400 hover:text-rose-300 w-full xl:w-auto text-center xl:text-left mt-2 xl:mt-0 px-4 py-2 hover:bg-rose-500/10 rounded-lg transition-colors border border-transparent hover:border-rose-500/20"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            {isLoading ? (
              <div className="max-w-7xl mx-auto px-4 py-32 flex flex-col justify-center items-center">
                 <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
                 <h3 className="text-xl text-neutral-400 font-medium">Loading vast anime database...</h3>
              </div>
            ) : searchQuery ? (
              <div className="space-y-8 min-h-[50vh]">
                <AnimeGrid title={`Search Results for "${searchQuery}"`} animes={filteredSearch} onPlay={handlePlay} itemsPerPage={12} />
                {filteredSearch.length === 0 && (
                  <div className="max-w-7xl mx-auto px-4 py-10 text-center">
                    <h3 className="text-2xl text-neutral-500 font-medium">No anime matches your search & filters.</h3>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-8 min-h-[50vh]">
                <AnimeGrid title="More Trending Releases" animes={filteredTrending.slice(15)} onPlay={handlePlay} itemsPerPage={12} />
                <AnimeGrid title="More Monthly Favorites" animes={filteredMonthly.slice(15)} onPlay={handlePlay} itemsPerPage={12} />
                <AnimeGrid title="More Masterpieces" animes={filteredPopular.slice(15)} onPlay={handlePlay} itemsPerPage={12} />
                <AnimeGrid title="Theatrical Movies" animes={filteredMovies} onPlay={handlePlay} itemsPerPage={12} />
                {filteredTrending.slice(15).length === 0 && filteredPopular.slice(15).length === 0 && filteredMovies.length === 0 && filteredMonthly.slice(15).length === 0 && (
                  <div className="max-w-7xl mx-auto px-4 py-10 text-center">
                    <h3 className="text-2xl text-neutral-500 font-medium">No anime matches your filters.</h3>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === "Top 10" && (
          <div className="pt-24 min-h-screen">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-4">
              <span className="text-xs uppercase font-mono font-black tracking-widest text-amber-400 bg-amber-500/5 px-3 py-1 rounded-full border border-amber-500/20 inline-flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
                Global High Score Matrices
              </span>
              <h1 className="text-4xl md:text-5xl font-black text-white tracking-tighter mt-2">
                Charts &amp; Genres
              </h1>
              <p className="text-sm text-neutral-400 mt-2 max-w-2xl">
                Track the absolute most popular releases voted dynamically by active stream frequency and fan score reports.
              </p>
            </div>

            <TopTenAnime 
              animes={trendingFull.length > 0 ? trendingFull : dummyAnime} 
              onPlay={handlePlay} 
              onGenreSelect={(genre) => {
                const normGenre = genre === "Cars" || genre === "Demons" || genre === "Game" || genre === "Magic" ? "Fantasy" : genre; // fallback nicely if simulated subgenre matching
                setSelectedGenre(normGenre);
                setActiveTab("Explore");
                setTimeout(() => {
                  window.scrollTo({ top: 380, behavior: "smooth" });
                }, 100);
              }}
            />
          </div>
        )}

        {activeTab === "Now Airing" && (
          <div className="pt-24 min-h-screen">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
              <span className="text-xs uppercase font-mono font-black tracking-widest text-pink-400 bg-pink-500/5 px-3 py-1 rounded-full border border-pink-500/20 inline-flex items-center gap-1.5 mb-2">
                <span className="w-1.5 h-1.5 bg-pink-500 rounded-full animate-ping" />
                Live Satellite Broadcasts
              </span>
              <h1 className="text-4xl md:text-5xl font-black text-white tracking-tighter">
                Now Airing Episodes
              </h1>
              <p className="text-sm text-neutral-400 mt-2 max-w-2xl">
                Instantly updated directly from prime-time television channels in Tokyo. Select an episode to stream with complete DRM protection.
              </p>
            </div>

            <AiringEpisodes animes={trendingFull.length > 0 ? trendingFull : dummyAnime} onPlay={handlePlay} />
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 space-y-12">
              <h2 className="text-2xl font-black text-white uppercase tracking-tight">Trending Continuous Broadcasts</h2>
              <AnimeGrid title="" animes={filteredTrending.slice(0, 15)} onPlay={handlePlay} />
            </div>
          </div>
        )}

        {activeTab === "Schedule" && (
          <div className="pt-24 min-h-screen">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-4">
              <span className="text-xs uppercase font-mono font-black tracking-widest text-emerald-400 bg-emerald-500/5 px-3 py-1 rounded-full border border-emerald-500/20 inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                Weekly Prime Time Schedule
              </span>
              <h1 className="text-4xl md:text-5xl font-black text-white tracking-tighter mt-2">
                Satellite Airing Calendar
              </h1>
              <p className="text-sm text-neutral-400 mt-2 max-w-2xl">
                Stay synchronized with real-world airing times. View which day of the week your favorite show broadcasts a new episode.
              </p>
            </div>

            <BroadcastSchedule animes={trendingFull.length > 0 ? trendingFull : dummyAnime} onPlay={handlePlay} />
          </div>
        )}

        {activeTab === "Library" && (
          <Profile onPlay={handlePlay} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-neutral-900 bg-neutral-950 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-neutral-600">
           <div className="flex items-center justify-center gap-6 mb-8">
              <div className="flex flex-col items-center">
                 <div className="w-10 h-10 rounded-full border border-indigo-500/20 flex items-center justify-center mb-2 text-indigo-500">
                    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current stroke-2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                 </div>
                 <span className="text-[10px] font-black uppercase tracking-tighter">SSL Secured</span>
              </div>
              <div className="flex flex-col items-center">
                 <div className="w-10 h-10 rounded-full border border-pink-500/20 flex items-center justify-center mb-2 text-pink-500">
                    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current stroke-2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
                 </div>
                 <span className="text-[10px] font-black uppercase tracking-tighter">Multi-CDN</span>
              </div>
              <div className="flex flex-col items-center">
                 <div className="w-10 h-10 rounded-full border border-emerald-500/20 flex items-center justify-center mb-2 text-emerald-500">
                    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current stroke-2"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
                 </div>
                 <span className="text-[10px] font-black uppercase tracking-tighter">Verified Stream</span>
              </div>
           </div>
           
           <div className="flex items-center justify-center gap-2 mb-4">
              <div className="w-6 h-6 bg-indigo-500/20 rounded flex items-center justify-center">
                <span className="text-indigo-500 font-bold text-xs">A</span>
              </div>
              <span className="font-bold tracking-tight text-neutral-400">AniStream</span>
           </div>
           <p className="text-sm border-b border-neutral-800/50 pb-4 mb-4 inline-block">100% legal, ad-free streaming platform directly supporting animation creators globally.</p>
           <p className="text-sm">Strictly DRM protected. Secure offline downloads enabled. 0 interruptions.</p>
        </div>
      </footer>

      {activeAnime && (
        <PlayerModal 
          anime={activeAnime} 
          onClose={() => setActiveAnime(null)} 
        />
      )}

      <AiCompanion isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} />
    </div>
  );
}
