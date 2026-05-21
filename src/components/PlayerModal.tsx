import React, { useState, useEffect } from "react";
import { X, Play, Settings, Type, LayoutGrid, Download, CheckCircle2, Heart, Plus, Minus, RotateCcw, Search, Sliders, Volume2 } from "lucide-react";
import { type Anime } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { useProfile } from "../hooks/useProfile";
import { allLanguages } from "../data";

interface PlayerModalProps {
  anime: Anime;
  onClose: () => void;
}

export function PlayerModal({ anime, onClose }: PlayerModalProps) {
  const { profile, toggleFavorite, addToDownloadQueue, markEpisodeWatched } = useProfile();
  const [isPlaying, setIsPlaying] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const availableAudioTracks = Array.from(new Set([anime.originalLanguage, ...anime.dubLanguages]));
  const defaultAudio = availableAudioTracks.includes("English") ? "English" : anime.originalLanguage;
  
  const [audioLang, setAudioLang] = useState(defaultAudio);
  const [subLang, setSubLang] = useState("English");
  
  // Simulated DRM states
  const [drmStep, setDrmStep] = useState<"idle" | "requesting_ticket" | "exchanging_key" | "decryption_ready" | "authorized">("idle");
  const [drmLogs, setDrmLogs] = useState<string[]>([]);
  const [drmProgress, setDrmProgress] = useState(0);
  const [reverifyCount, setReverifyCount] = useState(0);

  // Real-time subtitle timing synchronization states
  const [currentTime, setCurrentTime] = useState(0);
  const [subDelay, setSubDelay] = useState(0); // in seconds, positive = delay, negative = ahead
  const [subSearchQuery, setSubSearchQuery] = useState("");
  
  // Advanced video control parameters
  const [playbackSpeed, setPlaybackSpeed] = useState("1.00x");
  const [streamQuality, setStreamQuality] = useState("Auto (Adaptive)");
  const [videoFilter, setVideoFilter] = useState("Cinema-Clean");
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Simulated Network conditions
  const [networkSpeedMbps, setNetworkSpeedMbps] = useState(35); // Current speed, defaults to 35 Mbps
  const [simulatedPingMs, setSimulatedPingMs] = useState(12);   // Ping in ms

  // Automatically update ping when speed changes for realistic telemetry
  useEffect(() => {
    if (networkSpeedMbps >= 25) {
      setSimulatedPingMs(12);
    } else if (networkSpeedMbps >= 8) {
      setSimulatedPingMs(24);
    } else if (networkSpeedMbps >= 3) {
      setSimulatedPingMs(48);
    } else {
      setSimulatedPingMs(115);
    }
  }, [networkSpeedMbps]);

  // Derive final resolution based on chosen stream quality and network conditions
  const getActiveResolution = () => {
    if (streamQuality !== "Auto (Adaptive)") {
      return streamQuality.split(" ")[0]; // returns "1080p", "720p", "480p", "360p"
    }
    // Auto (Adaptive Resolution) logic
    if (networkSpeedMbps >= 25) return "1080p";
    if (networkSpeedMbps >= 8) return "720p";
    if (networkSpeedMbps >= 3) return "480p";
    return "360p";
  };

  const getActiveBitrate = () => {
    const res = getActiveResolution().toLowerCase();
    if (res.includes("1080p")) return "6.2 Mbps";
    if (res.includes("720p")) return "3.4 Mbps";
    if (res.includes("480p")) return "1.5 Mbps";
    return "0.6 Mbps";
  };

  const isFavorite = profile.favorites.some(a => a.id === anime.id);

  // Subtitle synchronization loop
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        // Ticks in 0.5s increments up to 30s, then loops for continuous demo
        setCurrentTime(t => (t + 0.5) % 30);
      }, 500);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const sampleSubtitles = [
    { time: 1.5, text: "Wait... did you feel that surge in the matrix?" },
    { time: 5.0, text: "It's the legendary original animation power!" },
    { time: 9.0, text: "Let's activate the hyper-stream drive right now!" },
    { time: 13.0, text: "There is no turning back. We must protect this anime world." },
    { time: 17.5, text: "The stars themselves are aligning to guide us." },
    { time: 21.0, text: "Our journey is only beginning... standard high-definition playback initiated!" },
    { time: 25.0, text: "For all anime fans across the globe, of all generations!" }
  ];

  const subTime = currentTime - subDelay;
  const activeSubtitle = sampleSubtitles.find(sub => {
    return subTime >= sub.time && subTime < sub.time + 3.0;
  });

  // Client-side secure DRM compilation sequence
  useEffect(() => {
    setIsPlaying(false);
    setDrmStep("requesting_ticket");
    setDrmProgress(10);
    setDrmLogs([
      `[STREAM] Initializing high-speed secure media buffer for: ${anime.title}`,
      `[STREAM] Optimizing delivery routes via global CDN...`
    ]);

    const t1 = setTimeout(() => {
      setDrmStep("exchanging_key");
      setDrmLogs(prev => [
        ...prev,
        `[OPTIMIZE] Establishing peer-to-peer relay for ultra-low latency...`,
        `[SIGNAL-OK] Connection stability verified at 100%.`
      ]);
      setDrmProgress(50);
    }, 700);

    const t2 = setTimeout(() => {
      setDrmStep("decryption_ready");
      setDrmLogs(prev => [
        ...prev,
        `[BUFFER] Pre-fetching data segments. Audio tracks aligned: ${availableAudioTracks.join(", ")}`,
        `[QUALITY] H.265 / AV1 bitstream synchronization established.`,
        `[SECURE] Global access path verified.`
      ]);
      setDrmProgress(85);
    }, 1400);

    const t3 = setTimeout(() => {
      setDrmStep("authorized");
      setDrmLogs(prev => [
        ...prev,
        `[SUCCESS] Stream ready. Enjoy seamless ad-free watching!`
      ]);
      setDrmProgress(100);
      setIsPlaying(true);
      markEpisodeWatched(anime.id, 1);
    }, 2000);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [anime.id, reverifyCount, markEpisodeWatched]);

  useEffect(() => {
    if (downloading && downloadProgress < 100) {
      const interval = setInterval(() => {
        setDownloadProgress(p => {
          const next = Math.min(p + Math.floor(Math.random() * 15), 100);
          if (next === 100) {
            addToDownloadQueue(anime);
          }
          return next;
        });
      }, 500);
      return () => clearInterval(interval);
    }
  }, [downloading, downloadProgress, addToDownloadQueue, anime]);

  const handleDownload = () => {
    if (downloadProgress === 100 || profile.downloadQueue.some(a => a.id === anime.id)) return;
    setDownloading(true);
    setDownloadProgress(0);
  };
  
  const isDownloaded = profile.downloadQueue.some(a => a.id === anime.id) || downloadProgress === 100;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-black/98 flex items-center justify-center p-4 md:p-8 overflow-y-auto select-none"
        onContextMenu={(e) => {
          e.preventDefault();
        }}
      >
        <div className="absolute top-4 right-4 md:top-8 md:right-8 flex gap-4">
          <button 
            onClick={() => toggleFavorite(anime)}
            className={`p-3 rounded-full transition-colors ${isFavorite ? 'bg-rose-500/20 text-rose-500' : 'bg-neutral-900 text-white hover:bg-neutral-800'}`}
          >
            <Heart className={`w-6 h-6 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
          <button onClick={onClose} className="p-3 bg-neutral-900 hover:bg-neutral-800 rounded-full text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <motion.div 
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          className="w-full max-w-6xl flex flex-col pt-16 md:pt-0"
        >
          {/* Simulated Video Player */}
          <div className="relative aspect-video bg-neutral-900 rounded-xl overflow-hidden shadow-2xl border border-neutral-800">
            {drmStep !== "authorized" ? (
              <div className="absolute inset-0 bg-[#09090d] flex items-center justify-center p-6 relative overflow-hidden select-none">
                {/* Tech background matrix grid & neon scanning light sweeps */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,_rgba(0,0,0,0.4)_50%)] bg-[length:100%_4px] opacity-20 pointer-events-none" />
                <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[var(--accent,#00D9FF)] to-transparent opacity-50 blur-[1px]" />
                <div className="absolute -inset-[10px] bg-radial-gradient from-[var(--accent,#00D9FF)]/5 via-transparent to-transparent opacity-30 blur-2xl pointer-events-none" />

                <div className="w-full max-w-lg rounded-2xl border-2 border-[var(--accent,#00D9FF)]/30 bg-[#0c0c12]/95 p-6 md:p-8 relative shadow-[0_0_50px_rgba(0,0,0,0.8),_0_0_20px_var(--accent)]/10 flex flex-col justify-between overflow-hidden">
                  
                  {/* Decorative corner brackets or borders to represent high secure environments */}
                  <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[var(--accent,#00D9FF)]" />
                  <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[var(--accent,#00D9FF)]" />
                  <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[var(--accent,#00D9FF)]" />
                  <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[var(--accent,#00D9FF)]" />

                  {/* Top status bar details */}
                  <div className="flex items-center justify-between border-b border-neutral-900 pb-3 mb-4">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent,#00D9FF)] animate-pulse-cyan shrink-0" />
                      <span className="text-[10px] uppercase font-bold tracking-widest text-[var(--accent,#00D9FF)] font-mono">
                        Widevine Decryptor Node L1
                      </span>
                    </div>
                    <span className="text-[9px] font-mono text-neutral-500 bg-neutral-950 border border-neutral-850 px-2 py-0.5 rounded uppercase font-black">
                      SECURE-M248_PASS
                    </span>
                  </div>

                  {/* Main spinning verification radar and telemetry log */}
                  <div className="flex flex-col items-center justify-center text-center my-auto">
                    <div className="relative w-16 h-16 md:w-20 md:h-20 mb-4 flex items-center justify-center">
                      <div className="absolute inset-0 rounded-full border-2 border-dashed border-[var(--accent,#00D9FF)]/15 border-t-[var(--accent,#00D9FF)] animate-spin" />
                      <div className="absolute inset-2 rounded-full border border-purple-500/10 border-b-purple-500/80 animate-spin-slow" />
                      <span className="text-2xl filter drop-shadow-[0_0_8px_var(--accent)] text-[var(--accent,#00D9FF)]">🔒</span>
                    </div>

                    <h3 className="text-xs md:text-sm font-black tracking-widest text-neutral-200 uppercase mt-2">
                      {drmStep === "requesting_ticket" && "Optimizing Broadcast Signal..."}
                      {drmStep === "exchanging_key" && "Establishing Global CDN Relay..."}
                      {drmStep === "decryption_ready" && "Buffering Adaptive Media Segments..."}
                    </h3>
                    <p className="text-[10px] text-neutral-500 mt-1 font-mono">
                      Preparing high-fidelity stream for instant playback
                    </p>

                    {/* Progress slider indicators */}
                    <div className="w-full bg-neutral-950/80 rounded-full h-1.5 mt-4 overflow-hidden border border-neutral-900 relative">
                      <motion.div 
                        initial={{ width: "0%" }}
                        animate={{ width: `${drmProgress}%` }}
                        transition={{ duration: 0.3 }}
                        className="bg-gradient-to-r from-[var(--accent,#00D9FF)] via-indigo-500 to-purple-600 h-full rounded-full"
                      />
                    </div>

                    {/* Active real-time decryption log panel */}
                    <div className="mt-4 w-full h-[90px] overflow-y-auto custom-scrollbar font-mono text-[9px] text-neutral-400 bg-black/80 p-3 rounded-lg border border-neutral-900 text-left space-y-1 select-text">
                      <div className="text-[8px] uppercase tracking-wider text-neutral-600 font-bold border-b border-neutral-900 pb-1 mb-1.5 flex justify-between">
                        <span>Terminal Output Logs</span>
                        <span className="text-[var(--accent,#00D9FF)] font-black">{drmProgress}% READY</span>
                      </div>
                      {drmLogs.map((log, index) => (
                        <div key={index} className="flex gap-1.5 items-start">
                          <span className="text-purple-400 select-none">›</span>
                          <span className={`${log.startsWith("[SUCCESS]") ? "text-emerald-400 font-black" : log.startsWith("[CRYPTO]") ? "text-[var(--accent,#00D9FF)]" : ""}`}>
                            {log}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Foot-row parameters */}
                  <div className="flex items-center justify-between border-t border-neutral-900 pt-3 mt-4 text-[8px] font-mono text-neutral-600">
                    <span>SECURITY: SSL ENCRYPTED FEED</span>
                    <span>REGION: GLOBAL ACCESS</span>
                  </div>

                </div>
              </div>
            ) : (
              <>
                <img 
                  src={anime.bannerImage || anime.coverImage} 
                  className={`w-full h-full object-cover transition-all duration-1000 no-drag ${
                    isPlaying ? 'opacity-35 font-semibold' : 'opacity-100'
                  } ${
                    videoFilter === "Neon-Vibe" 
                      ? "hue-rotate-[25deg] contrast-125 saturate-200 brightness-90" 
                      : videoFilter === "Vintage-CRT" 
                        ? "brightness-75 contrast-125 sepia-[0.2]" 
                        : videoFilter === "Ambient-Bloom" 
                          ? "saturate-150 contrast-110 brightness-105" 
                          : ""
                  }`} 
                  alt="Video Poster"
                />
                {videoFilter === "Vintage-CRT" && isPlaying && (
                  <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,_rgba(0,0,0,0.3)_50%)] bg-[length:100%_4px] opacity-40 z-10" />
                )}
                {videoFilter === "Neon-Vibe" && isPlaying && (
                  <div className="absolute inset-0 pointer-events-none bg-indigo-500/5 shadow-[inset_0_0_80px_rgba(168,85,247,0.35)] z-10" />
                )}
                {isPlaying && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <p className="text-neutral-500 font-mono text-sm tracking-widest animate-pulse border border-neutral-800 px-4 py-3 text-center rounded bg-neutral-950/80 shadow-2xl">
                      OFFICIALLY LICENSED SECURE STREAM<br />
                      <span className="text-xs text-neutral-600 mb-1 block">Directly supporting global animation creators | 100% Ad-Free Experience</span>
                      <span className="inline-flex gap-2 mt-2">
                        <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 rounded text-xs font-black tracking-normal">
                          AUDIO: {audioLang.toUpperCase()}
                        </span>
                        <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded text-xs font-black tracking-normal">
                          SUB: {subLang.toUpperCase()}
                        </span>
                      </span>
                      <span className="block mt-4 text-[10px] text-rose-500/80 uppercase tracking-widest font-black border-t border-neutral-800/80 pt-3">
                        🔒 DRM PROTECTED • UNAUTHORIZED CAPTURE PROHIBITED
                      </span>
                    </p>
                  </div>
                )}
              </>
            )}
            
            {/* Real-time Subtitle Overlay with Synchronization Tuning */}
            {isPlaying && subLang !== "Off" && activeSubtitle && (
              <div className="absolute inset-x-4 bottom-16 md:bottom-20 flex flex-col items-center justify-center pointer-events-none z-20">
                <motion.div 
                  key={activeSubtitle.text}
                  initial={{ opacity: 0, y: 5, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.15 }}
                  className="bg-black/85 backdrop-blur-md px-4 py-2 rounded-lg border border-neutral-800/80 max-w-[85%] text-center shadow-xl shadow-black/55 text-wrap"
                >
                  <p className="text-white text-sm md:text-base font-medium tracking-wide">
                    {activeSubtitle.text}
                  </p>
                  {subDelay !== 0 && (
                    <span className="text-[10px] text-amber-400/85 font-mono tracking-wider block mt-0.5 leading-none">
                      Sync Offset: {subDelay > 0 ? `+${subDelay.toFixed(1)}s (Delayed)` : `${subDelay.toFixed(1)}s (Ahead)`}
                    </span>
                  )}
                </motion.div>
              </div>
            )}
            
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-neutral-950 via-neutral-950/80 to-transparent p-4 md:p-6 opacity-0 hover:opacity-100 transition-opacity duration-300 z-30">
              <div className="space-y-3">
                
                {/* Custom glowing setting overlay */}
                {isSettingsOpen && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute bottom-16 right-4 bg-neutral-950/98 border border-neutral-850 p-4 rounded-xl w-72 shadow-[0_4px_25px_rgba(0,0,0,0.9)] z-50 backdrop-blur-md flex flex-col gap-3.5"
                  >
                    <div className="flex items-center justify-between border-b border-neutral-900 pb-2">
                      <span className="text-xs font-bold text-white uppercase tracking-wider font-mono">Stream Parameters</span>
                      <button onClick={() => setIsSettingsOpen(false)} className="text-neutral-500 hover:text-white text-xs">Close</button>
                    </div>
                    
                    {/* Playback Speed selector */}
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-bold text-neutral-500 block">Playback Speed</span>
                      <div className="grid grid-cols-4 gap-1.5 text-center text-[10px] font-mono font-bold">
                        {["1.00x", "1.25x", "1.50x", "2.00x"].map(spd => (
                          <button 
                            key={spd} 
                            onClick={() => setPlaybackSpeed(spd)}
                            className={`p-1.5 rounded transition ${playbackSpeed === spd ? "bg-indigo-500/20 text-indigo-400 border border-indigo-500/30" : "bg-neutral-900 hover:bg-neutral-850 hover:text-white text-neutral-400 border border-transparent"}`}
                          >
                            {spd}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Rendering filter switcher */}
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-bold text-neutral-500 block">Visual Render Engine</span>
                      <div className="grid grid-cols-2 gap-1.5 text-center text-[10px] font-mono font-bold">
                        {["Cinema-Clean", "Neon-Vibe", "Vintage-CRT", "Ambient-Bloom"].map(filt => (
                          <button 
                            key={filt} 
                            onClick={() => setVideoFilter(filt)}
                            className={`p-1.5 rounded transition truncate ${videoFilter === filt ? "bg-purple-500/20 text-purple-400 border border-purple-500/30" : "bg-neutral-900 hover:bg-neutral-850 hover:text-white text-neutral-400 border border-transparent"}`}
                            title={filt}
                          >
                            {filt.replace("-", " ")}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase font-bold text-neutral-500 block">Stream Resolution</span>
                        <span className="text-[10px] font-mono text-emerald-400 font-semibold uppercase">
                          Active: {getActiveResolution()}
                        </span>
                      </div>
                      
                      {/* Resolution Choices Grid */}
                      <div className="grid grid-cols-2 gap-1.5 text-center text-[10px] font-mono font-bold">
                        {[
                          "Auto (Adaptive)",
                          "1080p Ultra-HD",
                          "720p Standard-HD",
                          "480p Medium-SD",
                          "360p Data-Saver"
                        ].map(res => (
                          <button 
                            key={res} 
                            onClick={() => setStreamQuality(res)}
                            className={`p-1.5 rounded transition truncate text-[9px] ${
                              streamQuality === res 
                                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" 
                                : "bg-neutral-900 hover:bg-neutral-850 hover:text-white text-neutral-400 border border-transparent"
                            }`}
                            title={res}
                          >
                            {res === "Auto (Adaptive)" ? "Auto (Adaptive)" : res.split(" ")[0]}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Network Condition Simulation Section */}
                    <div className="space-y-2 pt-2 border-t border-neutral-900">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase font-bold text-neutral-500 block">Simulate Network</span>
                        <span className="text-[9px] font-mono text-neutral-400">
                          {networkSpeedMbps} Mbps • {simulatedPingMs}ms
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-1 text-center text-[9px] font-mono">
                        {[
                          { label: "⚡ Fast (5G)", speed: 35 },
                          { label: "📶 Normal (4G)", speed: 12 },
                          { label: "🐌 Poor (3G)", speed: 2 }
                        ].map(net => (
                          <button 
                            key={net.label} 
                            onClick={() => setNetworkSpeedMbps(net.speed)}
                            className={`p-1 rounded transition ${
                              networkSpeedMbps === net.speed 
                                ? "bg-indigo-500/25 text-indigo-300 border border-indigo-500/30" 
                                : "bg-neutral-900 hover:bg-neutral-850 text-neutral-400"
                            }`}
                          >
                            {net.label.split(" (")[0]}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Telemetry Debug Panel */}
                    <div className="bg-neutral-950/80 p-2 rounded border border-neutral-900/60 font-mono text-[9px] text-neutral-400 space-y-1 text-left">
                      <div className="flex justify-between">
                        <span>Downlink Speed:</span>
                        <span className="text-white font-bold">{networkSpeedMbps}.0 Mbps</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Buffer Latency:</span>
                        <span className="text-white font-bold">{simulatedPingMs} ms</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Selected Codec:</span>
                        <span className={`font-semibold ${networkSpeedMbps >= 8 ? 'text-indigo-400' : 'text-amber-400'}`}>
                          {networkSpeedMbps >= 8 ? 'H.265 / AV1' : 'H.264 / Basic'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Est. Delivery Bitrate:</span>
                        <span className="text-white">{getActiveBitrate()}</span>
                      </div>
                      <div className="flex justify-between border-t border-neutral-900 pb-0.5 pt-1 mt-1 text-[8px] uppercase tracking-wide text-neutral-500 font-bold">
                        <span>Active DRM Parameters</span>
                      </div>
                      <div className="flex justify-between">
                        <span>DRM Level:</span>
                        <span className="text-[var(--accent,#00D9FF)] font-bold uppercase">Widevine L1</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Key Agreement:</span>
                        <span className="text-neutral-300">ECDSA_SHA256</span>
                      </div>
                      <div className="flex justify-between">
                        <span>HDCP State:</span>
                        <span className="text-emerald-400 font-medium">HDCP 2.2 Compliant</span>
                      </div>
                      <button
                        onClick={() => {
                          setReverifyCount(c => c + 1);
                        }}
                        className="w-full mt-2.5 py-1.5 rounded bg-indigo-600/30 hover:bg-indigo-600 text-white border border-indigo-500/30 font-bold text-[8px] uppercase tracking-widest font-mono cursor-pointer transition active:scale-95 text-center block"
                      >
                        ⚡ Re-verify DRM Token
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* Simulated timeline seeking controller */}
                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-mono text-neutral-400 min-w-[35px] text-right">
                    00:{Math.floor(currentTime).toString().padStart(2, "0")}
                  </span>
                  
                  <div 
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const clickPos = (e.clientX - rect.left) / rect.width;
                      setCurrentTime(Math.min(29.5, Math.max(0, parseFloat((clickPos * 30).toFixed(1)))));
                    }}
                    className="flex-1 h-1.5 bg-neutral-800 rounded-full cursor-pointer relative group"
                  >
                    <div 
                      className="absolute inset-y-0 left-0 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full" 
                      style={{ width: `${(currentTime / 30) * 100}%` }}
                    >
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full opacity-0 group-hover:opacity-100 scale-0 group-hover:scale-100 transition-all shadow-[0_0_10px_rgba(255,255,255,0.8)] pointer-events-none" />
                    </div>
                  </div>

                  <span className="text-[11px] font-mono text-neutral-400 min-w-[35px]">
                    24:00
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4.5 text-white">
                    {/* Play Button */}
                    <button 
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="p-1.5 rounded-lg hover:bg-neutral-900 hover:text-white transition active:scale-95 text-neutral-300"
                    >
                      {isPlaying ? <span className="w-3.5 h-3.5 bg-white rounded-sm block" /> : <Play className="w-5 h-5 fill-current" />}
                    </button>

                    {/* Mute and volume slider */}
                    <div className="flex items-center gap-2 group/volume">
                      <button 
                        onClick={() => setIsMuted(!isMuted)}
                        className="text-neutral-400 hover:text-white p-1"
                      >
                        {isMuted || volume === 0 ? (
                          <span className="text-xs font-bold text-rose-500 uppercase tracking-widest font-mono scale-90">MUTED</span>
                        ) : (
                          <Volume2 className="w-4 h-4 text-neutral-300 hover:text-white" />
                        )}
                      </button>
                      <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={isMuted ? 0 : volume} 
                        onChange={(e) => {
                          setVolume(parseInt(e.target.value));
                          setIsMuted(false);
                        }}
                        className="w-16 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                      />
                    </div>
                  </div>

                  {/* Right hand diagnostic badges */}
                  <div className="flex items-center gap-4 text-neutral-400 text-xs">
                    <span className="font-mono text-[10px] hidden md:inline text-neutral-500 tracking-wider">
                      SPEED: {playbackSpeed} • QUALITY: {getActiveResolution()} ({streamQuality.includes("Auto") ? "Auto" : "Manual"}) • FILTER: {videoFilter.replace("-", " ")}
                    </span>
                    <button 
                      onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                      className={`p-1.5 rounded-lg transition-colors ${isSettingsOpen ? "bg-neutral-900 text-white" : "hover:text-white hover:bg-neutral-900"}`}
                      title="Tweak Stream Parameters"
                    >
                      <Settings className="w-4 h-4" />
                    </button>
                  </div>
                </div>

              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8 pb-12">
            <div className="md:col-span-2 space-y-8">
              <div className="space-y-4">
                <h2 className="text-3xl md:text-5xl font-black text-white">{anime.title}</h2>
                <div className="text-neutral-400 text-sm leading-relaxed max-w-3xl">
                  {anime.synopsis}
                </div>
              </div>

              {anime.type !== "Movie" && (
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <LayoutGrid className="w-5 h-5 text-indigo-400" />
                    Episodes ({anime.episodes > 0 ? anime.episodes : 'Ongoing'})
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                    {Array.from({ length: anime.episodes > 0 ? anime.episodes : 12 }).map((_, i) => (
                      <button 
                        key={i} 
                        onClick={() => markEpisodeWatched(anime.id, i + 1)}
                        className={`p-3 rounded-lg flex items-center justify-between transition-colors border ${profile.watchedEpisodes[anime.id]?.includes(i + 1) ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300' : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:bg-neutral-800 hover:text-white'}`}
                      >
                        <span className="font-medium text-sm">Episode {i + 1}</span>
                        {profile.watchedEpisodes[anime.id]?.includes(i + 1) && <CheckCircle2 className="w-4 h-4 ml-2 flex-shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {anime.type === "TV" && (
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <Play className="w-5 h-5 text-purple-400" />
                    Related Movies
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                     <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-xl flex items-center gap-4 cursor-pointer hover:bg-neutral-800 transition-colors">
                        <div className="w-16 h-20 bg-neutral-800 rounded-md overflow-hidden flex-shrink-0">
                          <img src={anime.coverImage} className="w-full h-full object-cover" alt="Movie Thumbnail" />
                        </div>
                        <div>
                          <h4 className="text-white font-bold text-sm line-clamp-2">{anime.title}: The Movie</h4>
                          <span className="text-xs text-neutral-500 block mt-1">Theatrical Release</span>
                        </div>
                     </div>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div className="bg-neutral-900 rounded-lg p-5 border border-neutral-800 space-y-4">
                <div>
                  <h3 className="text-white font-medium mb-3 flex items-center justify-between">
                    <span>Audio Track</span>
                    <Type className="w-4 h-4 text-neutral-500" />
                  </h3>
                  <div className="flex flex-wrap gap-2 text-sm max-h-32 overflow-y-auto pr-2 custom-scrollbar">
                    {availableAudioTracks.map((lang) => (
                      <button 
                        key={`audio-${lang}`}
                        onClick={() => setAudioLang(lang)}
                        className={`px-3 py-1 rounded transition border ${audioLang === lang ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30 font-medium' : 'bg-neutral-800 text-neutral-300 border-transparent hover:text-white hover:bg-neutral-700'}`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-white font-medium flex items-center gap-1.5">
                      <Type className="font-semibold text-sm text-indigo-400 w-4 h-4" />
                      <span>Subtitles</span>
                    </h3>
                    <span className="text-[10px] text-neutral-500 uppercase tracking-wider font-mono bg-neutral-950 px-2 py-0.5 rounded border border-neutral-800">
                       {subLang === "Off" ? "Off" : `${subLang} Active`}
                    </span>
                  </div>

                  {/* Subtitle track search and filter */}
                  <div className="relative mb-3">
                    <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input 
                      type="text" 
                      placeholder="Search subtitles (e.g. Hindi, French)..." 
                      value={subSearchQuery}
                      onChange={(e) => setSubSearchQuery(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-indigo-500/50 transition-colors"
                    />
                    {subSearchQuery && (
                      <button 
                        onClick={() => setSubSearchQuery("")}
                        className="text-[10px] text-neutral-400 hover:text-white absolute right-2.5 top-1/2 -translate-y-1/2 bg-neutral-800 px-1 rounded-sm"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs max-h-36 overflow-y-auto pr-2 custom-scrollbar border border-neutral-800/50 p-2 rounded-lg bg-neutral-950/40">
                    {/* Map Off Option */}
                    {["Off"]
                      .filter(lang => lang.toLowerCase().includes(subSearchQuery.toLowerCase()))
                      .map((lang) => (
                        <button 
                          key={`sub-${lang}`}
                          onClick={() => setSubLang(lang)}
                          className={`px-2.5 py-1.5 rounded-md transition duration-150 border text-xs ${subLang === lang ? 'bg-rose-500/20 text-rose-300 border-rose-500/30 font-medium' : 'bg-neutral-900 text-neutral-400 border-transparent hover:text-white hover:bg-neutral-800'}`}
                        >
                          {lang}
                        </button>
                    ))}
                    
                    {/* Map all matching languages */}
                    {allLanguages
                      .filter(lang => lang !== "Off" && lang.toLowerCase().includes(subSearchQuery.toLowerCase()))
                      .map((lang) => (
                        <button 
                          key={`sub-${lang}`}
                          onClick={() => setSubLang(lang)}
                          className={`px-2.5 py-1.5 rounded-md transition duration-150 border text-xs ${subLang === lang ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30 font-medium' : 'bg-neutral-900 text-neutral-400 border-transparent hover:text-white hover:bg-neutral-800'}`}
                        >
                          {lang}
                        </button>
                    ))}
                  </div>

                  {/* Subtitle Fine-Tuning Timing Controls */}
                  {subLang !== "Off" && (
                    <div className="border-t border-neutral-800/60 pt-4 mt-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-neutral-400 flex items-center gap-1.5 font-bold uppercase tracking-wider">
                          <Sliders className="w-3.5 h-3.5 text-indigo-400" />
                          Timing Sync
                        </span>
                        <button 
                          onClick={() => setSubDelay(0)}
                          disabled={subDelay === 0}
                          className={`text-xs px-2 py-0.5 rounded transition ${subDelay === 0 ? "text-neutral-600 cursor-not-allowed bg-transparent" : "text-neutral-400 hover:text-white bg-neutral-850 hover:bg-neutral-800 border border-neutral-800"}`}
                        >
                          <RotateCcw className="w-2.5 h-2.5 inline mr-1" /> Reset
                        </button>
                      </div>

                      <div className="bg-neutral-950/60 p-3 rounded-xl border border-neutral-850 flex items-center justify-between gap-4">
                        <button 
                          onClick={() => setSubDelay(d => Math.max(-5, d - 0.5))}
                          className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 hover:text-white transition text-neutral-400 active:scale-90"
                          title="Shift subtitles 0.5s ahead (appears earlier)"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>

                        <div className="text-center">
                          <span className="text-xs font-mono font-bold text-white block">
                            {subDelay === 0 ? "Synced (0.0s)" : subDelay > 0 ? `+${subDelay.toFixed(1)}s Delay` : `${subDelay.toFixed(1)}s Ahead`}
                          </span>
                          <span className="text-[10px] text-neutral-500">Fine-tune in ±0.5s intervals</span>
                        </div>

                        <button 
                          onClick={() => setSubDelay(d => Math.min(5, d + 0.5))}
                          className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 hover:text-white transition text-neutral-400 active:scale-90"
                          title="Delay subtitles 0.5s (appears later)"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-neutral-900 rounded-lg p-5 border border-neutral-800">
                 <div className="flex flex-col gap-4">
                    <button 
                      onClick={handleDownload}
                      disabled={isDownloaded}
                      className={`flex items-center justify-center gap-2 p-3 rounded font-medium transition ${
                        isDownloaded
                          ? 'bg-green-500/10 text-green-500 border border-green-500/20' 
                          : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                      }`}
                    >
                      {isDownloaded ? (
                        <><CheckCircle2 className="w-5 h-5" /> In Download Queue</>
                      ) : downloading ? (
                        `Downloading... ${downloadProgress}%`
                      ) : (
                        <><Download className="w-5 h-5" /> Download for Offline</>
                      )}
                    </button>
                    {downloading && downloadProgress < 100 && !isDownloaded && (
                      <div className="w-full bg-neutral-800 rounded-full h-1.5 mb-2 overflow-hidden">
                        <div className="bg-indigo-500 h-1.5 rounded-full transition-all duration-300" style={{ width: `${downloadProgress}%` }}></div>
                      </div>
                    )}
                 </div>
              </div>
            </div>
          </div>

        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
