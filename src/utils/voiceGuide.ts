/**
 * Zero-API-key local Voice Curator powered by Web Speech API (`speechSynthesis`).
 * Strictly narrates HARQ's real verified content without hallucination or backend calls.
 */

class VoiceGuideController {
  private speaking = false;
  private listeners = new Set<(speaking: boolean) => void>();

  public isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  public isSpeaking(): boolean {
    return this.speaking;
  }

  public subscribe(cb: (speaking: boolean) => void): () => void {
    this.listeners.add(cb);
    return () => { this.listeners.delete(cb); };
  }

  private emit(val: boolean) {
    this.speaking = val;
    this.listeners.forEach((cb) => cb(val));
  }

  public stop() {
    if (!this.isSupported()) return;
    window.speechSynthesis.cancel();
    this.emit(false);
  }

  public speak(text: string, lang: 'es' | 'en' = 'es') {
    if (!this.isSupported() || !text.trim()) return;
    this.stop();
    const utter = new SpeechSynthesisUtterance(text.replace(/\s+/g, ' ').trim());
    const targetPrefix = lang === 'es' ? 'es' : 'en';
    const voices = window.speechSynthesis.getVoices();
    const match =
      voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix) && /natural|neural|google|microsoft/i.test(v.name)) ??
      voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix));
    if (match) utter.voice = match;
    utter.lang = lang === 'es' ? 'es-ES' : 'en-US';
    utter.rate = 0.96;
    utter.pitch = 0.98;
    utter.onend = () => this.emit(false);
    utter.onerror = () => this.emit(false);
    this.emit(true);
    window.speechSynthesis.speak(utter);
  }
}

export const voiceGuide = new VoiceGuideController();
