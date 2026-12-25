/**
 * Real-time Spatial Room Acoustics Simulator (Web Audio API ConvolverNode).
 * Synthesizes physically inspired impulse responses for:
 * - Pantheon 43.3 m marble rotunda (~6.2 s RT60 reverberation tail)
 * - Roman Basilica / Nave (~3.1 s RT60)
 * - Campus Martius open plaza (~0.35 s dry slapback)
 */

export type AcousticPreset = 'pantheon' | 'basilica' | 'plaza';

function createImpulseBuffer(ctx: AudioContext, durationSec: number, decay: number, brightness: number): AudioBuffer {
  const rate = ctx.sampleRate;
  const len = Math.floor(rate * durationSec);
  const buf = ctx.createBuffer(2, len, rate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const env = Math.pow(1 - i / len, decay);
      const white = Math.random() * 2 - 1;
      lp = lp * (1 - brightness) + white * brightness;
      data[i] = lp * env;
    }
  }
  return buf;
}

export function playAcousticClapTest(preset: AcousticPreset) {
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  const convolver = ctx.createConvolver();

  if (preset === 'pantheon') {
    convolver.buffer = createImpulseBuffer(ctx, 5.8, 2.8, 0.28);
  } else if (preset === 'basilica') {
    convolver.buffer = createImpulseBuffer(ctx, 3.1, 3.4, 0.36);
  } else {
    convolver.buffer = createImpulseBuffer(ctx, 0.55, 5.2, 0.65);
  }

  // Short crisp hand-clap / bronze stone impulse
  const clickLen = Math.floor(ctx.sampleRate * 0.045);
  const clickBuf = ctx.createBuffer(1, clickLen, ctx.sampleRate);
  const d = clickBuf.getChannelData(0);
  for (let i = 0; i < clickLen; i++) {
    d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / clickLen, 4.5);
  }
  const src = ctx.createBufferSource();
  src.buffer = clickBuf;

  const dry = ctx.createGain();
  dry.gain.value = 0.52;
  const wet = ctx.createGain();
  wet.gain.value = preset === 'pantheon' ? 0.92 : preset === 'basilica' ? 0.72 : 0.22;

  src.connect(dry).connect(ctx.destination);
  src.connect(convolver).connect(wet).connect(ctx.destination);
  src.start();

  window.setTimeout(() => void ctx.close().catch(() => undefined), 6500);
}
