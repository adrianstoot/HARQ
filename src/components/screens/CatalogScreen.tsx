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
  Search,
  X,
} from 'lucide-react';
import { AppScreen, AppSettings, ArchiveVolume, DistinctionFilter, EraId, WorkItem } from '@/types/harq';
import { ERAS, WORKS } from '@/data/catalog';
import { CODEX_DIRECTORY } from '@/data/codex';
import { ROMAN_DYNASTIES } from '@/data/romanTimeline';
import { VANISHED_WONDER_IDS } from '@/data/ancientFootprints';
import { isRtlLanguage, L, t, UI_TEXT } from '@/data/translations';
import {
  AncientWonderIcon,
  CardDistinctionBadges,
  DistinctionPanel,
  ModernWonderIcon,
} from '@/components/ui/DistinctionBadges';
import { ArchitecturalPlanCard } from '@/components/ui/ArchitecturalPlanCard';
import { RomanTimeline } from '@/components/ui/RomanTimeline';
import { WorkTypologyIcon } from '@/components/ui/WorkIcons';

interface CatalogScreenProps {
  settings: AppSettings;
  onOpenWork3D: (workId: string) => void;
  onOpenCodex: (architectId?: string) => void;
  onNavigate: (s: AppScreen) => void;
  onLaunchRomanTimeTravel: (opts: { documentary: boolean; epochId?: string }) => void;
}

export const CatalogScreen: React.FC<CatalogScreenProps> = ({
  settings,
  onOpenWork3D,
  onOpenCodex,
  onNavigate,
  onLaunchRomanTimeTravel,
}) => {
  const { lang, theme } = settings;
  const dark = theme === 'dark';
  const rtl = isRtlLanguage(lang);

  const [viewMode, setViewMode] = useState<'portfolio' | 'all'>('portfolio');
  const [selectedEraId, setSelectedEraId] = useState<EraId | null>(null);
  const [volumeFilter, setVolumeFilter] = useState<'ALL' | ArchiveVolume>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'READY' | 'PENDING'>('ALL');
  const [distinctionFilter, setDistinctionFilter] = useState<DistinctionFilter>('ALL');
  const [activeRomanDynastyId, setActiveRomanDynastyId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [inspectedWork, setInspectedWork] = useState<WorkItem | null>(null);

  const selectEra = (eraId: EraId | null) => {
    setSelectedEraId(eraId);
    if (eraId !== 'roma') setActiveRomanDynastyId(null);
  };

  const romanWorksAll = useMemo(() => WORKS.filter((w) => w.eraId === 'roma'), []);

  const historicalEraCount = useMemo(() => ERAS.filter((e) => e.id !== 'maravillas').length, []);
  const totalWondersCount = useMemo(() => WORKS.filter((w) => Boolean(w.wonderKind)).length, []);

  const activeEra = useMemo(
    () => (selectedEraId ? ERAS.find((e) => e.id === selectedEraId) ?? null : null),
    [selectedEraId],
  );

  const visibleEras = useMemo(() => {
    const filtered = ERAS.filter((e) => volumeFilter === 'ALL' || e.volume === volumeFilter);
    // Surface Wonders Special Collection first as a full-width centerpiece above the 2x4 historical eras
    return [...filtered].sort((a, b) => {
      if (a.id === 'maravillas') return -1;
      if (b.id === 'maravillas') return 1;
      return 0;
    });
  }, [volumeFilter]);

  const filteredWorks = useMemo(() => {
    const q = query.trim().toLowerCase();
    const activeDynasty =
      activeEra?.id === 'roma' && activeRomanDynastyId
        ? ROMAN_DYNASTIES.find((d) => d.id === activeRomanDynastyId) ?? null
        : null;
    const activeDynastyWorkSet = activeDynasty ? new Set(activeDynasty.linkedWorkIds) : null;

    return WORKS.filter((w) => {
      if (volumeFilter !== 'ALL' && w.volume !== volumeFilter) return false;
      if (activeEra && viewMode === 'portfolio' && !q) {
        if (activeEra.id === 'maravillas') {
          if (!w.wonderKind) return false;
        } else if (w.eraId !== activeEra.id) {
          return false;
        }
        if (activeDynastyWorkSet && !activeDynastyWorkSet.has(w.id)) {
          return false;
        }
      }
      if (statusFilter === 'READY' && !w.hasFull3DStudio) return false;
      if (statusFilter === 'PENDING' && w.hasFull3DStudio) return false;
      if (distinctionFilter === 'WONDERS' && !w.wonderKind) return false;
      if (distinctionFilter === 'WONDERS_MODERN' && w.wonderKind !== 'modern' && w.wonderKind !== 'both') return false;
      if (distinctionFilter === 'WONDERS_ANCIENT' && w.wonderKind !== 'ancient' && w.wonderKind !== 'both') return false;
      if (distinctionFilter === 'UNESCO' && !w.unescoYear) return false;
      if (distinctionFilter === 'PRITZKER' && !w.pritzkerYear) return false;
      if (distinctionFilter === 'DOCOMOMO' && !w.docomomo) return false;
      if (!q) return true;
      const hay = [
        t(w.title, lang),
        t(w.architect, lang),
        t(w.city, lang),
        t(w.country, lang),
        t(w.typology, lang),
        t(w.materials, lang),
        t(w.dateLabel, lang),
        w.unescoYear ? `unesco ${w.unescoYear}` : '',
        w.pritzkerYear ? `pritzker ${w.pritzkerYear}` : '',
        w.wonderKind ? 'maravilla wonder' : '',
        w.docomomo ? 'docomomo' : '',
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [volumeFilter, activeEra, activeRomanDynastyId, viewMode, statusFilter, distinctionFilter, query, lang]);

  const showEraGrid =
    viewMode === 'portfolio' &&
    !activeEra &&
    query.trim() === '' &&
    statusFilter === 'ALL' &&
    distinctionFilter === 'ALL';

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

  const isRomanView = activeEra?.id === 'roma' && viewMode === 'portfolio';

  return (
    <div className="relative flex-1 flex overflow-hidden">
      {/* Main Full-Width Scrollable Editorial Portfolio */}
      <div
        className={`flex-1 overflow-y-auto px-6 lg:px-10 py-7 space-y-7 transition-colors duration-300 ${
          isRomanView ? 'rome-museum-canvas rome-grain' : ''
        }`}
      >
        {/* Top Portfolio Header & Controls */}
        <div
          className={`flex flex-col gap-4 pb-5 border-b ${
            isRomanView
              ? dark
                ? 'border-[#b99760]/25'
                : 'border-[#8c6428]/25'
              : 'border-current/10'
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div
                className={`flex items-center flex-wrap gap-2 text-[10.5px] uppercase tracking-[0.22em] ${
                  isRomanView
                    ? dark
                      ? 'rome-font-display text-[#c5a475]/85'
                      : 'rome-font-display text-[#7a5824]/85'
                    : 'font-mono opacity-55'
                }`}
              >
                <span>HARQ</span>
                {isRomanView ? <span className="rome-diamond" /> : <span>/</span>}
                <span>{lang === 'es' ? 'PORTFOLIO DE ARQUITECTURA' : 'ARCHITECTURE PORTFOLIO'}</span>
                {isRomanView ? <span className="rome-diamond" /> : <span>/</span>}
                <span>
                  {historicalEraCount} {lang === 'es' ? 'ÉPOCAS' : 'ERAS'} · {totalWondersCount}{' '}
                  {lang === 'es' ? 'MARAVILLAS' : 'WONDERS'} · {WORKS.length}{' '}
                  {lang === 'es' ? 'OBRAS' : 'WORKS'}
                </span>
              </div>
              <h1
                className={`text-3xl lg:text-4xl ${
                  isRomanView
                    ? `rome-font-display font-normal uppercase tracking-[0.06em] ${
                        dark ? 'text-[#faeed8]' : 'text-[#231b11]'
                      }`
                    : 'font-semibold tracking-[-0.03em]'
                }`}
                dir={rtl ? 'rtl' : 'ltr'}
              >
                {activeEra && viewMode === 'portfolio'
                  ? `${activeEra.code} · ${t(activeEra.name, lang)}`
                  : L(lang, {
                      es: 'Obras por Épocas',
                      en: 'Works by Historical Era',
                      fr: 'Œuvres par Époques Históricas',
                      pt: 'Obras por Épocas Históricas',
                      de: 'Bauwerke nach Epochen',
                      ar: 'الأعمال المعمارية حسب العصور',
                      zh: '按历史时期浏览建筑作品',
                    })}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => onNavigate('globe')}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border transition ${
                  isRomanView
                    ? dark
                      ? 'rounded-[5px] bg-[#171410] hover:bg-[#231d15] border-[#b99760]/40 text-[#faeed8] rome-font-display uppercase tracking-[0.14em] text-[10.5px]'
                      : 'rounded-[5px] bg-[#faf7f0] hover:bg-[#efe6d4] border-[#8c6428]/40 text-[#231b11] rome-font-display uppercase tracking-[0.14em] text-[10.5px]'
                    : dark
                      ? 'rounded-full bg-white/[0.06] hover:bg-white/[0.12] border-white/15 text-zinc-100'
                      : 'rounded-full bg-black/[0.05] hover:bg-black/[0.1] border-black/15 text-zinc-900'
                }`}
              >
                <Globe2 className={`w-3.5 h-3.5 ${isRomanView ? (dark ? 'text-[#e5c694]' : 'text-[#8c6428]') : ''}`} />
                <span>{t(UI_TEXT.navGlobe, lang)}</span>
              </button>

              <button
                onClick={() => onOpenCodex('le-corbusier')}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border transition ${
                  isRomanView
                    ? dark
                      ? 'rounded-[5px] bg-[#13110e] hover:bg-[#1f1a13] border-[#b99760]/30 text-[#f3e9d4] rome-font-display uppercase tracking-[0.14em] text-[10.5px]'
                      : 'rounded-[5px] bg-white hover:bg-[#f3ebdc] border-[#8c6428]/30 text-[#2c2419] rome-font-display uppercase tracking-[0.14em] text-[10.5px]'
                    : dark
                      ? 'rounded-full bg-white/[0.04] hover:bg-white/[0.1] border-white/15 text-zinc-200'
                      : 'rounded-full bg-black/[0.04] hover:bg-black/[0.09] border-black/15 text-zinc-800'
                }`}
              >
                <BookOpen className={`w-3.5 h-3.5 ${isRomanView ? (dark ? 'text-[#c5a475]' : 'text-[#7a5824]') : ''}`} />
                <span>{t(UI_TEXT.navCodex, lang)}</span>
              </button>
            </div>
          </div>

          {/* Filter & View Switcher Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {activeEra && viewMode === 'portfolio' && (
                <button
                  onClick={() => selectEra(null)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold border transition ${
                    isRomanView
                      ? dark
                        ? 'rounded-[5px] bg-[#e5c694] text-[#110f0c] border-[#e5c694] hover:bg-[#faeed8]'
                        : 'rounded-[5px] bg-[#8c6428] text-white border-[#8c6428] hover:bg-[#704f1e]'
                      : dark
                        ? 'rounded-full bg-white text-black border-white hover:bg-zinc-200'
                        : 'rounded-full bg-black text-white border-black hover:bg-zinc-800'
                  }`}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{L(lang, { es: 'Todas las Épocas', en: 'All Eras', fr: 'Toutes les Époques', pt: 'Todas as Épocas', de: 'Alle Epochen', ar: 'جميع العصور', zh: '全部时代' })}</span>
                </button>
              )}

              {/* Mode Switch: Era Portfolio vs All Works */}
              <div
                className={`inline-flex p-1 border ${
                  isRomanView
                    ? dark
                      ? 'rounded-[5px] bg-[#14120f] border-[#b99760]/30'
                      : 'rounded-[5px] bg-[#f7f2e8] border-[#8c6428]/25'
                    : dark
                      ? 'rounded-full bg-white/[0.03] border-white/10'
                      : 'rounded-full bg-black/[0.03] border-black/10'
                }`}
              >
                <button
                  onClick={() => {
                    setViewMode('portfolio');
                    selectEra(null);
                    setQuery('');
                    setStatusFilter('ALL');
                    setDistinctionFilter('ALL');
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1 text-xs font-medium transition ${
                    isRomanView ? 'rounded-[4px]' : 'rounded-full'
                  } ${
                    viewMode === 'portfolio'
                      ? isRomanView
                        ? dark
                          ? 'bg-[#e5c694]/20 text-[#faeed8] border border-[#e5c694]/45'
                          : 'bg-[#8c6428] text-white'
                        : dark
                          ? 'bg-white text-black'
                          : 'bg-black text-white'
                      : 'opacity-65 hover:opacity-100'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>{L(lang, { es: 'Portfolio por Épocas', en: 'Era Portfolio', fr: 'Portfolio par Époques', pt: 'Portfólio por Épocas', de: 'Epochen-Portfolio', ar: 'معرض العصور', zh: '时代作品集' })}</span>
                </button>
                <button
                  onClick={() => setViewMode('all')}
                  className={`px-3.5 py-1 text-xs font-medium transition ${
                    isRomanView ? 'rounded-[4px]' : 'rounded-full'
                  } ${
                    viewMode === 'all'
                      ? dark
                        ? 'bg-white text-black'
                        : 'bg-black text-white'
                      : 'opacity-65 hover:opacity-100'
                  }`}
                >
                  {L(lang, {
                    es: `Todas las Obras (${WORKS.length})`,
                    en: `All Works (${WORKS.length})`,
                    fr: `Toutes les Œuvres (${WORKS.length})`,
                    pt: `Todas as Obras (${WORKS.length})`,
                    de: `Alle Werke (${WORKS.length})`,
                    ar: `جميع الأعمال (${WORKS.length})`,
                    zh: `全部作品 (${WORKS.length})`,
                  })}
                </button>
              </div>

              {/* Volume Filter */}
              <div
                className={`inline-flex p-1 border ${
                  isRomanView
                    ? dark
                      ? 'rounded-[5px] bg-[#14120f] border-[#b99760]/25'
                      : 'rounded-[5px] bg-[#f7f2e8] border-[#8c6428]/25'
                    : dark
                      ? 'rounded-full bg-white/[0.03] border-white/10'
                      : 'rounded-full bg-black/[0.03] border-black/10'
                }`}
              >
                {(['ALL', 'VOL1', 'VOL2'] as const).map((v) => (
                  <button
                    key={v}
                    onClick={() => {
                      setVolumeFilter(v);
                      selectEra(null);
                    }}
                    className={`px-3 py-1 text-xs font-medium transition ${
                      isRomanView ? 'rounded-[4px]' : 'rounded-full'
                    } ${
                      volumeFilter === v
                        ? isRomanView
                          ? dark
                            ? 'bg-[#b99760]/25 text-[#faeed8]'
                            : 'bg-[#8c6428]/15 text-[#231b11] font-semibold'
                          : dark
                            ? 'bg-white/20 text-white'
                            : 'bg-black/15 text-black font-semibold'
                        : 'opacity-60 hover:opacity-100'
                    }`}
                  >
                    {v === 'ALL'
                      ? t(UI_TEXT.allCourses, lang)
                      : v === 'VOL1'
                        ? L(lang, { es: 'Antigüedad – Barroco', en: 'Antiquity – Baroque', fr: 'Antiquité – Baroque', pt: 'Antiguidade – Barroco', de: 'Antike – Barock', ar: 'القديمة – الباروك', zh: '古代—巴洛克' })
                        : L(lang, { es: 'Industrial – Contemp.', en: 'Industrial – Contemp.', fr: 'Industriel – Contemp.', pt: 'Industrial – Contemp.', de: 'Industrie – Gegenwart', ar: 'الصناعي – المعاصر', zh: '工业—当代' })}
                  </button>
                ))}
              </div>

              {/* Green/Red 3D Status Filter */}
              <div
                className={`inline-flex p-1 border text-xs ${
                  isRomanView
                    ? dark
                      ? 'rounded-[5px] bg-[#14120f] border-[#b99760]/25'
                      : 'rounded-[5px] bg-[#f7f2e8] border-[#8c6428]/25'
                    : dark
                      ? 'rounded-full bg-white/[0.03] border-white/10'
                      : 'rounded-full bg-black/[0.03] border-black/10'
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
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-medium transition ${
                      isRomanView ? 'rounded-[4px]' : 'rounded-full'
                    } ${
                      statusFilter === s.id
                        ? isRomanView
                          ? dark
                            ? 'bg-[#e5c694] text-[#110f0c]'
                            : 'bg-[#8c6428] text-white'
                          : dark
                            ? 'bg-white text-black'
                            : 'bg-black text-white'
                        : 'opacity-65 hover:opacity-100'
                    }`}
                  >
                    {s.dot && <span className="w-2 h-2 rounded-full" style={{ background: s.dot }} />}
                    <span>{t(s, lang)}</span>
                  </button>
                ))}
              </div>

              {/* Global Distinctions & Wonders Filter */}
              <select
                value={distinctionFilter}
                onChange={(e) => setDistinctionFilter(e.target.value as DistinctionFilter)}
                aria-label={lang === 'es' ? 'Filtrar por distinción mundial' : 'Filter by global distinction'}
                className={`px-3 py-1.5 text-xs font-medium border outline-none transition cursor-pointer ${
                  isRomanView ? 'rounded-[5px]' : 'rounded-full'
                } ${
                  distinctionFilter !== 'ALL'
                    ? 'bg-[#171309] border-[#D4AF37]/60 text-[#E8CC6E]'
                    : isRomanView
                      ? dark
                        ? 'bg-[#14120f] border-[#b99760]/30 text-[#f3e9d4] hover:border-[#e5c694]/55'
                        : 'bg-[#faf7f0] border-[#8c6428]/30 text-[#231b11] hover:border-[#8c6428]'
                      : dark
                        ? 'bg-[#0E0E13] border-white/12 text-zinc-200 hover:border-white/30'
                        : 'bg-white border-black/15 text-zinc-800 hover:border-black/35'
                }`}
              >
                <option value="ALL" className="bg-zinc-950 text-zinc-100">
                  {L(lang, { es: 'Distinciones: Todas', en: 'Distinctions: All', fr: 'Distinctions : Toutes', pt: 'Distinções: Todas', de: 'Auszeichnungen: Alle', ar: 'التصنيفات: الكل', zh: '荣誉筛选：全部' })}
                </option>
                <option value="WONDERS" className="bg-zinc-950 text-zinc-100">
                  {L(lang, { es: `★ Todas las Maravillas (${totalWondersCount})`, en: `★ All World Wonders (${totalWondersCount})`, fr: `★ Toutes les Merveilles (${totalWondersCount})`, pt: `★ Todas as Maravilhas (${totalWondersCount})`, de: `★ Alle Weltwunder (${totalWondersCount})`, ar: `★ جميع العجائب (${totalWondersCount})`, zh: `★ 全部世界奇迹 (${totalWondersCount})` })}
                </option>
                <option value="WONDERS_MODERN" className="bg-zinc-950 text-zinc-100">
                  {L(lang, { es: '★ Maravillas Modernas (7+1)', en: '★ Modern Wonders (7+1)', fr: '★ Merveilles Modernes (7+1)', pt: '★ Maravilhas Modernas (7+1)', de: '★ Neue Weltwunder (7+1)', ar: '★ العجائب الحديثة (٧+١)', zh: '★ 新七大奇迹 (7+1)' })}
                </option>
                <option value="WONDERS_ANCIENT" className="bg-zinc-950 text-zinc-100">
                  {L(lang, { es: '◇ Maravillas Antiguas (7)', en: '◇ Ancient Wonders (7)', fr: '◇ Merveilles Antiques (7)', pt: '◇ Maravilhas Antigas (7)', de: '◇ Antike Weltwunder (7)', ar: '◇ العجائب القديمة (٧)', zh: '◇ 古代七大奇迹 (7)' })}
                </option>
                <option value="UNESCO" className="bg-zinc-950 text-zinc-100">
                  {lang === 'es' ? 'Patrimonio Mundial UNESCO' : 'UNESCO World Heritage'}
                </option>
                <option value="PRITZKER" className="bg-zinc-950 text-zinc-100">
                  {lang === 'es' ? 'Premio Pritzker' : 'Pritzker Prize Laureate'}
                </option>
                <option value="DOCOMOMO" className="bg-zinc-950 text-zinc-100">
                  {lang === 'es' ? 'Registro DOCOMOMO' : 'DOCOMOMO Register'}
                </option>
              </select>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <Search className={`w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 ${isRomanView ? (dark ? 'text-[#c5a475]' : 'text-[#7a5824]') : 'opacity-45'}`} />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={lang === 'es' ? 'Buscar obra, ciudad, arquitecto...' : 'Search work, city, architect...'}
                className={`w-full pl-9 pr-8 py-1.5 text-xs border outline-none transition ${
                  isRomanView
                    ? dark
                      ? 'rounded-[5px] bg-[#14120f] border-[#b99760]/30 focus:border-[#e5c694] placeholder:text-[#a49987]/70 text-[#faeed8]'
                      : 'rounded-[5px] bg-[#faf7f0] border-[#8c6428]/30 focus:border-[#8c6428] placeholder:text-[#6c5f4c]/70 text-[#231b11]'
                    : dark
                      ? 'rounded-full bg-white/[0.04] border-white/12 focus:border-white/40 placeholder:text-zinc-500 text-white'
                      : 'rounded-full bg-black/[0.03] border-black/12 focus:border-black/40 placeholder:text-zinc-400 text-black'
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
              const isWonders = era.id === 'maravillas';
              const eraWorks = isWonders
                ? WORKS.filter((w) => Boolean(w.wonderKind))
                : WORKS.filter((w) => w.eraId === era.id);
              const readyCount = eraWorks.filter((w) => w.hasFull3DStudio).length;
              const pendingCount = eraWorks.length - readyCount;

              return (
                <button
                  key={era.id}
                  onClick={() => selectEra(era.id)}
                  className={`group relative w-full text-left rounded-2xl overflow-hidden border transition-all duration-500 flex flex-col justify-between p-6 lg:p-7 ${
                    isWonders
                      ? 'xl:col-span-2 aspect-[21/9] xl:aspect-[30/8] min-h-[235px] bg-[#0E0D0A] border-[#D4AF37]/45 hover:border-[#E8CC6E]/85 shadow-[0_18px_55px_rgba(0,0,0,0.55)]'
                      : dark
                        ? 'aspect-[21/9] min-h-[225px] bg-[#0E0E12] border-white/15 hover:border-white/55 shadow-[0_14px_45px_rgba(0,0,0,0.45)]'
                        : 'aspect-[21/9] min-h-[225px] bg-zinc-900 border-black/15 hover:border-black/60 shadow-lg'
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
                  <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-transparent to-transparent" />

                  {/* Top Row: Era Code + Period Pill + Work / Status Counters */}
                  <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 w-full">
                    <div
                      className={`inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/75 backdrop-blur-md border text-[10.5px] font-mono tracking-wider uppercase ${
                        isWonders ? 'border-[#D4AF37]/50 text-[#E8CC6E]' : 'border-white/15 text-zinc-100'
                      }`}
                    >
                      {isWonders ? (
                        <ModernWonderIcon className="w-3 h-3 text-[#D4AF37]" />
                      ) : (
                        <span className="font-semibold text-white">{era.code}</span>
                      )}
                      <span className="opacity-45">·</span>
                      <span className={isWonders ? 'text-zinc-100' : ''}>{t(era.period, lang)}</span>
                      {isWonders && (
                        <>
                          <span className="opacity-45">·</span>
                          <span className="text-[#E8CC6E]">
                            {lang === 'es' ? 'Colección Universal' : 'Universal Collection'}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="inline-flex items-center gap-2.5 px-3 py-1 rounded-full bg-black/75 backdrop-blur-md border border-white/15 text-[10.5px] font-mono text-zinc-100">
                      <span>
                        {eraWorks.length} {eraWorks.length === 1 ? (lang === 'es' ? 'obra' : 'work') : lang === 'es' ? 'obras' : 'works'}
                      </span>
                      {isWonders ? (
                        <>
                          <span className="inline-flex items-center gap-1 text-[#E8CC6E] font-semibold">
                            <ModernWonderIcon className="w-2.5 h-2.5" />
                            <span>7+1 {lang === 'es' ? 'Modernas' : 'Modern'}</span>
                          </span>
                          <span className="inline-flex items-center gap-1 text-[#DDD6FE] font-semibold">
                            <AncientWonderIcon className="w-2.5 h-2.5" />
                            <span>7 {lang === 'es' ? 'Antiguas' : 'Ancient'}</span>
                          </span>
                        </>
                      ) : (
                        <>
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
                        </>
                      )}
                    </div>
                  </div>

                  {/* Bottom Row: Era Title, Tagline, Structural Key & Enter Arrow */}
                  <div className="relative z-10 flex items-end justify-between gap-4 w-full text-white">
                    <div className={`space-y-1.5 ${isWonders ? 'max-w-2xl' : 'max-w-xl'}`}>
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

                    <span
                      className={`shrink-0 w-10 h-10 rounded-full border backdrop-blur-md flex items-center justify-center transition-all duration-300 ${
                        isWonders
                          ? 'bg-[#D4AF37]/20 group-hover:bg-[#E8CC6E] text-[#E8CC6E] group-hover:text-black border-[#D4AF37]/50'
                          : 'bg-white/10 group-hover:bg-white text-white group-hover:text-black border-white/25'
                      }`}
                    >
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
                  {[...ERAS]
                    .sort((a, b) => (a.id === 'maravillas' ? -1 : b.id === 'maravillas' ? 1 : 0))
                    .map((era) => {
                      const active = era.id === activeEra.id;
                      const isWondersChip = era.id === 'maravillas';
                      return (
                        <button
                          key={era.id}
                          onClick={() => selectEra(era.id)}
                          className={`shrink-0 px-3 py-1.5 text-[11px] font-medium border transition inline-flex items-center gap-1.5 ${
                            isRomanView ? 'rounded-[5px]' : 'rounded-full'
                          } ${
                            isRomanView
                              ? active
                                ? dark
                                  ? 'bg-[#2a2115] border-[#e5c694] text-[#faeed8] font-semibold shadow-[0_0_16px_rgba(229,198,148,0.18)]'
                                  : 'bg-[#8c6428] border-[#8c6428] text-white font-semibold'
                                : dark
                                  ? 'bg-[#14120f] border-[#b99760]/25 text-[#c8bfb0] hover:border-[#e5c694]/55 hover:text-[#faeed8]'
                                  : 'bg-[#faf7f0] border-[#8c6428]/25 text-[#4e4334] hover:border-[#8c6428]'
                              : active
                                ? isWondersChip
                                  ? 'bg-[#E8CC6E] text-black border-[#E8CC6E] font-semibold'
                                  : dark
                                    ? 'bg-white text-black border-white font-semibold'
                                    : 'bg-black text-white border-black font-semibold'
                                : isWondersChip
                                  ? 'bg-[#D4AF37]/10 border-[#D4AF37]/45 text-[#E8CC6E] hover:border-[#E8CC6E]'
                                  : dark
                                    ? 'bg-white/[0.03] border-white/10 text-zinc-300 hover:border-white/30'
                                    : 'bg-black/[0.03] border-black/10 text-zinc-700 hover:border-black/30'
                          }`}
                        >
                          {isRomanView && active && <span className="rome-diamond" />}
                          <span className="font-mono opacity-75">{era.code}</span>
                          <span>{t(era.name, lang)}</span>
                        </button>
                      );
                    })}
                </div>

                {/* Full-Width Panoramic Era Header Banner */}
                <div
                  className={`relative w-full overflow-hidden flex items-end p-7 lg:p-8 ${
                    isRomanView
                      ? 'rome-frame min-h-[215px] lg:min-h-[245px]'
                      : `rounded-2xl border h-48 lg:h-56 ${
                          activeEra.id === 'maravillas' ? 'border-[#D4AF37]/45' : 'border-white/15'
                        }`
                  }`}
                >
                  <img
                    src={activeEra.bannerImage}
                    alt={t(activeEra.name, lang)}
                    className={`absolute inset-0 w-full h-full object-cover object-center ${
                      isRomanView ? 'brightness-[0.82] contrast-[1.06]' : ''
                    }`}
                  />
                  <div
                    className={`absolute inset-0 ${
                      isRomanView
                        ? 'bg-gradient-to-t from-[#0b0a08]/95 via-[#0e0c09]/60 to-[#120f0b]/25'
                        : 'bg-gradient-to-t from-black/90 via-black/45 to-black/25'
                    }`}
                  />
                  <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4 w-full text-white">
                    <div className="space-y-1.5">
                      <div
                        className={`flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] ${
                          isRomanView ? 'rome-font-display text-[#e5c694]' : 'font-mono text-zinc-300'
                        }`}
                      >
                        {isRomanView && <span className="rome-diamond" />}
                        <span>{activeEra.code}</span>
                        <span>·</span>
                        <span>{t(activeEra.period, lang)}</span>
                      </div>
                      <h2
                        className={
                          isRomanView
                            ? 'rome-font-display text-3xl lg:text-4xl font-normal uppercase tracking-[0.08em] text-[#faeed8]'
                            : 'text-2xl lg:text-3xl font-semibold tracking-tight'
                        }
                      >
                        {t(activeEra.name, lang)}
                      </h2>
                      <p
                        className={`max-w-2xl ${
                          isRomanView
                            ? 'rome-font-book text-[13px] lg:text-[14.5px] leading-relaxed text-[#dfd5c2]'
                            : 'text-xs lg:text-sm text-zinc-300'
                        }`}
                      >
                        {t(activeEra.tagline, lang)}
                      </p>
                    </div>
                    <div
                      className={`inline-flex items-center gap-2 px-4 py-2 backdrop-blur-md text-[11px] self-start md:self-auto ${
                        isRomanView
                          ? 'rounded-[5px] bg-[#12100d]/85 border border-[#b99760]/40 text-[#e5c694] rome-font-display uppercase tracking-[0.12em]'
                          : 'rounded-full bg-black/70 border border-white/15 font-mono text-zinc-200'
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5 opacity-80" />
                      <span>{t(activeEra.structuralKey, lang)}</span>
                    </div>
                  </div>
                </div>

                {/* Dynamic Roman Imperial Chronology (below Rome Hero, before Roman Works Grid) */}
                {activeEra.id === 'roma' && (
                  <RomanTimeline
                    lang={lang}
                    dark={dark}
                    romanWorks={romanWorksAll}
                    activeDynastyId={activeRomanDynastyId}
                    onSelectDynasty={setActiveRomanDynastyId}
                    onOpenGlobe={() => onNavigate('globe')}
                    onLaunchRomanTimeTravel={onLaunchRomanTimeTravel}
                    onInspectWork={(w) => setInspectedWork(w)}
                  />
                )}
              </>
            )}

            {/* Works Grid (Split cleanly into Modern & Ancient Wonders when viewing Wonders Collection) */}
            {filteredWorks.length === 0 ? (
              <div className="py-16 text-center text-sm opacity-60">
                {lang === 'es' ? 'No hay obras que coincidan con tu búsqueda.' : 'No works match your search.'}
              </div>
            ) : (() => {
              const renderWorkCard = (work: WorkItem) => {
                const isReady = Boolean(work.hasFull3DStudio);
                const selected = inspectedWork?.id === work.id;
                const isModernWonder = work.wonderKind === 'modern' || work.wonderKind === 'both';
                const isAncientWonder = work.wonderKind === 'ancient';
                const cardBorderStyle = isRomanView
                  ? `rome-card ${selected ? 'is-selected' : ''}`
                  : `rounded-2xl border ${
                      selected
                        ? dark
                          ? 'bg-[#15151C] border-white/55 shadow-xl'
                          : 'bg-white border-black/55 shadow-xl'
                        : isModernWonder
                          ? dark
                            ? 'bg-[#100F0C] border-[#D4AF37]/35 hover:border-[#E8CC6E]/75'
                            : 'bg-white border-[#B89222]/45 hover:border-[#8F6D0F] shadow-sm hover:shadow-md'
                          : isAncientWonder
                            ? dark
                              ? 'bg-[#0F0E15] border-dashed border-[#C4B5FD]/35 hover:border-[#DDD6FE]/75'
                              : 'bg-white border-dashed border-[#7C3AED]/40 hover:border-[#6D28D9] shadow-sm hover:shadow-md'
                            : dark
                              ? 'bg-[#0E0E13] border-white/12 hover:border-white/35'
                              : 'bg-white border-black/12 hover:border-black/35 shadow-sm hover:shadow-md'
                    }`;

                return (
                  <article
                    key={work.id}
                    onClick={() => setInspectedWork(work)}
                    className={`group cursor-pointer overflow-hidden transition-all duration-300 hover:-translate-y-1 flex flex-col ${
                      isRomanView ? '' : 'hover:shadow-[0_18px_42px_rgba(0,0,0,0.38)]'
                    } ${cardBorderStyle}`}
                  >
                    <div
                      className={`relative aspect-[16/10] w-full overflow-hidden ${
                        isRomanView ? 'bg-[#12100d] border-b border-[#b99760]/25' : 'bg-zinc-900'
                      }`}
                    >
                      <img
                        src={work.image}
                        alt={t(work.title, lang)}
                        className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                        decoding="async"
                      />
                      <div
                        className={`absolute inset-0 ${
                          isRomanView
                            ? 'bg-gradient-to-t from-[#0c0b09]/95 via-[#0e0c09]/25 to-transparent'
                            : 'bg-gradient-to-t from-black/85 via-black/20 to-transparent'
                        }`}
                      />

                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 backdrop-blur-md text-[10px] tracking-wider border ${
                            isRomanView
                              ? 'rounded-[4px] bg-[#0e0d0b]/85 border-[#b99760]/40 text-[#f3e9d4] rome-font-display uppercase'
                              : 'rounded-md bg-black/75 border-white/15 text-white font-mono'
                          }`}
                        >
                          {isRomanView ? (
                            <>
                              <span>#{work.numberCode}</span>
                              <span className="rome-diamond" />
                              <span className="text-[#e5c694]">{t(work.country, lang)}</span>
                            </>
                          ) : (
                            <span>
                              #{work.numberCode} · {t(work.country, lang)}
                            </span>
                          )}
                        </span>

                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 backdrop-blur-md text-[10px] font-semibold border ${
                            isRomanView ? 'rounded-[4px] bg-[#0e0d0b]/85' : 'rounded-full bg-black/75'
                          }`}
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

                      <div className="absolute bottom-3 left-3 right-3 space-y-1.5">
                        <CardDistinctionBadges work={work} lang={lang} />
                        <div className="flex items-center justify-between gap-3 text-[11px] text-zinc-200">
                          <span
                            className={`truncate ${
                              isRomanView ? 'font-mono text-[#e5c694] tracking-wider' : 'font-mono'
                            }`}
                          >
                            {t(work.dateLabel, lang)}
                          </span>
                          <span
                            className={`shrink-0 max-w-[44%] truncate opacity-95 ${
                              isRomanView ? 'rome-font-book text-[#f3e9d4]' : ''
                            }`}
                          >
                            {t(work.city, lang)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-1.5">
                        <h3
                          className={
                            isRomanView
                              ? `rome-font-display text-[15px] lg:text-base font-medium tracking-[0.04em] leading-snug ${
                                  dark ? 'text-[#faeed8]' : 'text-[#231b11]'
                                }`
                              : 'text-base font-semibold tracking-tight leading-snug'
                          }
                        >
                          {t(work.title, lang)}
                        </h3>
                        <p
                          className={
                            isRomanView
                              ? `rome-font-book italic text-xs ${
                                  dark ? 'text-[#c5a475]' : 'text-[#7a5824]'
                                }`
                              : 'text-xs opacity-65'
                          }
                        >
                          {t(work.architect, lang)}
                        </p>
                        <p
                          className={
                            isRomanView
                              ? `rome-font-book text-[12.5px] leading-relaxed line-clamp-2 pt-0.5 ${
                                  dark ? 'text-[#c8bfb0]' : 'text-[#4e4334]'
                                }`
                              : `text-xs leading-relaxed line-clamp-2 pt-1 ${dark ? 'text-zinc-400' : 'text-zinc-600'}`
                          }
                        >
                          {t(work.summary, lang)}
                        </p>
                      </div>

                      {isRomanView && <div className="rome-hairline" />}

                      <div
                        className={`flex items-center justify-between gap-2 ${
                          isRomanView ? 'pt-0.5' : 'pt-3 border-t border-current/10'
                        }`}
                      >
                        <span
                          className={`inline-flex items-center gap-2 text-[11px] min-w-0 ${
                            isRomanView
                              ? dark
                                ? 'text-[#c8bfb0]'
                                : 'text-[#4e4334]'
                              : 'opacity-75'
                          }`}
                        >
                          <span
                            className={`w-6 h-6 inline-flex items-center justify-center shrink-0 border transition-colors ${
                              isRomanView
                                ? dark
                                  ? 'rounded-[4px] bg-[#1a1610] border-[#b99760]/30 text-[#ddb878] group-hover:border-[#e5c694]/60'
                                  : 'rounded-[4px] bg-[#f4ede0] border-[#8c6428]/30 text-[#8c6428] group-hover:border-[#8c6428]'
                                : dark
                                  ? 'rounded-lg bg-white/[0.04] border-white/12 text-zinc-200 group-hover:bg-white/12'
                                  : 'rounded-lg bg-black/[0.04] border-black/10 text-zinc-800 group-hover:bg-black/10'
                            }`}
                          >
                            <WorkTypologyIcon work={work} className="w-3.5 h-3.5" />
                          </span>
                          <span className={`truncate ${isRomanView ? 'rome-font-book text-[11.5px]' : ''}`}>
                            {t(work.typology, lang)}
                          </span>
                        </span>
                        {work.hasInteractive3D ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenWork3D(work.id);
                            }}
                            className={
                              isRomanView
                                ? `rome-cta-underline shrink-0 rome-font-display text-[10px] uppercase tracking-[0.16em] ${
                                    dark
                                      ? 'text-[#e5c694] hover:text-[#faeed8]'
                                      : 'text-[#8c6428] hover:text-[#231b11]'
                                  }`
                                : `shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold transition ${
                                    isReady
                                      ? dark
                                        ? 'bg-white text-black hover:bg-zinc-200'
                                        : 'bg-black text-white hover:bg-zinc-800'
                                      : dark
                                        ? 'bg-white/10 text-white hover:bg-white/20'
                                        : 'bg-black/10 text-black hover:bg-black/20'
                                  }`
                            }
                          >
                            <Box className="w-3 h-3" />
                            <span>{isReady ? '3D 360°' : lang === 'es' ? 'Maqueta 3D' : '3D Model'}</span>
                          </button>
                        ) : (
                          <span
                            className={
                              isRomanView
                                ? `shrink-0 px-2.5 py-0.5 rounded-[4px] border rome-font-display text-[9.5px] uppercase tracking-[0.14em] ${
                                    dark
                                      ? 'border-[#b99760]/30 text-[#c5a475]'
                                      : 'border-[#8c6428]/30 text-[#7a5824]'
                                  }`
                                : `shrink-0 px-2.5 py-1 rounded-full text-[10.5px] font-medium border opacity-70 ${
                                    dark ? 'border-white/15 text-zinc-300' : 'border-black/15 text-zinc-700'
                                  }`
                            }
                          >
                            {lang === 'es' ? 'Ficha' : 'Sheet'}
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              };

              const isWondersGrouped =
                activeEra?.id === 'maravillas' &&
                viewMode === 'portfolio' &&
                query.trim() === '' &&
                distinctionFilter === 'ALL';

              if (isWondersGrouped) {
                const modernWonders = filteredWorks.filter(
                  (w) => w.wonderKind === 'modern' || w.wonderKind === 'both',
                );
                const ancientOnlyWonders = filteredWorks.filter((w) => w.wonderKind === 'ancient');

                return (
                  <div className="space-y-9">
                    {modernWonders.length > 0 && (
                      <section className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#D4AF37]/30">
                          <div className="flex items-center gap-2.5">
                            <span className="w-7 h-7 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/50 text-[#E8CC6E] flex items-center justify-center">
                              <ModernWonderIcon className="w-3.5 h-3.5" />
                            </span>
                            <div>
                              <h3 className="text-base font-semibold tracking-tight">
                                {lang === 'es'
                                  ? 'Maravillas del Mundo Moderno (7 + Gran Pirámide Honoraria)'
                                  : 'New Seven Wonders of the World (+ Great Pyramid Honorary)'}
                              </h3>
                              <p className="text-[11px] opacity-60">
                                {lang === 'es'
                                  ? 'Marcadas en oro champán sobre el globo 3D ESRI · Incluye el Coliseo de Roma (Estudio 3D activo)'
                                  : 'Marked in champagne gold on the 3D ESRI globe · Includes the Colosseum of Rome (Active 3D Studio)'}
                              </p>
                            </div>
                          </div>
                          <span className="font-mono text-[11px] text-[#E8CC6E] px-2.5 py-1 rounded-full bg-[#D4AF37]/12 border border-[#D4AF37]/35">
                            {modernWonders.length} {lang === 'es' ? 'monumentos' : 'monuments'}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                          {modernWonders.map(renderWorkCard)}
                        </div>
                      </section>
                    )}

                    {ancientOnlyWonders.length > 0 && (
                      <section className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-dashed border-[#C4B5FD]/35">
                          <div className="flex items-center gap-2.5">
                            <span className="w-7 h-7 rounded-full bg-[#C4B5FD]/12 border border-dashed border-[#C4B5FD]/55 text-[#DDD6FE] flex items-center justify-center">
                              <AncientWonderIcon className="w-3.5 h-3.5" />
                            </span>
                            <div>
                              <h3 className="text-base font-semibold tracking-tight">
                                {lang === 'es'
                                  ? 'Maravillas del Mundo Antiguo — Obras Desaparecidas y Vestigios'
                                  : 'Seven Wonders of the Ancient World — Lost & Archaeological Sites'}
                              </h3>
                              <p className="text-[11px] opacity-60">
                                {lang === 'es'
                                  ? 'Marcadas con órbita discontinua platino-amatista · La Gran Pirámide de Guiza (arriba) es la única conservada en pie'
                                  : 'Marked with a dashed platinum-amethyst ring · The Great Pyramid of Giza (above) is the sole surviving Ancient Wonder'}
                              </p>
                            </div>
                          </div>
                          <span className="font-mono text-[11px] text-[#DDD6FE] px-2.5 py-1 rounded-full bg-[#C4B5FD]/12 border border-dashed border-[#C4B5FD]/40">
                            {ancientOnlyWonders.length} + 1 {lang === 'es' ? 'antiguas' : 'ancient'}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                          {ancientOnlyWonders.map(renderWorkCard)}
                        </div>
                      </section>
                    )}
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {filteredWorks.map(renderWorkCard)}
                </div>
              );
            })()}
          </div>
        )}
      </div>

      {/* Right Slide-Over Monograph Drawer when inspecting any Work */}
      {inspectedWork && (
        <aside
          className={`w-full sm:w-[415px] xl:w-[450px] shrink-0 border-l overflow-y-auto p-6 space-y-5 ${
            isRomanView
              ? dark
                ? 'rome-grain bg-[#0d0c0a] border-[#b99760]/30 text-[#f3e9d4]'
                : 'rome-grain bg-[#faf7f0] border-[#8c6428]/25 text-[#231b11]'
              : dark
                ? 'bg-[#0A0A0E] border-white/12 text-[#F5F5F7]'
                : 'bg-white border-black/12 text-[#09090B]'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[10px] font-semibold ${
                    isRomanView ? 'rounded-[4px]' : 'rounded-full'
                  }`}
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
                <span
                  className={`text-[10px] font-mono ${
                    isRomanView ? (dark ? 'text-[#c5a475]' : 'text-[#7a5824]') : 'opacity-55'
                  }`}
                >
                  #{inspectedWork.numberCode}
                </span>
              </div>
              <h3
                className={
                  isRomanView
                    ? `rome-font-display text-lg uppercase tracking-[0.04em] leading-snug pt-0.5 ${
                        dark ? 'text-[#faeed8]' : 'text-[#231b11]'
                      }`
                    : 'text-lg font-semibold tracking-tight'
                }
              >
                {t(inspectedWork.title, lang)}
              </h3>
              <p
                className={
                  isRomanView
                    ? `rome-font-book italic text-xs ${dark ? 'text-[#c5a475]' : 'text-[#7a5824]'}`
                    : 'text-xs opacity-65'
                }
              >
                {t(inspectedWork.architect, lang)}
              </p>
            </div>
            <button
              onClick={() => setInspectedWork(null)}
              className={`p-1.5 transition ${
                isRomanView
                  ? dark
                    ? 'rounded-[5px] border border-[#b99760]/30 text-[#e5c694] hover:bg-[#1e1912]'
                    : 'rounded-[5px] border border-[#8c6428]/30 text-[#8c6428] hover:bg-[#efe6d4]'
                  : 'rounded-full hover:bg-current/10'
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div
            className={`relative overflow-hidden aspect-[16/10] ${
              isRomanView ? 'rome-frame bg-[#12100d]' : 'rounded-2xl bg-zinc-900 border border-current/10'
            }`}
          >
            <img src={inspectedWork.image} alt={t(inspectedWork.title, lang)} className="w-full h-full object-cover" />
            {VANISHED_WONDER_IDS.has(inspectedWork.id) && (
              <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/80 backdrop-blur-md border border-dashed border-[#C4B5FD]/55 text-[10px] font-mono text-[#E9D5FF]">
                <AncientWonderIcon className="w-3 h-3" />
                <span>{lang === 'es' ? 'Reconstrucción Histórica' : 'Historical Reconstruction'}</span>
              </span>
            )}
          </div>

          <div className="space-y-2">
            {inspectedWork.hasInteractive3D ? (
              <button
                onClick={() => onOpenWork3D(inspectedWork.id)}
                className={`w-full flex items-center justify-center gap-2 py-3 px-4 text-xs font-semibold transition ${
                  isRomanView
                    ? dark
                      ? 'rounded-[5px] bg-gradient-to-r from-[#d4af68] via-[#f1d59f] to-[#c89f58] text-[#110f0c] hover:brightness-105 rome-font-display uppercase tracking-[0.12em] text-[10.5px]'
                      : 'rounded-[5px] bg-[#8c6428] text-white hover:bg-[#704f1e] rome-font-display uppercase tracking-[0.12em] text-[10.5px]'
                    : `rounded-xl ${dark ? 'bg-white text-black hover:bg-zinc-200' : 'bg-black text-white hover:bg-zinc-800'}`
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
                className={`w-full flex items-center justify-center gap-2 py-3 px-4 text-xs font-medium border border-dashed ${
                  isRomanView
                    ? dark
                      ? 'rounded-[5px] bg-[#15120e] border-[#b99760]/30 text-[#c8bfb0]'
                      : 'rounded-[5px] bg-[#f4ede0] border-[#8c6428]/30 text-[#4e4334]'
                    : `rounded-xl opacity-75 ${dark ? 'bg-white/[0.03] border-white/20 text-zinc-300' : 'bg-black/[0.03] border-black/20 text-zinc-700'}`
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
                className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-medium border transition ${
                  isRomanView
                    ? dark
                      ? 'rounded-[5px] bg-[#16130f] hover:bg-[#211b14] border-[#b99760]/35 text-[#faeed8]'
                      : 'rounded-[5px] bg-white hover:bg-[#f2eadb] border-[#8c6428]/35 text-[#231b11]'
                    : `rounded-xl ${
                        dark
                          ? 'bg-white/[0.04] hover:bg-white/[0.1] border-white/15 text-zinc-200'
                          : 'bg-black/[0.04] hover:bg-black/[0.08] border-black/15 text-zinc-800'
                      }`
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

          <DistinctionPanel work={inspectedWork} lang={lang} dark={dark} />

          <div
            className={`p-4 space-y-2.5 text-xs ${
              isRomanView
                ? 'rome-frame'
                : `rounded-2xl border ${dark ? 'bg-white/[0.03] border-white/10' : 'bg-black/[0.025] border-black/10'}`
            }`}
          >
            <div className="flex items-start gap-2.5">
              <Calendar
                className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                  isRomanView ? (dark ? 'text-[#ddb878]' : 'text-[#8c6428]') : 'opacity-60'
                }`}
              />
              <div>
                <span
                  className={`block text-[10px] uppercase ${
                    isRomanView
                      ? dark
                        ? 'rome-font-display tracking-[0.14em] text-[#c5a475]'
                        : 'rome-font-display tracking-[0.14em] text-[#7a5824]'
                      : 'opacity-50 font-mono'
                  }`}
                >
                  {lang === 'es' ? 'Cronología' : 'Chronology'}
                </span>
                <span className="font-medium">{t(inspectedWork.dateLabel, lang)}</span>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin
                className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                  isRomanView ? (dark ? 'text-[#ddb878]' : 'text-[#8c6428]') : 'opacity-60'
                }`}
              />
              <div>
                <span
                  className={`block text-[10px] uppercase ${
                    isRomanView
                      ? dark
                        ? 'rome-font-display tracking-[0.14em] text-[#c5a475]'
                        : 'rome-font-display tracking-[0.14em] text-[#7a5824]'
                      : 'opacity-50 font-mono'
                  }`}
                >
                  {lang === 'es' ? 'Ubicación' : 'Location'}
                </span>
                <span className="font-medium">
                  {t(inspectedWork.city, lang)}, {t(inspectedWork.country, lang)}
                </span>
                <span className="block font-mono text-[10px] opacity-55">{inspectedWork.coordinates}</span>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <WorkTypologyIcon
                work={inspectedWork}
                className={`w-4 h-4 mt-0.5 shrink-0 ${
                  isRomanView ? (dark ? 'text-[#ddb878]' : 'text-[#8c6428]') : 'opacity-80'
                }`}
              />
              <div>
                <span
                  className={`block text-[10px] uppercase ${
                    isRomanView
                      ? dark
                        ? 'rome-font-display tracking-[0.14em] text-[#c5a475]'
                        : 'rome-font-display tracking-[0.14em] text-[#7a5824]'
                      : 'opacity-50 font-mono'
                  }`}
                >
                  {lang === 'es' ? 'Tipología y Cotas' : 'Typology & Dimensions'}
                </span>
                <span className="font-medium block">{t(inspectedWork.typology, lang)}</span>
                <span className="opacity-80">{t(inspectedWork.dimensions, lang)}</span>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Layers
                className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                  isRomanView ? (dark ? 'text-[#ddb878]' : 'text-[#8c6428]') : 'opacity-60'
                }`}
              />
              <div>
                <span
                  className={`block text-[10px] uppercase ${
                    isRomanView
                      ? dark
                        ? 'rome-font-display tracking-[0.14em] text-[#c5a475]'
                        : 'rome-font-display tracking-[0.14em] text-[#7a5824]'
                      : 'opacity-50 font-mono'
                  }`}
                >
                  {lang === 'es' ? 'Materialidad' : 'Materials'}
                </span>
                <span className="font-medium">{t(inspectedWork.materials, lang)}</span>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <h4
              className={`flex items-center gap-2 text-[10.5px] uppercase tracking-[0.18em] ${
                isRomanView
                  ? dark
                    ? 'rome-font-display text-[#e5c694]'
                    : 'rome-font-display text-[#8c6428]'
                  : 'font-mono opacity-55'
              }`}
            >
              {isRomanView && <span className="rome-diamond" />}
              <span>{lang === 'es' ? 'Síntesis Arquitectónica' : 'Architectural Synthesis'}</span>
            </h4>
            <p
              className={`text-xs leading-relaxed ${
                isRomanView
                  ? dark
                    ? 'rome-font-book text-[13px] text-[#dfd5c2]'
                    : 'rome-font-book text-[13px] text-[#4e4334]'
                  : dark
                    ? 'text-zinc-300'
                    : 'text-zinc-700'
              }`}
            >
              {t(inspectedWork.summary, lang)}
            </p>
            <ul className="space-y-1.5 pt-1">
              {inspectedWork.highlights.map((h, i) => (
                <li key={i} className={`text-xs flex items-start gap-2.5 ${isRomanView ? 'rome-font-book' : 'opacity-85'}`}>
                  {isRomanView ? (
                    <span className="rome-diamond mt-1.5" />
                  ) : (
                    <span className="mt-1.5 w-1 h-1 rounded-full bg-current shrink-0" />
                  )}
                  <span>{t(h, lang)}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Unified HARQ CAD Architectural Floor Plan */}
          <ArchitecturalPlanCard work={inspectedWork} lang={lang} dark={dark} />

          {/* Reserved Audiovisual Slot (Future Voice & Video Clip) */}
          <div
            className={`border border-dashed p-4 space-y-2 ${
              isRomanView
                ? dark
                  ? 'rounded-[5px] bg-[#14120e]/85 border-[#b99760]/35'
                  : 'rounded-[5px] bg-[#f5efe4] border-[#8c6428]/35'
                : `rounded-2xl ${dark ? 'bg-white/[0.02] border-white/15' : 'bg-black/[0.02] border-black/15'}`
            }`}
          >
            <div
              className={`flex items-center justify-between text-[10px] uppercase tracking-[0.16em] ${
                isRomanView
                  ? dark
                    ? 'rome-font-display text-[#c5a475]'
                    : 'rome-font-display text-[#7a5824]'
                  : 'font-mono opacity-60'
              }`}
            >
              <span>{lang === 'es' ? 'Cápsula Audiovisual' : 'Audiovisual Capsule'}</span>
              <span>{lang === 'es' ? 'Próximamente' : 'Coming Soon'}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div
                className={`px-3 py-2 border flex items-center gap-2 text-[11px] opacity-75 ${
                  isRomanView
                    ? dark
                      ? 'rounded-[4px] bg-[#0e0d0a] border-[#b99760]/25'
                      : 'rounded-[4px] bg-white border-[#8c6428]/25'
                    : `rounded-xl opacity-65 ${dark ? 'bg-black/40 border-white/10' : 'bg-white border-black/10'}`
                }`}
              >
                <Mic className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{lang === 'es' ? 'Narración de voz' : 'Voice narration'}</span>
              </div>
              <div
                className={`px-3 py-2 border flex items-center gap-2 text-[11px] opacity-75 ${
                  isRomanView
                    ? dark
                      ? 'rounded-[4px] bg-[#0e0d0a] border-[#b99760]/25'
                      : 'rounded-[4px] bg-white border-[#8c6428]/25'
                    : `rounded-xl opacity-65 ${dark ? 'bg-black/40 border-white/10' : 'bg-white border-black/10'}`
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
