import { modernVisits, visits } from '@/data/visits';
import pending from '@/data/v6Pending.json';
import { LocalModel } from './LocalModel';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Footprints,
  Layers,
  ShieldAlert,
  ArrowRight,
  X,
  Search,
  Compass,
  ChevronLeft,
  ChevronRight,
  Wrench,
} from 'lucide-react';
import type { Language } from '@/types/harq';
import {

  V5_ANCIENT_MODERN_PAIRS,
  V5_PENDING_LICENSES,
  type V5OfflinedLandmark,
  type V5WalkableCity,
  type V5AncientModernPair,
} from '@/data/v5Data';
import { probeRenderBackend, formatBackendBadge, type BackendCapabilities } from '@/three/webgpuSupport';

export interface V5LayersState {
  offlined: boolean;
  cities: boolean;
}

interface V5PanelProps {
  open: boolean;
  lang: Language;
  layers: V5LayersState;
  offlinedItems: V5OfflinedLandmark[];
  offlinedLoading: boolean;
  onToggleOpen: () => void;
  onClose: () => void;
  onChangeLayers: (patch: Partial<V5LayersState>) => void;
  onFlyTo: (lng: number, lat: number, zoom?: number, pitch?: number) => void;
  onLocateSite: (item: V5OfflinedLandmark) => void;
  onOpenOfflined: (item: V5OfflinedLandmark) => void;
  onDirectory?:()=>void;
  onEnterCity: (city: V5WalkableCity) => void;
  onOpenPair: (pair: V5AncientModernPair) => void;
}

type V5Tab = 'obras' | 'ciudades' | 'epocas' | 'licencias';
const PAGE_SIZE = 24;

function V5WingSvg() {
  const rim =
    'M 42 18 C 96 38, 184 36, 232 18 C 258 18, 272 54, 266 96 C 258 164, 258 456, 266 524 C 272 566, 258 602, 232 602 C 184 584, 96 582, 42 602 C 18 602, 8 566, 14 524 C 22 456, 22 164, 14 96 C 8 54, 18 18, 42 18 Z';
  return (
    <svg className="hq-gwing-svg" viewBox="0 0 280 620" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="hqWingGrad-v5" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e8c882" stopOpacity="0.88" />
          <stop offset="48%" stopColor="#8fa8c8" stopOpacity="0.48" />
          <stop offset="86%" stopColor="#e8c882" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#9cd0ff" stopOpacity="0.55" />
        </linearGradient>
        <radialGradient id="hqWingFill-v5" cx="50%" cy="18%" r="82%">
          <stop offset="0%" stopColor="#1b2638" stopOpacity="0.86" />
          <stop offset="65%" stopColor="#0c121e" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#070c14" stopOpacity="0.92" />
        </radialGradient>
      </defs>
      <path d={rim} fill="url(#hqWingFill-v5)" stroke="url(#hqWingGrad-v5)" strokeWidth="1.4" />
      <path d={rim} fill="none" stroke="#e8c882" strokeOpacity="0.14" strokeWidth="6" />
    </svg>
  );
}

export const V5Panel: React.FC<V5PanelProps> = ({
  open,
  lang,
  layers,
  offlinedItems,
  offlinedLoading,
  onToggleOpen,
  onClose,
  onChangeLayers,
  onFlyTo,
  onLocateSite,
  onOpenOfflined,
  onDirectory,
  onEnterCity,
  onOpenPair,
}) => {
  const es = lang === 'es';
  const [tab, setTab] = useState<V5Tab>('ciudades');
  const [query, setQuery] = useState('');
  const [onlyConflicts, setOnlyConflicts] = useState(false);
  const [page, setPage] = useState(0);
  const [backendCap, setBackendCap] = useState<BackendCapabilities | null>(null);

  useEffect(() => {
    probeRenderBackend().then(setBackendCap).catch(() => {});
  }, []);

  const cities = modernVisits;
  const filteredOfflined = useMemo(() => {
    const q = query.trim().toLowerCase();
    return offlinedItems.filter((item) => {
      if (onlyConflicts && !item.harqWorkId) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.qid.toLowerCase().includes(q) ||
        (item.harqWorkTitle?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [offlinedItems, query, onlyConflicts]);

  const totalPages = Math.max(1, Math.ceil(filteredOfflined.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const pageItems = useMemo(
    () => filteredOfflined.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE),
    [filteredOfflined, safePage],
  );

  const readyCitiesCount = cities.filter((c) => c.ready).length;
  const activeCount = Number(layers.offlined) + Number(layers.cities);

  if (!open) {
    return (
      <button
        type="button"
        data-harq-v5-toggle
        onClick={onToggleOpen}
        className="hq-pet-palette"
      >
        <div className="hq-pet-top">
          <span className="hq-pet-kicker">
            <Box size={12} className="hq-pet-ico" />
            <span>ATLAS</span>
          </span>
          <span className="hq-pet-badge">
            {activeCount > 0 ? `${activeCount}✓` : `${readyCitiesCount}+173`}
          </span>
        </div>
        <div className="hq-pet-title">{es ? 'Ciudades · 173 GLB' : 'Cities · 173 GLBs'}</div>
        <div className="hq-pet-foot">
          <span className="hq-pet-sub">
            {es ? 'Antiguo/Actual · CC BY' : 'Ancient/Modern · CC BY'}
          </span>
          <span className="hq-pet-go">
            {es ? 'Abrir' : 'Open'}
            <ArrowRight size={11} />
          </span>
        </div>
      </button>
    );
  }

  return (
    <aside
      data-harq-v5-wing
      className="hq-gwing is-left"
      style={{ zIndex: 42, flexShrink: 0, maxHeight: 'min(490px, calc(100vh - 210px))', minHeight: 320 }}
      aria-label={es ? 'Panel Atlas V5 Open Source' : 'Atlas V5 Open Source panel'}
    >
      <V5WingSvg />
      <div className="hq-gwing-glass" aria-hidden="true" />
      <div className="hq-gwing-inner flex flex-col gap-2">
          {/* Header */}
          <div className="hq-gwing-head-row">
            <span className="hq-gwing-label inline-flex items-center gap-1.5 text-[#e4c587]">
              <Box size={11} />
              <span>ATLAS · {formatBackendBadge(backendCap, 'webgl2')}</span>
            </span>
            <button
              type="button"
              className="hq-gwing-collapse"
              onClick={onClose}
              aria-label={es ? 'Cerrar panel V5' : 'Close V5 panel'}
            >
              <X size={12} />
            </button>
          </div>
          <div className="hq-gwing-rule" />

          {/* Layer switches on the single Globe */}
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onChangeLayers({ offlined: !layers.offlined })}
              className={`hq-gpill text-[10.5px] py-1.5 ${layers.offlined ? 'is-active' : ''}`}
              aria-pressed={layers.offlined}
            >
              173 GLB {layers.offlined ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={() => onChangeLayers({ cities: !layers.cities })}
              className={`hq-gpill text-[10.5px] py-1.5 ${layers.cities ? 'is-active' : ''}`}
              aria-pressed={layers.cities}
            >
              {es ? 'Ciudades' : 'Cities'} {layers.cities ? 'ON' : 'OFF'}
            </button>
          </div>

          {/* 4 compact tabs */}
          <div className="grid grid-cols-4 gap-1 border-b border-white/10 pb-1.5">
            {(
              [
                { id: 'ciudades', lbl: es ? 'Visitas' : 'Walk', ico: Footprints },
                { id: 'obras', lbl: '3D', ico: Box },
                { id: 'epocas', lbl: es ? 'Épocas' : 'Eras', ico: Layers },
                { id: 'licencias', lbl: es ? 'Créditos' : 'Credits', ico: ShieldAlert },
              ] as const
            ).map((t) => {
              const Icon = t.ico;
              return (
                <button
                  key={t.id}
                  aria-pressed={tab === t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex flex-col items-center gap-0.5 rounded-lg py-1 text-[9.5px] font-mono transition ${
                    tab === t.id
                      ? 'bg-[#e4c587]/20 text-[#f6e4bc] border border-[#e4c587]/50'
                      : 'text-white/65 border border-transparent hover:bg-white/5'
                  }`}
                >
                  <Icon size={11} />
                  <span>{t.lbl}</span>
                </button>
              );
            })}
          </div>

          {/* Scrollable tab body */}
          <div className="flex-1 overflow-y-auto pr-0.5 space-y-1.5 min-h-[160px]">
            {tab === 'ciudades' && (
              <div className="space-y-1.5">
                {onDirectory&&<button type="button" className="v7-directory" onClick={onDirectory}>
                  <span>{es?'Índice de ciudades':'City index'}</span><ArrowRight size={15}/>
                </button>}
                {cities.map((c) => (
                  <div
                    key={c.id}
                    data-atlas-city={c.id}
                    className="rounded-xl border border-white/10 bg-white/[0.03] p-2 space-y-1"
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <div className="min-w-0">
                        <div className="text-[11px] font-semibold text-[#f6eedb] leading-tight">
                          {es ? c.name.es : c.name.en}
                        </div>
                        <div className="text-[9.5px] font-mono text-white/55">
                          {c.license.split('·')[0].trim()} · {c.epistemicStatus}
                          {c.ready ? ` · ${c.bundleMB.toFixed(1)} MB` : ''}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-1 pt-0.5">
                      <button
                        type="button"
                        onClick={() => onFlyTo(c.lng, c.lat, c.zoomTrigger - 0.6, c.pitch)}
                        className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-white/15 bg-black/30 px-2 py-1 text-[10px] font-mono text-white/80 hover:border-[#e4c587]/40"
                      >
                        <Compass size={10} /> {es ? 'Ubicar' : 'Locate'}
                      </button>
                      <button
                        type="button"
                        disabled={!c.ready}
                        onClick={() => c.ready && onEnterCity(c)}
                        className={`flex-1 inline-flex items-center justify-center gap-1 rounded-lg px-2 py-1 text-[10px] font-mono font-semibold ${
                          c.ready
                            ? 'bg-[#e4c587] text-[#111317] hover:bg-[#f0d8a2]'
                            : 'bg-white/10 text-white/40 cursor-not-allowed'
                        }`}
                      >
                        <Footprints size={10} /> {c.ready ? (c.bundleUrl?.endsWith('.glb') ? (es?'Ver 3D':'View 3D') : es ? 'Aterrizar' : 'Land') : es ? 'Compilando' : 'Pending'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'obras' && (
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/35 px-2 py-1">
                  <Search size={11} className="text-[#e4c587]/80 shrink-0" />
                  <input
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setPage(0);
                    }}
                    placeholder={es ? 'Buscar monumento o QID…' : 'Search landmark or QID…'}
                    className="w-full bg-transparent text-[11px] outline-none placeholder:text-white/40"
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <button
                    type="button"
                    onClick={() => {
                      setOnlyConflicts((v) => !v);
                      setPage(0);
                    }}
                    className={`px-2 py-0.5 rounded-full border ${
                      onlyConflicts
                        ? 'border-[#e4c587] bg-[#e4c587]/20 text-[#f6e4bc]'
                        : 'border-white/15 text-white/65'
                    }`}
                  >
                    {es ? 'Solo cruces HARQ' : 'HARQ links only'}
                  </button>
                  <span className="text-white/55">{filteredOfflined.length}</span>
                </div>
                {offlinedLoading ? (
                  <div className="py-6 text-center text-[11px] font-mono text-[#e4c587]/80">
                    {es ? 'Cargando índice V5…' : 'Loading V5 index…'}
                  </div>
                ) : (
                  <>
                    <div className="space-y-1">
                      {pageItems.map((item) => (
                        <div
                          key={item.qid}
                          className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.025] p-1.5 hover:border-[#e4c587]/40 transition"
                        >
                          {item.previewPath && (
                            <img
                              src={`./${item.previewPath}`}
                              alt={item.name}
                              loading="lazy"
                              className="w-10 h-10 rounded object-cover shrink-0 bg-black/40"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <button
                              type="button"
                              onClick={() => {
                                onOpenOfflined(item);
                              }}
                              data-atlas-model={item.qid}
                              className="text-left w-full"
                            >
                              <div className="text-[10.5px] font-medium text-[#f5ecd9] truncate">{item.name}</div>
                              <div className="text-[9px] font-mono text-white/55 truncate">
                                {item.qid} · {(item.bytes / 1048576).toFixed(2)} MB
                                {item.harqHas3D ? ' · v1/v2' : item.relatedOnly ? '' : item.harqWorkId ? ' · HARQ' : ''}
                                {item.rightsStatus === 'protected' ? ' · prot.' : ''}
                                {item.desmontable ? ' · desm.' : ''}
                              </div>
                            </button>
                          </div>
                          <button type="button" className="rounded-full px-3 py-2 border border-white/20 text-xs text-[#ecd4a7]"
                            data-locate-site={item.qid} onClick={() => onLocateSite(item)}>
                            {es ? 'Huella' : 'Site'}
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center justify-between pt-1 text-[10px] font-mono text-white/65">
                      <button
                        type="button"
                        disabled={safePage === 0}
                        onClick={() => setPage((p) => Math.max(0, p - 1))}
                        className="p-1 rounded border border-white/15 disabled:opacity-30"
                        aria-label={es ? 'Página anterior' : 'Previous page'}
                      >
                        <ChevronLeft size={12} />
                      </button>
                      <span>
                        {safePage + 1} / {totalPages}
                      </span>
                      <button
                        type="button"
                        disabled={safePage >= totalPages - 1}
                        onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                        className="p-1 rounded border border-white/15 disabled:opacity-30"
                        aria-label={es ? 'Página siguiente' : 'Next page'}
                      >
                        <ChevronRight size={12} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {tab === 'epocas' && (
              <div className="space-y-1.5">
                {V5_ANCIENT_MODERN_PAIRS.map((pair) => (
                  <button
                    key={pair.id}
                    type="button"
                    onClick={() => {
                      onFlyTo(pair.lng, pair.lat, pair.zoom - 1.5, pair.pitch);
                      onOpenPair(pair);
                    }}
                    className="w-full text-left rounded-xl border border-white/10 bg-white/[0.03] hover:border-[#e4c587]/45 p-2 transition"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] font-semibold text-[#f5ecd9]">
                        {es ? pair.city.es : pair.city.en}
                      </span>
                      <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded-full border border-[#e4c587]/35 text-[#e4c587]">
                        {pair.epistemicStatus}
                      </span>
                    </div>
                    <div className="text-[9.5px] font-mono text-white/60 mt-0.5">
                      {es ? pair.ancientTitle.es : pair.ancientTitle.en} ↔ {pair.modernYear}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {tab === 'licencias' && (
              <div className="space-y-2 text-xs">
                <LocalModel lang={lang}/>
                <details className="v6-credits"><summary>{es?'Obras y visitas':'Works and visits'} · {visits.length}</summary>
                {visits.map(c=><p key={c.id}><b>{es?c.name.es:c.name.en}</b><br/>{c.author} · {c.license}<br/>{es?c.honestNote.es:c.honestNote.en}<br/>{c.bundleUrl?.endsWith('.glb')?'HARQ · GLB / Draco':'HARQ · '+(es?'Visita local adaptada':'Local tour adaptation')}</p>)}</details>
                <div className="rounded-xl border border-[#e4c587]/30 bg-[#e4c587]/[0.06] p-2 space-y-0.5">
                  <div className="flex items-center gap-1 font-mono uppercase tracking-[0.12em] text-[#e4c587]">
                    <Wrench size={10} /> Placeforge (MIT)
                  </div>
                  <p className="text-white/75 leading-snug">
                    {es
                      ? 'Instalado en tools/placeforge/. 91 obras UNI netas pendientes de GLB (6 ya cubiertas por Offlined CC BY).'
                      : 'Installed in tools/placeforge/. 91 net mandatory works pending GLB (6 covered by Offlined CC BY).'}
                  </p>
                </div>
                <div className="font-mono uppercase tracking-[0.14em] text-rose-200/85 text-[9.5px] pt-0.5">
                  {es ? 'Retenidos · NO integrados' : 'Held · NOT integrated'}
                </div>
                <details className="v6-credits">
                  <summary>{es?'En espera de permiso':'Awaiting permission'} · {pending.length}</summary>
                  {pending.map((x,i)=><p key={i}><b>{x.work}</b><br/>{x.author} · {x.status}</p>)}
                </details>
                {V5_PENDING_LICENSES.map((p) => (
                  <div key={p.id} className="rounded-lg border border-white/10 bg-black/30 p-1.5 space-y-0.5">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-semibold text-white/90 truncate">{p.name}</span>
                      <span className="text-[9px] font-mono text-rose-300 shrink-0">
                        {p.zipMB >= 1000 ? `${(p.zipMB / 1024).toFixed(2)} GB` : `${p.zipMB.toFixed(1)} MB`}
                      </span>
                    </div>
                    <div className="text-[9px] text-white/55 leading-snug">{es ? p.reason.es : p.reason.en}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
      </div>
    </aside>
  );
};
