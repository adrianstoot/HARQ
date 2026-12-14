import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Box,
  Calendar,
  Film,
  Globe2,
  Layers,
  LayoutGrid,
  MapPin,
  Mic,
  Ruler,
  Search,
  X,
} from 'lucide-react';
import { AppScreen, AppSettings, ArchiveVolume, EraId, WorkItem } from '@/types/harq';
import { ERAS, WORKS } from '@/data/catalog';
import { CODEX_DIRECTORY } from '@/data/codex';
import { t } from '@/data/translations';

interface CatalogScreenProps {
  settings: AppSettings;
  onOpenWork3D: (workId: string) => void;
  onOpenCodex: (architectId?: string) => void;
  onNavigate: (s: AppScreen) => void;
}

export const CatalogScreen: React.FC<CatalogScreenProps> = ({
  settings,
  onOpenWork3D,
  onOpenCodex,
  onNavigate,
}) => {
  const { lang, theme } = settings;
  const dark = theme === 'dark';

  const [viewMode, setViewMode] = useState<'portfolio' | 'all'>('portfolio');
  const [selectedEraId, setSelectedEraId] = useState<EraId | null>(null);
  const [volumeFilter, setVolumeFilter] = useState<'ALL' | ArchiveVolume>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'READY' | 'PENDING'>('ALL');
  const [query, setQuery] = useState('');
  const [inspectedWork, setInspectedWork] = useState<WorkItem | null>(null);

  const activeEra = useMemo(
    () => (selectedEraId ? ERAS.find((e) => e.id === selectedEraId) ?? null : null),
    [selectedEraId],
  );

  const visibleEras = useMemo(() => {
    return ERAS.filter((e) => volumeFilter === 'ALL' || e.volume === volumeFilter);
  }, [volumeFilter]);

  const filteredWorks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return WORKS.filter((w) => {
      if (volumeFilter !== 'ALL' && w.volume !== volumeFilter) return false;
      if (activeEra && viewMode === 'portfolio' && !q && w.eraId !== activeEra.id) return false;
      if (statusFilter === 'READY' && !w.hasFull3DStudio) return false;
      if (statusFilter === 'PENDING' && w.hasFull3DStudio) return false;
      if (!q) return true;
      const hay = [
        t(w.title, lang),
        t(w.architect, lang),
        t(w.city, lang),
        t(w.country, lang),
        t(w.typology, lang),
        t(w.materials, lang),
        t(w.dateLabel, lang),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [volumeFilter, activeEra, viewMode, statusFilter, query, lang]);

  const showEraGrid = viewMode === 'portfolio' && !activeEra && query.trim() === '' && statusFilter === 'ALL';

  const matchingCodexAuthor = useMemo(() => {
    if (!inspectedWork) return null;
    if (inspectedWork.architectId) {
      return CODEX_DIRECTORY.find((a) => a.id === inspectedWork.architectId) ?? null;
    }
    const archLower = inspectedWork.architect.es.toLowerCase();
    return (
      CODEX_DIRECTORY.find((a) => archLower.includes(a.name.toLowerCase().split(' ').slice(-1)[0])) ?? null
    );
  }, [inspectedWork]);

  return (
    <div className="relative flex-1 flex overflow-hidden">
      {/* Main Full-Width Scrollable Editorial Portfolio */}
      <div className="flex-1 overflow-y-auto px-6 lg:px-10 py-7 space-y-7">
        {/* Top Portfolio Header & Controls */}
        <div className="flex flex-col gap-4 pb-5 border-b border-current/10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-[10.5px] font-mono uppercase tracking-[0.22em] opacity-55">
                <span>HARQ</span>
                <span>/</span>
                <span>{lang === 'es' ? 'PORTFOLIO DE ARQUITECTURA' : 'ARCHITECTURE PORTFOLIO'}</span>
                <span>/</span>
                <span>
                  {ERAS.length} {lang === 'es' ? 'ÉPOCAS' : 'ERAS'} · {WORKS.length}{' '}
                  {lang === 'es' ? 'OBRAS' : 'WORKS'}
                </span>
              </div>
              <h1 className="text-3xl lg:text-4xl font-semibold tracking-[-0.03em]">
                {activeEra && viewMode === 'portfolio'
                  ? `${activeEra.code} · ${t(activeEra.name, lang)}`
                  : lang === 'es'
                    ? 'Obras por Épocas'
                    : 'Works by Historical Era'}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => onNavigate('globe')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium border transition ${
                  dark
                    ? 'bg-white/[0.06] hover:bg-white/[0.12] border-white/15 text-zinc-100'
                    : 'bg-black/[0.05] hover:bg-black/[0.1] border-black/15 text-zinc-900'
                }`}
              >
                <Globe2 className="w-3.5 h-3.5" />
                <span>{lang === 'es' ? 'Ver en Globo 360°' : 'View on 360° Globe'}</span>
              </button>

              <button
                onClick={() => onOpenCodex('le-corbusier')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium border transition ${
                  dark
                    ? 'bg-white/[0.04] hover:bg-white/[0.1] border-white/15 text-zinc-200'
                    : 'bg-black/[0.04] hover:bg-black/[0.09] border-black/15 text-zinc-800'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{lang === 'es' ? 'Códex de Arquitectos' : 'Architects Codex'}</span>
              </button>
            </div>
          </div>

          {/* Filter & View Switcher Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {activeEra && viewMode === 'portfolio' && (
                <button
                  onClick={() => setSelectedEraId(null)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                    dark
                      ? 'bg-white text-black border-white hover:bg-zinc-200'
                      : 'bg-black text-white border-black hover:bg-zinc-800'
                  }`}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{lang === 'es' ? 'Todas las Épocas' : 'All Eras'}</span>
                </button>
              )}

              {/* Mode Switch: Era Portfolio vs All Works */}
              <div
                className={`inline-flex p-1 rounded-full border ${
                  dark ? 'bg-white/[0.03] border-white/10' : 'bg-black/[0.03] border-black/10'
                }`}
              >
                <button
                  onClick={() => {
                    setViewMode('portfolio');
                    setSelectedEraId(null);
                    setQuery('');
                    setStatusFilter('ALL');
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-medium transition ${
                    viewMode === 'portfolio'
                      ? dark
                        ? 'bg-white text-black'
                        : 'bg-black text-white'
                      : 'opacity-65 hover:opacity-100'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>{lang === 'es' ? 'Portfolio por Épocas' : 'Era Portfolio'}</span>
                </button>
                <button
                  onClick={() => setViewMode('all')}
                  className={`px-3.5 py-1 rounded-full text-xs font-medium transition ${
                    viewMode === 'all'
                      ? dark
                        ? 'bg-white text-black'
                        : 'bg-black text-white'
                      : 'opacity-65 hover:opacity-100'
                  }`}
                >
                  {lang === 'es' ? `Todas las Obras (${WORKS.length})` : `All Works (${WORKS.length})`}
                </button>
              </div>

              {/* Volume Filter */}
              <div
                className={`inline-flex p-1 rounded-full border ${
                  dark ? 'bg-white/[0.03] border-white/10' : 'bg-black/[0.03] border-black/10'
                }`}
              >
                {(['ALL', 'VOL1', 'VOL2'] as const).map((v) => (
                  <button
                    key={v}
                    onClick={() => {
                      setVolumeFilter(v);
                      setSelectedEraId(null);
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                      volumeFilter === v
                        ? dark
                          ? 'bg-white/20 text-white'
                          : 'bg-black/15 text-black font-semibold'
                        : 'opacity-60 hover:opacity-100'
                    }`}
                  >
                    {v === 'ALL'
                      ? lang === 'es'
                        ? 'Todo el Archivo'
                        : 'Full Archive'
                      : v === 'VOL1'
                        ? lang === 'es'
                          ? 'Antigüedad – Barroco'
                          : 'Antiquity – Baroque'
                        : lang === 'es'
                          ? 'Industrial – Contemp.'
                          : 'Industrial – Contemp.'}
                  </button>
                ))}
              </div>

              {/* Green/Red 3D Status Filter */}
              <div
                className={`inline-flex p-1 rounded-full border text-xs ${
                  dark ? 'bg-white/[0.03] border-white/10' : 'bg-black/[0.03] border-black/10'
                }`}
              >
                {(
                  [
                    { id: 'ALL', es: 'Todos', en: 'All', dot: null },
                    { id: 'READY', es: '3D 360°', en: '3D 360°', dot: '#22c55e' },
                    { id: 'PENDING', es: 'Pendiente', en: 'Planned', dot: '#ef4444' },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setStatusFilter(s.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-medium transition ${
                      statusFilter === s.id
                        ? dark
                          ? 'bg-white text-black'
                          : 'bg-black text-white'
                        : 'opacity-65 hover:opacity-100'
                    }`}
                  >
                    {s.dot && <span className="w-2 h-2 rounded-full" style={{ background: s.dot }} />}
                    <span>{s[lang]}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-45" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={lang === 'es' ? 'Buscar obra, ciudad, arquitecto...' : 'Search work, city, architect...'}
                className={`w-full pl-9 pr-8 py-1.5 rounded-full text-xs border outline-none transition ${
                  dark
                    ? 'bg-white/[0.04] border-white/12 focus:border-white/40 placeholder:text-zinc-500 text-white'
                    : 'bg-black/[0.03] border-black/12 focus:border-black/40 placeholder:text-zinc-400 text-black'
                }`}
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 opacity-55 hover:opacity-100"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ─────────────── VIEW 1: FULL-WIDTH PANORAMIC ERA PORTFOLIO CARDS ─────────────── */}
        {showEraGrid ? (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 pb-12">
            {visibleEras.map((era) => {
              const eraWorks = WORKS.filter((w) => w.eraId === era.id);
              const readyCount = eraWorks.filter((w) => w.hasFull3DStudio).length;
              const pendingCount = eraWorks.length - readyCount;

              return (
                <button
                  key={era.id}
                  onClick={() => setSelectedEraId(era.id)}
                  className={`group relative w-full text-left rounded-2xl overflow-hidden border transition-all duration-500 aspect-[21/9] min-h-[225px] flex flex-col justify-between p-6 lg:p-7 ${
                    dark
                      ? 'bg-[#0E0E12] border-white/15 hover:border-white/55 shadow-[0_14px_45px_rgba(0,0,0,0.45)]'
                      : 'bg-zinc-900 border-black/15 hover:border-black/60 shadow-lg'
                  }`}
                >
                  {/* Full-Bleed Architectural Era Banner Image */}
                  <img
                    src={era.bannerImage}
                    alt={t(era.name, lang)}
                    className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.045]"
                  />
                  {/* Editorial Obsidian Scrim for Guaranteed Contrast */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/42 to-black/35 transition-opacity duration-500 group-hover:via-black/30" />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/72 via-transparent to-transparent" />

                  {/* Top Row: Era Code + Period Pill + Work / 3D Status Counters */}
                  <div className="relative z-10 flex items-center justify-between gap-3 w-full">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-[10.5px] font-mono tracking-wider text-zinc-100 uppercase">
                      <span className="font-semibold text-white">{era.code}</span>
                      <span className="opacity-45">·</span>
                      <span>{t(era.period, lang)}</span>
                    </div>

                    <div className="inline-flex items-center gap-2.5 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-[10.5px] font-mono text-zinc-100">
                      <span>
                        {eraWorks.length} {eraWorks.length === 1 ? (lang === 'es' ? 'obra' : 'work') : lang === 'es' ? 'obras' : 'works'}
                      </span>
                      {readyCount > 0 && (
                        <span className="inline-flex items-center gap-1 text-[#22c55e] font-semibold">
                          <span className="w-2 h-2 rounded-full bg-[#22c55e]" />
                          {readyCount}
                        </span>
                      )}
                      {pendingCount > 0 && (
                        <span className="inline-flex items-center gap-1 text-[#f87171] font-semibold">
                          <span className="w-2 h-2 rounded-full bg-[#ef4444]" />
                          {pendingCount}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Bottom Row: Era Title, Tagline, Structural Key & Enter Arrow */}
                  <div className="relative z-10 flex items-end justify-between gap-4 w-full text-white">
                    <div className="space-y-1.5 max-w-xl">
                      <h2 className="text-2xl lg:text-[28px] font-semibold tracking-[-0.025em] leading-tight">
                        {t(era.name, lang)}
                      </h2>
                      <p className="text-xs lg:text-[13px] text-zinc-300 leading-snug line-clamp-2">
                        {t(era.tagline, lang)}
                      </p>
                      <div className="pt-1 flex items-center gap-2 text-[10.5px] font-mono text-zinc-300/85">
                        <Layers className="w-3 h-3 opacity-75 shrink-0" />
                        <span className="truncate">{t(era.structuralKey, lang)}</span>
                      </div>
                    </div>

                    <span className="shrink-0 w-10 h-10 rounded-full bg-white/10 group-hover:bg-white text-white group-hover:text-black border border-white/25 backdrop-blur-md flex items-center justify-center transition-all duration-300">
                      <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          /* ─────────────── VIEW 2: SELECTED ERA HERO + WORKS PORTFOLIO GRID ─────────────── */
          <div className="space-y-7 pb-12">
            {/* Quick Era Strip when inside a single Era */}
            {activeEra && viewMode === 'portfolio' && (
              <>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {ERAS.map((era) => {
                    const active = era.id === activeEra.id;
                    return (
                      <button
                        key={era.id}
                        onClick={() => setSelectedEraId(era.id)}
                        className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-medium border transition ${
                          active
                            ? dark
                              ? 'bg-white text-black border-white font-semibold'
                              : 'bg-black text-white border-black font-semibold'
                            : dark
                              ? 'bg-white/[0.03] border-white/10 text-zinc-300 hover:border-white/30'
                              : 'bg-black/[0.03] border-black/10 text-zinc-700 hover:border-black/30'
                        }`}
                      >
                        <span className="font-mono opacity-60 mr-1.5">{era.code}</span>
                        <span>{t(era.name, lang)}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Full-Width Panoramic Era Header Banner */}
                <div className="relative w-full rounded-2xl overflow-hidden border border-white/15 h-48 lg:h-56 flex items-end p-7">
                  <img
                    src={activeEra.bannerImage}
                    alt={t(activeEra.name, lang)}
                    className="absolute inset-0 w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/25" />
                  <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4 w-full text-white">
                    <div className="space-y-1">
                      <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-300">
                        {activeEra.code} · {t(activeEra.period, lang)}
                      </div>
                      <h2 className="text-2xl lg:text-3xl font-semibold tracking-tight">{t(activeEra.name, lang)}</h2>
                      <p className="text-xs lg:text-sm text-zinc-300 max-w-2xl">{t(activeEra.tagline, lang)}</p>
                    </div>
                    <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-[11px] font-mono text-zinc-200 self-start md:self-auto">
                      <Layers className="w-3.5 h-3.5 opacity-75" />
                      <span>{t(activeEra.structuralKey, lang)}</span>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Works Grid */}
            {filteredWorks.length === 0 ? (
              <div className="py-16 text-center text-sm opacity-60">
                {lang === 'es' ? 'No hay obras que coincidan con tu búsqueda.' : 'No works match your search.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredWorks.map((work) => {
                  const isReady = Boolean(work.hasFull3DStudio);
                  const selected = inspectedWork?.id === work.id;
                  return (
                    <article
                      key={work.id}
                      onClick={() => setInspectedWork(work)}
                      className={`group cursor-pointer rounded-2xl overflow-hidden border transition-all duration-300 flex flex-col ${
                        selected
                          ? dark
                            ? 'bg-[#15151C] border-white/50 shadow-xl'
                            : 'bg-white border-black/50 shadow-xl'
                          : dark
                            ? 'bg-[#0E0E13] border-white/12 hover:border-white/35'
                            : 'bg-white border-black/12 hover:border-black/35 shadow-sm hover:shadow-md'
                      }`}
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-900">
                        <img
                          src={work.image}
                          alt={t(work.title, lang)}
                          className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                          <span className="px-2.5 py-1 rounded-md bg-black/75 backdrop-blur-md text-white font-mono text-[10px] tracking-wider border border-white/15">
                            #{work.numberCode} · {t(work.country, lang)}
                          </span>

                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md text-[10px] font-semibold border"
                            style={{
                              color: isReady ? '#4ade80' : '#f87171',
                              borderColor: isReady ? 'rgba(34,197,94,0.45)' : 'rgba(239,68,68,0.45)',
                            }}
                          >
                            <span
                              className="w-2 h-2 rounded-full"
                              style={{ background: isReady ? '#22c55e' : '#ef4444' }}
                            />
                            <span>{isReady ? '3D 360°' : lang === 'es' ? '3D Pendiente' : '3D Planned'}</span>
                          </span>
                        </div>

                        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-zinc-200">
                          <span className="font-mono">{t(work.dateLabel, lang)}</span>
                          <span className="truncate max-w-[55%] opacity-90">{t(work.city, lang)}</span>
                        </div>
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-1.5">
                          <h3 className="text-base font-semibold tracking-tight leading-snug">
                            {t(work.title, lang)}
                          </h3>
                          <p className="text-xs opacity-65">{t(work.architect, lang)}</p>
                          <p className={`text-xs leading-relaxed line-clamp-2 pt-1 ${dark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                            {t(work.summary, lang)}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-3 border-t border-current/10">
                          <span className="text-[11px] opacity-60 truncate">{t(work.typology, lang)}</span>
                          {work.hasInteractive3D ? (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenWork3D(work.id);
                              }}
                              className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold transition ${
                                isReady
                                  ? dark
                                    ? 'bg-white text-black hover:bg-zinc-200'
                                    : 'bg-black text-white hover:bg-zinc-800'
                                  : dark
                                    ? 'bg-white/10 text-white hover:bg-white/20'
                                    : 'bg-black/10 text-black hover:bg-black/20'
                              }`}
                            >
                              <Box className="w-3 h-3" />
                              <span>{isReady ? '3D 360°' : lang === 'es' ? 'Maqueta 3D' : '3D Model'}</span>
                            </button>
                          ) : (
                            <span
                              className={`shrink-0 px-2.5 py-1 rounded-full text-[10.5px] font-medium border opacity-70 ${
                                dark ? 'border-white/15 text-zinc-300' : 'border-black/15 text-zinc-700'
                              }`}
                            >
                              {lang === 'es' ? 'Ficha' : 'Sheet'}
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Slide-Over Monograph Drawer when inspecting any Work */}
      {inspectedWork && (
        <aside
          className={`w-full sm:w-[410px] xl:w-[445px] shrink-0 border-l overflow-y-auto p-6 space-y-5 ${
            dark ? 'bg-[#0A0A0E] border-white/12 text-[#F5F5F7]' : 'bg-white border-black/12 text-[#09090B]'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold"
                  style={{
                    background: inspectedWork.hasFull3DStudio ? 'rgba(34,197,94,0.16)' : 'rgba(239,68,68,0.16)',
                    color: inspectedWork.hasFull3DStudio ? '#22c55e' : '#ef4444',
                  }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ background: inspectedWork.hasFull3DStudio ? '#22c55e' : '#ef4444' }}
                  />
                  {inspectedWork.hasFull3DStudio
                    ? lang === 'es'
                      ? 'Estudio 3D 360° Activo'
                      : 'Full 3D 360° Studio'
                    : lang === 'es'
                      ? '3D Realista Pendiente'
                      : 'Photoreal 3D Planned'}
                </span>
                <span className="text-[10px] font-mono opacity-55">#{inspectedWork.numberCode}</span>
              </div>
              <h3 className="text-lg font-semibold tracking-tight">{t(inspectedWork.title, lang)}</h3>
              <p className="text-xs opacity-65">{t(inspectedWork.architect, lang)}</p>
            </div>
            <button onClick={() => setInspectedWork(null)} className="p-1.5 rounded-full hover:bg-current/10 transition">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="rounded-2xl overflow-hidden aspect-[16/10] bg-zinc-900 border border-current/10">
            <img src={inspectedWork.image} alt={t(inspectedWork.title, lang)} className="w-full h-full object-cover" />
          </div>

          <div className="space-y-2">
            {inspectedWork.hasInteractive3D ? (
              <button
                onClick={() => onOpenWork3D(inspectedWork.id)}
                className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-semibold transition ${
                  dark ? 'bg-white text-black hover:bg-zinc-200' : 'bg-black text-white hover:bg-zinc-800'
                }`}
              >
                <Box className="w-4 h-4" />
                <span>
                  {inspectedWork.hasFull3DStudio
                    ? lang === 'es'
                      ? 'Abrir Estudio 3D 360° Completo'
                      : 'Open Full 3D 360° Studio'
                    : lang === 'es'
                      ? 'Explorar Maqueta 3D Preliminar'
                      : 'Explore Preliminary 3D Model'}
                </span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            ) : (
              <div
                className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-medium border border-dashed opacity-75 ${
                  dark ? 'bg-white/[0.03] border-white/20 text-zinc-300' : 'bg-black/[0.03] border-black/20 text-zinc-700'
                }`}
              >
                <Box className="w-4 h-4 opacity-70" />
                <span>
                  {lang === 'es'
                    ? 'Modelo 3D 360° realista en preparación'
                    : 'Photorealistic 3D 360° model in preparation'}
                </span>
              </div>
            )}

            {matchingCodexAuthor && (
              <button
                onClick={() => onOpenCodex(matchingCodexAuthor.id)}
                className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-medium border transition ${
                  dark
                    ? 'bg-white/[0.04] hover:bg-white/[0.1] border-white/15 text-zinc-200'
                    : 'bg-black/[0.04] hover:bg-black/[0.08] border-black/15 text-zinc-800'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>
                  {lang === 'es'
                    ? `Ver a ${matchingCodexAuthor.name} en el Códex`
                    : `View ${matchingCodexAuthor.name} in Codex`}
                </span>
              </button>
            )}
          </div>

          <div
            className={`rounded-2xl border p-4 space-y-2.5 text-xs ${
              dark ? 'bg-white/[0.03] border-white/10' : 'bg-black/[0.025] border-black/10'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <Calendar className="w-3.5 h-3.5 mt-0.5 opacity-60 shrink-0" />
              <div>
                <span className="opacity-50 block text-[10px] font-mono uppercase">
                  {lang === 'es' ? 'Cronología' : 'Chronology'}
                </span>
                <span className="font-medium">{t(inspectedWork.dateLabel, lang)}</span>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-3.5 h-3.5 mt-0.5 opacity-60 shrink-0" />
              <div>
                <span className="opacity-50 block text-[10px] font-mono uppercase">
                  {lang === 'es' ? 'Ubicación' : 'Location'}
                </span>
                <span className="font-medium">
                  {t(inspectedWork.city, lang)}, {t(inspectedWork.country, lang)}
                </span>
                <span className="block font-mono text-[10px] opacity-55">{inspectedWork.coordinates}</span>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Ruler className="w-3.5 h-3.5 mt-0.5 opacity-60 shrink-0" />
              <div>
                <span className="opacity-50 block text-[10px] font-mono uppercase">
                  {lang === 'es' ? 'Tipología y Cotas' : 'Typology & Dimensions'}
                </span>
                <span className="font-medium block">{t(inspectedWork.typology, lang)}</span>
                <span className="opacity-80">{t(inspectedWork.dimensions, lang)}</span>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Layers className="w-3.5 h-3.5 mt-0.5 opacity-60 shrink-0" />
              <div>
                <span className="opacity-50 block text-[10px] font-mono uppercase">
                  {lang === 'es' ? 'Materialidad' : 'Materials'}
                </span>
                <span className="font-medium">{t(inspectedWork.materials, lang)}</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-[10.5px] font-mono uppercase tracking-[0.18em] opacity-55">
              {lang === 'es' ? 'Síntesis Arquitectónica' : 'Architectural Synthesis'}
            </h4>
            <p className={`text-xs leading-relaxed ${dark ? 'text-zinc-300' : 'text-zinc-700'}`}>
              {t(inspectedWork.summary, lang)}
            </p>
            <ul className="space-y-1.5 pt-1">
              {inspectedWork.highlights.map((h, i) => (
                <li key={i} className="text-xs flex items-start gap-2 opacity-85">
                  <span className="mt-1.5 w-1 h-1 rounded-full bg-current shrink-0" />
                  <span>{t(h, lang)}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Reserved Audiovisual Slot (Future Voice & Video Clip) */}
          <div
            className={`rounded-2xl border border-dashed p-4 space-y-2 ${
              dark ? 'bg-white/[0.02] border-white/15' : 'bg-black/[0.02] border-black/15'
            }`}
          >
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.16em] opacity-60">
              <span>{lang === 'es' ? 'Cápsula Audiovisual' : 'Audiovisual Capsule'}</span>
              <span>{lang === 'es' ? 'Próximamente' : 'Coming Soon'}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div
                className={`rounded-xl px-3 py-2 border flex items-center gap-2 text-[11px] opacity-65 ${
                  dark ? 'bg-black/40 border-white/10' : 'bg-white border-black/10'
                }`}
              >
                <Mic className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{lang === 'es' ? 'Narración de voz' : 'Voice narration'}</span>
              </div>
              <div
                className={`rounded-xl px-3 py-2 border flex items-center gap-2 text-[11px] opacity-65 ${
                  dark ? 'bg-black/40 border-white/10' : 'bg-white border-black/10'
                }`}
              >
                <Film className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{lang === 'es' ? 'Clip documental' : 'Video clip'}</span>
              </div>
            </div>
          </div>
        </aside>
      )}
    </div>
  );
};
