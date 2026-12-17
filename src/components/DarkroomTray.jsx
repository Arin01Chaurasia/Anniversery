import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ArrowUpFromLine, RotateCw } from 'lucide-react';
import PolaroidCard from './PolaroidCard';
import { soundEngine } from '../utils/soundEngine';

const GRID_SIZE = 20;
const CANVAS_RES = 320;

export default function DarkroomTray({
  photo,
  frameIndex,
  totalFrames,
  completionThreshold = 86,
  onHang,
}) {
  const canvasRef = useRef(null);
  const visitedCellsRef = useRef(new Set());
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef(null);
  const lastMoveTimeRef = useRef(0);
  const lastRippleTimeRef = useRef(0);

  const [progress, setProgress] = useState(0);
  const [isDeveloped, setIsDeveloped] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showFlash, setShowFlash] = useState(false);
  const [isHanging, setIsHanging] = useState(false);
  const [ripples, setRipples] = useState([]);

  // Initialize / reset canvas mask whenever the active photo changes
  useEffect(() => {
    visitedCellsRef.current = new Set();
    isDrawingRef.current = false;
    lastPointRef.current = null;
    setProgress(0);
    setIsDeveloped(false);
    setIsFlipped(false);
    setShowFlash(false);
    setIsHanging(false);
    setRipples([]);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'source-over';
    // Darkroom unexposed paper / chemical bath veil
    const grad = ctx.createLinearGradient(0, 0, CANVAS_RES, CANVAS_RES);
    grad.addColorStop(0, 'rgba(34, 12, 16, 0.96)');
    grad.addColorStop(0.5, 'rgba(22, 8, 11, 0.95)');
    grad.addColorStop(1, 'rgba(38, 13, 17, 0.96)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS_RES, CANVAS_RES);

    // Subtle chemical speckles
    for (let i = 0; i < 180; i++) {
      const x = Math.random() * CANVAS_RES;
      const y = Math.random() * CANVAS_RES;
      const r = Math.random() * 1.4;
      ctx.fillStyle = `rgba(239, 68, 68, ${Math.random() * 0.08})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Faint instructional watermark on the submerged paper
    ctx.fillStyle = 'rgba(248, 113, 113, 0.28)';
    ctx.font = '500 12px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('RUB TO DEVELOP', CANVAS_RES / 2, CANVAS_RES / 2 - 4);
    ctx.font = '400 10px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(248, 113, 113, 0.18)';
    ctx.fillText(`FRAME ${photo.frameNumber}`, CANVAS_RES / 2, CANVAS_RES / 2 + 16);
  }, [photo]);

  const completeDevelopment = useCallback(() => {
    setProgress(100);
    setIsDeveloped(true);
    setShowFlash(true);
    soundEngine.stopSlosh();
    soundEngine.playShutter();
    setTimeout(() => setShowFlash(false), 380);
  }, []);

  const markCellsAround = useCallback(
    (x, y) => {
      const cellSize = CANVAS_RES / GRID_SIZE;
      const cx = Math.floor(x / cellSize);
      const cy = Math.floor(y / cellSize);

      // Brush covers a 3x3 neighborhood in grid coordinates
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE) {
            visitedCellsRef.current.add(`${nx},${ny}`);
          }
        }
      }

      const pct = Math.min(
        100,
        Math.round((visitedCellsRef.current.size / (GRID_SIZE * GRID_SIZE)) * 100)
      );
      setProgress(pct);

      if (pct >= completionThreshold) {
        completeDevelopment();
      }
    },
    [completionThreshold, completeDevelopment]
  );

  const spawnRipple = useCallback((clientX, clientY, rect) => {
    const now = performance.now();
    if (now - lastRippleTimeRef.current < 130) return;
    lastRippleTimeRef.current = now;

    const id = `${now}-${Math.random()}`;
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    setRipples((prev) => [...prev.slice(-5), { id, x, y }]);
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 750);
  }, []);

  const eraseAt = useCallback(
    (clientX, clientY) => {
      if (isDeveloped) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const rect = canvas.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * CANVAS_RES;
      const y = ((clientY - rect.top) / rect.height) * CANVAS_RES;

      const now = performance.now();
      const prev = lastPointRef.current || { x, y };
      const dist = Math.hypot(x - prev.x, y - prev.y);
      const dt = Math.max(8, now - (lastMoveTimeRef.current || now - 16));
      const speed = Math.min(1, dist / dt / 1.4);

      soundEngine.playSlosh(speed);
      spawnRipple(clientX, clientY, rect);

      ctx.globalCompositeOperation = 'destination-out';
      const steps = Math.max(1, Math.ceil(dist / 8));
      const brushRadius = 26;

      for (let i = 0; i <= steps; i++) {
        const ix = prev.x + ((x - prev.x) * i) / steps;
        const iy = prev.y + ((y - prev.y) * i) / steps;

        const radGrad = ctx.createRadialGradient(ix, iy, 2, ix, iy, brushRadius);
        radGrad.addColorStop(0, 'rgba(0,0,0,0.85)');
        radGrad.addColorStop(0.55, 'rgba(0,0,0,0.45)');
        radGrad.addColorStop(1, 'rgba(0,0,0,0)');

        ctx.fillStyle = radGrad;
        ctx.beginPath();
        ctx.arc(ix, iy, brushRadius, 0, Math.PI * 2);
        ctx.fill();

        markCellsAround(ix, iy);
      }

      lastPointRef.current = { x, y };
      lastMoveTimeRef.current = now;
    },
    [isDeveloped, markCellsAround, spawnRipple]
  );

  const handlePointerDown = (e) => {
    soundEngine.unlock();
    if (isDeveloped) return;
    isDrawingRef.current = true;
    lastPointRef.current = null;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    eraseAt(e.clientX, e.clientY);
  };

  const handlePointerMove = (e) => {
    if (!isDrawingRef.current || isDeveloped) return;
    eraseAt(e.clientX, e.clientY);
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    lastPointRef.current = null;
    soundEngine.stopSlosh();
  };

  const handleFlip = () => {
    soundEngine.unlock();
    if (!isDeveloped || isHanging) return;
    setIsFlipped((prev) => !prev);
  };

  const handleHangClick = () => {
    soundEngine.unlock();
    if (isHanging) return;
    setIsHanging(true);
    setTimeout(() => {
      onHang?.();
    }, 420);
  };

  const isLastFrame = frameIndex === totalFrames - 1;

  return (
    <div className="relative flex flex-col items-center w-full max-w-md mx-auto px-3 select-none">
      {/* Progress & Tray Telemetry */}
      <div className="w-full max-w-[330px] flex items-center justify-between mb-2.5 px-1">
        <span className="font-mono-tech text-[11px] tracking-[0.16em] uppercase text-red-300/80">
          {isDeveloped ? 'FIXED • READY' : `DEVELOPING: ${progress}%`}
        </span>
        <span className="font-mono-tech text-[11px] tracking-[0.14em] text-red-400/60">
          {frameIndex + 1} / {totalFrames}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="w-full max-w-[330px] h-1 bg-red-950/70 rounded-full overflow-hidden mb-4 border border-red-900/30">
        <motion.div
          className="h-full bg-gradient-to-r from-red-700 via-red-500 to-rose-400"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.15 }}
        />
      </div>

      {/* Dark Resin Chemical Developer Tray */}
      <div className="relative p-4 sm:p-5 rounded-xl bg-gradient-to-b from-[#1a0b0e] to-[#0d0507] border border-red-900/40 shadow-[0_28px_70px_rgba(0,0,0,0.85),inset_0_2px_10px_rgba(255,255,255,0.04)]">
        {/* Tray inner rim */}
        <div className="relative p-3 sm:p-4 rounded-lg bg-[#090405] border border-red-950/80 shadow-[inset_0_10px_30px_rgba(0,0,0,0.95)] overflow-hidden">
          {/* Shimmering Developer Liquid Surface */}
          <div
            className="pointer-events-none absolute -inset-6 animate-bath-shimmer"
            style={{
              background:
                'radial-gradient(circle at 35% 30%, rgba(220, 38, 38, 0.16), transparent 55%), radial-gradient(circle at 70% 70%, rgba(185, 28, 28, 0.12), transparent 50%)',
            }}
          />

          {/* Polaroid Inside Tray */}
          <AnimatePresence mode="wait">
            {!isHanging && (
              <motion.div
                key={photo.id}
                initial={{ y: 24, opacity: 0, scale: 0.94 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ y: -220, opacity: 0, scale: 0.45, rotate: -4 }}
                transition={{ type: 'spring', stiffness: 200, damping: 22 }}
                className="relative z-10"
              >
                {!isDeveloped ? (
                  /* SUBMERGED DEVELOPING POLAROID */
                  <div className="w-[264px] sm:w-[300px] bg-[#e6d5d5] p-3 pb-5 sm:p-3.5 sm:pb-6 rounded-[4px] shadow-[0_12px_32px_rgba(0,0,0,0.75)]">
                    <div className="relative w-full aspect-square bg-[#140709] overflow-hidden rounded-[2px]">
                      {/* Underlying Photo (gradually fades from faint ghosting to clarity) */}
                      <img
                        src={photo.src}
                        alt={photo.title}
                        draggable={false}
                        className="w-full h-full object-contain transition-opacity duration-200"
                        style={{
                          opacity: 0.14 + (progress / 100) * 0.86,
                          filter:
                            'grayscale(0.75) sepia(0.45) hue-rotate(-38deg) saturate(1.6) contrast(1.08) brightness(0.86)',
                        }}
                      />

                      {/* Interactive HTML5 Canvas Mask */}
                      <canvas
                        ref={canvasRef}
                        width={CANVAS_RES}
                        height={CANVAS_RES}
                        onPointerDown={handlePointerDown}
                        onPointerMove={handlePointerMove}
                        onPointerUp={handlePointerUp}
                        onPointerCancel={handlePointerUp}
                        onPointerLeave={handlePointerUp}
                        style={{ touchAction: 'none' }}
                        className="absolute inset-0 w-full h-full touch-none cursor-crosshair"
                      />

                      {/* Liquid Ripple Rings */}
                      {ripples.map((r) => (
                        <motion.span
                          key={r.id}
                          initial={{ scale: 0.2, opacity: 0.65 }}
                          animate={{ scale: 2.2, opacity: 0 }}
                          transition={{ duration: 0.7, ease: 'easeOut' }}
                          className="pointer-events-none absolute w-12 h-12 -ml-6 -mt-6 rounded-full border border-red-400/50"
                          style={{ left: r.x, top: r.y }}
                        />
                      ))}
                    </div>

                    {/* Blank Polaroid Bottom Margin */}
                    <div className="pt-3 px-1 flex items-center justify-between">
                      <span className="font-handwriting text-xl text-stone-700/70">
                        {progress > 35 ? photo.title : 'Developing...'}
                      </span>
                      <span className="font-mono-tech text-[9px] text-stone-500">
                        {photo.frameNumber}
                      </span>
                    </div>
                  </div>
                ) : (
                  /* DEVELOPED 3D-FLIPPABLE POLAROID */
                  <PolaroidCard
                    photo={photo}
                    isFlipped={isFlipped}
                    onFlip={handleFlip}
                    studioLit={false}
                    className="w-[264px] h-[328px] sm:w-[300px] sm:h-[372px]"
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Camera Shutter Flash Overlay */}
          <AnimatePresence>
            {showFlash && (
              <motion.div
                initial={{ opacity: 0.85 }}
                animate={{ opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="pointer-events-none absolute inset-0 z-30 bg-rose-100"
              />
            )}
          </AnimatePresence>
        </div>

        {/* Tray Corner Drain / Spec Label */}
        <div className="mt-2.5 flex items-center justify-between px-1">
          <span className="font-mono-tech text-[9px] tracking-[0.2em] text-red-400/40 uppercase">
            PATERSON • 8x10 TRAY
          </span>
          <span className="font-mono-tech text-[9px] tracking-[0.15em] text-red-400/40 uppercase">
            {isDeveloped ? 'STOP BATH OK' : 'AGITATE GENTLY'}
          </span>
        </div>
      </div>

      {/* Action Prompts Below Tray */}
      <div className="mt-5 min-h-[76px] flex flex-col items-center justify-start gap-3">
        {!isDeveloped ? (
          <p className="font-mono-tech text-xs text-red-200/65 text-center max-w-xs leading-relaxed">
            Move your finger or mouse across the submerged paper to wash developer over the frame.
          </p>
        ) : (
          <>
            <button
              type="button"
              onClick={handleFlip}
              className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-red-200/80 hover:text-red-100 transition-colors cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" />
              {isFlipped ? 'Tap Photo to See Front' : 'Flip Photo to Read Note'}
            </button>

            <motion.button
              type="button"
              initial={{ y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleHangClick}
              disabled={isHanging}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-red-700 to-rose-700 hover:from-red-600 hover:to-rose-600 text-stone-50 font-mono-tech text-xs tracking-wider uppercase shadow-[0_8px_28px_rgba(185,28,28,0.45)] border border-red-400/30 cursor-pointer disabled:opacity-60"
            >
              {isLastFrame ? (
                <>
                  <Sparkles className="w-4 h-4" />
                  Hang Final Frame on Line
                </>
              ) : (
                <>
                  <ArrowUpFromLine className="w-4 h-4" />
                  Hang on Line &amp; Next Frame
                </>
              )}
            </motion.button>
          </>
        )}
      </div>
    </div>
  );
}
