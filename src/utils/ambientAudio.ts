/**
 * HARQ Multi-Channel Acoustic & SFX Engine
 *  - 'menu': Plays HARQ architectural ambient soundtrack (assets/audio/harq-ambient.mp3)
 *  - 'lab': Fades music out -> realistic ETSIE materials lab ambient (HVAC hum + bench relay)
 *  - 'factory': Fades music out -> concrete batching plant rumble + conveyor/pneumatic pulses
 *  - 'details': Quiet precision studio room tone
 *  - Procedural Web Audio SFX: click, hover, confirm, error, boot, pour-cement, pour-sand,
 *    pour-gravel, pour-water, mixer-start, vibrate, demold.
 */

export type AudioScene =
  | 'menu'
  | 'lab'
  | 'factory'
  | 'details'
  | 'era-antiquity'
  | 'era-classical'
  | 'era-medieval'
  | 'era-modern'
  | 'era-contemporary'
  | 'silent';
export type AudioSfxKind =
  | 'quiz-pulse' | 'quiz-lock' | 'quiz-win' | 'quiz-miss' | 'quiz-step' | 'quiz-finale'
  | 'click'
  | 'hover'
  | 'confirm'
  | 'error'
  | 'boot'
  | 'pour-cement'
  | 'pour-sand'
  | 'pour-gravel'
  | 'pour-water'
  | 'mixer-start'
  | 'vibrate'
  | 'demold';

class AmbientAudioEngine {
  private audio: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private output: GainNode | null = null;

  // One switch for every scheduled oscillator, including delayed notes.
  private bus(ctx: AudioContext) {
    if (!this.output) {
      this.output = ctx.createGain();
      this.output.connect(ctx.destination);
    }
    return this.output;
  }
  private noiseBuf: AudioBuffer | null = null;
  private fadeTimer: number | null = null;
  private enabled = false;
  private targetVolume = 0.65;
  private scene: AudioScene = 'menu';
  private unlockHandler: (() => void) | null = null;

  // Procedural ambient nodes
  private ambMaster: GainNode | null = null;
  private ambNodes: AudioNode[] = [];
  private ambPulseTimer: number | null = null;

  private ensureAudio(): HTMLAudioElement {
    if (!this.audio) {
      const el = new Audio('assets/audio/harq-ambient.mp3');
      el.loop = true;
      el.preload = 'auto';
      el.volume = 0;
      this.audio = el;
    }
    return this.audio;
  }

  private ensureCtx(): AudioContext | null {
    try {
      if (!this.ctx) {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!Ctx) return null;
        this.ctx = new Ctx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private ensureNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuf) return this.noiseBuf;
    const len = ctx.sampleRate * 2.5;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      data[i] = white * 0.45 + last * 1.1;
    }
    this.noiseBuf = buf;
    return buf;
  }

  private clearFade() {
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
  }

  private clearUnlock() {
    if (this.unlockHandler) {
      window.removeEventListener('pointerdown', this.unlockHandler);
      window.removeEventListener('keydown', this.unlockHandler);
      this.unlockHandler = null;
    }
  }

  private stopAmbientSynth() {
    if (this.ambPulseTimer !== null) {
      window.clearInterval(this.ambPulseTimer);
      this.ambPulseTimer = null;
    }
    const ctx = this.ctx;
    if (this.ambMaster && ctx) {
      try {
        this.ambMaster.gain.cancelScheduledValues(ctx.currentTime);
        this.ambMaster.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
      } catch { /* ignore */ }
    }
    const oldNodes = this.ambNodes;
    const oldMaster = this.ambMaster;
    this.ambNodes = [];
    this.ambMaster = null;
    window.setTimeout(() => {
      for (const n of oldNodes) {
        try {
          if ('stop' in n && typeof (n as OscillatorNode).stop === 'function') (n as OscillatorNode).stop();
          n.disconnect();
        } catch { /* ignore */ }
      }
      try { oldMaster?.disconnect(); } catch { /* ignore */ }
    }, 420);
  }

  private startAmbientSynth(kind: Exclude<AudioScene, 'menu' | 'silent'>) {
    this.stopAmbientSynth();
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    const isEra = kind.startsWith('era-');
    const level = this.targetVolume * (
      kind === 'factory' ? 0.22
        : kind === 'lab' ? 0.14
          : isEra ? 0.085
            : 0.06
    );
    master.gain.linearRampToValueAtTime(level, ctx.currentTime + 0.9);
    master.connect(this.bus(ctx));
    this.ambMaster = master;

    const nodes: AudioNode[] = [];

    // 1. Ventilation / electrical hum drone (or soft harmonic drone for historical eras)
    const osc1 = ctx.createOscillator();
    osc1.type = kind === 'factory' ? 'sawtooth' : kind === 'era-antiquity' || kind === 'era-medieval' ? 'sine' : 'triangle';
    const baseFreq =
      kind === 'factory' ? 48
        : kind === 'lab' ? 58
          : kind === 'era-antiquity' ? 73.42 // D2 desert resonant drone
            : kind === 'era-classical' ? 110.0 // A2 Mediterranean warm fifth
              : kind === 'era-medieval' ? 98.0 // G2 stone nave resonance
                : kind === 'era-modern' ? 130.81 // C3 crisp studio tone
                  : kind === 'era-contemporary' ? 146.83 // D3 subtle glassy bed
                    : 58;
    osc1.frequency.setValueAtTime(baseFreq, ctx.currentTime);
    const f1 = ctx.createBiquadFilter();
    f1.type = 'lowpass';
    f1.frequency.setValueAtTime(kind === 'factory' ? 145 : isEra ? 240 : 120, ctx.currentTime);
    const g1 = ctx.createGain();
    g1.gain.value = kind === 'factory' ? 0.36 : isEra ? 0.32 : 0.22;
    osc1.connect(f1);
    f1.connect(g1);
    g1.connect(master);
    osc1.start();
    nodes.push(osc1, f1, g1);

    // Subtle fifth harmonic shimmer for historical era ambience
    if (isEra) {
      const osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(baseFreq * (kind === 'era-antiquity' ? 1.5 : 2.0), ctx.currentTime);
      const gH = ctx.createGain();
      gH.gain.value = kind === 'era-medieval' ? 0.14 : 0.09;
      osc2.connect(gH);
      gH.connect(master);
      osc2.start();
      nodes.push(osc2, gH);
    }

    // 2. Bandpass room air / wind bed
    const src = ctx.createBufferSource();
    src.buffer = this.ensureNoiseBuffer(ctx);
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value =
      kind === 'factory' ? 320
        : kind === 'lab' ? 480
          : kind === 'era-antiquity' ? 360 // warm desert wind
            : kind === 'era-classical' ? 540 // coastal Mediterranean breeze
              : kind === 'era-medieval' ? 280 // stone reverberant air
                : 300;
    bp.Q.value = kind === 'factory' ? 0.9 : kind === 'era-antiquity' ? 1.4 : 0.65;
    const g2 = ctx.createGain();
    g2.gain.value = kind === 'factory' ? 0.55 : kind === 'lab' ? 0.34 : isEra ? 0.38 : 0.14;
    src.connect(bp);
    bp.connect(g2);
    g2.connect(master);
    src.start();
    nodes.push(src, bp, g2);

    // 3. Subtle periodic industrial events (pneumatic hiss in factory / compressor relay in lab)
    if (kind === 'factory' || kind === 'lab') {
      this.ambPulseTimer = window.setInterval(() => {
        if (!this.enabled || this.scene !== kind) return;
        const c = this.ctx;
        if (!c || c.state !== 'running') return;
        const t0 = c.currentTime;
        const burst = c.createBufferSource();
        burst.buffer = this.ensureNoiseBuffer(c);
        const filt = c.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.setValueAtTime(kind === 'factory' ? 1200 + Math.random() * 900 : 2100, t0);
        filt.Q.value = kind === 'factory' ? 1.8 : 4.5;
        const gg = c.createGain();
        gg.gain.setValueAtTime(0.0001, t0);
        gg.gain.exponentialRampToValueAtTime(this.targetVolume * (kind === 'factory' ? 0.04 : 0.014), t0 + 0.04);
        gg.gain.exponentialRampToValueAtTime(0.0001, t0 + (kind === 'factory' ? 0.42 : 0.12));
        burst.connect(filt);
        filt.connect(gg);
        gg.connect(this.bus(c));
        burst.start(t0);
        burst.stop(t0 + 0.5);
      }, kind === 'factory' ? 4200 : 7800);
    }

    this.ambNodes = nodes;
  }

  private fadeMusic(target: number, durationMs: number, onComplete?: () => void) {
    const audio = this.audio;
    if (!audio) {
      onComplete?.();
      return;
    }
    this.clearFade();
    const clampedTarget = Math.max(0, Math.min(1, target));
    const startVol = audio.volume;
    const steps = Math.max(1, Math.round(durationMs / 30));
    let step = 0;

    this.fadeTimer = window.setInterval(() => {
      step += 1;
      const ratio = Math.min(1, step / steps);
      const eased = 1 - Math.pow(1 - ratio, 3);
      audio.volume = Math.max(0, Math.min(1, startVol + (clampedTarget - startVol) * eased));
      if (ratio >= 1) {
        this.clearFade();
        audio.volume = clampedTarget;
        onComplete?.();
      }
    }, 30);
  }

  private applyRouting() {
    if (!this.enabled) {
      this.output?.disconnect();
      this.output = null;
      this.stopAmbientSynth();
      this.clearFade();
      if (this.audio) {
        this.audio.volume = 0;
        this.audio.pause();
      }
      return;
    }

    if (this.scene === 'menu') {
      this.stopAmbientSynth();
      const audio = this.ensureAudio();
      const beginMusic = () => {
        if (!this.enabled || this.scene !== 'menu') return;
        const p = audio.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            if (this.enabled && this.scene === 'menu') this.fadeMusic(this.targetVolume, 950);
          }).catch(() => {
            this.clearUnlock();
            this.unlockHandler = () => {
              this.clearUnlock();
              if (this.enabled) this.applyRouting();
            };
            window.addEventListener('pointerdown', this.unlockHandler, { once: true });
            window.addEventListener('keydown', this.unlockHandler, { once: true });
          });
        } else {
          this.fadeMusic(this.targetVolume, 950);
        }
      };
      beginMusic();
    } else if (this.scene === 'silent') {
      this.stopAmbientSynth();
      this.fadeMusic(0, 500, () => this.audio?.pause());
    } else {
      // Simulation scene ('lab' | 'factory' | 'details'): silence menu music & start procedural ambience
      this.fadeMusic(0, 550, () => {
        if (this.scene !== 'menu') this.audio?.pause();
      });
      this.startAmbientSynth(this.scene);
    }
  }

  public setScene(next: AudioScene) {
    if (this.scene === next) return;
    this.scene = next;
    if (this.enabled) this.applyRouting();
  }

  public setVolume(vol: number) {
    this.targetVolume = Math.max(0.02, Math.min(1, vol));
    if (!this.enabled) return;
    if (this.scene === 'menu' && this.audio) {
      this.fadeMusic(this.targetVolume, 200);
    } else if (this.ambMaster && this.ctx) {
      const mul = this.scene === 'factory' ? 0.22 : this.scene === 'lab' ? 0.14 : 0.06;
      this.ambMaster.gain.linearRampToValueAtTime(this.targetVolume * mul, this.ctx.currentTime + 0.18);
    }
  }

  public start(volume = 0.65) {
    this.targetVolume = Math.max(0.02, Math.min(1, volume));
    this.enabled = true;
    this.clearUnlock();
    this.ensureCtx();
    this.applyRouting();
  }

  public stop() {
    this.clearUnlock();
    this.enabled = false;
    this.applyRouting();
  }

  public playSfx(kind: AudioSfxKind) {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t0 = ctx.currentTime;
    const vol = this.targetVolume;

    const tone = (freqA: number, freqB: number, dur: number, amp: number, type: OscillatorType = 'sine', delay = 0) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freqA, t0 + delay);
      o.frequency.exponentialRampToValueAtTime(Math.max(25, freqB), t0 + delay + dur);
      g.gain.setValueAtTime(0.0001, t0 + delay);
      g.gain.linearRampToValueAtTime(amp * vol, t0 + delay + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + delay + dur);
      o.connect(g);
      g.connect(this.bus(ctx));
      o.start(t0 + delay);
      o.stop(t0 + delay + dur + 0.02);
    };

    const noise = (freq: number, q: number, dur: number, amp: number, delay = 0) => {
      const s = ctx.createBufferSource();
      s.buffer = this.ensureNoiseBuffer(ctx);
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(freq, t0 + delay);
      f.Q.value = q;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0 + delay);
      g.gain.linearRampToValueAtTime(amp * vol, t0 + delay + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + delay + dur);
      s.connect(f);
      f.connect(g);
      g.connect(this.bus(ctx));
      s.start(t0 + delay);
      s.stop(t0 + delay + dur + 0.05);
    };

    switch (kind) {
      case 'quiz-pulse':
        tone(88, 59, 0.18, 0.082);
        tone(95, 56, 0.10, 0.038, 'sine', 0.15);
        break;
      case 'quiz-lock':
        noise(2450, 3.2, 0.07, 0.095);
        tone(515, 120, 0.08, 0.045, 'triangle', 0.04);
        break;
      case 'quiz-win':
        for (const hz of [330, 495, 660, 825]) tone(hz, hz, 0.52, 0.034);
        break;
      case 'quiz-miss':
        tone(165, 54, 0.16, 0.095, 'triangle');
        noise(780, 1, 0.12, 0.085);
        break;
      case 'quiz-step':
        tone(550, 550, 0.16, 0.032, 'triangle');
        tone(825, 825, 0.31, 0.029, 'sine', 0.09);
        break;
      case 'quiz-finale':
        [220, 330, 440, 550, 660, 880].forEach((hz, i) => {
          tone(hz, hz, 1.18 - i * 0.065, 0.04, 'triangle', i * 0.095);
        });
        break;
      case 'hover': tone(1180, 1420, 0.035, 0.012, 'triangle'); break;
      case 'click': tone(920, 320, 0.048, 0.032, 'triangle'); break;
      case 'confirm':
        tone(587, 587, 0.09, 0.04, 'sine', 0);
        tone(880, 880, 0.16, 0.038, 'triangle', 0.065);
        break;
      case 'error':
        tone(210, 140, 0.14, 0.05, 'sawtooth', 0);
        tone(175, 115, 0.16, 0.04, 'sawtooth', 0.09);
        break;
      case 'boot':
        tone(110, 220, 0.55, 0.055, 'triangle', 0);
        tone(440, 880, 0.38, 0.03, 'sine', 0.12);
        noise(900, 1.4, 0.45, 0.025, 0.05);
        break;
      case 'pour-cement': noise(1800, 0.7, 1.15, 0.085); tone(95, 70, 0.4, 0.03, 'sine'); break;
      case 'pour-sand': noise(2600, 1.1, 1.05, 0.075); break;
      case 'pour-gravel':
        for (let i = 0; i < 6; i++) noise(700 + Math.random() * 650, 2.2, 0.16, 0.095, i * 0.11);
        break;
      case 'pour-water': noise(950, 1.8, 1.05, 0.07); tone(380, 560, 0.6, 0.02, 'sine'); break;
      case 'mixer-start':
        tone(52, 92, 0.75, 0.075, 'sawtooth');
        noise(240, 0.9, 1.1, 0.065);
        break;
      case 'vibrate':
        tone(125, 118, 1.25, 0.065, 'sawtooth');
        noise(360, 1.5, 1.15, 0.04);
        break;
      case 'demold':
        tone(340, 660, 0.25, 0.04, 'triangle');
        tone(523, 784, 0.35, 0.04, 'sine', 0.18);
        break;
    }
  }

  public playSubtleClick() {
    this.playSfx('click');
  }
}

export const ambientAudio = new AmbientAudioEngine();
