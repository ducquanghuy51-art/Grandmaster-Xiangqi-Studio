/**
 * Web Audio API Procedural Sound Synthesizer for Grandmaster Xiangqi Studio.
 * Zero external audio URLs; synthesizes realistic hardwood piece impacts,
 * dramatic bronze check gong, low-time warning ticks, and pentatonic victory chimes.
 */

class XiangqiSoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private volume = 0.72;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public getVolume(): number {
    return this.volume;
  }

  private getGainLevel(scale: number): number {
    if (this.muted || this.volume <= 0.001) return 0;
    return this.volume * scale;
  }

  /** Tiếng đặt quân gỗ đanh gọn */
  public playMove() {
    const level = this.getGainLevel(0.75);
    if (level === 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const pitchJitter = 0.94 + Math.random() * 0.12;

    // 1. Short filtered noise burst (wood surface impact)
    const bufferSize = Math.floor(ctx.sampleRate * 0.032);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.exp(-i / (bufferSize * 0.18));
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1450 * pitchJitter, now);
    filter.Q.setValueAtTime(1.8, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(level * 0.55, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);

    // 2. Resonant woodblock body tone
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340 * pitchJitter, now);
    osc.frequency.exponentialRampToValueAtTime(145 * pitchJitter, now + 0.055);

    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(level * 0.6, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

    osc.connect(bodyGain);
    bodyGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  /** Tiếng ăn quân dứt khoát, có lực */
  public playCapture() {
    const level = this.getGainLevel(0.9);
    if (level === 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Sharp snap burst
    const bufferSize = Math.floor(ctx.sampleRate * 0.055);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.exp(-i / (bufferSize * 0.16));
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1900, now);
    filter.Q.setValueAtTime(1.3, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(level * 0.72, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.052);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    // Heavy low impact + crisp wood harmonic
    const oscLow = ctx.createOscillator();
    oscLow.type = 'sine';
    oscLow.frequency.setValueAtTime(220, now);
    oscLow.frequency.exponentialRampToValueAtTime(75, now + 0.095);

    const lowGain = ctx.createGain();
    lowGain.gain.setValueAtTime(level * 0.75, now);
    lowGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    oscLow.connect(lowGain);
    lowGain.connect(ctx.destination);
    oscLow.start(now);
    oscLow.stop(now + 0.11);

    const oscClack = ctx.createOscillator();
    oscClack.type = 'triangle';
    oscClack.frequency.setValueAtTime(640, now);
    oscClack.frequency.exponentialRampToValueAtTime(280, now + 0.04);

    const clackGain = ctx.createGain();
    clackGain.gain.setValueAtTime(level * 0.42, now);
    clackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    oscClack.connect(clackGain);
    clackGain.connect(ctx.destination);
    oscClack.start(now);
    oscClack.stop(now + 0.05);
  }

  /** Tiếng Chiếu Tướng kịch tính (chiêng đồng phương Đông) */
  public playCheck() {
    const level = this.getGainLevel(0.65);
    if (level === 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const baseFreq = 310;
    const partials = [
      { ratio: 1.0, gain: 0.45, decay: 0.65 },
      { ratio: 1.48, gain: 0.32, decay: 0.52 },
      { ratio: 2.32, gain: 0.22, decay: 0.38 },
      { ratio: 3.16, gain: 0.14, decay: 0.25 },
    ];

    for (const p of partials) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * p.ratio, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * p.ratio * 0.97, now + p.decay);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(level * p.gain, now + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0008, now + p.decay);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + p.decay + 0.02);
    }
  }

  /** Tiếng tích tắc cảnh báo dưới 10 giây */
  public playLowTimeTick() {
    const level = this.getGainLevel(0.35);
    if (level === 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.028);

    const g = ctx.createGain();
    g.gain.setValueAtTime(level * 0.4, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.038);
  }

  /** Âm thanh Chiếu bí / Sát cuộc (thắng hoặc thua) */
  public playGameOver(victory: boolean) {
    const level = this.getGainLevel(0.62);
    if (level === 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Pentatonic triumphant chime vs solemn deep defeat gong
    const notes = victory
      ? [
          { freq: 392.0, start: 0, dur: 0.45 }, // G4
          { freq: 440.0, start: 0.09, dur: 0.45 }, // A4
          { freq: 523.25, start: 0.18, dur: 0.55 }, // C5
          { freq: 659.25, start: 0.28, dur: 0.9 }, // E5
        ]
      : [
          { freq: 293.66, start: 0, dur: 0.55 }, // D4
          { freq: 246.94, start: 0.16, dur: 0.6 }, // B3
          { freq: 196.0, start: 0.34, dur: 0.95 }, // G3
        ];

    for (const n of notes) {
      const osc = ctx.createOscillator();
      osc.type = victory ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(n.freq, now + n.start);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now + n.start);
      g.gain.linearRampToValueAtTime(level * 0.45, now + n.start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + n.start + n.dur);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + n.start);
      osc.stop(now + n.start + n.dur + 0.03);
    }
  }

  /** Âm thanh Hòa cờ */
  public playDraw() {
    const level = this.getGainLevel(0.45);
    if (level === 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const freqs = [392.0, 493.88];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.14);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now + idx * 0.14);
      g.gain.linearRampToValueAtTime(level * 0.38, now + idx * 0.14 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.55);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.6);
    });
  }
}

export const soundEngine = new XiangqiSoundEngine();
