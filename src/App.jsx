import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, X, RotateCw, Feather, Music, Pause, Play } from 'lucide-react';
import { DARKROOM_CONFIG, PHOTOS } from './data/darkroomData';
import { soundEngine } from './utils/soundEngine';
import EntryThreshold from './components/EntryThreshold';
import Clothesline from './components/Clothesline';
import DarkroomTray from './components/DarkroomTray';
import PolaroidCard from './components/PolaroidCard';
import StudioFinale from './components/StudioFinale';

export default function App() {
  const [hasEntered, setHasEntered] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hungIds, setHungIds] = useState([]);
  const [studioLit, setStudioLit] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  // Song audio state (preloaded on Enter, played directly on Studio Lamp ON click)
  const songAudioRef = useRef(null);
  const fadeTimerRef = useRef(null);
  const [songAvailable, setSongAvailable] = useState(true);
  const [songPlaying, setSongPlaying] = useState(false);
  const [songVolume, setSongVolume] = useState(0.65);
  const [songMuted, setSongMuted] = useState(false);

  // Lightbox state for re-viewing any hung Polaroid + its Unspoken Note
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [modalFlipped, setModalFlipped] = useState(false);

  useEffect(() => {
    const unsub = soundEngine.subscribe(({ muted }) => setIsMuted(muted));

    // Attempt immediate background playback on mount (browsers that allow it will start right away;
    // otherwise Enter the Darkroom / first tap will start it cleanly).
    const audio = songAudioRef.current;
    if (audio && songAvailable) {
      audio.volume = 0;
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          setSongPlaying(true);
          fadeInSong(songMuted ? 0 : songVolume);
        }).catch(() => {
          // Expected on strict autoplay browsers until "Enter the Darkroom" is clicked
        });
      }
    }

    return () => {
      unsub();
      clearInterval(fadeTimerRef.current);
      soundEngine.stopVinylCrackle();
    };
  }, []);

  useEffect(() => {
    if (songAudioRef.current) {
      songAudioRef.current.volume = songMuted ? 0 : songVolume;
    }
  }, [songVolume, songMuted]);

  const fadeInSong = (targetVol) => {
    clearInterval(fadeTimerRef.current);
    let currentVol = songAudioRef.current ? songAudioRef.current.volume : 0;
    fadeTimerRef.current = setInterval(() => {
      currentVol = Math.min(targetVol, currentVol + 0.04);
      if (songAudioRef.current) {
        songAudioRef.current.volume = currentVol;
      }
      if (currentVol >= targetVol) {
        clearInterval(fadeTimerRef.current);
      }
    }, 120);
  };

  const startSongFromGesture = () => {
    const audio = songAudioRef.current;
    if (!audio || !songAvailable) return;
    if (!audio.paused) return;

    audio.volume = 0;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          setSongPlaying(true);
          fadeInSong(songMuted ? 0 : songVolume);
        })
        .catch((err) => {
          console.error('Tu Keh De Toh playback failed:', err?.message || err, err);
          setSongPlaying(false);
        });
    }
  };

  const handleEnterDarkroom = () => {
    soundEngine.unlock();
    startSongFromGesture();
    setHasEntered(true);
  };

  const handleToggleMute = () => {
    const nextMuted = soundEngine.toggleMute();
    setIsMuted(nextMuted);
  };

  const handleHangCurrent = () => {
    const currentPhoto = PHOTOS[currentIndex];
    if (!currentPhoto) return;

    setHungIds((prev) =>
      prev.includes(currentPhoto.id) ? prev : [...prev, currentPhoto.id]
    );
    setCurrentIndex((prev) => prev + 1);
  };

  const handleTurnOnLights = () => {
    soundEngine.unlock();
    soundEngine.playClunk();
    setStudioLit(true);
    startSongFromGesture();
  };

  const handleTogglePlaySong = () => {
    const audio = songAudioRef.current;
    if (!audio || !songAvailable) return;
    if (audio.paused) {
      audio.volume = songMuted ? 0 : songVolume;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => setSongPlaying(true))
          .catch((err) => {
            console.error('Tu Keh De Toh playback failed:', err?.message || err, err);
            setSongPlaying(false);
          });
      }
    } else {
      audio.pause();
      setSongPlaying(false);
    }
  };

  const handleOpenModal = (photo) => {
    soundEngine.unlock();
    setSelectedPhoto(photo);
    setModalFlipped(false);
  };

  const handleCloseModal = () => {
    setSelectedPhoto(null);
    setModalFlipped(false);
  };

  const allHung = hungIds.length >= PHOTOS.length;
  const activePhoto = PHOTOS[currentIndex];

  return (
    <div
      className="relative min-h-screen w-full overflow-x-hidden transition-colors duration-1000 ease-in-out flex flex-col"
      style={{
        backgroundColor: studioLit ? '#16100c' : '#0a0506',
        color: studioLit ? '#fef3c7' : '#fee2e2',
      }}
      onPointerDown={() => soundEngine.unlock()}
    >
      {/* Overhead Safelight / Studio Candlelight Glow */}
      <div
        className="pointer-events-none fixed inset-0 transition-opacity duration-1000"
        style={{
          background: studioLit
            ? 'radial-gradient(ellipse 75% 48% at 50% -6%, rgba(245, 158, 11, 0.28), rgba(217, 119, 6, 0.08) 45%, transparent 78%)'
            : 'radial-gradient(ellipse 70% 45% at 50% -8%, rgba(239, 68, 68, 0.28), rgba(185, 28, 28, 0.1) 45%, transparent 78%)',
        }}
      />

      {/* Analog Film Grain Overlay */}
      <div className="pointer-events-none fixed inset-0 z-40 film-grain opacity-35 mix-blend-overlay" />

      {/* Top Header Bar */}
      <header className="relative z-20 w-full max-w-5xl mx-auto px-4 pt-3 sm:pt-4 flex items-center justify-between gap-2">
        <div className="flex flex-col text-left">
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full transition-colors duration-700 ${
                studioLit
                  ? 'bg-amber-400 shadow-[0_0_10px_#f59e0b]'
                  : 'bg-red-500 shadow-[0_0_10px_#ef4444]'
              }`}
            />
            <h1 className="font-mono-tech text-xs sm:text-sm tracking-[0.22em] font-medium uppercase">
              {DARKROOM_CONFIG.appTitle}
            </h1>
          </div>
          <p
            className={`font-mono-tech text-[9px] sm:text-[10px] tracking-[0.16em] uppercase mt-0.5 transition-colors duration-700 ${
              studioLit ? 'text-amber-300/65' : 'text-red-300/55'
            }`}
          >
            {studioLit
              ? 'STUDIO LAMP ON • WARM CANDLELIGHT • FULL COLOR'
              : DARKROOM_CONFIG.sessionLabel}
          </p>
        </div>

        {/* Header Audio Controls (Background Song + Foley) */}
        <div className="flex items-center gap-2">
          {songAvailable && (
            <button
              type="button"
              onClick={handleTogglePlaySong}
              aria-label={songPlaying ? 'Pause background song' : 'Play background song'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-mono-tech text-[10px] tracking-wider uppercase transition-colors cursor-pointer ${
                studioLit
                  ? 'bg-amber-950/50 border-amber-500/30 text-amber-200 hover:bg-amber-900/50'
                  : 'bg-red-950/50 border-red-800/40 text-red-200/80 hover:bg-red-900/50'
              }`}
            >
              <Music className="w-3 h-3" />
              {songPlaying ? (
                <Pause className="w-3 h-3" />
              ) : (
                <Play className="w-3 h-3" />
              )}
              <span className="hidden sm:inline">
                {songPlaying ? 'Song ON' : 'Play Song'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={isMuted ? 'Unmute darkroom audio' : 'Mute darkroom audio'}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-mono-tech text-[10px] tracking-wider uppercase transition-colors cursor-pointer ${
              studioLit
                ? 'bg-amber-950/50 border-amber-500/30 text-amber-200 hover:bg-amber-900/50'
                : 'bg-red-950/50 border-red-800/40 text-red-200/80 hover:bg-red-900/50'
            }`}
          >
            {isMuted ? (
              <>
                <VolumeX className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Foley Off</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Foley ON</span>
              </>
            )}
          </button>
        </div>
      </header>

      <AnimatePresence mode="wait">
        {!hasEntered ? (
          <EntryThreshold key="entry" onEnter={handleEnterDarkroom} />
        ) : (
          <motion.div
            key="workbench"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7 }}
            className="flex-1 flex flex-col"
          >
            {/* Overhead Drying Clothesline */}
            <div className="relative z-20 mt-1">
              <Clothesline
                photos={PHOTOS}
                hungIds={hungIds}
                studioLit={studioLit}
                onSelectPhoto={handleOpenModal}
              />
            </div>

            {/* Main Interactive Stage */}
            <main className="relative z-20 flex-1 flex flex-col items-center justify-center py-2 sm:py-4">
              {!allHung && activePhoto ? (
                <DarkroomTray
                  photo={activePhoto}
                  frameIndex={currentIndex}
                  totalFrames={PHOTOS.length}
                  completionThreshold={DARKROOM_CONFIG.completionThreshold}
                  onHang={handleHangCurrent}
                />
              ) : (
                <StudioFinale
                  studioLit={studioLit}
                  onTurnOnLights={handleTurnOnLights}
                  songAvailable={songAvailable}
                  songPlaying={songPlaying}
                  songVolume={songVolume}
                  songMuted={songMuted}
                  onTogglePlaySong={handleTogglePlaySong}
                  onChangeVolume={(val) => {
                    setSongMuted(false);
                    setSongVolume(val);
                  }}
                  onToggleSongMute={() => setSongMuted((m) => !m)}
                />
              )}
            </main>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Preloaded Background Song Element */}
      <audio
        ref={songAudioRef}
        src={DARKROOM_CONFIG.song.src}
        loop
        preload="auto"
        onError={(e) => {
          console.error('Tu Keh De Toh audio failed to load:', DARKROOM_CONFIG.song.src, e);
          setSongAvailable(false);
          setSongPlaying(false);
        }}
        onEnded={() => setSongPlaying(false)}
      />

      {/* Lightbox Modal for Reviewing Hung Polaroids + Unspoken Note */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseModal}
            className="fixed inset-0 z-50 bg-black/82 backdrop-blur-sm flex flex-col items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.9, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex flex-col items-center my-auto max-w-sm w-full"
            >
              <button
                type="button"
                onClick={handleCloseModal}
                aria-label="Close photo"
                className="self-end mb-2.5 p-2 rounded-full bg-stone-900/90 border border-stone-700 text-stone-200 hover:bg-stone-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <PolaroidCard
                photo={selectedPhoto}
                isFlipped={modalFlipped}
                onFlip={() => setModalFlipped((f) => !f)}
                studioLit={studioLit}
                className="w-[270px] h-[334px] sm:w-[320px] sm:h-[396px]"
              />

              <button
                type="button"
                onClick={() => setModalFlipped((f) => !f)}
                className="mt-3.5 inline-flex items-center gap-1.5 font-mono-tech text-xs tracking-wider uppercase text-stone-300 hover:text-white cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
                {modalFlipped ? 'Show Front' : 'Flip to Read Note'}
              </button>

              {/* Extra Handwritten Margin Note ("Unspoken Note" Seal) */}
              {selectedPhoto.quietThought && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className={`mt-4 w-full rounded-xl px-4 py-3.5 border text-center ${
                    studioLit
                      ? 'bg-[#1f160f]/90 border-amber-500/25'
                      : 'bg-[#16080b]/90 border-red-800/35'
                  }`}
                >
                  <div className="inline-flex items-center gap-1.5 mb-1">
                    <Feather
                      className={`w-3 h-3 ${
                        studioLit ? 'text-amber-400/80' : 'text-red-400/80'
                      }`}
                    />
                    <span
                      className={`font-mono-tech text-[9px] tracking-[0.22em] uppercase ${
                        studioLit ? 'text-amber-300/75' : 'text-red-300/75'
                      }`}
                    >
                      UNSPOKEN NOTE
                    </span>
                  </div>
                  <p
                    className={`font-handwriting text-xl sm:text-2xl leading-snug ${
                      studioLit ? 'text-amber-100/95' : 'text-red-100/90'
                    }`}
                  >
                    “{selectedPhoto.quietThought}”
                  </p>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
