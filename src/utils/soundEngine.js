/**
 * Procedural Web Audio Foley Engine (Zero External MP3s)
 * -----------------------------------------------------
 * Synthesizes:
 * 1. Chemical bath water sloshing (filtered brown/pink noise modulated by pointer speed)
 * 2. Mechanical 1/60s camera shutter snap
 * 3. Vintage pull-chain switch clunk + ambient vinyl crackle
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.unlocked = false;

    this.noiseBuffer = null;
    this.sloshGain = null;
    this.sloshFilter = null;
    this.sloshSource = null;
    this.lastSloshTime = 0;

    this.crackleSource = null;
    this.crackleGain = null;
    this.listeners = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    for (const fn of this.listeners) {
      fn({ muted: this.muted, unlocked: this.unlocked });
    }
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  unlock() {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (!this.unlocked) {
      this.unlocked = true;
      // Play a silent 1-sample buffer to unlock iOS/Safari Web Audio
      try {
        const buf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0);
      } catch {
        // Ignore
      }
      this.notify();
    }
    return true;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.sloshGain && this.ctx) {
      this.sloshGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
    }
    if (this.crackleGain && this.ctx) {
      this.crackleGain.gain.setTargetAtTime(this.muted ? 0 : 0.045, this.ctx.currentTime, 0.08);
    }
    this.notify();
  }

  toggleMute() {
    this.unlock();
    this.setMuted(!this.muted);
    return this.muted;
  }

  getNoiseBuffer() {
    const ctx = this.ensureContext();
    if (!ctx) return null;
    if (this.noiseBuffer) return this.noiseBuffer;

    // 3 seconds of warm brown/pink-ish noise
    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.04 * white) / 1.04;
      data[i] = lastOut * 2.8;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  ensureSloshChain() {
    const ctx = this.ensureContext();
    if (!ctx || this.sloshSource) return;

    const buffer = this.getNoiseBuffer();
    if (!buffer) return;

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 340;
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.value = 0;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(0);

    this.sloshSource = src;
    this.sloshFilter = filter;
    this.sloshGain = gain;
  }

  /**
   * Modulates chemical bath sloshing smoothly by pointer speed (0..1+).
   */
  playSlosh(speed = 0.5) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.ensureSloshChain();
    if (!this.sloshGain || !this.sloshFilter) return;

    const now = ctx.currentTime;
    const clamped = Math.min(1, Math.max(0.08, speed));
    const targetFreq = 260 + clamped * 680;
    const targetGain = 0.05 + clamped * 0.14;

    this.sloshFilter.frequency.setTargetAtTime(targetFreq, now, 0.05);
    this.sloshGain.gain.setTargetAtTime(targetGain, now, 0.04);
    this.lastSloshTime = now;

    // Schedule gentle decay if pointer stops
    clearTimeout(this._sloshStopTimer);
    this._sloshStopTimer = setTimeout(() => {
      if (this.sloshGain && this.ctx) {
        this.sloshGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.09);
      }
    }, 90);
  }

  stopSlosh() {
    if (this.sloshGain && this.ctx) {
      this.sloshGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.06);
    }
  }

  /**
   * Crisp mechanical 1/60s camera shutter click (two-curtain snap).
   */
  playShutter() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    const triggerCurtain = (offset, freq, gainPeak) => {
      const len = Math.floor(ctx.sampleRate * 0.025);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.22));
      }

      const src = ctx.createBufferSource();
      src.buffer = buf;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(freq, now + offset);
      bp.Q.value = 1.4;

      const g = ctx.createGain();
      g.gain.setValueAtTime(gainPeak, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.024);

      src.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      src.start(now + offset);
    };

    // 1st curtain + 1/60s (~16.6ms) 2nd curtain
    triggerCurtain(0, 2600, 0.34);
    triggerCurtain(0.017, 1900, 0.28);

    // Subtle mechanical mirror/body thud
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.045);
    oscGain.gain.setValueAtTime(0.18, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  /**
   * Vintage pull-chain / studio light switch clunk.
   */
  playClunk() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Brass chain click
    const osc1 = ctx.createOscillator();
    const g1 = ctx.createGain();
    osc1.type = 'square';
    osc1.frequency.setValueAtTime(920, now);
    osc1.frequency.exponentialRampToValueAtTime(220, now + 0.025);
    g1.gain.setValueAtTime(0.14, now);
    g1.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
    osc1.connect(g1);
    g1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.032);

    // Heavy toggle clunk (~18ms later)
    const osc2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(140, now + 0.018);
    osc2.frequency.exponentialRampToValueAtTime(48, now + 0.11);
    g2.gain.setValueAtTime(0.32, now + 0.018);
    g2.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc2.connect(g2);
    g2.connect(ctx.destination);
    osc2.start(now + 0.018);
    osc2.stop(now + 0.13);
  }

  /**
   * Warm ambient vinyl crackle for the studio finale.
   */
  startVinylCrackle() {
    const ctx = this.ensureContext();
    if (!ctx || this.crackleSource) return;

    const length = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    let hiss = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      hiss = (hiss + 0.06 * white) / 1.06;
      // Sparse vinyl dust pops
      const pop = Math.random() < 0.00055 ? (Math.random() * 2 - 1) * 0.85 : 0;
      data[i] = hiss * 0.25 + pop;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 3400;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 180;

    const gain = ctx.createGain();
    gain.gain.value = this.muted ? 0 : 0.045;

    src.connect(hp);
    hp.connect(lp);
    lp.connect(gain);
    gain.connect(ctx.destination);
    src.start(0);

    this.crackleSource = src;
    this.crackleGain = gain;
  }

  /**
   * Soft pentatonic chime when lighting a future-promise taper candle.
   */
  playCandleChime(index = 0) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0]; // C5 D5 E5 G5 A5
    const baseFreq = scale[index % scale.length];

    const playTone = (freq, peak, duration) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    };

    playTone(baseFreq, 0.11, 1.5);
    playTone(baseFreq * 2, 0.03, 0.9);
  }

  /**
   * Soft breathy whoosh + warm sparkle when blowing out a birthday/anniversary candle.
   */
  playBlowCandle(allBlown = false) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.28);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      ch[i] = (Math.random() * 2 - 1) * env * 0.55;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const lp = ctx.createBiquadFilter();
    lp.type = 'bandpass';
    lp.frequency.setValueAtTime(650, now);
    lp.frequency.exponentialRampToValueAtTime(280, now + 0.26);
    lp.Q.value = 1.1;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.27);

    src.connect(lp);
    lp.connect(g);
    g.connect(ctx.destination);
    src.start(now);

    if (allBlown) {
      // Gentle celebratory chord (C5 + E5 + G5)
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + 0.12 + i * 0.06);
        og.gain.setValueAtTime(0.0001, now + 0.12 + i * 0.06);
        og.gain.linearRampToValueAtTime(0.075, now + 0.18 + i * 0.06);
        og.gain.exponentialRampToValueAtTime(0.0001, now + 1.8 + i * 0.06);
        osc.connect(og);
        og.connect(ctx.destination);
        osc.start(now + 0.12 + i * 0.06);
        osc.stop(now + 1.9 + i * 0.06);
      });
    }
  }

  stopVinylCrackle() {
    if (this.crackleSource) {
      try {
        this.crackleSource.stop();
      } catch {
        // Ignore
      }
      this.crackleSource.disconnect();
      this.crackleSource = null;
      this.crackleGain = null;
    }
  }
}

export const soundEngine = new SoundEngine();
