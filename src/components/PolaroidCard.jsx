import { motion } from 'framer-motion';
import { RotateCw } from 'lucide-react';

/**
 * 3D-flippable Polaroid card used both in the lightbox viewer and after tray development.
 */
export default function PolaroidCard({
  photo,
  isFlipped = false,
  onFlip,
  studioLit = false,
  className = '',
  showFlipHint = true,
}) {
  return (
    <div
      className={`perspective-1200 select-none ${className}`}
      onClick={onFlip}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onFlip?.();
        }
      }}
      aria-label={`${photo.title} — ${isFlipped ? 'Showing note, click to see photo' : 'Click to flip and read note'}`}
    >
      <motion.div
        className="relative w-full h-full preserve-3d cursor-pointer"
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 220, damping: 24, mass: 0.9 }}
      >
        {/* FRONT FACE */}
        <div
          className="absolute inset-0 backface-hidden rounded-[4px] p-3 pb-5 sm:p-4 sm:pb-6 flex flex-col justify-between shadow-[0_22px_50px_rgba(0,0,0,0.65)] transition-colors duration-1000"
          style={{
            backgroundColor: studioLit ? '#faf6ee' : '#e8d8d8',
          }}
        >
          {/* Photo Window */}
          <div
            className="relative w-full aspect-square overflow-hidden rounded-[2px] shadow-inner transition-colors duration-1000"
            style={{
              backgroundColor: studioLit ? '#211812' : '#14080a',
            }}
          >
            <img
              src={photo.src}
              alt={photo.title}
              draggable={false}
              className="w-full h-full object-contain transition-all duration-1000"
              style={{
                filter: studioLit
                  ? 'sepia(0.08) contrast(1.03) saturate(1.06)'
                  : 'grayscale(0.75) sepia(0.45) hue-rotate(-38deg) saturate(1.6) contrast(1.08) brightness(0.86)',
              }}
            />
            {/* Subtle glossy reflection */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(125deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0) 42%, rgba(0,0,0,0.12) 100%)',
              }}
            />
          </div>

          {/* Bottom Margin */}
          <div className="pt-3 px-1 flex items-end justify-between gap-2">
            <div className="text-left min-w-0">
              <p className="font-handwriting text-xl sm:text-2xl leading-none text-stone-800 truncate">
                {photo.title}
              </p>
              <p className="font-mono-tech text-[10px] tracking-widest text-stone-500 mt-1">
                {photo.date}
              </p>
            </div>
            {showFlipHint && (
              <span className="inline-flex items-center gap-1 font-mono-tech text-[9px] uppercase tracking-wider text-stone-500 shrink-0">
                <RotateCw className="w-3 h-3" />
                Flip
              </span>
            )}
          </div>
        </div>

        {/* BACK FACE */}
        <div className="absolute inset-0 backface-hidden rotate-y-180 polaroid-paper-back rounded-[4px] p-5 sm:p-6 flex flex-col justify-between shadow-[0_22px_50px_rgba(0,0,0,0.65)] border border-stone-300/60">
          {/* Top stamp header */}
          <div className="flex items-center justify-between border-b border-stone-400/30 pb-2">
            <span className="font-mono-tech text-[10px] tracking-[0.18em] text-stone-500 uppercase">
              FRAME {photo.frameNumber} • {photo.filmStock}
            </span>
            <span className="font-mono-tech text-[10px] tracking-widest text-rose-900/70 border border-rose-900/30 px-1.5 py-0.5 rounded-[2px]">
              {photo.date}
            </span>
          </div>

          {/* Handwritten Note */}
          <div className="my-auto py-3 text-left">
            <p className="font-handwriting text-2xl sm:text-[26px] leading-snug text-stone-800">
              “{photo.note}”
            </p>
            {photo.insideJoke && (
              <p className="font-handwriting text-lg sm:text-xl text-rose-800/85 mt-3 -rotate-1">
                {photo.insideJoke}
              </p>
            )}
          </div>

          {/* Bottom footer */}
          <div className="flex items-center justify-between border-t border-stone-400/30 pt-2">
            <span className="font-mono-tech text-[9px] tracking-widest text-stone-500 uppercase">
              7 YEARS OF US
            </span>
            {showFlipHint && (
              <span className="inline-flex items-center gap-1 font-mono-tech text-[9px] uppercase tracking-wider text-stone-500">
                <RotateCw className="w-3 h-3" />
                Front
              </span>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
