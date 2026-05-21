import React, { useEffect, useRef, useState, useMemo } from "react";
import { Sliders, RefreshCw, Layers, Sparkles, Image, Settings, Eye, EyeOff, Layout, Palette, Check, HelpCircle, Upload, Play, SlidersHorizontal, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { allGenres } from "../data";

export interface WallpaperConfig {
  mode: "theme-sync" | "genre-sync" | "manual";
  activeEffect: "sakura" | "neon-rain" | "starfield" | "embers" | "cyber-grid" | "none";
  intensity: number; // Particle count multiplying scale
  speed: number; // Physics movement multiplier
  blur: number; // backdrop blur px
  opacity: number; // backdrop image/effect opacity (0 to 1)
  bgImageUrl: string; // empty means use base theme ambient backdrop
  genreMaps: Record<string, "sakura" | "neon-rain" | "starfield" | "embers" | "cyber-grid">;
}

const defaultGenreMaps: Record<string, "sakura" | "neon-rain" | "starfield" | "embers" | "cyber-grid"> = {
  Action: "embers",
  "Sci-Fi": "cyber-grid",
  Fantasy: "starfield",
  Adventure: "starfield",
  Drama: "neon-rain",
  Romance: "sakura",
  "Slice of Life": "sakura",
  Mystery: "neon-rain",
  Cyberpunk: "cyber-grid",
  "Martial Arts": "embers",
  Historical: "sakura",
  Samurai: "embers",
  Mecha: "cyber-grid"
};

const defaultWallpaperConfig: WallpaperConfig = {
  mode: "genre-sync", // Default: dynamic genre-specific animation
  activeEffect: "cyber-grid",
  intensity: 100, // percentage (e.g., 100% standard)
  speed: 1.0,
  blur: 0,
  opacity: 0.45,
  bgImageUrl: "", // use base solid color gradient from themes
  genreMaps: { ...defaultGenreMaps }
};

interface DynamicWallpaperProps {
  currentTheme: string;
  selectedGenre: string;
  // Let the parent access the current config if needed (or we sync it inside localstorage)
  onConfigChange?: (config: WallpaperConfig) => void;
}

export function DynamicWallpaper({ currentTheme, selectedGenre }: DynamicWallpaperProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [showHelper, setShowHelper] = useState(false);

  // Load from localStorage or default
  const [config, setConfig] = useState<WallpaperConfig>(() => {
    try {
      const saved = localStorage.getItem("anistream_wallpaper_v2");
      if (saved) {
        const parsed = JSON.parse(saved);
        // Ensure standard genres always mapped
        const mergedGenreMaps = { ...defaultGenreMaps, ...parsed.genreMaps };
        return { ...defaultWallpaperConfig, ...parsed, genreMaps: mergedGenreMaps };
      }
    } catch (e) {
      console.warn("Failed to retrieve custom wallpapers, reverting to defaults:", e);
    }
    return { ...defaultWallpaperConfig };
  });

  const [imageUrlInput, setImageUrlInput] = useState(config.bgImageUrl);

  // Persist config
  useEffect(() => {
    localStorage.setItem("anistream_wallpaper_v2", JSON.stringify(config));
  }, [config]);

  // Determine active visual wallpaper preset based on active sync rules
  const activeEffectName = useMemo(() => {
    if (config.mode === "manual") {
      return config.activeEffect;
    }
    if (config.mode === "theme-sync") {
      // Themes mapping to specific wallpapers
      if (currentTheme === "sakura") return "sakura";
      if (currentTheme === "cyber-neon") return "cyber-grid";
      if (currentTheme === "cinema") return "neon-rain";
      if (currentTheme === "ultra-blue") return "cyber-grid";
      if (currentTheme === "demon-dark") return "embers";
      if (currentTheme === "galaxy") return "starfield";
      return "none";
    }
    if (config.mode === "genre-sync") {
      if (selectedGenre === "All" || !selectedGenre) {
        // Fallback to activeTheme design if no specific genre filtered
        if (currentTheme === "sakura") return "sakura";
        if (currentTheme === "cyber-neon") return "cyber-grid";
        if (currentTheme === "cinema") return "neon-rain";
        if (currentTheme === "ultra-blue") return "cyber-grid";
        if (currentTheme === "demon-dark") return "embers";
        if (currentTheme === "galaxy") return "starfield";
        return "cyber-grid";
      }
      return config.genreMaps[selectedGenre] || "none";
    }
    return "none";
  }, [config.mode, config.activeEffect, config.genreMaps, currentTheme, selectedGenre]);

  // Define some high-quality preset background artwork links
  const landscapePresets = [
    { name: "Neo Tokyo Lights", href: "https://images.unsplash.com/photo-1540959733332-eab4deceeaf7?q=80&w=1200" },
    { name: "Cyber Sunset Station", href: "https://images.unsplash.com/photo-1515621061946-eff1c2a352bd?q=80&w=1200" },
    { name: "Traditional Mount Fuji Shrine", href: "https://images.unsplash.com/photo-1528164344705-47542687000d?q=80&w=1200" },
    { name: "Sci-Fi Space Nebula", href: "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?q=80&w=1200" },
    { name: "Deep Kyoto Garden", href: "https://images.unsplash.com/photo-1493976040374-85c8e12f000e?q=80&w=1200" }
  ];

  // Canvas Anim Loops Engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Particle Classes corresponding to the selected design
    interface Particle {
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      color: string;
      opacity: number;
      angle?: number;
      spinSpeed?: number;
      pulseRate?: number;
      pulseVal?: number;
    }

    let particles: Particle[] = [];

    const hexToRgb = (hex: string): string => {
      const sanitized = hex.replace("#", "");
      const r = parseInt(sanitized.substring(0, 2), 16);
      const g = parseInt(sanitized.substring(2, 4), 16);
      const b = parseInt(sanitized.substring(4, 6), 16);
      return `${r}, ${g}, ${b}`;
    };

    // Get color specs matching active CSS variables as closely as possible
    const getThemeColors = () => {
      const rootStyle = getComputedStyle(document.documentElement);
      const primary = rootStyle.getPropertyValue("--accent").trim() || "#00D9FF";
      const secondary = rootStyle.getPropertyValue("--accent-secondary").trim() || "#9D4EDD";
      const glow = rootStyle.getPropertyValue("--accent-glow").trim() || "#FF4D9D";
      return { primary, secondary, glow };
    };

    // Initialize Particles array based on active style specs
    const initParticles = () => {
      particles = [];
      const colors = getThemeColors();
      const densityMultiplier = config.intensity / 100;
      let targetCount = 0;

      if (activeEffectName === "sakura") {
        targetCount = Math.floor(45 * densityMultiplier);
        for (let i = 0; i < targetCount; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height - height,
            size: Math.random() * 8 + 4,
            speedX: Math.random() * 1.5 - 0.5,
            speedY: Math.random() * 1.5 + 1.0,
            angle: Math.random() * 360,
            spinSpeed: Math.random() * 2 - 1,
            color: Math.random() > 0.3 ? "#FFB7C5" : "#FF8FAB",
            opacity: Math.random() * 0.5 + 0.3
          });
        }
      } else if (activeEffectName === "neon-rain") {
        targetCount = Math.floor(65 * densityMultiplier);
        for (let i = 0; i < targetCount; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            size: Math.random() * 25 + 10, // length of tail
            speedX: 0,
            speedY: Math.random() * 4 + 4,
            color: i % 2 === 0 ? colors.primary : colors.secondary,
            opacity: Math.random() * 0.4 + 0.1
          });
        }
      } else if (activeEffectName === "starfield") {
        targetCount = Math.floor(120 * densityMultiplier);
        for (let i = 0; i < targetCount; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            size: Math.random() * 2.5 + 0.5,
            speedX: (Math.random() * 0.1 - 0.05),
            speedY: (Math.random() * 0.1 - 0.05),
            color: "#FFFFFF",
            opacity: Math.random() * 0.7 + 0.3,
            pulseRate: Math.random() * 0.02 + 0.005,
            pulseVal: Math.random() * Math.PI
          });
        }
      } else if (activeEffectName === "embers") {
        targetCount = Math.floor(80 * densityMultiplier);
        for (let i = 0; i < targetCount; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height + height / 2,
            size: Math.random() * 5 + 1.5,
            speedX: Math.random() * 1.2 - 0.6,
            speedY: -(Math.random() * 1.5 + 0.8),
            color: Math.random() > 0.4 ? "#F97316" : "#B91C1C",
            opacity: Math.random() * 0.8 + 0.2,
            pulseRate: Math.random() * 0.04 + 0.02,
            pulseVal: Math.random() * Math.PI
          });
        }
      }
    };

    initParticles();

    // Resize Handler
    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initParticles();
    };
    window.addEventListener("resize", handleResize);

    // Render loop helper
    let stepCount = 0;
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const tSpeed = config.speed;

      if (activeEffectName === "none") {
        animId = requestAnimationFrame(draw);
        return;
      }

      const colors = getThemeColors();

      // Cyber Grid dynamic projection backdrop
      if (activeEffectName === "cyber-grid") {
        stepCount += 1 * tSpeed;
        ctx.strokeStyle = `rgba(${hexToRgb(colors.primary)}, 0.06)`;
        ctx.lineWidth = 1;

        // Draw 3D-angled perspective grids
        const gridSpacingCoord = 60;
        const gridOffset = stepCount % gridSpacingCoord;

        // Horizonal lines
        for (let y = gridOffset; y < height; y += gridSpacingCoord) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }

        // Vertical radiating vectors
        const centerV = width / 2;
        for (let x = -width; x < width * 2; x += 120) {
          ctx.beginPath();
          ctx.moveTo(x + (stepCount % 120), 0);
          ctx.lineTo(x + (stepCount % 120) * 1.5, height);
          ctx.stroke();
        }

        // Ambient cyber scanning wave
        const waveY = (stepCount * 1.2) % (Math.max(1, height) * 1.5);
        if (isFinite(waveY)) {
          const grad = ctx.createLinearGradient(0, waveY - 150, 0, waveY);
          grad.addColorStop(0, "rgba(0,0,0,0)");
          grad.addColorStop(0.5, `rgba(${hexToRgb(colors.primary)}, 0.05)`);
          grad.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, waveY - 150, width, 150);
        }
      }

      // Draw active particles
      particles.forEach((p) => {
        if (!isFinite(p.x) || !isFinite(p.y)) return;

        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity;

        if (activeEffectName === "sakura") {
          // Draw a real petal shape instead of circle
          ctx.save();
          ctx.translate(p.x, p.y);
          if (p.angle !== undefined && p.spinSpeed !== undefined) {
            p.angle += p.spinSpeed * tSpeed;
            ctx.rotate((p.angle * Math.PI) / 180);
          }
          ctx.beginPath();
          // Sakura leaf custom curve shape
          ctx.ellipse(0, 0, p.size, p.size / 1.6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // Physics movement
          p.x += p.speedX * tSpeed;
          p.y += p.speedY * tSpeed;

          // Re-insert if leaves go out of boundary
          if (p.y > height + 20 || p.x > width + 20 || p.x < -20) {
            p.y = -20;
            p.x = Math.random() * width;
          }
        } 
        else if (activeEffectName === "neon-rain") {
          // Code/pillar drop drawing
          const gradientEndY = p.y + p.size;
          if (isFinite(p.x) && isFinite(p.y) && isFinite(gradientEndY)) {
            const gradient = ctx.createLinearGradient(p.x, p.y, p.x, gradientEndY);
            gradient.addColorStop(0, "rgba(0,0,0,0)");
            gradient.addColorStop(0.8, p.color);
            gradient.addColorStop(1, "#FFFFFF"); // highlighting bright tip
            
            ctx.fillStyle = gradient;
            ctx.fillRect(p.x, p.y, 1.5, p.size);
          }

          // Physics drop movement
          p.y += p.speedY * tSpeed;

          if (p.y > height) {
            p.y = -p.size - 20;
            p.x = Math.random() * width;
          }
        }
        else if (activeEffectName === "starfield") {
          // Twinkle effect values
          if (p.pulseVal !== undefined && p.pulseRate !== undefined) {
            p.pulseVal += p.pulseRate * tSpeed;
            ctx.globalAlpha = Math.max(0.1, p.opacity * Math.abs(Math.sin(p.pulseVal)));
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();

          // slow float movement
          p.x += p.speedX * tSpeed;
          p.y += p.speedY * tSpeed;

          // Boundaries boundary warp
          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;
        }
        else if (activeEffectName === "embers") {
          // Ember rising physics
          if (p.pulseVal !== undefined && p.pulseRate !== undefined) {
            p.pulseVal += p.pulseRate * tSpeed;
            p.x += Math.sin(p.pulseVal) * 0.3 * tSpeed;
            ctx.globalAlpha = Math.max(0.2, p.opacity * (0.5 + Math.abs(Math.cos(p.pulseVal)) * 0.5));
          }

          ctx.beginPath();
          // Custom spark core glow shape
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();

          p.y += p.speedY * tSpeed;

          if (p.y < -10) {
            p.y = height + Math.random() * 50;
            p.x = Math.random() * width;
          }
        }
      });

      ctx.globalAlpha = 1.0;
      animId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, [activeEffectName, config.intensity, config.speed, config.opacity, currentTheme]);

  const handlePresetSelect = (url: string) => {
    setImageUrlInput(url);
    setConfig((prev) => ({ ...prev, bgImageUrl: url }));
  };

  const clearArtwork = () => {
    setImageUrlInput("");
    setConfig((prev) => ({ ...prev, bgImageUrl: "" }));
  };

  const handleModeChange = (mode: WallpaperConfig["mode"]) => {
    setConfig((prev) => ({ ...prev, mode }));
  };

  const handlePresetChange = (preset: WallpaperConfig["activeEffect"]) => {
    setConfig((prev) => ({ ...prev, activeEffect: preset, mode: "manual" }));
  };

  const updateGenreMapping = (genre: string, effect: "sakura" | "neon-rain" | "starfield" | "embers" | "cyber-grid") => {
    setConfig((prev) => ({
      ...prev,
      genreMaps: {
        ...prev.genreMaps,
        [genre]: effect
      }
    }));
  };

  const resetAllSettings = () => {
    setConfig({ ...defaultWallpaperConfig });
    setImageUrlInput("");
  };

  return (
    <>
      {/* Absolute Backdrop Layer: Custom image and Canvas matrix */}
      <div 
        className="fixed inset-0 pointer-events-none z-[2] transition-all duration-1000 select-none overflow-hidden"
        style={{
          opacity: config.opacity,
          filter: `blur(${config.blur}px)`
        }}
      >
        {/* Custom Wallpaper image layer if provided */}
        {config.bgImageUrl && (
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-700"
            style={{ backgroundImage: `url(${config.bgImageUrl})` }}
          />
        )}

        {/* Dynamic HTML5 Canvas particles loop */}
        <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full object-cover" />
      </div>

      {/* Elegant Floating Control system on the bottom right screen */}
      <div className="fixed bottom-24 right-5 z-[45] flex flex-col items-end">
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.93 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.93 }}
              transition={{ type: "spring", damping: 20 }}
              className="mb-3 w-80 sm:w-[410px] bg-neutral-950/95 border border-purple-500/30 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.85)] backdrop-blur-md p-5 text-left text-neutral-200 text-xs flex flex-col max-h-[500px] overflow-y-auto no-scrollbar scroll-smooth"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-neutral-800/80 mb-4">
                <div className="flex items-center gap-1.5 text-purple-400">
                  <Palette className="w-4 h-4" />
                  <span className="text-[11px] font-black uppercase tracking-widest text-white">Dynamic Wallpaper Matrix</span>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={resetAllSettings} 
                    className="p-1 text-neutral-500 hover:text-white transition-colors" 
                    title="Reset to Factory Options"
                  >
                    <RefreshCw className="w-3.5 h-3.5 animate-spin-hover" />
                  </button>
                  <button 
                    onClick={() => setShowHelper(!showHelper)} 
                    className={`p-1 transition-colors ${showHelper ? "text-purple-400" : "text-neutral-500 hover:text-white"}`}
                    title="Show Explanations"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {showHelper && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-purple-950/20 border border-purple-500/20 p-3 rounded-xl mb-4 text-[10px] text-purple-200 leading-relaxed"
                >
                  <p className="font-bold mb-1">How it works:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li><strong className="text-white">Auto Genre Sync</strong>: Shifting genres on the catalog will change background animations synchronously (e.g. Action gets Embers, Sci-Fi gets Cyber Grid).</li>
                    <li><strong className="text-white">Auto Theme Sync</strong>: Matches visual animations to the active Premium theme in the sidebar.</li>
                    <li><strong className="text-white">Manual Override</strong>: Choose your preferred animated preset background independent of search matrices.</li>
                  </ul>
                </motion.div>
              )}

              {/* Syncing Engine Switcher */}
              <div className="mb-4">
                <div className="text-[10px] uppercase font-bold text-neutral-400 mb-2 tracking-wider flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-purple-400" />
                  Sync Mode
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: "genre-sync", label: "Genre Sync", desc: "Interactive" },
                    { id: "theme-sync", label: "Theme Sync", desc: "Premium" },
                    { id: "manual", label: "Manual Grid", desc: "Lock Design" }
                  ].map((m) => {
                    const active = config.mode === m.id;
                    return (
                      <button
                        key={m.id}
                        onClick={() => handleModeChange(m.id as any)}
                        className={`flex flex-col items-center justify-center p-2 rounded-xl border text-center cursor-pointer transition ${
                          active 
                            ? "bg-purple-500/20 text-purple-300 border-purple-500/50 shadow-[0_0_10px_rgba(168,85,247,0.15)]" 
                            : "bg-neutral-900/60 text-neutral-400 border-neutral-800 hover:bg-neutral-900 hover:text-neutral-200"
                        }`}
                      >
                        <span className="font-bold text-[10px]">{m.label}</span>
                        <span className="text-[8px] opacity-70 scale-90 mt-0.5">{m.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Animation Preset Controls */}
              {config.mode === "manual" && (
                <div className="mb-4">
                  <div className="text-[10px] uppercase font-bold text-neutral-400 mb-2 tracking-wider">
                    Animated Presets
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 text-center font-mono">
                    {[
                      { id: "sakura", label: "Sakura Drift" },
                      { id: "cyber-grid", label: "Cyber Grid" },
                      { id: "starfield", label: "Constellation" },
                      { id: "embers", label: "Demon Embers" },
                      { id: "neon-rain", label: "Digital Rain" },
                      { id: "none", label: "Clean None" }
                    ].map((p) => {
                      const active = config.activeEffect === p.id && config.mode === "manual";
                      return (
                        <button
                          key={p.id}
                          onClick={() => handlePresetChange(p.id as any)}
                          className={`p-1.5 rounded-lg border text-[9px] cursor-pointer transition truncate ${
                            active
                              ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/50"
                              : "bg-neutral-900/40 text-neutral-400 border-neutral-900 hover:bg-neutral-900/80"
                          }`}
                          title={p.label}
                        >
                          {p.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Advanced Mapping table (Map individual genres to animation effects!) */}
              {config.mode === "genre-sync" && (
                <div className="mb-4 bg-neutral-950 p-3 rounded-xl border border-neutral-900">
                  <div className="text-[10px] uppercase font-bold text-neutral-300 mb-2 tracking-wider flex items-center justify-between">
                    <span>Genre Backdrops Matrix</span>
                    <span className="text-[8px] text-green-400 animate-pulse font-normal lowercase">Live Dynamic Link Enabled</span>
                  </div>
                  <div className="max-h-[160px] overflow-y-auto pr-1 space-y-1.5 text-[10px] scroll-thin scroll-smooth">
                    {allGenres.map((g) => {
                      const effect = config.genreMaps[g] || "cyber-grid";
                      return (
                        <div key={g} className="flex items-center justify-between py-1 border-b border-neutral-900/50">
                          <span className="font-bold text-neutral-400">{g}</span>
                          <select
                            value={effect}
                            onChange={(e) => updateGenreMapping(g, e.target.value as any)}
                            className="bg-neutral-900 border border-neutral-800 text-neutral-300 rounded px-1.5 py-0.5 text-[9px] focus:outline-none focus:border-purple-500 cursor-pointer"
                          >
                            <option value="sakura">Sakura Drift</option>
                            <option value="cyber-grid">Cyber Grid</option>
                            <option value="starfield">Constellation</option>
                            <option value="embers">Flame Embers</option>
                            <option value="neon-rain">Digital Rain</option>
                          </select>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Custom High-Res Artwork Illustration Wallpapers Section */}
              <div className="mb-4">
                <div className="text-[10px] uppercase font-bold text-neutral-400 mb-2 tracking-wider flex items-center gap-1">
                  <Image className="w-3.5 h-3.5 text-purple-400" />
                  Illustration Backdrops
                </div>
                
                {/* Horizontal scroll of high-res artwork presets */}
                <div className="flex gap-2 overflow-x-auto pb-2 mb-2 scroll-thin">
                  {landscapePresets.map((p) => {
                    const isSelected = config.bgImageUrl === p.href;
                    return (
                      <button
                        key={p.name}
                        onClick={() => handlePresetSelect(p.href)}
                        className={`flex-shrink-0 w-24 h-14 rounded-lg relative overflow-hidden border transition cursor-pointer group ${
                          isSelected ? "border-purple-400" : "border-neutral-800 hover:border-neutral-600"
                        }`}
                        title={p.name}
                      >
                        <img 
                          referrerPolicy="no-referrer"
                          src={p.href} 
                          alt={p.name} 
                          className="w-full h-full object-cover group-hover:scale-110 transition duration-500 no-drag" 
                        />
                        <div className="absolute inset-0 bg-black/40 flex items-end p-1">
                          <span className="text-[7.5px] text-white/90 truncate w-full font-bold">{p.name}</span>
                        </div>
                        {isSelected && (
                          <div className="absolute top-1 right-1 bg-purple-500 rounded-full p-0.5">
                            <Check className="w-2 h-2 text-white" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    placeholder="Paste custom Unsplash/direct Image URL..."
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    className="flex-1 bg-neutral-900 border border-neutral-850 rounded px-2.5 py-1.5 text-[9.5px] placeholder-neutral-600 focus:outline-none focus:border-purple-500 text-white"
                  />
                  <button
                    onClick={() => handlePresetSelect(imageUrlInput)}
                    className="bg-purple-600/30 text-purple-300 border border-purple-500/30 px-2.5 py-1.5 rounded hover:bg-purple-600 hover:text-white transition flex items-center gap-1 cursor-pointer"
                    title="Load Input Artwork"
                  >
                    <Upload className="w-3 h-3" />
                  </button>
                  {config.bgImageUrl && (
                    <button
                      onClick={clearArtwork}
                      className="bg-rose-950/40 text-rose-300 border border-rose-900/30 p-1.5 rounded hover:bg-rose-600 hover:text-white transition cursor-pointer"
                      title="Clear Artwork Layer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Custom Sliders for Spacers/Speeds */}
              <div className="space-y-2.5 pt-3 border-t border-neutral-900">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-neutral-400">Atmosphere Opacity:</span>
                  <span className="font-mono text-purple-300 font-bold">{Math.round(config.opacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="0.8"
                  step="0.05"
                  value={config.opacity}
                  onChange={(e) => setConfig((prev) => ({ ...prev, opacity: parseFloat(e.target.value) }))}
                  className="w-full accent-purple-500 bg-neutral-900 h-1 rounded-lg cursor-pointer"
                />

                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-neutral-400">Space Physics Speed:</span>
                  <span className="font-mono text-purple-300 font-bold">{config.speed.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="3"
                  step="0.1"
                  value={config.speed}
                  onChange={(e) => setConfig((prev) => ({ ...prev, speed: parseFloat(e.target.value) }))}
                  className="w-full accent-purple-500 bg-neutral-900 h-1 rounded-lg cursor-pointer"
                />

                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-neutral-400 font-mono">Backdrop Art Blur:</span>
                  <span className="font-mono text-purple-300 font-bold">{config.blur}px</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="12"
                  step="1"
                  value={config.blur}
                  onChange={(e) => setConfig((prev) => ({ ...prev, blur: parseInt(e.target.value) }))}
                  className="w-full accent-purple-500 bg-neutral-900 h-1 rounded-lg cursor-pointer"
                />
              </div>

              <div className="mt-4 pt-2.5 border-t border-neutral-900 text-center">
                <span className="text-[8px] font-mono text-neutral-600 uppercase tracking-widest">
                  Active Effect Projection: {activeEffectName}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Toggle Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`p-3.5 rounded-full border shadow-[0_4px_15px_rgba(0,0,0,0.5)] transition-all duration-300 flex items-center justify-center cursor-pointer select-none active:scale-95 ${
            isOpen
              ? "bg-purple-500 border-purple-400 text-black shadow-[0_0_20px_var(--accent)]"
              : "bg-neutral-900/90 border-neutral-800 text-purple-400 hover:text-purple-300 hover:border-purple-500/50 hover:shadow-[0_0_15px_rgba(168,85,247,0.3)]"
          }`}
          title="Wallpaper System Console"
        >
          <SlidersHorizontal className="w-5 h-5" />
        </button>
      </div>
    </>
  );
}
