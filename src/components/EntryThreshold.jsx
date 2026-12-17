import { motion } from 'framer-motion';
import { DoorOpen } from 'lucide-react';
import { DARKROOM_CONFIG } from '../data/darkroomData';

/**
 * Quiet emotional entry threshold ("Before You Step Inside").
 * Unlocks Web Audio safely on tap and fades into the darkroom workbench.
 */
export default function EntryThreshold({ onEnter }) {
  const { entryScreen } = DARKROOM_CONFIG;

  return (
    <motion.div
      key="entry-threshold"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.8, ease: 'easeInOut' }}
      className="relative z-30 flex-1 flex flex-col items-center justify-center px-6 py-12 text-center select-none"
    >
      {/* Soft glowing crimson safelight bulb */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.9 }}
        className="mb-8 flex flex-col items-center"
      >
        <div className="w-[1px] h-10 bg-gradient-to-b from-transparent to-red-500/40" />
        <div className="w-5 h-5 rounded-full bg-red-500/90 shadow-[0_0_45px_14px_rgba(239,68,68,0.45)] border border-red-300/50" />
        <span className="mt-4 font-mono-tech text-[10px] tracking-[0.26em] uppercase text-red-300/55">
          {entryScreen.subLabel}
        </span>
      </motion.div>

      {/* Curtain / Door Frame */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45, duration: 0.9 }}
        className="max-w-lg w-full rounded-2xl border border-red-900/35 bg-[#110608]/80 backdrop-blur-sm px-6 py-10 sm:px-10 sm:py-12 shadow-[0_30px_90px_rgba(0,0,0,0.85)]"
      >
        <p className="font-mono-tech text-[10px] tracking-[0.24em] text-red-400/65 uppercase mb-5">
          BEFORE YOU STEP INSIDE
        </p>

        <blockquote className="font-serif-editorial italic text-2xl sm:text-3xl leading-relaxed text-red-50/95 mb-9">
          “{entryScreen.openingNote}”
        </blockquote>

        <motion.button
          type="button"
          onClick={onEnter}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-red-800/90 to-rose-800/90 hover:from-red-700 hover:to-rose-700 text-red-50 font-mono-tech text-xs tracking-[0.18em] uppercase border border-red-400/35 shadow-[0_0_32px_rgba(185,28,28,0.45)] cursor-pointer transition-colors"
        >
          <DoorOpen className="w-4 h-4" />
          {entryScreen.buttonText}
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
