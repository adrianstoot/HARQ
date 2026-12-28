import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Compass, Info, ShieldCheck, Smartphone, Keyboard } from 'lucide-react';
import type { Language } from '@/types/harq';
import type { V5WalkableCity, EpistemicStatus } from '@/data/v5Data';
import { probeRenderBackend, formatBackendBadge, type BackendCapabilities } from '@/three/webgpuSupport';

interface V5CityWalkOverlayProps {
  city: V5WalkableCity;
  lang: Language;
  returnLabel?: string;
  onExit: () => void;
}

const EPISTEMIC_LABEL: Record<EpistemicStatus, { es: string; en: string; cls: string }> = {
  documentado: {
    es: 'Documentado',
    en: 'Documented',
    cls: 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200',
  },
  reconstruido: {
    es: 'Reconstruido',
    en: 'Reconstructed',
    cls: 'border-[#e4c587]/45 bg-[#e4c587]/15 text-[#f6e4bc]',
  },
  especulativo: {
    es: 'Especulativo',
    en: 'Speculative',
    cls: 'border-amber-400/45 bg-amber-500/15 text-amber-200',
  },
  pendiente: {
    es: 'Pendiente licencia',
    en: 'Pending license',
    cls: 'border-rose-400/45 bg-rose-500/15 text-rose-200',
  },
};

export const V5CityWalkOverlay: React.FC<V5CityWalkOverlayProps> = ({ city, lang, onExit, returnLabel }) => {
  const es = lang === 'es' && city.id !== 'forbidden-city';
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const nativeControls = city.bundleUrl?.startsWith('assets/v6/') || ['edinburgh', 'bolivia', 'manhattan', 'forbidden-city'].includes(city.id);
  const closeRef = useRef(onExit);
  closeRef.current = onExit;
  const attachFrame = () => {
    const frame = iframeRef.current?.contentWindow;
    if (!frame) return;
    frame.focus();
    frame.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeRef.current();
    }, true);
  };
  const [backendCap, setBackendCap] = useState<BackendCapabilities | null>(null);
  const [touchPad, setTouchPad] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );

  useEffect(() => {
    probeRenderBackend().then(setBackendCap).catch(() => {});
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onExit();
    };
    const onMessage = (event: MessageEvent) => {
      if (event.origin === window.location.origin && event.source === iframeRef.current?.contentWindow
        && event.data?.type === 'harq:exit-city') onExit();
    };
    window.addEventListener('message', onMessage);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('message', onMessage);
      window.removeEventListener('keydown', onKey);
    };
  }, [onExit]);

  const dispatchKey = (key: string, code: string, type: 'keydown' | 'keyup') => {
    try {
      const win = iframeRef.current?.contentWindow;
      if (!win) return;
      win.dispatchEvent(new KeyboardEvent(type, { key, code, bubbles: true }));
    } catch {
      // Sandboxed focus fallback
    }
  };

  const badge = EPISTEMIC_LABEL[city.epistemicStatus];
  const srcUrl = city.bundleUrl ? `./${city.bundleUrl}` : '';

  return (
    <div
      className="fixed inset-0 z-[1300] bg-[#06090e] text-[#eae3d2] flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={es ? city.name.es : city.name.en}
      data-v5-city-walk={city.id}
      style={nativeControls && !['edinburgh', 'bolivia'].includes(city.id) ? {paddingTop: '76px'} : undefined}
    >
      {/* Same-origin sandboxed walkable city bundle (zero external URLs) */}
      {srcUrl ? (
        <iframe
          ref={iframeRef}
          onLoad={attachFrame}
          src={srcUrl + (city.id === 'penn' ? '?quality=low&enter=1&view=concourse&t=1910-10-12T16:00:00Z' : city.id === 'manhattan' ? '?lang=en&start=ride&island=1' : city.id === 'kowloon-1989' ? '?walk=street&muted' : es ? '?lang=es' : '?lang=en')}
          title={es ? city.name.es : city.name.en}
          className="w-full h-full min-h-0 border-0 flex-1"
          allow="fullscreen"
        />
      ) : (
        <div className="flex-1 flex items-center justify-center p-6 text-sm font-mono text-[#e4c587]">
          {es ? 'Paquete de ciudad pendiente de compilación.' : 'City bundle pending build.'}
        </div>
      )}

      {/* Organic golden holographic top HUD bar */}
      <div className="pointer-events-none fixed top-0 left-0 right-0 z-[1310] flex items-start justify-between gap-2 p-2.5 sm:p-4">
        <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-[#e4c587]/45 bg-[#090d14]/82 backdrop-blur-md px-2 py-1.5 shadow-[0_8px_32px_rgba(0,0,0,0.45)]">
          <button
            type="button"
            onClick={onExit}
            data-v5-city-exit
            className="inline-flex items-center gap-1.5 rounded-full bg-[#e4c587] px-3 py-1.5 min-h-11 text-xs font-mono font-semibold uppercase tracking-[0.12em] text-[#111317] hover:bg-[#f0d8a2] transition"
          >
            <ArrowLeft size={13} /> {returnLabel ?? (es ? 'Volver al globo' : 'Back to globe')}
          </button>
          <div className="hidden md:flex flex-col pr-2 max-w-[46vw] leading-tight">
            <span className="text-xs font-semibold leading-tight text-[#f6eedb]">
              {es ? city.name.es : city.name.en}
            </span>
            <span className="text-xs font-mono truncate text-[#e4c587]/85">
              {city.lat.toFixed(4)}°, {city.lng.toFixed(4)}° · {city.author} · {city.license}
            </span>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <span className={`hidden md:inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-mono uppercase tracking-[0.14em] backdrop-blur-md ${badge.cls}`}>
            <ShieldCheck size={11} /> {es ? badge.es : badge.en}
          </span>
          <span className="hidden sm:inline-flex rounded-full border border-white/20 bg-[#090d14]/80 backdrop-blur-md px-2.5 py-1 text-xs font-mono text-white/80">
            {formatBackendBadge(backendCap, 'webgl2')}
          </span>
          {!nativeControls && <button
            type="button"
            onClick={() => setTouchPad((v) => !v)}
            aria-label={es ? 'Controles táctiles' : 'Touch controls'}
            className="w-11 h-11 rounded-full border border-white/25 bg-[#090d14]/82 backdrop-blur-md flex items-center justify-center text-[#e4c587] hover:border-[#e4c587]/60"
          >
            {touchPad ? <Keyboard size={15} /> : <Smartphone size={15} />}
          </button>}
          <button
            type="button"
            onClick={() => setInfoOpen((v) => !v)}
            aria-label={es ? 'Información y licencia' : 'Info and license'}
            className="w-11 h-11 rounded-full border border-[#e4c587]/35 bg-[#090d14]/82 backdrop-blur-md flex items-center justify-center text-[#e4c587] hover:bg-[#e4c587]/15"
          >
            <Info size={15} />
          </button>
        </div>
      </div>

      {/* Info & license drawer */}
      {infoOpen && (
        <div className="fixed top-16 right-3 sm:right-4 z-[1320] w-[min(320px,calc(100vw-24px))] rounded-2xl border border-[#e4c587]/40 bg-[#090d14]/92 backdrop-blur-md p-3.5 text-xs space-y-2 shadow-2xl">
          <div className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.16em] text-[#e4c587]">
            <Compass size={12} /> {es ? city.eraLabel.es : city.eraLabel.en}
          </div>
          <p className="text-white/85 leading-relaxed">{es ? city.honestNote.es : city.honestNote.en}</p>
          <div className="font-mono text-xs text-white/65 border-t border-white/10 pt-2 space-y-1">
            <div><span className="text-white/45">{es ? 'Autor:' : 'Author:'}</span> {city.author}</div>
            <div><span className="text-white/45">{es ? 'Licencia:' : 'License:'}</span> {city.license}</div>
            <div><span className="text-white/45">{es ? 'Controles:' : 'Controls:'}</span> {es ? city.controls.es : city.controls.en}</div>
            <div><span className="text-white/45">{es ? 'Peso local:' : 'Local bundle:'}</span> {city.bundleMB.toFixed(2)} MB</div>
          </div>
        </div>
      )}

      {/* Bottom compact controls strip */}
      {!nativeControls && <div style={{ bottom: city.id === 'kowloon-1989' ? 'clamp(100px, 17vh, 185px)' : undefined }} className="pointer-events-none fixed bottom-3 left-3 right-3 z-[1310] flex items-end justify-center sm:justify-between gap-2">
        <div className="pointer-events-none hidden sm:flex items-center gap-2 rounded-full border border-[#e4c587]/35 bg-[#090d14]/82 backdrop-blur-md px-3.5 py-1.5 text-xs font-mono text-white/85 mx-auto">
          <span>{es ? city.controls.es : city.controls.en}</span>
          <span className="opacity-40">·</span>
          <span>ESC {es ? 'salir' : 'exit'}</span>
        </div>

        {/* Touch virtual D-pad for mobile 360/390 */}
        {touchPad && (
          <div className="pointer-events-auto grid grid-cols-3 gap-1.5 rounded-2xl border border-[#e4c587]/35 bg-[#090d14]/80 backdrop-blur-md p-2 ml-auto">
            <div />
            {[
              { k: 'w', c: 'KeyW', l: '▲' },
            ].map((b) => (
              <button
                key={b.c}
                type="button"
                onPointerDown={() => dispatchKey(b.k, b.c, 'keydown')}
                onPointerUp={() => dispatchKey(b.k, b.c, 'keyup')}
                onPointerCancel={() => dispatchKey(b.k, b.c, 'keyup')}
                onPointerLeave={() => dispatchKey(b.k, b.c, 'keyup')}
                className="w-11 h-11 rounded-xl border border-[#e4c587]/40 bg-[#e4c587]/15 text-[#f6e4bc] text-sm font-mono active:bg-[#e4c587]/40"
              >
                {b.l}
              </button>
            ))}
            <div />
            {[
              { k: 'a', c: 'KeyA', l: '◀' },
              { k: 's', c: 'KeyS', l: '▼' },
              { k: 'd', c: 'KeyD', l: '▶' },
            ].map((b) => (
              <button
                key={b.c}
                type="button"
                onPointerDown={() => dispatchKey(b.k, b.c, 'keydown')}
                onPointerUp={() => dispatchKey(b.k, b.c, 'keyup')}
                onPointerCancel={() => dispatchKey(b.k, b.c, 'keyup')}
                onPointerLeave={() => dispatchKey(b.k, b.c, 'keyup')}
                className="w-11 h-11 rounded-xl border border-[#e4c587]/40 bg-[#e4c587]/15 text-[#f6e4bc] text-sm font-mono active:bg-[#e4c587]/40"
              >
                {b.l}
              </button>
            ))}
          </div>
        )}
      </div>}
    </div>
  );
};
