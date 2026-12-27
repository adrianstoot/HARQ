import { lazy, Suspense, useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useHarqSpringEntrance } from '@/hooks/useHarqSpring';
import { Box, MapPin, X } from 'lucide-react';
import type { Map as Globe } from 'maplibre-gl';
import type { Language } from '@/types/harq';
import links from '@/data/v51Links.json';
import { V5_ANCIENT_MODERN_PAIRS as pairs, V5_WALKABLE_CITIES as cities,
  type V5AncientModernPair, type V5OfflinedLandmark } from '@/data/v5Data';
import './atlasAccess.css';

const Viewer = lazy(() => import('./V5ModelViewer').then(m => ({ default: m.V5ModelViewer })));
const Compare = lazy(() => import('./V5AncientModernModal').then(m => ({ default: m.V5AncientModernModal })));
const Walk = lazy(() => import('./V5CityWalkOverlay').then(m => ({ default: m.V5CityWalkOverlay })));
type Link = { qid?: string; studio?: boolean; nearby: { qid: string; title: string }[] };
export function atlasLink(id: string): Link | undefined {
  return (links as Record<string, Link>)[id];
}
type View = { pair: V5AncientModernPair } | { model: string } | { city: string };
function Model({ qid, lang, close }: { qid: string; lang: Language; close: () => void }) {
  const [item, setItem] = useState<V5OfflinedLandmark>();
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    void import('@/data/v5OfflinedIndex.json').then(m => {
      const match = m.default.items.find(i => i.qid === qid);
      if (active && match) setItem(match as V5OfflinedLandmark);
      else if (active) setError(true);
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [qid]);
  if (!item) return <button className="atlas-wait" onClick={close}>{error ? '× ' + qid : '3D …'}</button>;
  return <Viewer lang={lang} landmark={item} onClose={close}
    onOpenHarq3D={id => { window.location.hash = '#/3d/' + id; }} />;
}

export function AtlasAccess({ lang, workId, globe }: { lang: Language; workId?: string; globe?: Globe | null }) {
  const es = lang === 'es';
  const [view, setView] = useState<View>();
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLElement>(null);
  useHarqSpringEntrance(panel, [open], { y: -7, scale: 0.99 });
  const [selected, select] = useState(pairs.find(p => p.id === 'alexandria-250')!);
  const origin = useRef<HTMLElement | null>(null);
  const link = workId && atlasLink(workId);
  const pair = workId && pairs.find(p => p.harqWorkId === workId);
  function close() { setView(undefined); origin.current?.focus(); }
  useEffect(() => {
    if (!view) return;
    origin.current = document.activeElement as HTMLElement | null;
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); close(); }
    };
    window.addEventListener('keydown', escape, true);
    return () => window.removeEventListener('keydown', escape, true);
  }, [view]);
  const focus = (p: V5AncientModernPair) => {
    select(p);
    globe?.flyTo({ center: [p.lng, p.lat], zoom: Math.min(p.zoom, globe.getMaxZoom()), pitch: p.pitch, duration: 1300 });
  };
  if (workId && !link && !pair) return null;
  return <>
    {workId ? <>
      {link && link.qid && <button type="button" className="wrh-dock-3d is-ready" data-record-v5={link.qid}
        onClick={() => setView({ model: link.qid! })}><Box size={15} />{es ? 'Ver 3D CC BY (V5)' : 'View 3D CC BY (V5)'}</button>}
      {pair && <button type="button" className="wrh-dock-util" onClick={() => setView({ pair })}>
        {es ? 'Antiguo ↔ Actual' : 'Then ↔ Now'}</button>}
      {link && link.nearby.length > 0 && <select className="atlas-around" aria-label={es ? 'Otros edificios del entorno' : 'Other buildings nearby'}
        value="" onChange={e => setView({ model: e.target.value })}>
        <option value="" disabled>{es ? 'Entorno 3D' : 'Nearby 3D'}</option>
        {link.nearby.map(o => <option value={o.qid} key={o.qid}>{o.title}</option>)}
      </select>}
    </> : <aside className="past-atlas" data-period-atlas>
      <button className="period-switch" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? <X size={15}/> : <MapPin size={15}/>} {es ? 'Atlas histórico' : 'Historical atlas'}
      </button>
      {open && <section ref={panel}>
        <span>{es ? 'Ciudad · Época' : 'City · Period'}</span>
        <select value={selected.id} aria-label={es ? 'Época' : 'Period'}
          onChange={e => focus(pairs.find(p => p.id === e.target.value)!)}>
          {pairs.map(p => <option key={p.id} value={p.id}>{es ? p.ancientTitle.es : p.ancientTitle.en}</option>)}
        </select>
        <button type="button" className="past-focus" onClick={() => focus(selected)}>
          <img alt="" src={'./' + selected.ancientPreview} />
          <span><MapPin size={14}/> {selected.lat.toFixed(4)}° · {selected.lng.toFixed(4)}°</span>
        </button>
        <strong>{es ? selected.epistemicStatus : ({ especulativo: 'Speculative', documentado: 'Documented', reconstruido: 'Reconstructed', pendiente: 'Pending' })[selected.epistemicStatus]}</strong>
        <p>{es ? selected.epistemicNote.es : selected.epistemicNote.en}</p>
        {selected.walkableCityId && <button className="past-enter" onClick={() => setView({ city: selected.walkableCityId! })}>{es ? 'Aterrizar' : 'Land'} · 3D</button>}
        {selected.offlinedQid && <button className="past-enter" onClick={() => setView({ model: selected.offlinedQid! })}>
          {selected.offlinedQid === 'Q37200' ? (es ? 'Desmontable' : 'Exploded view') : (es ? 'Ver modelo' : 'View model')} · 3D</button>}
        <button onClick={() => setView({ pair: selected })}>{es ? 'Antiguo ↔ Actual' : 'Then ↔ Now'}</button>
      </section>}
    </aside>}
    {view && createPortal(<Suspense fallback={<button className="atlas-wait" onClick={close}>3D …</button>}>
      {'model' in view && <Model key={view.model} qid={view.model} lang={lang} close={close} />}
      {'city' in view && <Walk city={cities.find(c => c.id === view.city)!} lang={lang} onExit={close}/>}
      {'pair' in view && <Compare pair={view.pair} lang={lang} onClose={close}
        onFlyToGlobe={() => globe ? focus(view.pair) : (window.location.hash = '#/globo/obra/' + workId)}
        onOpenWalkableCity={city => setView({ city })} onOpenOfflinedQid={model => setView({ model })}
        onOpenHarqWork={workId ? undefined : id => { window.location.hash = '#/obra/' + id; }} />}
    </Suspense>, document.body)}
  </>;
}
