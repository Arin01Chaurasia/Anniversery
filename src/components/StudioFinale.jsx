import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LampFloor,
  Heart,
  Download,
  Music,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import { DARKROOM_CONFIG, PHOTOS } from '../data/darkroomData';
import { soundEngine } from '../utils/soundEngine';

const CANDLE_COUNT = 7;

function computeDuration(startIso) {
  const start = new Date(startIso).getTime();
  const now = Date.now();
  const diffMs = Math.max(0, now - start);

  const totalMinutes = Math.floor(diffMs / 60000);
  const totalHours = Math.floor(totalMinutes / 60);
  const totalDays = Math.floor(totalHours / 24);

  const years = Math.floor(totalDays / 365.25);
  const days = Math.floor(totalDays - years * 365.25);
  const hours = totalHours % 24;
  const minutes = totalMinutes % 60;

  return { years, days, hours, minutes };
}

function downloadKeepsakeCard() {
  const { anniversaryLetter, anniversaryDateLabel } = DARKROOM_CONFIG;
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 800;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const bg = ctx.createLinearGradient(0, 0, 1200, 800);
  bg.addColorStop(0, '#faf3e6');
  bg.addColorStop(1, '#efe2cc');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1200, 800);

  const glow = ctx.createRadialGradient(600, 140, 20, 600, 140, 520);
  glow.addColorStop(0, 'rgba(245, 158, 11, 0.16)');
  glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1200, 800);

  ctx.strokeStyle = 'rgba(146, 64, 14, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, 1104, 704);
  ctx.strokeStyle = 'rgba(146, 64, 14, 0.16)';
  ctx.lineWidth = 1;
  ctx.strokeRect(60, 60, 1080, 680);

  ctx.fillStyle = '#78563a';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(anniversaryDateLabel, 600, 150);

  ctx.fillStyle = '#292018';
  ctx.font = '600 52px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(anniversaryLetter.heading, 600, 280);

  ctx.strokeStyle = 'rgba(180, 83, 9, 0.35)';
  ctx.beginPath();
  ctx.moveTo(460, 335);
  ctx.lineTo(740, 335);
  ctx.stroke();

  ctx.fillStyle = '#7f1d1d';
  ctx.font = 'italic 40px "Caveat", Georgia, serif';
  ctx.fillText(`“${anniversaryLetter.signOff}”`, 600, 440);

  ctx.fillStyle = '#574636';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText(`— ${anniversaryLetter.signature.toUpperCase()}`, 600, 540);

  ctx.fillStyle = 'rgba(120, 86, 58, 0.65)';
  ctx.font = '400 14px "JetBrains Mono", monospace';
  ctx.fillText('THE DARKROOM • HAPPY 7TH ANNIVERSARY', 600, 680);

  const link = document.createElement('a');
  link.download = 'happy-7th-anniversary-keepsake.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function CakeCandle({ index, isLit, onBlow }) {
  return (
    <button
      type="button"
      onClick={() => onBlow(index)}
      aria-label={isLit ? `Blow out candle ${index + 1}` : `Candle ${index + 1} blown out`}
      className="group relative flex flex-col items-center focus:outline-none cursor-pointer px-0.5"
    >
      {/* Flame or Smoke Wisp */}
      <div className="relative h-9 w-6 flex items-end justify-center">
        <AnimatePresence mode="wait">
          {isLit ? (
            <motion.div
              key="flame"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.2, opacity: 0, y: -8 }}
              transition={{ duration: 0.28 }}
              className="relative flex items-center justify-center"
            >
              <motion.div
                animate={{
                  scale: [1, 1.18, 0.96, 1.1, 1],
                  opacity: [0.55, 0.8, 0.5, 0.75, 0.55],
                }}
                transition={{ repeat: Infinity, duration: 1.9 + index * 0.2, ease: 'easeInOut' }}
                className="absolute -inset-2.5 rounded-full bg-amber-400/40 blur-md pointer-events-none"
              />
              <motion.div
                animate={{
                  scaleY: [1, 1.14, 0.93, 1.07, 1],
                  rotate: [-2.5, 2.5, -1.5, 2, -2.5],
                }}
                transition={{ repeat: Infinity, duration: 1.4 + index * 0.15, ease: 'easeInOut' }}
                className="w-3 h-5 rounded-full bg-gradient-to-t from-amber-600 via-amber-400 to-yellow-100 shadow-[0_0_14px_rgba(251,191,36,0.95)]"
                style={{ borderRadius: '50% 50% 50% 50% / 65% 65% 35% 35%' }}
              />
              <div
                className="absolute bottom-0.5 w-1.5 h-2 rounded-full bg-amber-50/95"
                style={{ borderRadius: '50% 50% 50% 50% / 65% 65% 35% 35%' }}
              />
            </motion.div>
          ) : (
            <motion.div
              key="smoke"
              initial={{ opacity: 0.65, y: 0, scale: 0.7 }}
              animate={{ opacity: 0, y: -18, scale: 1.5 }}
              transition={{ duration: 1.1, ease: 'easeOut' }}
              className="w-2 h-4 rounded-full bg-stone-300/35 blur-[2px] pointer-events-none"
            />
          )}
        </AnimatePresence>
      </div>

      {/* Wick */}
      <div className="w-[2px] h-1.5 bg-stone-800 rounded-full" />

      {/* Striped Anniversary Candle */}
      <div
        className={`w-2.5 sm:w-3 h-10 sm:h-12 rounded-t-[2px] border transition-opacity duration-500 ${
          isLit
            ? 'bg-gradient-to-b from-rose-200 via-amber-100 to-rose-300 border-amber-200/60 shadow-[0_0_10px_rgba(245,158,11,0.3)]'
            : 'bg-gradient-to-b from-stone-300 to-stone-400 border-stone-500/30 opacity-75'
        }`}
      />
    </button>
  );
}

const EMBER_PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${8 + ((i * 53) % 84)}%`,
  delay: (i % 6) * 0.14,
  duration: 2.6 + (i % 4) * 0.5,
  drift: (i % 2 === 0 ? 1 : -1) * (12 + (i % 5) * 6),
  size: 4 + (i % 4) * 2,
}));

export default function StudioFinale({
  studioLit,
  onTurnOnLights,
  songAvailable,
  songPlaying,
  songVolume,
  songMuted,
  onTogglePlaySong,
  onChangeVolume,
  onToggleSongMute,
}) {
  const { anniversaryLetter, relationshipStartDate, song } = DARKROOM_CONFIG;
  const [duration, setDuration] = useState(() =>
    computeDuration(relationshipStartDate)
  );

  // Cake candles (all 7 lit initially)
  const [litCandles, setLitCandles] = useState(() =>
    Array.from({ length: CANDLE_COUNT }, (_, i) => i)
  );

  useEffect(() => {
    if (!studioLit) return;
    const timer = setInterval(() => {
      setDuration(computeDuration(relationshipStartDate));
    }, 15000);
    return () => clearInterval(timer);
  }, [studioLit, relationshipStartDate]);

  const handleBlowCandle = (idx) => {
    soundEngine.unlock();
    if (!litCandles.includes(idx)) return;
    const next = litCandles.filter((c) => c !== idx);
    setLitCandles(next);
    soundEngine.playBlowCandle(next.length === 0);
  };

  const handleBlowAll = () => {
    soundEngine.unlock();
    if (litCandles.length === 0) return;
    setLitCandles([]);
    soundEngine.playBlowCandle(true);
  };

  const handleRelightCandles = () => {
    soundEngine.unlock();
    setLitCandles(Array.from({ length: CANDLE_COUNT }, (_, i) => i));
  };

  const allBlownOut = litCandles.length === 0;

  if (!studioLit) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md mx-auto px-4 py-8 flex flex-col items-center text-center"
      >
        <div className="relative p-6 sm:p-8 rounded-2xl bg-[#140709]/90 border border-red-900/50 shadow-[0_25px_60px_rgba(0,0,0,0.85)]">
          <p className="font-mono-tech text-[11px] tracking-[0.2em] text-red-400/75 uppercase mb-3">
            ALL {PHOTOS.length} FRAMES DEVELOPED &amp; HUNG
          </p>
          <h2 className="font-serif-editorial text-2xl sm:text-3xl text-red-50 mb-3">
            Ready to see them in true color?
          </h2>
          <p className="text-sm text-red-200/70 leading-relaxed mb-7">
            Every memory is hanging on the line. Pull the brass chain below to switch off the crimson safelight and step into our warm studio.
          </p>

          <div className="flex flex-col items-center">
            <div className="w-[2px] h-8 bg-gradient-to-b from-amber-500/40 to-amber-300/90" />
            <motion.button
              type="button"
              onClick={onTurnOnLights}
              whileHover={{ scale: 1.04, y: 2 }}
              whileTap={{ scale: 0.96, y: 6 }}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 text-stone-950 font-mono-tech text-xs font-medium tracking-wider uppercase shadow-[0_0_35px_rgba(245,158,11,0.5)] hover:shadow-[0_0_50px_rgba(245,158,11,0.75)] transition-shadow cursor-pointer"
            >
              <LampFloor className="w-4 h-4" />
              Turn Off Safelight • Studio Lamp ON
            </motion.button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, ease: 'easeOut' }}
      className="w-full max-w-2xl mx-auto px-3 sm:px-6 pb-16 space-y-9"
    >
      {/* 1. Background Song Player ("Tu Keh De Toh") */}
      <div className="rounded-2xl bg-[#1e150e]/90 border border-amber-500/25 px-4 sm:px-5 py-3.5 shadow-[0_14px_40px_rgba(0,0,0,0.45)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onTogglePlaySong}
            disabled={!songAvailable}
            aria-label={songPlaying ? 'Pause song' : 'Play song'}
            className="w-9 h-9 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-40 transition-colors"
          >
            {songPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 ml-0.5" />
            )}
          </button>
          <div className="text-left min-w-0">
            <div className="flex items-center gap-1.5">
              <Music className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <p className="font-serif-editorial text-lg text-amber-50 truncate">
                {song.title}
              </p>
            </div>
            <p className="font-mono-tech text-[10px] tracking-wider text-amber-300/65 truncate">
              {songAvailable
                ? songPlaying
                  ? 'PLAYING SOFTLY IN THE STUDIO'
                  : 'TAP PLAY TO LISTEN'
                : 'DROP tu-keh-de-toh.mp3 IN public/assets/'}
            </p>
          </div>
        </div>

        {/* Volume Control */}
        <div className="flex items-center gap-2 ml-auto">
          <button
            type="button"
            onClick={onToggleSongMute}
            aria-label={songMuted ? 'Unmute song' : 'Mute song'}
            className="text-amber-300/80 hover:text-amber-100 cursor-pointer p-1"
          >
            {songMuted || songVolume === 0 ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={songMuted ? 0 : songVolume}
            onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
            aria-label="Song volume"
            className="w-20 sm:w-24 accent-amber-400 cursor-pointer"
          />
        </div>
      </div>

      {/* 2. Interactive Anniversary Cake with 7 Flickering Candles */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.8 }}
        className="relative overflow-hidden rounded-2xl bg-[#1e150e]/95 border border-amber-500/30 px-5 py-8 sm:p-10 shadow-[0_26px_70px_rgba(0,0,0,0.65),0_0_60px_rgba(245,158,11,0.12)] text-center"
      >
        {/* Warm Floating Embers / Confetti when all candles are blown out */}
        <AnimatePresence>
          {allBlownOut && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {EMBER_PARTICLES.map((p) => (
                <motion.span
                  key={p.id}
                  initial={{ y: 260, x: 0, opacity: 0, scale: 0.4 }}
                  animate={{
                    y: -120,
                    x: p.drift,
                    opacity: [0, 0.95, 0.8, 0],
                    scale: [0.4, 1.1, 0.8],
                  }}
                  transition={{
                    duration: p.duration,
                    delay: p.delay,
                    repeat: Infinity,
                    ease: 'easeOut',
                  }}
                  className="absolute bottom-0 rounded-full bg-gradient-to-t from-amber-500 to-yellow-200 shadow-[0_0_10px_rgba(251,191,36,0.85)]"
                  style={{
                    left: p.left,
                    width: p.size,
                    height: p.size,
                  }}
                />
              ))}
            </div>
          )}
        </AnimatePresence>

        <p className="font-mono-tech text-[10px] tracking-[0.22em] text-amber-300/80 uppercase mb-2">
          MAKE A WISH • 7 CANDLES FOR 7 YEARS
        </p>
        <h2 className="font-serif-editorial text-2xl sm:text-3xl text-amber-50 mb-6">
          {allBlownOut ? 'Your wish is on its way.' : 'Tap each candle to blow it out'}
        </h2>

        {/* Cake Illustration */}
        <div className="relative mx-auto flex flex-col items-center pt-2 pb-4 select-none">
          {/* Row of 7 Candles */}
          <div className="relative z-20 flex items-end justify-center gap-2.5 sm:gap-3.5 -mb-1">
            {Array.from({ length: CANDLE_COUNT }, (_, idx) => (
              <CakeCandle
                key={idx}
                index={idx}
                isLit={litCandles.includes(idx)}
                onBlow={handleBlowCandle}
              />
            ))}
          </div>

          {/* Top Frosting & Tier 1 */}
          <div className="relative z-10 w-52 sm:w-64 h-14 rounded-t-2xl bg-gradient-to-b from-[#fff5e4] via-[#f4e2c8] to-[#e6cba8] border border-amber-200/60 shadow-inner overflow-hidden">
            {/* Scalloped frosting drip */}
            <div className="flex justify-around">
              {Array.from({ length: 8 }, (_, i) => (
                <div
                  key={i}
                  className="w-6 h-4 rounded-b-full bg-rose-200/55"
                />
              ))}
            </div>
          </div>

          {/* Gold Ribbon */}
          <div className="w-56 sm:w-[268px] h-2 bg-gradient-to-r from-amber-600 via-amber-300 to-amber-600 shadow-sm" />

          {/* Bottom Tier 2 */}
          <div className="w-64 sm:w-76 h-16 rounded-t-lg rounded-b-xl bg-gradient-to-b from-[#f7e7cf] via-[#ebd2b0] to-[#d9b68c] border border-amber-200/50 shadow-lg flex items-center justify-center">
            <span className="font-handwriting text-2xl text-rose-900/80">
              7 Years of Us
            </span>
          </div>

          {/* Cake Pedestal Stand */}
          <div className="w-72 sm:w-84 h-3 rounded-full bg-gradient-to-b from-amber-200/80 to-amber-600/70 shadow-[0_12px_28px_rgba(0,0,0,0.65)]" />
          <div className="w-16 h-4 bg-gradient-to-b from-amber-700/80 to-amber-900/90" />
          <div className="w-32 h-2 rounded-full bg-amber-800/80" />
        </div>

        {/* Wish Message or Blow All Button */}
        <div className="mt-5 min-h-[76px] flex flex-col items-center justify-center">
          <AnimatePresence mode="wait">
            {allBlownOut ? (
              <motion.div
                key="wish-granted"
                initial={{ opacity: 0, scale: 0.94, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="flex flex-col items-center gap-3"
              >
                <p className="font-serif-editorial italic text-2xl sm:text-3xl text-amber-200 drop-shadow-[0_0_20px_rgba(245,158,11,0.45)]">
                  “Happy 7th Anniversary, my love — to forever together.”
                </p>
                <button
                  type="button"
                  onClick={handleRelightCandles}
                  className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] tracking-widest uppercase text-amber-300/65 hover:text-amber-200 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Relight Candles
                </button>
              </motion.div>
            ) : (
              <motion.button
                key="blow-all"
                type="button"
                onClick={handleBlowAll}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-amber-100 font-mono-tech text-[11px] tracking-wider uppercase cursor-pointer transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Blow Out All Candles &amp; Make a Wish ({litCandles.length} lit)
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </motion.section>

      {/* 3. Warm Handwritten Letter Card */}
      <motion.article
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.8 }}
        className="relative rounded-xl polaroid-paper-back text-stone-800 p-6 sm:p-10 shadow-[0_26px_70px_rgba(0,0,0,0.6)] border border-amber-200/50 text-left"
      >
        <div className="flex items-center justify-between border-b border-stone-400/30 pb-3 mb-5">
          <span className="font-mono-tech text-[10px] tracking-[0.22em] text-stone-500 uppercase">
            FOR MY WIFE • STUDIO ARCHIVE
          </span>
          <Heart className="w-4 h-4 text-rose-700/75 fill-rose-700/20" />
        </div>

        <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-stone-900 mb-5">
          {anniversaryLetter.heading}
        </h2>

        <div className="space-y-4 font-serif-editorial text-lg sm:text-xl leading-relaxed text-stone-700">
          {anniversaryLetter.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        <div className="mt-8 pt-5 border-t border-stone-400/30 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="font-handwriting text-3xl text-rose-900">
              {anniversaryLetter.signOff}
            </p>
            <p className="font-mono-tech text-[11px] tracking-wider text-stone-500 uppercase mt-1">
              — {anniversaryLetter.signature}
            </p>
          </div>

          <div className="sm:text-right bg-stone-800/5 border border-stone-400/25 rounded-lg px-3.5 py-2">
            <span className="block font-mono-tech text-[9px] tracking-[0.18em] text-stone-500 uppercase">
              TIME SIDE BY SIDE
            </span>
            <p className="font-mono-tech text-xs sm:text-[13px] font-medium text-stone-800 mt-0.5 tabular-nums">
              {duration.years}y • {duration.days}d • {duration.hours}h • {duration.minutes}m
            </p>
          </div>
        </div>
      </motion.article>

      {/* 4. Subtle "Keep This Memory" Keepsake Download */}
      <div className="flex flex-col items-center pt-1">
        <button
          type="button"
          onClick={downloadKeepsakeCard}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-500/10 hover:bg-amber-500/20 border border-amber-400/30 text-amber-200/90 font-mono-tech text-[11px] tracking-[0.16em] uppercase transition-colors cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Keep This Memory
        </button>
      </div>
    </motion.div>
  );
}
