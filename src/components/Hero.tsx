import React, { useState, useEffect, useMemo, useRef } from "react";
import { type Anime } from "../types";
import { Play, Info, ShieldCheck, ChevronRight, ChevronLeft, Sparkles, Flame, Star } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { playHoverSoundLocal, playClickSoundLocal } from "../utils/soundEffects";

interface HeroProps {
  anime?: Anime;
  animes?: Anime[];
  onPlay: (anime: Anime) => void;
}

export function Hero({ anime, animes, onPlay }: HeroProps) {
  // Gracefully construct slide list
  const slides = useMemo(() => {
    if (animes && animes.length > 0) {
      return animes.slice(0, 5);
    }
    if (anime) {
      return [anime];
    }
    return [];
  }, [anime, animes]);

  const [activeIndex, setActiveIndex] = useState(0);
  const currentSlide = slides[activeIndex];
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [progress, setProgress] = useState(0);

  // Auto transition cycle timer
  useEffect(() => {
    if (slides.length <= 1) return;

    setProgress(0);
    const intervalTime = 8000; // 8 seconds per slide
    const updateRate = 100; // Update progress bar every 100ms
    const totalSteps = intervalTime / updateRate;
    let stepCount = 0;

    const progressInterval = setInterval(() => {
      stepCount++;
      setProgress((stepCount / totalSteps) * 100);
    }, updateRate);

    timerRef.current = setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, intervalTime);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      clearInterval(progressInterval);
    };
  }, [activeIndex, slides.length]);

  const handleSelectSlide = (idx: number) => {
    playClickSoundLocal();
    setActiveIndex(idx);
  };

  const handlePrevSlide = () => {
    playClickSoundLocal();
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNextSlide = () => {
    playClickSoundLocal();
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  // Particles background effect
  const particles = useMemo(() => {
    return Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      duration: Math.random() * 6 + 4,
      delay: Math.random() * 3,
    }));
  }, []);

  if (!currentSlide) return null;

  return (
    <div className="relative w-full h-[88vh] md:h-[95vh] overflow-hidden select-none bg-neutral-950">
      
      {/* Background Image Panel with High Contrast Film Filters */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide.id}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          className="absolute inset-0"
        >
          <img 
            src={currentSlide.bannerImage || currentSlide.coverImage} 
            alt={currentSlide.title} 
            className="w-full h-full object-cover select-none pointer-events-none filter brightness-[0.42] saturate-[1.1]"
          />
          {/* Elite Premium Vignettes & Multi-angle shadows */}
          <div className="absolute inset-0 bg-gradient-to-r from-neutral-950 via-neutral-950/70 to-transparent mix-blend-multiply" />
          <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-neutral-950 via-neutral-950/30 to-transparent" />
          <div className="absolute inset-[0px] bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-indigo-500/10 via-transparent to-transparent opacity-60" />
        </motion.div>
      </AnimatePresence>

      {/* Futuristic Floating Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
        {particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute bg-indigo-400 rounded-full opacity-0"
            style={{
              width: p.size,
              height: p.size,
              left: `${p.x}%`,
              top: `${p.y}%`,
            }}
            animate={{
              y: [0, -80],
              opacity: [0, 0.5, 0],
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        ))}
      </div>

      {/* Main Content Arena */}
      <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-end justify-between z-20 pb-20 md:pb-24">
        
        {/* Left Interactive Slide Description Info column */}
        <div className="max-w-3xl pr-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="space-y-6"
            >
              {/* Dynamic Badges Block */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="flex items-center gap-1.5 text-[10px] uppercase font-black tracking-widest text-[var(--accent,#00D9FF)] bg-[var(--accent,#00D9FF)]/10 px-3 py-1.5 rounded-full border border-[var(--accent,#00D9FF)]/25 backdrop-blur-md shadow-[0_0_15px_rgba(0,217,255,0.15)]">
                  <Flame className="w-3.5 h-3.5 text-[var(--accent,#00D9FF)] animate-pulse" />
                  Trending Simulcast
                </span>
                
                <span className="flex items-center gap-1.5 text-[10px] uppercase font-black tracking-widest text-[#9D4EDD] bg-[#9D4EDD]/10 px-3 py-1.5 rounded-full border border-[#9D4EDD]/25 backdrop-blur-md">
                  <Sparkles className="w-3 h-3 text-[#9D4EDD]" />
                  AniStream Original
                </span>
                
                <span className="flex items-center gap-1.5 text-[10px] uppercase font-black tracking-widest text-emerald-400 bg-emerald-400/10 px-3 py-1.5 rounded-full border border-emerald-400/25 backdrop-blur-md">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Widevine Level L1 Secure
                </span>
                
                <span className="text-neutral-300 text-xs font-bold font-mono bg-neutral-900/60 border border-neutral-800/80 px-2.5 py-1 rounded-md backdrop-blur-md inline-block">
                  {currentSlide.year}
                </span>

                <span className="text-amber-400 text-xs font-black font-mono bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-md backdrop-blur-md inline-block flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-current" /> {currentSlide.score} Rating
                </span>
              </div>

              {/* Title Header with Glowing Drop Shadows */}
              <div>
                <h1 className="text-4xl sm:text-5xl md:text-7xl font-black text-white leading-none tracking-tighter filter drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]">
                  {currentSlide.title}
                </h1>
                {currentSlide.originalTitle && currentSlide.originalTitle !== currentSlide.title && (
                  <h2 className="text-lg md:text-xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-amber-300 bg-clip-text text-transparent mt-1.5 tracking-wide drop-shadow-md">
                    {currentSlide.originalTitle}
                  </h2>
                )}
              </div>

              {/* Core Description synopsis */}
              <p className="text-sm md:text-base text-neutral-300 line-clamp-3 md:line-clamp-4 max-w-2xl leading-relaxed border-l-2 border-[var(--accent,#00D9FF)] pl-4 py-1">
                {currentSlide.synopsis}
              </p>

              {/* High-Contrast Luxury action items */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onPlay(currentSlide)}
                  onMouseEnter={playHoverSoundLocal}
                  onMouseDown={playClickSoundLocal}
                  className="group relative flex items-center gap-2.5 bg-gradient-to-r from-[var(--accent,#00D9FF)] to-[#9D4EDD] text-black px-7 py-3.5 rounded-xl font-black text-sm uppercase tracking-wider relative overflow-hidden transition-all shadow-[0_0_20px_var(--accent)]/20 hover:shadow-[0_0_30px_var(--accent)]/45 cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>Start Playback</span>
                </motion.button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right Showcase Preview Slides column - Premium Design Sidebar Carousel Switcher */}
        {slides.length > 1 && (
          <div className="hidden lg:flex flex-col gap-3 w-80 relative z-30 shrink-0">
            <span className="text-[10px] font-black uppercase tracking-widest text-neutral-500 flex items-center justify-between mb-1 px-1">
              <span>UP NEXT BROADCASTS</span>
              <span className="text-[var(--accent,#00D9FF)]">{activeIndex + 1} / {slides.length}</span>
            </span>

            {slides.map((slide, idx) => {
              const isActive = idx === activeIndex;
              return (
                <div
                  key={slide.id}
                  onClick={() => handleSelectSlide(idx)}
                  className={`group flex gap-3 p-2.5 rounded-xl border transition-all duration-300 cursor-pointer text-left backdrop-blur-md relative overflow-hidden ${
                    isActive 
                      ? "bg-neutral-900/40 border-[var(--accent,#00D9FF)] shadow-[0_0_15px_var(--accent)]/10" 
                      : "bg-[#0c0c12]/20 border-neutral-900/80 hover:bg-neutral-900/30 hover:border-neutral-800"
                  }`}
                >
                  {/* Absolute subtle auto slide timer bar if active */}
                  {isActive && (
                    <div className="absolute left-0 bottom-0 h-1 bg-[linear-gradient(90deg,var(--accent,#00D9FF),#9D4EDD)] w-full overflow-hidden">
                      <motion.div 
                        initial={{ width: "0%" }}
                        animate={{ width: `${progress}%` }}
                        transition={{ ease: "linear", duration: 0.1 }}
                        className="h-full bg-white opacity-40"
                      />
                    </div>
                  )}

                  <div className="w-16 h-20 rounded-lg overflow-hidden shrink-0 relative border border-neutral-800">
                    <img 
                      src={slide.coverImage} 
                      alt={slide.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 pointer-events-none select-none"
                    />
                  </div>
                  
                  <div className="flex flex-col justify-center min-w-0">
                    <span className="text-[9px] font-black uppercase tracking-wider text-neutral-400 block mb-0.5 font-mono truncate">
                      {slide.genres.slice(0, 2).join(" • ")}
                    </span>
                    <h3 className={`text-xs font-black truncate leading-tight ${isActive ? "text-[var(--accent,#00D9FF)]" : "text-neutral-200 group-hover:text-white"}`}>
                      {slide.title}
                    </h3>
                    <p className="text-[9px] text-neutral-500 font-mono font-medium block mt-1 uppercase">
                      Score: <span className="text-amber-400 font-bold">{slide.score}</span>
                    </p>
                  </div>
                </div>
              );
            })}

            {/* Micro Slider Arrows panel */}
            <div className="flex justify-end gap-1.5 mt-1">
              <button 
                onClick={handlePrevSlide}
                className="p-1.5 rounded-lg border border-neutral-900 hover:border-neutral-800 text-neutral-500 hover:text-white hover:bg-neutral-900 transition active:scale-95 flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button 
                onClick={handleNextSlide}
                className="p-1.5 rounded-lg border border-neutral-900 hover:border-neutral-800 text-neutral-500 hover:text-white hover:bg-neutral-900 transition active:scale-95 flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

      </div>
      
    </div>
  );
}
