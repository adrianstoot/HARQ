import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { ArrowLeft, ArrowUpRight, Compass, Cpu, DollarSign, Layers, Landmark, Sun } from 'lucide-react';
import type { AppSettings, ArchiveWork } from '@/types/harq';
import {
  CIVILIZATION_UNITS,
  getCivilizationBundle,
  type CivilizationUnit,
} from '@/data/civilizationsLenses';
import { loadClippedWorld } from '@/geo/clippedEmpires';
import { HISTORICAL_WORLDS } from '@/data/moroccoWorld';
import { LivingLoadingScreen } from '@/components/ui/LivingLoadingScreen';
import { getLoadingConfig } from '@/data/loadingScreens';
import { t } from '@/data/translations';
import { ambientAudio } from '@/utils/ambientAudio';
import './civilizations.css';
import './voyageHud.css';
import { historicalStyle, paintCoast, duration, glide, navigateStrip } from '@/geo/voyageAtlas';

interface CivilizationsScreenProps {
  settings: AppSettings;
  onBack: () => void;
  onOpenRecord: (work: ArchiveWork) => void;
  onOpenAuthor: (authorId: string) => void;
}

export const CivilizationsScreen: React.FC<CivilizationsScreenProps> = ({
  settings,
  onBack,
  onOpenRecord,
  onOpenAuthor,
}) => {
  const es = settings.lang === 'es';
  const [panel,setPanel] = useState<'history'|'map'|'works'>('history');
  const [selectedId, setSelectedId] = useState<string>('roma');
  const [showLoader, setShowLoader] = useState(true);

  const mapHostRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);

  const civ: CivilizationUnit = useMemo(
    () => CIVILIZATION_UNITS.find((c) => c.id === selectedId) ?? CIVILIZATION_UNITS[0],
    [selectedId],
  );
  const bundle = useMemo(() => getCivilizationBundle(civ), [civ]);

  useEffect(() => {
    if (!showLoader) {
      if (civ.id === 'egipto') ambientAudio.setScene('era-antiquity');
      else if (civ.id === 'grecia' || civ.id === 'roma') ambientAudio.setScene('era-classical');
      else if (civ.id === 'industrial' || civ.id === 'moderno') ambientAudio.setScene('era-modern');
      else ambientAudio.setScene('era-medieval');
    }
  }, [civ.id, showLoader]);

  // Use the same borderless globe as the other historical simulations.
  useEffect(() => {
    if (!mapHostRef.current) return;
    const map = new maplibregl.Map({
      container: mapHostRef.current,
      style: historicalStyle(),
      center: [civ.camera.lng, civ.camera.lat],
      zoom: civ.camera.zoom,
      pitch: 24,
      attributionControl: false,
    });
    mapRef.current = map;

    map.on('load', () => {
      paintCoast(map);
      try {
        map.setSky({ 'sky-color': '#050d1d', 'horizon-color': '#18365c', 'atmosphere-blend': 0.62 } as Parameters<maplibregl.Map['setSky']>[0]);
      } catch { /* ignore */ }
      map.addSource('civ-emp', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addLayer({ id: 'civ-emp-fill', type: 'fill', source: 'civ-emp', paint: { 'fill-color': ['get', 'fill'], 'fill-opacity': 0.34 } });
      map.addLayer({ id: 'civ-emp-line', type: 'line', source: 'civ-emp', paint: { 'line-color': ['get', 'border'], 'line-width': 1.8 } });
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fly camera, load clipped semi-transparent empire & pin works
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    map.flyTo({ center: [civ.camera.lng, civ.camera.lat], zoom: civ.camera.zoom, pitch: 26, duration: duration(1100), easing: glide });

    const markers: maplibregl.Marker[] = [];
    let disposed = false;
    const sync = () => {
      if(disposed) return;
      for (const w of bundle.works.slice(0, 32)) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'hq-civ-pin';
        btn.style.background = civ.accent;
        btn.title = t(w.title, settings.lang);
        btn.ariaLabel=btn.title;
        btn.onclick = () => onOpenRecord(w);
        markers.push(new maplibregl.Marker({ element: btn }).setLngLat([w.lng, w.lat]).addTo(map));
      }

      const empSrc = map.getSource('civ-emp') as maplibregl.GeoJSONSource | undefined;
      if (civ.empireWorldId) {
        const meta = HISTORICAL_WORLDS[civ.empireWorldId];
        const ep = meta.epochs[meta.defaultExploreIndex] ?? meta.epochs[0];
        void loadClippedWorld(civ.empireWorldId).then((loaded) => {
          const data = loaded?.[ep.id];
          if (!disposed && data && empSrc) empSrc.setData(data.territories);
        });
      } else {
        empSrc?.setData({ type: 'FeatureCollection', features: [] });
      }
    };

    if (map.getSource('civ-emp')) sync();
    else map.once('load', sync);

    return () => {disposed=true; map.off('load', sync); markers.forEach((m) => m.remove());};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [civ, bundle.works, settings.lang]);

  return (
    <div className="hq-civ-shell" data-harq-civilizations-screen data-voyage-panel={panel} style={{ ['--civ-accent' as string]: civ.accent }}>
      <div ref={mapHostRef} className="hq-civ-map" />

      {/* Top Organic Header + Civ Selector */}
      <header className="hq-civ-top">
        <div className="flex items-center gap-3">
          <button type="button" className="hq-civ-btn" onClick={onBack}>
            <ArrowLeft size={12} /> {es ? 'Volver' : 'Back'}
          </button>
          <div>
            <div className="hq-civ-kicker"><Compass size={10} className="inline mr-1" /> HARQ · {es ? 'CIVILIZACIONES Y LENTES' : 'CIVILIZATIONS & LENSES'}</div>
            <h1 className="hq-civ-h1">{es ? civ.nameEs : civ.nameEn}</h1>
          </div>
        </div>

        <nav className="hq-civ-strip" onKeyDown={navigateStrip} aria-label={es ? 'Civilizaciones' : 'Civilizations'}>
          {CIVILIZATION_UNITS.map((c) => (
            <button
              key={c.id}
              type="button"
              data-civ-btn={c.id}
              className={`hq-civ-btn ${c.id === civ.id ? 'is-active' : ''}`}
              aria-pressed={c.id===selectedId}
              onClick={() => setSelectedId(c.id)}
            >
              <i className="hq-civ-dot" style={{ background: c.accent }} />
              {es ? c.nameEs.split('·')[0].trim() : c.nameEn.split('·')[0].trim()}
            </button>
          ))}
        </nav>
      </header>

      {/* Left Organic Palette: The 4 Scientific Lenses */}
      <nav className="voyage-switch" aria-label={es?'Vista':'View'}>
        {(['history','map','works'] as const).map((id,i)=>
          <button type="button" key={id} onClick={()=>setPanel(id)} aria-pressed={panel===id}>
            {(es?['Historia','Globo','Obras']:['History','Globe','Works'])[i]}
          </button>)}
      </nav>
      <aside key={'history-'+civ.id} className="hq-civ-left" data-harq-civ-lenses>
        <div className="hq-civ-rim" aria-hidden="true" />
        <div className="relative h-28 overflow-hidden bg-black">
          <img src={civ.heroImage} alt={civ.nameEs} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060c16] via-transparent to-transparent" />
          <span className="hq-civ-span">{civ.spanLabel}</span>
        </div>

        <p className="text-[11.5px] leading-snug text-slate-200/88 text-justify px-1 m-0">
          {es ? civ.summaryEs : civ.summaryEn}
        </p>

        <div className="hq-civ-lens">
          <span><Cpu size={11} /> {es ? 'Técnica y material' : 'Technique & material'}</span>
          <p>{es ? civ.keyTechEs : civ.keyTechEn}</p>
        </div>
        <div className="hq-civ-lens">
          <span><Sun size={11} /> {es ? 'Clima y territorio' : 'Climate & territory'}</span>
          <p>{es ? civ.climateEs : civ.climateEn}</p>
        </div>
        <div className="hq-civ-lens">
          <span><DollarSign size={11} /> {es ? 'Economía' : 'Economy'}</span>
          <p>{es ? civ.economyEs : civ.economyEn}</p>
        </div>
        <div className="hq-civ-lens">
          <span><Landmark size={11} /> {es ? 'Poder y religión' : 'Power & religion'}</span>
          <p>{es ? civ.powerEs : civ.powerEn}</p>
        </div>
      </aside>

      {/* Right Organic Palette: Linked Works, Cities, HARTE & Codex Figures */}
      <aside key={'works-'+civ.id} className="hq-civ-right">
        <div className="hq-civ-rim" aria-hidden="true" />
        <div className="hq-civ-kicker"><Layers size={11} className="inline mr-1" /> {es ? 'OBRAS VINCULADAS' : 'LINKED WORKS'} ({bundle.works.length})</div>
        <div className="hq-civ-list">
          {bundle.works.slice(0, 8).map((w) => (
            <button key={w.id} type="button" onClick={() => onOpenRecord(w)} className="hq-civ-row">
              <span className="min-w-0">
                <strong className="block text-[11px] truncate text-[#fff5dd]">{t(w.title, settings.lang)}</strong>
                <small className="font-mono text-[8.5px] text-[#8ccaff]">{t(w.city, settings.lang)} · {t(w.dateLabel, settings.lang)}</small>
              </span>
              <ArrowUpRight size={11} className="text-[#f0cf88] shrink-0" />
            </button>
          ))}
        </div>

        {bundle.figures.length > 0 && (
          <>
            <div className="hq-civ-kicker mt-2">{es ? 'FIGURAS DEL CODEX' : 'KEY FIGURES'} ({bundle.figures.length})</div>
            <div className="flex flex-wrap gap-1.5">
              {bundle.figures.map((fig) => (
                <button key={fig.id} type="button" className="hq-civ-btn" onClick={() => onOpenAuthor(fig.id)}>
                  {es ? fig.name : (fig.nameEn ?? fig.name)}
                </button>
              ))}
            </div>
          </>
        )}

        {bundle.harte.length > 0 && (
          <>
            <div className="hq-civ-kicker mt-2">HARTE ({bundle.harte.length})</div>
            <div className="hq-civ-list">
              {bundle.harte.slice(0, 4).map((h) => (
                <div key={h.id} className="hq-civ-row" style={{ cursor: 'default' }}>
                  <span className="text-[10.5px] text-[#fff4d8] truncate">{es ? h.nombreEs : h.nombreEn}</span>
                  <small className="font-mono text-[8.5px] text-slate-400 shrink-0">{h.fechas.texto.slice(0, 10)}</small>
                </div>
              ))}
            </div>
          </>
        )}
      </aside>

      {showLoader && (
        <LivingLoadingScreen
          config={getLoadingConfig('civilizations')}
          lang={settings.lang}
          onComplete={() => setShowLoader(false)}
        />
      )}
    </div>
  );
};
