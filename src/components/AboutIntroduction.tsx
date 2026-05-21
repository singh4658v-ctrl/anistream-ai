import React from "react";
import { Sparkles } from "lucide-react";
import { motion } from "motion/react";

export function AboutIntroduction() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="relative rounded-3xl overflow-hidden border border-neutral-900 bg-neutral-950/60 p-6 sm:p-8 backdrop-blur-xl shadow-2xl"
      >
        {/* Subtle decorative absolute highlights */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-cyan-500/5 to-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row gap-8 items-center justify-between">
          <div className="space-y-4 max-w-3xl">
            {/* Elegant header decoration */}
            <div className="flex items-center gap-2">
              <span className="h-px w-8 bg-indigo-500" />
              <span className="text-[10px] font-mono tracking-widest text-indigo-400 font-black uppercase flex items-center gap-1">
                <Sparkles className="w-3 h-3 animate-spin" />
                Latest Discovery
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-black text-white leading-tight">
              An absolute source of both classic and latest anime series
            </h1>

            {/* Streamlined copy */}
            <p className="text-sm text-neutral-300 leading-relaxed font-normal">
              Stream newly released episodes and old classics in high fidelity. This platform is optimized for seamless, ad-free watching with a clean interface and fast navigation.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
