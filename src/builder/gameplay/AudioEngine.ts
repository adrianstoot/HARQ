/**
 * Procedural Web Audio soundscape for the Pantheon construction site:
 * - Mediterranean breeze + distant stone chiseling / carts ambient bed
 * - Tactile SFX: trowel mortar scrape, brick/mallet thud, fistuca tamp, bronze lock chime, winch creak
 */

export type BuilderSfx = 'mortar' | 'brick' | 'mallet' | 'tamp' | 'chime' | 'perfect' | 'creak' | 'anchor' | 'step';

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private enabled = false;
  private hammerTimer: number | null = null;

  setEnabled(on: boolean) {
    this.enabled = on;
    if (on) {
      if (!this.ctx) this.init();
      if (this.ctx?.state === 'suspended') void this.ctx.resume();
      if (this.ambientGain && this.ctx) {
        this.ambientGain.gain.setTargetAtTime(0.18, this.ctx.currentTime, 0.35);
      }
      this.scheduleDistantChisel();
    } else {
      if (this.ambientGain && this.ctx) {
        this.ambientGain.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.25);
      }
      if (this.hammerTimer !== null) {
        window.clearTimeout(this.hammerTimer);
        this.hammerTimer = null;
      }
    }
  }

  isEnabled() {
    return this.enabled;
  }

  private init() {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.72;
    this.masterGain.connect(this.ctx.destination);

    // Filtered pink-ish Mediterranean wind noise
    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.value = 0.0;
    this.ambientGain.connect(this.masterGain);

    const len = this.ctx.sampleRate * 3;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    let b0 = 0;
    for (let i = 0; i < len; i++) {
      b0 = 0.96 * b0 + (Math.random() * 2 - 1) * 0.09;
      d[i] = b0;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 440;
    src.connect(filter);
    filter.connect(this.ambientGain);
    src.start();
  }

  private scheduleDistantChisel() {
    if (!this.enabled || !this.ctx) return;
    const delay = 1400 + Math.random() * 2600;
    this.hammerTimer = window.setTimeout(() => {
      if (!this.enabled || !this.ctx || !this.masterGain) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1180 + Math.random() * 380, t);
      osc.frequency.exponentialRampToValueAtTime(420, t + 0.055);
      g.gain.setValueAtTime(0.025, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.08);
      this.scheduleDistantChisel();
    }, delay);
  }

  play(sfx: BuilderSfx) {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;

    if (sfx === 'chime' || sfx === 'perfect') {
      const notes = sfx === 'perfect' ? [659.25, 830.61, 987.77, 1318.51] : [523.25, 659.25, 783.99];
      notes.forEach((freq, i) => {
        const osc = this.ctx!.createOscillator();
        const g = this.ctx!.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t + i * 0.06);
        g.gain.setValueAtTime(sfx === 'perfect' ? 0.075 : 0.09, t + i * 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.06 + 0.62);
        osc.connect(g);
        g.connect(this.masterGain!);
        osc.start(t + i * 0.06);
        osc.stop(t + i * 0.06 + 0.65);
      });
      return;
    }

    if (sfx === 'mortar') {
      const len = Math.floor(this.ctx.sampleRate * 0.22);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(920, t);
      bp.frequency.linearRampToValueAtTime(1480, t + 0.18);
      bp.Q.value = 1.4;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.16, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.masterGain);
      src.start(t);
      return;
    }

    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    if (sfx === 'brick' || sfx === 'tamp') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(sfx === 'tamp' ? 115 : 185, t);
      osc.frequency.exponentialRampToValueAtTime(48, t + 0.14);
      g.gain.setValueAtTime(0.24, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    } else if (sfx === 'mallet' || sfx === 'anchor') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(sfx === 'anchor' ? 760 : 280, t);
      osc.frequency.exponentialRampToValueAtTime(95, t + 0.11);
      g.gain.setValueAtTime(0.2, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    } else if (sfx === 'creak') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(92, t);
      osc.frequency.linearRampToValueAtTime(118, t + 0.22);
      g.gain.setValueAtTime(0.045, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(86, t);
      osc.frequency.exponentialRampToValueAtTime(40, t + 0.06);
      g.gain.setValueAtTime(0.04, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
    }
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.26);
  }

  dispose() {
    if (this.hammerTimer !== null) {
      window.clearTimeout(this.hammerTimer);
      this.hammerTimer = null;
    }
    if (this.ctx) {
      void this.ctx.close().catch(() => undefined);
      this.ctx = null;
    }
  }
}
