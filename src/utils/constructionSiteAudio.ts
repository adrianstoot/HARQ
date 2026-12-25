/**
 * Zero-dependency procedural Web Audio ambient synthesizer for the Roman Pantheon construction site.
 * Produces soft Mediterranean wind, distant mallet/chisel taps, wooden crane creaks,
 * concrete pour rumble, and phase completion horn chord. Strictly user-toggleable.
 */
class ConstructionSiteAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientNodes: AudioNode[] = [];
  private tapTimer: number | null = null;
  private enabled = false;

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(on: boolean) {
    this.enabled = on;
    if (on) this.start();
    else this.stop();
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.22;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  private start() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    this.stopNodesOnly();

    // Soft filtered pink-ish wind + distant murmur bed
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (last + 0.02 * white) / 1.02;
      last = data[i];
      data[i] *= 2.4;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 340;
    filter.Q.value = 0.7;

    const g = ctx.createGain();
    g.gain.value = 0.35;

    noise.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    noise.start();
    this.ambientNodes.push(noise, filter, g);

    // Occasional distant Roman chisel/mallet tap & wooden creak
    this.tapTimer = window.setInterval(() => {
      if (!this.enabled || !this.ctx || !this.masterGain) return;
      if (Math.random() < 0.65) this.playChiselTap(0.08 + Math.random() * 0.08);
    }, 1700);
  }

  private stopNodesOnly() {
    if (this.tapTimer !== null) {
      window.clearInterval(this.tapTimer);
      this.tapTimer = null;
    }
    for (const n of this.ambientNodes) {
      try {
        if ('stop' in n && typeof (n as AudioBufferSourceNode).stop === 'function') {
          (n as AudioBufferSourceNode).stop();
        }
        n.disconnect();
      } catch {
        // ignore
      }
    }
    this.ambientNodes = [];
  }

  private stop() {
    this.stopNodesOnly();
  }

  public playChiselTap(gainAmt = 0.22) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    const f0 = 720 + Math.random() * 340;
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.09);
    g.gain.setValueAtTime(gainAmt, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playPourRumble() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(78, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.45);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 180;
    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  public playCraneHoist() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      const t = now + i * 0.12;
      osc.frequency.setValueAtTime(135 + i * 16, t);
      osc.frequency.linearRampToValueAtTime(112 + i * 12, t + 0.09);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 380;
      g.gain.setValueAtTime(0.11, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.11);
    }
  }

  public playErrorThud() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.35);
    g.gain.setValueAtTime(0.3, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  public updateListener(x: number, y: number, z: number, az: number) {
    if (!this.ctx || !this.enabled) return;
    const L = this.ctx.listener;
    if (L.positionX) {
      L.positionX.value = x;
      L.positionY.value = y;
      L.positionZ.value = z;
      L.forwardX.value = -Math.sin(az);
      L.forwardY.value = 0;
      L.forwardZ.value = -Math.cos(az);
    }
  }

  public playPositionalChisel(wx: number, wy: number, wz: number, gainAmt = 0.28) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(680 + Math.random() * 280, now);
    osc.frequency.exponentialRampToValueAtTime(185, now + 0.09);
    g.gain.setValueAtTime(gainAmt, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    if (typeof ctx.createPanner === 'function') {
      const panner = ctx.createPanner();
      panner.panningModel = 'HRTF';
      panner.distanceModel = 'inverse';
      panner.refDistance = 6;
      panner.maxDistance = 90;
      panner.positionX.value = wx;
      panner.positionY.value = wy;
      panner.positionZ.value = wz;
      osc.connect(g);
      g.connect(panner);
      panner.connect(this.masterGain);
    } else {
      osc.connect(g);
      g.connect(this.masterGain);
    }
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playPhaseComplete() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const freqs = [220, 277.18, 329.63, 440];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.06;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.15);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 1.2);
    });
  }

  public dispose() {
    this.enabled = false;
    this.stopNodesOnly();
    if (this.ctx) {
      void this.ctx.close().catch(() => undefined);
      this.ctx = null;
      this.masterGain = null;
    }
  }
}

export const siteAudio = new ConstructionSiteAudio();
