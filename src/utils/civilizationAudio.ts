import type { HistoricalWorldId } from '@/data/moroccoWorld';

interface CivAudioProfile {
  scaleHz: number[];       // Musical scale frequencies (D3/E3 root)
  tempoMs: number;         // Rhythmic pulse interval
  drumStyle: 'war' | 'darbuka' | 'castanet' | 'snare' | 'frame';
  pluckedWave: OscillatorType;
  droneHz: number[];
  surfGain: number;
  labelEs: string;
  labelEn: string;
}

const CIV_AUDIO_PROFILES: Record<HistoricalWorldId, CivAudioProfile> = {
  roma: {
    scaleHz: [146.83, 164.81, 174.61, 196.0, 220.0, 246.94, 261.63, 293.66], // D Dorian
    tempoMs: 560,
    drumStyle: 'war',
    pluckedWave: 'sawtooth',
    droneHz: [73.42, 110.0, 146.83],
    surfGain: 0.025,
    labelEs: 'Tambores imperiales · cornu · D-dórico',
    labelEn: 'Imperial war drums · cornu · D-Dorian',
  },
  marruecos: {
    scaleHz: [146.83, 155.56, 185.0, 196.0, 220.0, 233.08, 277.18, 293.66], // Hijaz (North African / Maghrebi)
    tempoMs: 420,
    drumStyle: 'darbuka',
    pluckedWave: 'triangle',
    droneHz: [73.42, 110.0, 220.0],
    surfGain: 0.018,
    labelEs: 'Oud magrebí · bendir · escala Hijaz',
    labelEn: 'Maghrebi oud · bendir · Hijaz scale',
  },
  'al-andalus': {
    scaleHz: [164.81, 174.61, 207.65, 220.0, 246.94, 261.63, 311.13, 329.63], // E Phrygian Dominant (Andalusí)
    tempoMs: 430,
    drumStyle: 'darbuka',
    pluckedWave: 'triangle',
    droneHz: [82.41, 123.47, 164.81],
    surfGain: 0.018,
    labelEs: 'Laúd andalusí · darbuka · modo frigio dominante',
    labelEn: 'Andalusian oud · darbuka · Phrygian Dominant',
  },
  espana: {
    scaleHz: [164.81, 174.61, 196.0, 220.0, 246.94, 261.63, 293.66, 329.63], // E Spanish Phrygian
    tempoMs: 460,
    drumStyle: 'castanet',
    pluckedWave: 'triangle',
    droneHz: [82.41, 123.47, 164.81],
    surfGain: 0.032,
    labelEs: 'Vihuela española · percusión rítmica · viento atlántico',
    labelEn: 'Spanish vihuela · rhythmic percussion · Atlantic breeze',
  },
  'reino-unido': {
    scaleHz: [146.83, 164.81, 196.0, 220.0, 246.94, 261.63, 293.66, 329.63], // Celtic / Maritime Dorian
    tempoMs: 490,
    drumStyle: 'snare',
    pluckedWave: 'triangle',
    droneHz: [73.42, 110.0, 146.83],
    surfGain: 0.042,
    labelEs: 'Marcha naval · tambor redoblante · oleaje atlántico',
    labelEn: 'Naval march · snare cadence · Atlantic surf',
  },
  francia: {
    scaleHz: [130.81, 146.83, 164.81, 196.0, 220.0, 246.94, 261.63, 293.66], // Baroque C/A minor
    tempoMs: 520,
    drumStyle: 'snare',
    pluckedWave: 'sawtooth',
    droneHz: [65.41, 98.0, 130.81],
    surfGain: 0.02,
    labelEs: 'Fanfarria real · tambor de campaña · cuerdas barrocas',
    labelEn: 'Royal fanfare · field drum · Baroque strings',
  },
  grecia: {
    scaleHz: [146.83, 164.81, 174.61, 196.0, 220.0, 233.08, 261.63, 293.66], // Aeolian lyre
    tempoMs: 540,
    drumStyle: 'frame',
    pluckedWave: 'sine',
    droneHz: [73.42, 110.0, 174.61],
    surfGain: 0.036,
    labelEs: 'Lira / kithara eólica · brisa del Egeo',
    labelEn: 'Aeolian lyre / kithara · Aegean breeze',
  },
  egipto: {
    scaleHz: [146.83, 155.56, 185.0, 196.0, 220.0, 233.08, 277.18, 293.66], // Solar Double-Harmonic
    tempoMs: 580,
    drumStyle: 'frame',
    pluckedWave: 'triangle',
    droneHz: [73.42, 110.0, 185.0],
    surfGain: 0.015,
    labelEs: 'Canto armónico solar · pandero del Nilo · viento desértico',
    labelEn: 'Solar harmonic drone · Nile frame drum · desert wind',
  },
  portugal: {
    scaleHz: [164.81, 196.0, 220.0, 246.94, 261.63, 293.66, 329.63, 392.0], // Atlantic Aeolian
    tempoMs: 500,
    drumStyle: 'castanet',
    pluckedWave: 'triangle',
    droneHz: [82.41, 123.47, 164.81],
    surfGain: 0.044,
    labelEs: 'Viola atlántica · pulso oceánico · carabelas',
    labelEn: 'Atlantic viola · ocean surf · caravels',
  },
  otomano: {
    scaleHz: [146.83, 155.56, 185.0, 196.0, 220.0, 233.08, 277.18, 293.66], // Hijaz / Hicaz makam
    tempoMs: 470,
    drumStyle: 'darbuka',
    pluckedWave: 'triangle',
    droneHz: [73.42, 110.0, 146.83],
    surfGain: 0.022,
    labelEs: 'Ney · ud otomano · mehter · makam Hicaz',
    labelEn: 'Ney flute · Ottoman oud · Hicaz makam',
  },
};

export function getCivAudioLabel(worldId: HistoricalWorldId, es: boolean): string {
  const p = CIV_AUDIO_PROFILES[worldId];
  return es ? p.labelEs : p.labelEn;
}

/**
 * Royalty-free procedural grand-strategy audio engine adapted dynamically to each
 * civilization's traditional modal scale, percussion rhythm, plucked instrument timbre,
 * ocean/desert ambience, and tactical SFX (Web Audio API — zero copyrighted tracks).
 */
class CivilizationAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneGain: GainNode | null = null;
  private surfGain: GainNode | null = null;
  private drumTimer: number | null = null;
  private running = false;
  private muted = false;
  private activeWorld: HistoricalWorldId = 'roma';
  private step = 0;
  private droneOscs: OscillatorNode[] = [];
  private surfSrc: AudioBufferSourceNode | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.34;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  public isMuted(): boolean { return this.muted; }

  public setMuted(next: boolean): void {
    this.muted = next;
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(next ? 0 : 0.34, now, 0.08);
    }
  }

  public start(worldId: HistoricalWorldId): void {
    if (this.running && this.activeWorld === worldId) return;
    if (this.running) this.stop();
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    this.activeWorld = worldId;
    this.running = true;
    const prof = CIV_AUDIO_PROFILES[worldId];

    // 1. Warm atmospheric modal drone
    const droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    droneGain.gain.linearRampToValueAtTime(0.14, ctx.currentTime + 1.5);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = worldId === 'marruecos' || worldId === 'al-andalus' ? 560 : 420;
    droneGain.connect(lp);
    lp.connect(this.masterGain);
    this.droneGain = droneGain;

    prof.droneHz.forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.value = f;
      osc.detune.value = i % 2 === 0 ? -3.5 : 3.5;
      const g = ctx.createGain();
      g.gain.value = i === 0 ? 0.2 : 0.1;
      osc.connect(g);
      g.connect(droneGain);
      osc.start();
      this.droneOscs.push(osc);
    });

    // 2. Ocean / desert breeze bed
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const surf = ctx.createBufferSource();
    surf.buffer = buf;
    surf.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = worldId === 'marruecos' || worldId === 'egipto' ? 420 : 280;
    bp.Q.value = 0.7;
    const sg = ctx.createGain();
    sg.gain.value = prof.surfGain;
    surf.connect(bp);
    bp.connect(sg);
    sg.connect(this.masterGain);
    surf.start();
    this.surfSrc = surf;
    this.surfGain = sg;

    // 3. Rhythmic percussion + modal plucked melody (oud / vihuela / lyre / brass)
    this.step = 0;
    const melPattern = [0, 3, 2, 4, 5, 3, 2, 0, 1, 2, 4, 3, 6, 4, 2, 1];
    const tick = () => {
      if (!this.running || !this.ctx || !this.masterGain || this.muted) {
        this.step += 1;
        return;
      }
      this.playPercussion(prof.drumStyle, this.step);
      if (this.step % 2 === 0 || (this.step % 8 === 3 && (worldId === 'marruecos' || worldId === 'espana' || worldId === 'al-andalus'))) {
        const noteHz = prof.scaleHz[melPattern[this.step % melPattern.length]];
        this.playPlucked(noteHz, prof.pluckedWave, worldId === 'roma' || worldId === 'francia' ? 0.05 : 0.085);
      }
      this.step += 1;
    };
    tick();
    this.drumTimer = window.setInterval(tick, prof.tempoMs);
  }

  public stop(): void {
    this.running = false;
    if (this.drumTimer !== null) {
      window.clearInterval(this.drumTimer);
      this.drumTimer = null;
    }
    const ctx = this.ctx;
    if (ctx && this.droneGain) {
      this.droneGain.gain.cancelScheduledValues(ctx.currentTime);
      this.droneGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.22);
    }
    if (ctx && this.surfGain) {
      this.surfGain.gain.cancelScheduledValues(ctx.currentTime);
      this.surfGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.2);
    }
    const oscs = this.droneOscs;
    const surf = this.surfSrc;
    this.droneOscs = [];
    this.surfSrc = null;
    window.setTimeout(() => {
      for (const o of oscs) { try { o.stop(); o.disconnect(); } catch { /* ignore */ } }
      if (surf) { try { surf.stop(); surf.disconnect(); } catch { /* ignore */ } }
    }, 550);
  }

  private playPercussion(style: CivAudioProfile['drumStyle'], step: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const bar = step % 8;

    const hitDrum = (freq0: number, freq1: number, dur: number, vol: number) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq0, now);
      o.frequency.exponentialRampToValueAtTime(freq1, now + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur + 0.06);
      o.connect(g);
      g.connect(this.masterGain!);
      o.start(now);
      o.stop(now + dur + 0.08);
    };

    const hitClick = (freq: number, dur: number, vol: number) => {
      const len = Math.max(256, Math.floor(ctx.sampleRate * dur));
      const b = ctx.createBuffer(1, len, ctx.sampleRate);
      const c = b.getChannelData(0);
      for (let i = 0; i < len; i++) c[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * (dur * 0.28)));
      const src = ctx.createBufferSource();
      src.buffer = b;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = freq;
      f.Q.value = 2.4;
      const g = ctx.createGain();
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(f);
      f.connect(g);
      g.connect(this.masterGain!);
      src.start(now);
    };

    if (style === 'war') {
      if (bar === 0 || bar === 4) hitDrum(102, 40, 0.36, 0.32);
      else if (bar === 2 || bar === 6) hitDrum(88, 44, 0.24, 0.17);
      else if (bar === 7) hitDrum(94, 48, 0.16, 0.13);
    } else if (style === 'darbuka') {
      // Classic Maghrebi / Andalusi Doum-Tek pattern
      if (bar === 0 || bar === 3) hitDrum(138, 62, 0.22, 0.26);
      else if (bar === 2 || bar === 5 || bar === 7) hitClick(2400, 0.09, 0.14);
      else if (bar === 4) hitDrum(156, 70, 0.15, 0.14);
    } else if (style === 'castanet') {
      if (bar === 0 || bar === 4) hitDrum(96, 46, 0.24, 0.2);
      if (bar === 1 || bar === 3 || bar === 5 || bar === 7) hitClick(3100, 0.055, 0.12);
    } else if (style === 'snare') {
      if (bar === 0 || bar === 4) hitDrum(118, 52, 0.2, 0.22);
      if (bar === 2 || bar === 6 || bar === 7) hitClick(1900, 0.11, 0.15);
    } else {
      if (bar === 0 || bar === 5) hitDrum(128, 58, 0.3, 0.22);
      else if (bar === 3) hitClick(1600, 0.08, 0.09);
    }
  }

  private playPlucked(freq: number, wave: OscillatorType, vol: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = wave;
    o.frequency.value = freq;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(1600, now);
    f.frequency.exponentialRampToValueAtTime(340, now + 0.52);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0005, now + 0.62);
    o.connect(f);
    f.connect(g);
    g.connect(this.masterGain);
    o.start(now);
    o.stop(now + 0.66);
  }

  /** Epoch transition brass/horn call tuned to the civilization's root scale */
  public playTransitionHorn(worldId: HistoricalWorldId): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const prof = CIV_AUDIO_PROFILES[worldId];
    const now = ctx.currentTime;
    const root = prof.scaleHz[0];
    [root, prof.scaleHz[4]].forEach((freq, i) => {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(freq * 0.992, now);
      o.frequency.exponentialRampToValueAtTime(freq, now + 0.26);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(320, now);
      lp.frequency.exponentialRampToValueAtTime(1080, now + 0.55);
      lp.frequency.exponentialRampToValueAtTime(360, now + 1.8);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(i === 0 ? 0.12 : 0.07, now + 0.35);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.9);
      o.connect(lp);
      lp.connect(g);
      g.connect(this.masterGain!);
      o.start(now);
      o.stop(now + 2.0);
    });
  }

  /** Steel sword clash or naval cannon boom depending on engagement type */
  public playBattleSfx(kind: 'land' | 'naval' | 'siege'): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    if (kind === 'naval' || kind === 'siege') {
      // Deep cannon / catapult impact boom
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(125, now);
      o.frequency.exponentialRampToValueAtTime(28, now + 0.58);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.38, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      o.connect(g);
      g.connect(this.masterGain);
      o.start(now);
      o.stop(now + 0.7);
      return;
    }
    // Crisp metallic sword clash
    const len = Math.floor(ctx.sampleRate * 0.22);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.04));
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2850;
    bp.Q.value = 3.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    noise.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);
    noise.start(now);
    [1380, 2110].forEach((f, idx) => {
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.value = f;
      const og = ctx.createGain();
      og.gain.setValueAtTime(0.055 / (idx + 1), now);
      og.gain.exponentialRampToValueAtTime(0.0005, now + 0.28);
      o.connect(og);
      og.connect(this.masterGain!);
      o.start(now);
      o.stop(now + 0.3);
    });
  }

  public playMonumentChime(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    [587.33, 880.0].forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now + i * 0.08);
      g.gain.linearRampToValueAtTime(0.075, now + i * 0.08 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0005, now + i * 0.08 + 0.7);
      o.connect(g);
      g.connect(this.masterGain!);
      o.start(now + i * 0.08);
      o.stop(now + i * 0.08 + 0.75);
    });
  }
}

export const civAudio = new CivilizationAudioEngine();
