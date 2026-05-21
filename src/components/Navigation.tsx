import React, { useState, useEffect, useRef } from "react";
import { Search, Bell, Menu, User, Sparkles, Mic, MicOff, Volume2, Activity, Cpu, X, Check, BookOpen, Terminal, Film, Compass, Palette, Tv, Trophy, Calendar } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { playThemeSound, playHoverSoundLocal, playClickSoundLocal } from "../utils/soundEffects";

interface NavigationProps {
  onSearchClick: () => void;
  onAiClick: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onVoiceSearch?: (query: string) => void;
  currentTheme: string;
  onChangeTheme: (theme: string) => void;
}

export function Navigation({ onSearchClick, onAiClick, activeTab, setActiveTab, onVoiceSearch, currentTheme, onChangeTheme }: NavigationProps) {
  const [soundEnabled, setSoundEnabled] = useState(() => {
    return localStorage.getItem("anistream_sounds") !== "false";
  });

  const toggleSound = () => {
    const nextVal = !soundEnabled;
    setSoundEnabled(nextVal);
    localStorage.setItem("anistream_sounds", String(nextVal));
    if (nextVal) {
      playThemeSound(currentTheme, "click");
    }
  };

  const themesList = [
    { id: "cyber-neon", name: "Cyber Neon", colors: ["bg-[#00D9FF]", "bg-[#9D4EDD]"], desc: "Glassmorphism & neon highlights" },
    { id: "cinema", name: "Anime Cinema", colors: ["bg-[#E50914]", "bg-[#F5C542]"], desc: "Rich crimson dark theater vibe" },
    { id: "sakura", name: "Sakura Japan", colors: ["bg-[#FFB7C5]", "bg-[#E63946]"], desc: "Cherry blossom pink & cream" },
    { id: "ultra-blue", name: "Ultra Blue", colors: ["bg-[#2563EB]", "bg-[#22D3EE]"], desc: "Action & sci-fi electric blue" },
    { id: "demon-dark", name: "Demon Dark", colors: ["bg-[#B91C1C]", "bg-[#F97316]"], desc: "Intense fantasy ember style" },
    { id: "galaxy", name: "Galaxy Space", colors: ["bg-[#7C3AED]", "bg-[#EC4899]"], desc: "Cosmic nebula & stars" }
  ];
  const [isOpenNotifications, setIsOpenNotifications] = useState(false);
  const [isOpenMenu, setIsOpenMenu] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [unreadCount, setUnreadCount] = useState(3);
  const [listeningStatus, setListeningStatus] = useState("Tap mic to search");
  
  const notificationsRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menus on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setIsOpenNotifications(false);
      }
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpenMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Web Speech API Integration
  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setListeningStatus("Speech API not supported");
      setIsListening(true);
      setTimeout(() => setIsListening(false), 2000);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setListeningStatus("Listening... Speak now");
    };

    recognition.onerror = (event: any) => {
      console.error("Speech Recognition Error:", event.error);
      setListeningStatus(`Error: ${event.error}`);
      setTimeout(() => setIsListening(false), 2000);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onresult = (event: any) => {
      const speechToText = event.results[0][0].transcript;
      setListeningStatus(`Found: "${speechToText}"`);
      if (onVoiceSearch) {
        onVoiceSearch(speechToText);
      }
      // Redirect to Explore search automatically
      setActiveTab("Explore");
    };

    recognition.start();
  };

  const dummyNotifications = [
    {
      id: 1,
      title: "Solo Leveling E12 Live!",
      desc: "Watch the thrilling season finale in ultra-crisp Sub/Dub now.",
      time: "2 mins ago",
      tag: "Simulcast",
      color: "bg-indigo-500/20 text-indigo-400 border-indigo-500/30"
    },
    {
      id: 2,
      title: "New Movie: Shadows of the Void",
      desc: "Special theatrical cut with exclusive commentary added.",
      time: "1 hour ago",
      tag: "Movie",
      color: "bg-amber-500/20 text-amber-400 border-amber-500/30"
    },
    {
      id: 3,
      title: "Platform Core Optimization",
      desc: "Buffering times down by 45% using next-gen AV1 pipeline.",
      time: "3 hours ago",
      tag: "System",
      color: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
    }
  ];

  // Neon roadmaps derived from the educational anime dev prompt
  const devRoadmapSteps = [
    { name: "Step 1: HTML Structures", description: "Laying solid core wireframes", done: true },
    { name: "Step 2: CSS & Tailwind Neo themes", description: "Injecting glowing filters", done: true },
    { name: "Step 3: JavaScript Animations", description: "Dynamic video controls", done: true },
    { name: "Step 4: React Modular Applets", description: "State sync & UI elements", done: true },
    { name: "Step 5: Node.js & Streaming Server", description: "AV1 HLS stream routes", done: false },
    { name: "Step 6: TypeScript Type Safety", description: "Ultra-resilient compilation", done: false }
  ];

  return (
    <>
      <nav className="fixed top-0 w-full z-50 bg-[#07070a]/90 backdrop-blur-xl border-b border-indigo-500/10 shadow-[0_4px_30px_rgba(0,0,0,0.8)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo */}
            <div className="flex items-center gap-8">
              <motion.div 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex-shrink-0 flex items-center gap-2.5 cursor-pointer relative group" 
                onClick={() => setActiveTab("Home")}
                onMouseEnter={playHoverSoundLocal}
                onMouseDown={playClickSoundLocal}
              >
                <div className="absolute inset-0 bg-indigo-500 rounded-xl blur opacity-35 group-hover:opacity-60 transition-opacity" />
                <div className="w-9 h-9 bg-gradient-to-tr from-indigo-500 via-purple-500 to-indigo-600 rounded-xl flex items-center justify-center relative z-10 border border-indigo-400/30 shadow-[0_0_15px_rgba(99,102,241,0.5)]">
                  <span className="text-white font-black text-xl italic tracking-tighter">A</span>
                </div>
                <span className="text-white font-black text-xl tracking-tight bg-gradient-to-r from-white via-neutral-100 to-indigo-200 bg-clip-text text-transparent italic">
                  AniStream
                </span>
              </motion.div>

              {/* Navigation Tabs */}
              <div className="hidden xl:block">
                <div className="flex items-center space-x-1 bg-neutral-950/60 p-1 rounded-xl border border-neutral-800/40">
                  <button 
                    onClick={() => setActiveTab("Home")} 
                    onMouseEnter={playHoverSoundLocal}
                    onMouseDown={playClickSoundLocal}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold tracking-wide transition-all duration-300 flex items-center gap-1.5 ${
                      activeTab === "Home" 
                        ? "text-white bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border-b-2 border-indigo-500 shadow-[inset_0_0_10px_rgba(99,102,241,0.1)] font-black" 
                        : "text-neutral-400 hover:text-white hover:bg-neutral-900/40"
                    }`}
                  >
                    <Film className="w-3.5 h-3.5 text-indigo-400" />
                    Home
                  </button>
                  <button 
                    onClick={() => setActiveTab("Explore")} 
                    onMouseEnter={playHoverSoundLocal}
                    onMouseDown={playClickSoundLocal}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold tracking-wide transition-all duration-300 flex items-center gap-1.5 ${
                      activeTab === "Explore" 
                        ? "text-white bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border-b-2 border-indigo-500 shadow-[inset_0_0_10px_rgba(99,102,241,0.1)] font-black" 
                        : "text-neutral-400 hover:text-white hover:bg-neutral-900/40"
                    }`}
                  >
                    <Compass className="w-3.5 h-3.5 text-cyan-400" />
                    Explore
                  </button>
                  <button 
                    onClick={() => setActiveTab("Top 10")} 
                    onMouseEnter={playHoverSoundLocal}
                    onMouseDown={playClickSoundLocal}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold tracking-wide transition-all duration-300 flex items-center gap-1.5 ${
                      activeTab === "Top 10" 
                        ? "text-white bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border-b-2 border-indigo-500 shadow-[inset_0_0_10px_rgba(99,102,241,0.1)] font-black" 
                        : "text-neutral-400 hover:text-white hover:bg-neutral-900/40"
                    }`}
                  >
                    <Trophy className="w-3.5 h-3.5 text-amber-400" />
                    Top 10
                  </button>
                  <button 
                    onClick={() => setActiveTab("Now Airing")} 
                    onMouseEnter={playHoverSoundLocal}
                    onMouseDown={playClickSoundLocal}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold tracking-wide transition-all duration-300 flex items-center gap-1.5 ${
                      activeTab === "Now Airing" 
                        ? "text-white bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border-b-2 border-indigo-500 shadow-[inset_0_0_10px_rgba(99,102,241,0.1)] font-black" 
                        : "text-neutral-400 hover:text-white hover:bg-neutral-900/40"
                    }`}
                  >
                    <Tv className="w-3.5 h-3.5 text-pink-400" />
                    Now Airing
                  </button>
                  <button 
                    onClick={() => setActiveTab("Schedule")} 
                    onMouseEnter={playHoverSoundLocal}
                    onMouseDown={playClickSoundLocal}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold tracking-wide transition-all duration-300 flex items-center gap-1.5 ${
                      activeTab === "Schedule" 
                        ? "text-white bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border-b-2 border-indigo-500 shadow-[inset_0_0_10px_rgba(99,102,241,0.1)] font-black" 
                        : "text-neutral-400 hover:text-white hover:bg-neutral-900/40"
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                    Schedule
                  </button>
                  <button 
                    onClick={() => setActiveTab("Library")} 
                    onMouseEnter={playHoverSoundLocal}
                    onMouseDown={playClickSoundLocal}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold tracking-wide transition-all duration-300 flex items-center gap-1.5 ${
                      activeTab === "Library" 
                        ? "text-white bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border-b-2 border-indigo-500 shadow-[inset_0_0_10px_rgba(99,102,241,0.1)] font-black" 
                        : "text-neutral-400 hover:text-white hover:bg-neutral-900/40"
                    }`}
                  >
                    <User className="w-3.5 h-3.5 text-purple-400" />
                    Library
                  </button>
                </div>
              </div>

              {/* Navigation for medium-sized screens (md to xl) with shorter labels */}
              <div className="hidden md:block xl:hidden">
                <div className="flex items-center space-x-1 bg-neutral-950/60 p-1 rounded-xl border border-neutral-800/40">
                  <button 
                    onClick={() => setActiveTab("Home")} 
                    title="Home"
                    className={`p-2 rounded-lg text-xs transition-all flex items-center ${activeTab === "Home" ? "bg-indigo-500/20 text-white" : "text-neutral-400"}`}
                  >
                    <Film className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => setActiveTab("Explore")} 
                    title="Explore"
                    className={`p-2 rounded-lg text-xs transition-all flex items-center ${activeTab === "Explore" ? "bg-cyan-500/20 text-white" : "text-neutral-400"}`}
                  >
                    <Compass className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => setActiveTab("Top 10")} 
                    title="Top 10"
                    className={`p-2 rounded-lg text-xs transition-all flex items-center ${activeTab === "Top 10" ? "bg-amber-500/20 text-white" : "text-neutral-400"}`}
                  >
                    <Trophy className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => setActiveTab("Now Airing")} 
                    title="Now Airing"
                    className={`p-2 rounded-lg text-xs transition-all flex items-center ${activeTab === "Now Airing" ? "bg-pink-500/20 text-white" : "text-neutral-400"}`}
                  >
                    <Tv className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => setActiveTab("Schedule")} 
                    title="Schedule"
                    className={`p-2 rounded-lg text-xs transition-all flex items-center ${activeTab === "Schedule" ? "bg-emerald-500/20 text-white" : "text-neutral-400"}`}
                  >
                    <Calendar className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => setActiveTab("Library")} 
                    title="Library"
                    className={`p-2 rounded-lg text-xs transition-all flex items-center ${activeTab === "Library" ? "bg-purple-500/20 text-white" : "text-neutral-400"}`}
                  >
                    <User className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
            
            {/* Right Action Icons */}
            <div className="flex items-center gap-3 md:gap-4">
              
              {/* Nexus AI Launcher Button */}
              <button 
                onClick={onAiClick}
                className="hidden lg:flex items-center gap-2 text-xs font-black tracking-widest uppercase text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 px-4 py-2 rounded-lg transition-all duration-300 border border-indigo-500/20 hover:border-indigo-500/50 hover:shadow-[0_0_15px_rgba(99,102,241,0.3)] group"
              >
                <Sparkles className="w-4 h-4 text-indigo-400 group-hover:animate-pulse" />
                <span>Nexus AI</span>
              </button>

              {/* Advanced Voice Search Command Button */}
              <div className="relative">
                <motion.button 
                  onClick={startListening}
                  className={`p-2.5 rounded-xl border transition-all duration-300 relative group ${
                    isListening 
                      ? "bg-rose-500/20 border-rose-500 text-rose-400 shadow-[0_0_15px_rgba(239,68,68,0.4)]" 
                      : "bg-neutral-900/60 border-neutral-800 text-neutral-400 hover:text-white hover:border-indigo-500/40"
                  }`}
                  whileTap={{ scale: 0.95 }}
                  title="Voice Search Anime"
                >
                  {isListening ? (
                    <>
                      <Mic className="w-4 h-4 animate-bounce text-rose-400" />
                      <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
                      </span>
                    </>
                  ) : (
                    <Mic className="w-4 h-4 group-hover:text-indigo-400 transition-colors" />
                  )}
                </motion.button>

                {isListening && (
                  <div className="absolute top-12 right-0 bg-neutral-900 border border-rose-500/40 p-2.5 rounded-lg w-48 shadow-2xl z-50 text-center text-[11px] font-mono text-white/95 backdrop-blur-md animate-fade-in">
                    <span className="text-rose-400 block font-bold mb-1 tracking-wider uppercase">Voice Capture</span>
                    <span className="text-neutral-400 block break-words">{listeningStatus}</span>
                  </div>
                )}
              </div>

              {/* Text Search Trigger Button */}
              <button 
                onClick={() => { setActiveTab("Explore"); onSearchClick(); }} 
                className="text-neutral-400 hover:text-white p-2.5 bg-neutral-900/60 border border-neutral-800/80 hover:border-indigo-500/20 rounded-xl hover:bg-neutral-900 transition-all cursor-pointer"
                title="Search Library"
              >
                <Search className="w-4 h-4" />
              </button>

              {/* Notifications Dropdown (Bell) */}
              <div className="relative" ref={notificationsRef}>
                <button 
                  onClick={() => {
                    setIsOpenNotifications(!isOpenNotifications);
                    setUnreadCount(0);
                  }} 
                  className={`text-neutral-400 hover:text-white p-2.5 bg-neutral-900/60 border rounded-xl hover:bg-neutral-900 transition-all relative ${
                    isOpenNotifications ? "border-[var(--accent)]/80 text-[var(--accent)] shadow-[0_0_12px_var(--accent)]/30" : "border-neutral-850 hover:border-[var(--accent)]/40"
                  }`}
                >
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-tr from-rose-500 to-red-600 rounded-full border-2 border-neutral-950 flex items-center justify-center text-[9px] font-black text-white shadow-[0_0_10px_rgba(239,68,68,0.5)] animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                  <Bell className="w-4 h-4" />
                </button>

                <AnimatePresence>
                  {isOpenNotifications && (
                    <motion.div 
                      initial={{ opacity: 0, y: 15, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 15, scale: 0.95 }}
                      transition={{ duration: 0.25, ease: "easeOut" }}
                      className="absolute right-0 top-12 w-80 bg-[#0a0a0e]/98 border-2 border-[var(--accent)] rounded-2xl overflow-hidden shadow-[0_15px_40px_rgba(0,0,0,0.95),_0_0_25px_var(--accent)]/20 z-50 backdrop-blur-xl"
                    >
                      <div className="p-4 border-b border-neutral-800/60 flex items-center justify-between bg-neutral-900/40 relative">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent)] animate-pulse-cyan" />
                          <span className="text-xs font-black uppercase tracking-wider text-neutral-100">Live Satellite Feed</span>
                        </div>
                        <span className="text-[9px] font-mono font-black text-[var(--accent)] px-2 py-0.5 rounded bg-[var(--accent)]/10 border border-[var(--accent)]/20 uppercase tracking-widest leading-none">
                          Simulcast
                        </span>
                      </div>
                      <div className="divide-y divide-neutral-900/80 max-h-72 overflow-y-auto custom-scrollbar">
                        {dummyNotifications.map((n) => (
                          <div key={n.id} className="p-4 hover:bg-neutral-900/30 transition-colors">
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                              <span className={`text-[9px] font-black px-1.5 py-0.5 rounded border uppercase tracking-wider ${n.color}`}>
                                {n.tag}
                              </span>
                              <span className="text-[9px] font-mono text-neutral-500">{n.time}</span>
                            </div>
                            <h4 className="text-xs font-bold text-white leading-snug group-hover:text-[var(--accent)] transition-colors">{n.title}</h4>
                            <p className="text-[11px] text-neutral-400 mt-1 leading-normal">{n.desc}</p>
                          </div>
                        ))}
                      </div>
                      <div className="p-2.5 border-t border-neutral-900 bg-neutral-950/60 text-center">
                        <span className="text-[9px] font-mono text-neutral-500 uppercase tracking-widest">Double Secure DRM Streaming Node</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Sidebar Menu Drawer (Three Lines Menu Button) */}
              <div className="relative" ref={menuRef}>
                <button 
                  onClick={() => setIsOpenMenu(!isOpenMenu)} 
                  className={`p-2.5 rounded-xl border bg-neutral-900/60 transition-all ${
                    isOpenMenu 
                      ? "border-purple-500 text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.3)] bg-neutral-900" 
                      : "border-neutral-800 text-neutral-400 hover:text-white hover:border-purple-500/40"
                  }`}
                  title="System Console & Learning Roadmap"
                >
                  <Menu className="w-4 h-4" />
                </button>

                <AnimatePresence>
                  {isOpenMenu && (
                    <motion.div 
                      initial={{ opacity: 0, x: 50, scale: 0.95 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: 50, scale: 0.95 }}
                      transition={{ type: "spring", damping: 20 }}
                      className="absolute right-0 top-12 w-80 md:w-96 bg-neutral-950/98 border border-neutral-800 rounded-2xl overflow-hidden shadow-[0_15px_40px_rgba(0,0,0,0.95)] z-50 backdrop-blur-md p-5 text-left border-l-4 border-l-purple-500"
                    >
                      <div className="flex items-center justify-between pb-3 border-b border-neutral-800/80 mb-4 bg-gradient-to-r from-neutral-900/40 via-transparent to-transparent -mx-5 px-5">
                        <div className="flex items-center gap-1.5 text-purple-400">
                          <Palette className="w-4 h-4" />
                          <span className="text-xs font-black uppercase tracking-widest text-white">Interface Configuration</span>
                        </div>
                        <button onClick={() => setIsOpenMenu(false)} className="text-neutral-500 hover:text-white transition">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Dynamic UI Synthesizer Switcher */}
                      <div className="mb-4 bg-neutral-900/40 p-3 rounded-xl border border-neutral-800/40 flex items-center justify-between select-none">
                        <div className="flex items-center gap-2">
                          <Volume2 className={`w-4 h-4 transition-colors ${soundEnabled ? "text-purple-400" : "text-neutral-500"}`} />
                          <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-neutral-200">Interactive UI Audio Synthesizer</span>
                            <span className="text-[9px] text-neutral-500">Retro digital frequencies per theme</span>
                          </div>
                        </div>
                        <button
                          onClick={toggleSound}
                          className={`w-9 h-5 rounded-full p-0.5 transition-colors cursor-pointer relative ${
                            soundEnabled ? "bg-purple-600" : "bg-neutral-800"
                          }`}
                        >
                          <motion.div
                            layout
                            className="w-4 h-4 rounded-full bg-white shadow-md absolute top-0.5"
                            animate={{ left: soundEnabled ? 16 : 2 }}
                            transition={{ type: "spring", stiffness: 500, damping: 30 }}
                          />
                        </button>
                      </div>

                      {/* Premium Themes Selector */}
                      <div className="mb-5 space-y-2.5">
                        <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-400 flex items-center gap-1 mb-1">
                          <Palette className="w-3.5 h-3.5 text-purple-400" />
                          Premium Video Themes
                        </span>
                        
                        <div className="grid grid-cols-2 gap-2">
                          {themesList.map((t) => {
                            const isActive = currentTheme === t.id;
                            return (
                              <button
                                key={t.id}
                                onClick={() => {
                                  onChangeTheme(t.id);
                                  playThemeSound(t.id, "click");
                                }}
                                onMouseEnter={() => playThemeSound(t.id, "hover")}
                                className={`flex flex-col text-left p-2.5 rounded-xl border transition-all duration-300 relative overflow-hidden backdrop-blur-sm cursor-pointer select-none ${
                                  isActive
                                    ? "border-purple-500/80 bg-purple-500/10 shadow-[0_0_12px_rgba(168,85,247,0.25)] font-extrabold"
                                    : "border-neutral-800/50 bg-neutral-900/40 hover:bg-neutral-900/80 hover:border-neutral-700 hover:scale-[1.02] transform duration-200"
                                }`}
                              >
                                <div className="flex items-center justify-between mb-1.5 w-full">
                                  <span className={`text-[11px] block truncate font-bold leading-none tracking-wide ${isActive ? "text-purple-300 font-extrabold" : "text-neutral-300"}`}>
                                    {t.name}
                                  </span>
                                  {/* Color dots preview */}
                                  <div className="flex gap-1 flex-shrink-0">
                                    {t.colors.map((c, i) => (
                                      <span key={i} className={`w-1.5 h-1.5 rounded-full ${c} ring-1 ring-black/20`} />
                                    ))}
                                  </div>
                                </div>
                                <span className="text-[9px] text-neutral-500 leading-tight block line-clamp-2 w-full">
                                  {t.desc}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Stream Diagnostics */}
                      <div className="mb-5 space-y-2">
                        <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-400 block mb-1">Interactive Stream Engine</span>
                        <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                          <div className="bg-neutral-900/50 p-2 rounded-lg border border-neutral-850">
                            <span className="text-neutral-500 block leading-tight">Video Codec</span>
                            <span className="text-purple-300 font-bold">AV1 High (10-Bit)</span>
                          </div>
                          <div className="bg-neutral-900/50 p-2 rounded-lg border border-neutral-850">
                            <span className="text-neutral-500 block leading-tight">Rendering</span>
                            <span className="text-indigo-300 font-bold">WebGL GPU Accel</span>
                          </div>
                          <div className="bg-neutral-900/50 p-2 rounded-lg border border-neutral-850">
                            <span className="text-neutral-500 block leading-tight">Audio Tech</span>
                            <span className="text-emerald-300 font-bold">Direct Stereo</span>
                          </div>
                          <div className="bg-neutral-900/50 p-2 rounded-lg border border-neutral-850">
                            <span className="text-neutral-500 block leading-tight">Bandwidth</span>
                            <span className="text-amber-300 font-bold flex items-center gap-1">
                              <Activity className="w-3 h-3 text-amber-300 animate-pulse" /> 15.4 Mbps
                            </span>
                          </div>
                        </div>
                      </div>

                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Library Access */}
              <div onClick={() => setActiveTab("Library")} className="hidden md:block select-none relative group cursor-pointer">
                <div className="absolute inset-0 bg-indigo-500 rounded-full blur opacity-40 group-hover:opacity-75 transition-opacity" />
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center relative z-10 border border-neutral-800">
                  <User className="w-4 h-4 text-white" />
                </div>
              </div>
            </div>

          </div>
        </div>
      </nav>

      {/* Sidebar Navigation Mobile View overlay - Beautiful Bottom Nav Bar */}
      <div className="md:hidden fixed bottom-4 left-4 right-4 z-50 bg-[#07070a]/90 backdrop-blur-xl border border-indigo-500/15 py-2.5 px-3 rounded-2xl flex items-center justify-around shadow-[0_8px_32px_rgba(0,0,0,0.85)]">
        {[
          { tab: "Home", label: "Home", icon: Film, color: "text-indigo-400" },
          { tab: "Explore", label: "Explore", icon: Compass, color: "text-cyan-400" },
          { tab: "Top 10", label: "Top 10", icon: Trophy, color: "text-amber-400" },
          { tab: "Now Airing", label: "Airing", icon: Tv, color: "text-pink-400" },
          { tab: "Schedule", label: "Schedule", icon: Calendar, color: "text-emerald-400" },
          { tab: "Library", label: "Library", icon: User, color: "text-purple-400" },
        ].map(({ tab, label, icon: Icon, color }) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              onClick={() => {
                playClickSoundLocal();
                setActiveTab(tab);
              }}
              className="flex flex-col items-center justify-center gap-1 cursor-pointer relative py-0.5 px-2 rounded-xl transition"
            >
              <div className={`p-1.5 rounded-lg transition-all duration-300 ${
                isActive 
                  ? "bg-indigo-500/25 scale-110" 
                  : "text-neutral-500"
              }`}>
                <Icon className={`w-4 h-4 ${isActive ? color : "text-neutral-400"}`} />
              </div>
              <span className={`text-[8px] font-black uppercase tracking-widest transition-colors ${
                isActive ? "text-white" : "text-neutral-500"
              }`}>
                {label}
              </span>
              {isActive && (
                <span className="absolute bottom-0 w-1 h-1 bg-indigo-500 rounded-full" />
              )}
            </button>
          );
        })}
      </div>
    </>
  );
}

