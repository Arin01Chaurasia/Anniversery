import { motion, AnimatePresence } from 'framer-motion';

function Clothespin({ studioLit }) {
  return (
    <div
      className="relative z-20 mx-auto w-2.5 h-5 sm:w-3 sm:h-6 rounded-[2px] shadow-md border transition-colors duration-1000"
      style={{
        background: studioLit
          ? 'linear-gradient(180deg, #d6a972 0%, #a97843 100%)'
          : 'linear-gradient(180deg, #5c2b2b 0%, #381818 100%)',
        borderColor: studioLit ? 'rgba(120, 75, 30, 0.6)' : 'rgba(239, 68, 68, 0.25)',
      }}
    >
      <div
        className="absolute top-1/2 left-0 right-0 h-[2px] -translate-y-1/2"
        style={{
          backgroundColor: studioLit ? 'rgba(68, 45, 20, 0.6)' : 'rgba(20, 8, 8, 0.8)',
        }}
      />
    </div>
  );
}

export default function Clothesline({
  photos,
  hungIds,
  studioLit,
  onSelectPhoto,
}) {
  const tilts = [-3.5, 2.8, -2.1, 3.4, -2.9, 2.2, -3.1, 2.5, -2.4, 3.0];
  const gridColsClass =
    photos.length <= 6
      ? 'grid-cols-6'
      : photos.length <= 8
        ? 'grid-cols-4 sm:grid-cols-8'
        : 'grid-cols-5 sm:grid-cols-10';

  return (
    <section
      aria-label="Darkroom drying clothesline"
      className="relative w-full max-w-5xl mx-auto pt-2 pb-4 px-2 sm:px-6 select-none"
    >
      <div className="relative min-h-[104px] sm:min-h-[118px]">
        {/* Overhead Wire */}
        <svg
          className="absolute top-2 left-0 w-full h-6 pointer-events-none overflow-visible"
          preserveAspectRatio="none"
          viewBox="0 0 1000 30"
        >
          <path
            d="M 0 4 Q 500 22 1000 4"
            fill="none"
            stroke={studioLit ? 'rgba(245, 158, 11, 0.45)' : 'rgba(239, 68, 68, 0.35)'}
            strokeWidth="2"
            className="transition-colors duration-1000"
          />
        </svg>

        {/* Slots */}
        <div className={`relative z-10 grid ${gridColsClass} gap-x-2 gap-y-3 sm:gap-3 pt-1.5 px-1 sm:px-3`}>
          {photos.map((photo, index) => {
            const isHung = hungIds.includes(photo.id);
            const tilt = tilts[index % tilts.length];
            const mid = (photos.length - 1) / 2;
            const distFromMid = Math.abs(index - mid) / Math.max(1, mid);
            const curveDrop = Math.round((1 - distFromMid * distFromMid) * 7);

            return (
              <div
                key={photo.id}
                className="flex flex-col items-center"
                style={{ transform: `translateY(${curveDrop}px)` }}
              >
                <Clothespin studioLit={studioLit} />

                <AnimatePresence mode="wait">
                  {isHung ? (
                    <motion.button
                      key={`hung-${photo.id}`}
                      type="button"
                      onClick={() => onSelectPhoto(photo)}
                      initial={{ y: 36, opacity: 0, scale: 0.7 }}
                      animate={{
                        y: -4,
                        opacity: 1,
                        scale: 1,
                        rotate: [tilt - 1.1, tilt + 1.1, tilt - 1.1],
                      }}
                      transition={{
                        y: { type: 'spring', stiffness: 220, damping: 20 },
                        opacity: { duration: 0.3 },
                        scale: { type: 'spring', stiffness: 240, damping: 18 },
                        rotate: {
                          repeat: Infinity,
                          duration: 4.5 + index * 0.35,
                          ease: 'easeInOut',
                        },
                      }}
                      whileHover={{ scale: 1.09, y: -2 }}
                      whileTap={{ scale: 0.96 }}
                      title={`View "${photo.title}"`}
                      className="group relative -mt-1 w-14 sm:w-16 md:w-[72px] p-1 pb-2.5 sm:p-1.5 sm:pb-3 rounded-[2px] shadow-[0_10px_22px_rgba(0,0,0,0.65)] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 transition-colors duration-1000"
                      style={{
                        backgroundColor: studioLit ? '#faf6ee' : '#d8c2c2',
                      }}
                    >
                      <div className="w-full aspect-square overflow-hidden bg-stone-950 rounded-[1px]">
                        <img
                          src={photo.src}
                          alt={photo.title}
                          draggable={false}
                          className="w-full h-full object-cover object-top transition-all duration-1000"
                          style={{
                            filter: studioLit
                              ? 'sepia(0.06) contrast(1.04) saturate(1.06)'
                              : 'grayscale(0.75) sepia(0.45) hue-rotate(-38deg) saturate(1.6) contrast(1.08) brightness(0.82)',
                          }}
                        />
                      </div>
                      <span className="block font-mono-tech text-[7px] sm:text-[8px] text-stone-600 mt-1 truncate">
                        {photo.frameNumber}
                      </span>
                    </motion.button>
                  ) : (
                    <motion.div
                      key={`empty-${photo.id}`}
                      initial={{ opacity: 0.5 }}
                      animate={{ opacity: 1 }}
                      className="mt-1 flex flex-col items-center"
                    >
                      <span
                        className={`font-mono-tech text-[8px] sm:text-[9px] tracking-widest transition-colors duration-700 ${
                          studioLit ? 'text-amber-300/35' : 'text-red-400/35'
                        }`}
                      >
                        {photo.frameNumber}
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
