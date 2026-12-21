import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ExternalLink, Map, RotateCcw } from 'lucide-react';
import type { AppSettings } from '@/types/harq';
import { ambientAudio } from '@/utils/ambientAudio';
import type { LocalPoint as Position } from '@/geo/rhodes';
import tourStyles from './rhodesTour.css?inline';

type RhodesWindow = Window & {
  rodas?: {
    player: { position: Position };
    audio: { pause(value: boolean): void; toggle(): void; diagnostics(): { enabled: boolean } };
  };
};

function HarbourArrival({ es, still, progress, ready }: {
  es: boolean; still: boolean; progress: number; ready: boolean;
}) {
  const film = useRef<HTMLVideoElement>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [finished, setFinished] = useState(false);
  const base = import.meta.env.BASE_URL + 'assets/rodas/';
  const poster = base + 'puerto.jpg';
  useEffect(() => {
    if (!ready) return;
    const id = window.setTimeout(() => setFinished(true), still ? 0 : 460);
    return () => window.clearTimeout(id);
  }, [ready, still]);
  useEffect(() => {
    const video = film.current;
    if (!video || ready) return;
    // Keep the approach unhurried on a slow connection. If it runs out,
    // hold the final harbour frame rather than jumping back out to sea.
    const delta = Number.isFinite(video.duration) ? video.duration * progress / 100 - video.currentTime : 0;
    video.playbackRate = Math.max(.80, Math.min(1.12, 1 + delta * .04));
  }, [ready, progress]);
  if (finished) return null;
  return <div className="rhodes-arrival" data-ready={ready} aria-hidden={ready}>
    {still || unavailable ? <img src={poster} alt="" /> :
      <video ref={film} muted autoPlay playsInline disablePictureInPicture aria-hidden="true"
        poster={poster} src={base + 'llegada.mp4'} onError={() => setUnavailable(true)} />}
    <div className="rhodes-arrival-copy">
      <small>{es ? 'Mar Egeo   ·   280 a. C.' : 'Aegean Sea   ·   280 BC'}</small>
      <h2>{es ? 'Rodas' : 'Rhodes'}</h2>
      <div className="rhodes-progress">
        <span>{es ? 'Preparando el recorrido' : 'Preparing your tour'}</span>
        <span>{progress > 0 ? Math.round(progress) + '%' : '…'}</span>
      </div>
      <progress aria-label={es ? 'Carga del recorrido' : 'Tour loading'} max={100} value={progress || undefined} />
    </div>
  </div>;
}

interface RhodesTourProps {
  reduceMotion?: boolean;
  lang: AppSettings['lang'];
  soundEnabled?: boolean;
  vista: number;
  onExit: (position?: Position) => void;
}

// The published Rodas build exposes its visitor and sound controls in ?test mode.
// Keep the game in its own document so its render loop, keyboard and audio die with it.
export function RhodesTour({ lang, soundEnabled = false, reduceMotion = false, vista, onExit }: RhodesTourProps) {
  const es = lang === 'es';
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [progress, setProgress] = useState(0);
  const still = reduceMotion || !!(navigator as Navigator & {connection?: {saveData?: boolean}}).connection?.saveData ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [attempt, retry] = useState(0);
  const [phase, setPhase] = useState<'loading' | 'ready' | 'failed'>('loading');
  const failed = phase === 'failed';
  const query = vista === 0 ? 'arrival' : `vista=${vista}`;
  const title = es ? 'Rodas · La ciudad de Helios' : 'Rhodes · The city of Helios';
  const exit = useRef(onExit);
  useLayoutEffect(() => { exit.current = onExit; }, [onExit]);
  const leave = useCallback(() => {
    const game = (frame.current?.contentWindow as RhodesWindow | null)?.rodas;
    const p = game?.player.position;
    exit.current(p && Number.isFinite(p.x) && Number.isFinite(p.z) ? { x: p.x, y: p.y, z: p.z } : undefined);
  }, []);

  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    ambientAudio.setScene('silent');
    return () => {
      node.close();
      ambientAudio.setScene('menu');
    };
  }, []);

  useEffect(() => {
    if (failed) return;
    const iframe = frame.current!;
    const fail = () => setPhase('failed');
    const listeners = new AbortController();
    const { signal } = listeners;
    let watchdog: number;
    let observer: MutationObserver | undefined;

    // Keep ArchiTool's return control in fullscreen, including when F is pressed.
    const fullscreen = (event: Event) => {
      if (!document.fullscreenEnabled) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const request = document.fullscreenElement ? document.exitFullscreen() : stage.current?.requestFullscreen();
      request?.catch(() => iframe.focus());
    };

    const connect = () => {
      const doc = iframe.contentDocument;
      const win = iframe.contentWindow as RhodesWindow | null;
      const canvas = doc?.getElementById('game-canvas');
      const loader = doc?.getElementById('loading');
      if (!doc || !win || !canvas || !loader) return fail();
      const style = doc.createElement('style');
      style.textContent = tourStyles;
      doc.head.append(style);
      doc.body.classList.add('rhodes-model');
      doc.getElementById('full')?.addEventListener('click', fullscreen, { capture: true, signal });
      win.addEventListener('keydown', (event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
        if (event.code === 'KeyF') return fullscreen(event);
        if (event.key !== 'Escape') return;
        // Give the native itinerary and pointer lock the first Escape.
        event.preventDefault();
        if (doc.pointerLockElement || !doc.getElementById('panel')?.hidden || document.fullscreenElement) return;
        event.stopImmediatePropagation();
        leave();
      }, { capture: true, signal });
      canvas.addEventListener('webglcontextlost', fail, { signal });
      const check = () => {
        window.clearTimeout(watchdog);
        if (canvas.dataset.ready === 'true') {
          observer?.disconnect();
          const audio = win.rodas?.audio;
          if (!soundEnabled && audio?.diagnostics().enabled) {
            // Without a running audio context, toggle alone would start playback.
            audio.pause(true);
            audio.toggle();
            audio.pause(false);
          }
          setProgress(100);
          setPhase('ready');
          canvas.focus({ preventScroll: true });
        } else if (loader.querySelector('i')?.style.width === '100%') {
          // Rodas also completes the progress bar on a missing model or WebGL error.
          fail();
        } else {
          const width = Number.parseFloat(loader.querySelector('i')?.style.width || '0');
          if (Number.isFinite(width)) setProgress(Math.min(99, Math.max(0, width)));
          watchdog = window.setTimeout(fail, 120_000);
        }
      };
      observer = new MutationObserver(check);
      observer.observe(loader, { attributes: true, childList: true, subtree: true });
      observer.observe(canvas, { attributes: true, attributeFilter: ['data-ready'] });
      check();
    };
    if (iframe.contentDocument?.getElementById('game-canvas')) connect();
    else {
      watchdog = window.setTimeout(fail, 120_000);
      iframe.addEventListener('load', connect, { once: true, signal });
    }
    return () => {
      window.clearTimeout(watchdog);
      observer?.disconnect();
      listeners.abort();
    };
  }, [attempt, failed, leave, soundEnabled, vista]);

  const itinerary = () => {
    frame.current?.contentDocument?.getElementById('map')?.click();
    frame.current?.focus();
  };

  return (
    <dialog ref={dialog} className="rhodes-tour" aria-label={title} dir="ltr"
      onCancel={(event) => { event.preventDefault(); leave(); }}>
      <style>{tourStyles}</style>
      <div ref={stage} className="rhodes-stage">
        <div className="rhodes-tools">
          <button type="button" onClick={leave} data-rhodes-return>
            <ArrowLeft size={16} /> {es ? 'Volver al mapa' : 'Back to map'}
          </button>
          <div className="rhodes-keys">
            <span><kbd>WASD</kbd> {es ? 'Moverse' : 'Move'}</span>
            <span><kbd>C</kbd> {es ? 'Cámara' : 'Camera'}</span>
            <span><kbd>V</kbd> {es ? 'Volar' : 'Fly'}</span>
            <span><kbd>Esc</kbd> {es ? 'Salir' : 'Exit'}</span>
          </div>
          <span className="rhodes-touch">{es ? 'Arrastra para mirar · Usa el mando para caminar' : 'Drag to look · Use the joystick to walk'}</span>
          {phase === 'ready' ? (
            <button type="button" onClick={itinerary}>
              <Map size={16} /> {es ? 'Destinos' : 'Destinations'} <kbd>M</kbd>
            </button>
          ) : <span className="rhodes-name">{es ? 'Rodas' : 'Rhodes'} · 3D</span>}
        </div>
        {!failed && <HarbourArrival key={'film-' + attempt} es={es} still={still} progress={progress} ready={phase === 'ready'} />}
        {!failed ? (
          <iframe key={attempt} ref={frame} title={title} allowFullScreen onError={() => setPhase('failed')}
            src={`${import.meta.env.BASE_URL}rodas/index.html?test&${query}`} />
        ) : (
          <div className="rhodes-failure" role="alert">
            <h2>{title}</h2>
            <p>{es ? 'No se pudo cargar el recorrido. Comprueba la conexión y que el navegador admita WebGL 2.'
              : 'Unable to load the tour. Check your connection and WebGL 2 support.'}</p>
            <button type="button" onClick={() => { setProgress(0); retry(n => n + 1); setPhase('loading'); }}>
              <RotateCcw size={15} /> {es ? 'Reintentar' : 'Retry'}
            </button>
            <a href={`https://adrianstoot.github.io/rodas/?${query}`} target="_blank" rel="noopener noreferrer">
              {es ? 'Abrir el recorrido original' : 'Open the original tour'} <ExternalLink size={14} />
            </a>
          </div>
        )}
      </div>
    </dialog>
  );
}
