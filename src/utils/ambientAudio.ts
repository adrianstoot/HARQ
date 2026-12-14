/**
 * HARQ Ambient Soundtrack Engine
 * Plays the curated HARQ architectural ambient soundtrack (assets/audio/harq-ambient.mp3)
 * on a seamless loop with smooth fade-in, live volume modulation, and gentle fade-out.
 */
class AmbientAudioEngine {
  private audio: HTMLAudioElement | null = null;
  private clickCtx: AudioContext | null = null;
  private fadeTimer: number | null = null;
  private isPlaying = false;
  private targetVolume = 0.65;
  private unlockHandler: (() => void) | null = null;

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

  private fadeVolume(target: number, durationMs: number, onComplete?: () => void) {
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
      // Ease-out cubic curve for smooth acoustic transitions
      const eased = 1 - Math.pow(1 - ratio, 3);
      audio.volume = Math.max(0, Math.min(1, startVol + (clampedTarget - startVol) * eased));
      if (ratio >= 1) {
        this.clearFade();
        audio.volume = clampedTarget;
        onComplete?.();
      }
    }, 30);
  }

  public setVolume(vol: number) {
    this.targetVolume = Math.max(0.02, Math.min(1, vol));
    if (this.audio && this.isPlaying) {
      this.fadeVolume(this.targetVolume, 220);
    }
  }

  public start(volume = 0.65) {
    this.targetVolume = Math.max(0.02, Math.min(1, volume));
    const audio = this.ensureAudio();

    if (this.isPlaying && !audio.paused) {
      this.fadeVolume(this.targetVolume, 220);
      return;
    }

    this.isPlaying = true;
    this.clearUnlock();
    this.clearFade();

    const beginPlayback = () => {
      if (!this.isPlaying) return;
      audio.volume = Math.min(audio.volume, 0.02);
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (this.isPlaying) {
              this.fadeVolume(this.targetVolume, 1200);
            }
          })
          .catch(() => {
            // Browser autoplay policy blocked initial playback; unlock on next user gesture
            this.clearUnlock();
            this.unlockHandler = () => {
              this.clearUnlock();
              if (this.isPlaying) beginPlayback();
            };
            window.addEventListener('pointerdown', this.unlockHandler, { once: true });
            window.addEventListener('keydown', this.unlockHandler, { once: true });
          });
      } else {
        this.fadeVolume(this.targetVolume, 1200);
      }
    };

    beginPlayback();
  }

  public stop() {
    this.clearUnlock();
    if (!this.isPlaying) return;
    this.isPlaying = false;

    const audio = this.audio;
    if (!audio) return;

    this.fadeVolume(0, 650, () => {
      if (!this.isPlaying) {
        audio.pause();
      }
    });
  }

  public playSubtleClick() {
    if (!this.isPlaying) return;
    try {
      if (!this.clickCtx) {
        const AudioCtx =
          window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.clickCtx = new AudioCtx();
      }
      if (this.clickCtx.state === 'suspended') {
        void this.clickCtx.resume();
      }
      const now = this.clickCtx.currentTime;
      const osc = this.clickCtx.createOscillator();
      const gain = this.clickCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.045);
      gain.gain.setValueAtTime(0.025, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
      osc.connect(gain);
      gain.connect(this.clickCtx.destination);
      osc.start(now);
      osc.stop(now + 0.055);
    } catch {
      // ignore if audio context unavailable
    }
  }
}

export const ambientAudio = new AmbientAudioEngine();
