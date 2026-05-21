// Web Audio API dynamic synthesize engine for premium theme sound effects
// Completely client-side synthesized - zero external audio asset load dependencies!

let audioCtx: AudioContext | null = null;

const getAudioContext = (): AudioContext | null => {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    // Try both standard and webkit names
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  // Try to resume if suspended (due to browser autoplay protection)
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch((err) => console.debug("Failed to resume playback audio:", err));
  }
  return audioCtx;
};

// High quality dynamic synthesized sounds tuned for themes
export const playThemeSound = (themeId: string, intensity: "hover" | "click" | "complete" = "click") => {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    // Build the synth patch
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);

    const now = ctx.currentTime;

    if (themeId === "cyber-neon") {
      // High-pitch sci-fi cyber sound
      if (intensity === "hover") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(1400, now + 0.12);
        gainNode.gain.setValueAtTime(0.012, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
      } else {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(1900, now + 0.2);
        gainNode.gain.setValueAtTime(0.06, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
      }
    } 
    else if (themeId === "cinema") {
      // Low organic warm focus click
      if (intensity === "hover") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(120, now);
        gainNode.gain.setValueAtTime(0.04, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
      } else {
        // Deep cinema sub impact click
        osc.type = "sine";
        osc.frequency.setValueAtTime(90, now);
        osc.frequency.linearRampToValueAtTime(50, now + 0.18);
        gainNode.gain.setValueAtTime(0.18, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
      }
    } 
    else if (themeId === "sakura") {
      // Koto style crisp timber string chime
      if (intensity === "hover") {
        osc.type = "sine";
        // crystalline wooden resonate tone
        osc.frequency.setValueAtTime(987.77, now); // B5 note
        gainNode.gain.setValueAtTime(0.02, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
      } else {
        // Two harmonic chiming tones
        osc.type = "sine";
        osc.frequency.setValueAtTime(880, now); // A5 note
        osc.frequency.exponentialRampToValueAtTime(1174.66, now + 0.25); // D6 note
        gainNode.gain.setValueAtTime(0.05, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(1200, now);
        filter.Q.setValueAtTime(5, now);

        osc.start(now);
        osc.stop(now + 0.3);
      }
    } 
    else if (themeId === "ultra-blue") {
      // Charge sci-fi sweep down pulse
      if (intensity === "hover") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(1200, now);
        osc.frequency.exponentialRampToValueAtTime(600, now + 0.1);
        gainNode.gain.setValueAtTime(0.02, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
      } else {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(1600, now);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.28);
        gainNode.gain.setValueAtTime(0.04, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(900, now);
        
        osc.start(now);
        osc.stop(now + 0.3);
      }
    } 
    else if (themeId === "demon-dark") {
      // Fiery high-resonance dark swell
      if (intensity === "hover") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(180, now);
        gainNode.gain.setValueAtTime(0.03, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
      } else {
        osc.type = "sawtooth";
        // dramatic heavy burst sound
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.25);
        gainNode.gain.setValueAtTime(0.08, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

        filter.type = "lowpass";
        filter.frequency.setValueAtTime(400, now);
        filter.Q.setValueAtTime(8, now);

        osc.start(now);
        osc.stop(now + 0.3);
      }
    } 
    else if (themeId === "galaxy") {
      // Glimmer star dust crystal resonance sweep
      if (intensity === "hover") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(1500, now);
        gainNode.gain.setValueAtTime(0.015, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
      } else {
        osc.type = "sine";
        osc.frequency.setValueAtTime(1200, now);
        osc.frequency.linearRampToValueAtTime(2100, now + 0.35);
        gainNode.gain.setValueAtTime(0.04, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

        filter.type = "peaking";
        filter.frequency.setValueAtTime(1800, now);
        filter.Q.setValueAtTime(3, now);

        osc.start(now);
        osc.stop(now + 0.4);
      }
    }
  } catch (err) {
    // Graceful catch for browsers blocking Web Audio
    console.debug("Web Audio synthesis is blocked or unsupported:", err);
  }
};

// Decentralized high-performance helper callbacks
export const playHoverSoundLocal = () => {
  const soundEnabled = localStorage.getItem("anistream_sounds") !== "false";
  if (!soundEnabled) return;
  const activeTheme = localStorage.getItem("anistream_theme") || "cyber-neon";
  playThemeSound(activeTheme, "hover");
};

export const playClickSoundLocal = () => {
  const soundEnabled = localStorage.getItem("anistream_sounds") !== "false";
  if (!soundEnabled) return;
  const activeTheme = localStorage.getItem("anistream_theme") || "cyber-neon";
  playThemeSound(activeTheme, "click");
};
