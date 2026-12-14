import React, { useMemo, useState } from 'react';
import { Compass, Crown, Film, Globe2, Landmark, MapPin, Play, RotateCcw, Sparkles } from 'lucide-react';
import { Language, WorkItem } from '@/types/harq';
import {
  ROMAN_DYNASTIES,
  ROMAN_IMPERIAL_CITIES_BLUEPRINT,
  RomanDynastyPhase,
} from '@/data/romanTimeline';
import { getEpochIdForDynasty } from '@/data/historicalWorld';
import { RomanLaurelIcon } from '@/components/ui/TimeTravelOverlay';
import { isRtlLanguage, L, t, UI_TEXT } from '@/data/translations';

interface RomanTimelineProps {
  lang: Language;
  dark: boolean;
  romanWorks: WorkItem[];
  activeDynastyId: string | null;
  onSelectDynasty: (dynastyId: string | null) => void;
  onOpenGlobe: () => void;
  onLaunchRomanTimeTravel: (opts: { documentary: boolean; epochId?: string }) => void;
  onInspectWork: (work: WorkItem) => void;
}

export const RomanTimeline: React.FC<RomanTimelineProps> = ({
  lang,
  dark,
  romanWorks,
  activeDynastyId,
  onSelectDynasty,
  onOpenGlobe,
  onLaunchRomanTimeTravel,
  onInspectWork,
}) => {
  const rtl = isRtlLanguage(lang);
  const [panelTab, setPanelTab] = useState<'timeline' | 'empire'>('timeline');
  const [selectedEmperorIdx, setSelectedEmperorIdx] = useState<number>(0);

  const workById = useMemo(() => {
    const map = new Map<string, WorkItem>();
    for (const w of romanWorks) map.set(w.id, w);
    return map;
  }, [romanWorks]);

  const activeDynasty: RomanDynastyPhase | null = useMemo(
    () => (activeDynastyId ? ROMAN_DYNASTIES.find((d) => d.id === activeDynastyId) ?? null : null),
    [activeDynastyId],
  );

  // When no dynasty filter is locked, preview the Antonine Golden Age or let user click any dynasty directly
  const previewDynasty = activeDynasty ?? ROMAN_DYNASTIES[3];
  const safeEmpIdx = Math.min(selectedEmperorIdx, Math.max(0, previewDynasty.emperors.length - 1));
  const activeEmperor = previewDynasty.emperors[safeEmpIdx];

  const handleDynastyClick = (id: string) => {
    setSelectedEmperorIdx(0);
    if (activeDynastyId === id) {
      onSelectDynasty(null);
    } else {
      onSelectDynasty(id);
    }
  };

  return (
    <section
      dir={rtl ? 'rtl' : 'ltr'}
      className={`rounded-2xl border overflow-hidden transition-all duration-300 ${
        dark
          ? 'bg-gradient-to-b from-[#101016] to-[#0B0B0F] border-white/14 text-[#F5F5F7] shadow-[0_16px_48px_rgba(0,0,0,0.45)]'
          : 'bg-gradient-to-b from-white to-[#F7F7FA] border-black/12 text-[#09090B] shadow-md'
      }`}
    >
      {/* Featured 3D Documentary Expansion Simulation Launch Strip (Obras -> Roma direct entry!) */}
      <div
        className={`px-5 lg:px-6 py-4 border-b flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
          dark
            ? 'bg-gradient-to-r from-[#240B12]/90 via-[#150C10]/90 to-[#111016] border-[#A62B3E]/35'
            : 'bg-gradient-to-r from-[#FDF3F5] via-[#FAF6F0] to-white border-[#A62B3E]/25'
        }`}
      >
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#A62B3E]/20 border border-[#A62B3E]/50 flex items-center justify-center text-[#E8CC6E] shrink-0 mt-0.5">
            <RomanLaurelIcon className="w-5 h-5" />
          </div>
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.18em] text-[#E57D8C]">
              <Film className="w-3 h-3" />
              <span>IMPERIVM ROMANVM · 509 a.C. – 476 d.C.</span>
            </div>
            <h3 className="text-sm lg:text-[15px] font-semibold tracking-tight">
              {t(UI_TEXT.launchRomanDocBannerTitle, lang)}
            </h3>
            <p className="text-[11.5px] opacity-75 max-w-2xl leading-snug">
              {t(UI_TEXT.launchRomanDocBannerSub, lang)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => onLaunchRomanTimeTravel({ documentary: true, epochId: 'rep-509bc' })}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold bg-[#A62B3E] hover:bg-[#BE3348] text-white transition shadow-[0_6px_22px_rgba(166,43,62,0.45)]"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{t(UI_TEXT.docSimBtn, lang)}</span>
          </button>

          <button
            onClick={() =>
              onLaunchRomanTimeTravel({
                documentary: false,
                epochId: getEpochIdForDynasty(previewDynasty.id),
              })
            }
            className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full text-xs font-medium border transition ${
              dark
                ? 'bg-white/[0.06] hover:bg-white hover:text-black border-white/18 text-zinc-100'
                : 'bg-black/[0.05] hover:bg-black hover:text-white border-black/15 text-zinc-900'
            }`}
          >
            <Globe2 className="w-3.5 h-3.5" />
            <span>{t(UI_TEXT.exploreDynastyOnGlobe, lang)}</span>
          </button>
        </div>
      </div>

      {/* Top Bar: Header + Interactive Mode Switcher (Dynasties Timeline vs Imperial Cities) */}
      <div className="px-5 lg:px-6 pt-5 pb-4 border-b border-current/10 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono uppercase tracking-[0.2em] opacity-60">
            <Crown className="w-3.5 h-3.5" />
            <span>
              {lang === 'es'
                ? 'CRONOLOGÍA IMPERIAL ROMANA · 509 a.C. – 476 d.C.'
                : 'ROMAN IMPERIAL CHRONOLOGY · 509 BC – 476 AD'}
            </span>
            <span className="opacity-45">·</span>
            <span>
              {ROMAN_DYNASTIES.length} {lang === 'es' ? 'DINASTÍAS' : 'DYNASTIES'} · {romanWorks.length}{' '}
              {lang === 'es' ? 'OBRAS VINCULADAS' : 'LINKED WORKS'}
            </span>
          </div>
          <h3 className="text-base lg:text-lg font-semibold tracking-tight">
            {lang === 'es'
              ? 'República, Dinastías Imperiales y Ciudades del Imperio'
              : 'Republic, Imperial Dynasties & Cities of the Empire'}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeDynastyId && (
            <button
              onClick={() => onSelectDynasty(null)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold border transition ${
                dark
                  ? 'bg-white text-black border-white hover:bg-zinc-200'
                  : 'bg-black text-white border-black hover:bg-zinc-800'
              }`}
            >
              <RotateCcw className="w-3 h-3" />
              <span>{lang === 'es' ? `Todas (${romanWorks.length})` : `All (${romanWorks.length})`}</span>
            </button>
          )}

          <div
            className={`inline-flex p-0.5 rounded-full border text-[11px] ${
              dark ? 'bg-white/[0.04] border-white/12' : 'bg-black/[0.04] border-black/12'
            }`}
          >
            <button
              onClick={() => setPanelTab('timeline')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-medium transition ${
                panelTab === 'timeline'
                  ? dark
                    ? 'bg-white text-black font-semibold'
                    : 'bg-black text-white font-semibold'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              <Landmark className="w-3 h-3" />
              <span>{lang === 'es' ? 'Línea Dinástica' : 'Dynastic Timeline'}</span>
            </button>
            <button
              onClick={() => setPanelTab('empire')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-medium transition ${
                panelTab === 'empire'
                  ? dark
                    ? 'bg-white text-black font-semibold'
                    : 'bg-black text-white font-semibold'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              <Compass className="w-3 h-3" />
              <span>{lang === 'es' ? 'Red de Ciudades (Atlas)' : 'Imperial Cities (Atlas)'}</span>
            </button>
          </div>
        </div>
      </div>

      {panelTab === 'timeline' ? (
        <div className="p-5 lg:p-6 space-y-5">
          {/* Interactive Chronological Rail (8 Roman Phases from 509 BC to 476 AD) */}
          <div className="relative">
            {/* Horizontal Architectural Axis Line (Desktop) */}
            <div
              className={`hidden xl:block absolute left-6 right-6 top-[22px] h-px ${
                dark ? 'bg-gradient-to-r from-white/15 via-white/35 to-white/15' : 'bg-gradient-to-r from-black/15 via-black/35 to-black/15'
              }`}
            />

            <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-2.5 relative z-10">
              {ROMAN_DYNASTIES.map((dyn) => {
                const isSelected = activeDynastyId === dyn.id;
                const isPreview = !activeDynastyId && previewDynasty.id === dyn.id;
                const linkedCount = dyn.linkedWorkIds.filter((id) => workById.has(id)).length;

                return (
                  <button
                    key={dyn.id}
                    onClick={() => handleDynastyClick(dyn.id)}
                    className={`group relative text-left rounded-xl p-3 border transition-all duration-200 hover:-translate-y-0.5 ${
                      isSelected
                        ? dark
                          ? 'bg-white text-black border-white shadow-[0_8px_28px_rgba(255,255,255,0.18)]'
                          : 'bg-black text-white border-black shadow-lg'
                        : isPreview
                          ? dark
                            ? 'bg-white/[0.08] border-white/30 text-white'
                            : 'bg-black/[0.06] border-black/30 text-black'
                          : dark
                            ? 'bg-white/[0.025] border-white/10 text-zinc-200 hover:bg-white/[0.065] hover:border-white/28'
                            : 'bg-white border-black/10 text-zinc-800 hover:bg-black/[0.03] hover:border-black/30'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0 transition-transform duration-200 group-hover:scale-125"
                        style={{
                          background: isSelected ? (dark ? '#09090B' : '#FFFFFF') : dyn.accentColor,
                          boxShadow: isSelected ? 'none' : `0 0 10px ${dyn.accentColor}66`,
                        }}
                      />
                      <span className="font-mono text-[9.5px] opacity-65">{dyn.code}</span>
                    </div>

                    <div className="text-[11.5px] font-semibold leading-tight line-clamp-2 min-h-[28px]">
                      {t(dyn.name, lang).replace(/^Dinastía\s+/i, '').replace(/\s+\(Nerva–Antoninos\)/i, '')}
                    </div>

                    <div className="mt-1.5 font-mono text-[9.5px] opacity-65 truncate">
                      {t(dyn.period, lang)}
                    </div>

                    <div className="mt-2 pt-1.5 border-t border-current/12 flex items-center justify-between text-[9.5px] font-mono">
                      <span className="opacity-70">
                        {linkedCount} {lang === 'es' ? (linkedCount === 1 ? 'obra' : 'obras') : linkedCount === 1 ? 'work' : 'works'}
                      </span>
                      <span className="opacity-55">{dyn.emperors.length} emp.</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dynamic Active Dynasty Inspector Stage */}
          <div
            className={`rounded-2xl border p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 transition-all ${
              dark ? 'bg-black/45 border-white/12' : 'bg-white border-black/10 shadow-sm'
            }`}
          >
            {/* Left Column: Dynasty Synthesis, Signature & Territory Horizon */}
            <div className="lg:col-span-5 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider border"
                  style={{
                    borderColor: `${previewDynasty.accentColor}70`,
                    background: `${previewDynasty.accentColor}1A`,
                  }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ background: previewDynasty.accentColor }}
                  />
                  <span>
                    {previewDynasty.code} · {t(previewDynasty.period, lang)}
                  </span>
                </span>
                {activeDynastyId ? (
                  <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/35">
                    {lang === 'es' ? 'Filtro activo en cuadrícula' : 'Active grid filter'}
                  </span>
                ) : (
                  <span className="text-[10px] font-mono opacity-55">
                    {lang === 'es' ? 'Haz clic en una etapa para filtrar obras' : 'Click any phase to filter works'}
                  </span>
                )}
              </div>

              <h4 className="text-lg font-semibold tracking-tight">{t(previewDynasty.name, lang)}</h4>

              <p className={`text-xs leading-relaxed ${dark ? 'text-zinc-300' : 'text-zinc-700'}`}>
                {t(previewDynasty.summary, lang)}
              </p>

              <div
                className={`rounded-xl px-3.5 py-2.5 border text-[11px] flex items-start gap-2 ${
                  dark ? 'bg-white/[0.03] border-white/10 text-zinc-200' : 'bg-black/[0.025] border-black/10 text-zinc-800'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 mt-0.5 opacity-70 shrink-0" />
                <div>
                  <span className="block font-mono text-[9.5px] uppercase opacity-55">
                    {lang === 'es' ? 'Sello Constructivo' : 'Architectural Signature'}
                  </span>
                  <span className="font-medium">{t(previewDynasty.architecturalSignature, lang)}</span>
                </div>
              </div>

              {/* Active Provinces & Globe Action */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {previewDynasty.keyProvinces.map((prov) => (
                  <span
                    key={prov}
                    className={`px-2 py-0.5 rounded-md font-mono text-[10px] border ${
                      dark ? 'bg-white/[0.04] border-white/10 text-zinc-300' : 'bg-black/[0.04] border-black/10 text-zinc-700'
                    }`}
                  >
                    {prov}
                  </span>
                ))}
              </div>
            </div>

            {/* Right Column: Interactive Emperors Sequence + Quick Linked Works Chips */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-4 lg:border-l lg:pl-5 border-current/10">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-[0.18em] opacity-60">
                    {lang === 'es'
                      ? 'Emperadores y Gobernantes de la Etapa'
                      : 'Emperors & Rulers of this Horizon'}
                  </span>
                  <span className="text-[10px] font-mono opacity-50">
                    {t(previewDynasty.territoryPeakLabel, lang)}
                  </span>
                </div>

                {/* Clickable Emperors Pills */}
                <div className="flex flex-wrap gap-1.5">
                  {previewDynasty.emperors.map((emp, idx) => {
                    const active = idx === safeEmpIdx;
                    return (
                      <button
                        key={`${previewDynasty.id}-${idx}`}
                        onClick={() => setSelectedEmperorIdx(idx)}
                        className={`px-3 py-1.5 rounded-xl text-left border transition-all duration-150 ${
                          active
                            ? dark
                              ? 'bg-white text-black border-white font-semibold'
                              : 'bg-black text-white border-black font-semibold'
                            : dark
                              ? 'bg-white/[0.03] border-white/12 text-zinc-200 hover:bg-white/[0.08]'
                              : 'bg-black/[0.025] border-black/12 text-zinc-800 hover:bg-black/[0.06]'
                        }`}
                      >
                        <span className="block text-[11px] leading-tight">{t(emp.name, lang)}</span>
                        <span className="block font-mono text-[9.5px] opacity-65">{emp.reign}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Active Emperor Architectural Legacy Callout */}
                {activeEmperor && (
                  <div
                    className={`rounded-xl px-4 py-3 border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                      dark ? 'bg-white/[0.04] border-white/12' : 'bg-black/[0.03] border-black/10'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="text-xs font-semibold">
                        {t(activeEmperor.name, lang)}{' '}
                        <span className="font-mono font-normal opacity-60">({activeEmperor.reign})</span>
                      </div>
                      <p className="text-[11.5px] opacity-80">
                        {t(activeEmperor.architecturalLegacy, lang)}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Linked Works Quick Jump + Filter Button */}
              <div className="pt-3 border-t border-current/10 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-mono uppercase opacity-55 mr-1">
                    {lang === 'es' ? 'Obras:' : 'Works:'}
                  </span>
                  {previewDynasty.linkedWorkIds.slice(0, 6).map((wid) => {
                    const w = workById.get(wid);
                    if (!w) return null;
                    return (
                      <button
                        key={wid}
                        onClick={() => onInspectWork(w)}
                        className={`px-2.5 py-1 rounded-full text-[10.5px] font-medium border transition ${
                          dark
                            ? 'bg-white/[0.04] border-white/14 hover:bg-white hover:text-black'
                            : 'bg-black/[0.04] border-black/14 hover:bg-black hover:text-white'
                        }`}
                      >
                        {t(w.title, lang).split('(')[0].trim()}
                      </button>
                    );
                  })}
                  {previewDynasty.linkedWorkIds.length > 6 && (
                    <span className="text-[10.5px] font-mono opacity-60">
                      +{previewDynasty.linkedWorkIds.length - 6}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={() =>
                      onLaunchRomanTimeTravel({
                        documentary: false,
                        epochId: getEpochIdForDynasty(previewDynasty.id),
                      })
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold border transition ${
                      dark
                        ? 'bg-[#A62B3E]/25 border-[#E57D8C]/45 text-[#FFE5E9] hover:bg-[#A62B3E]'
                        : 'bg-[#A62B3E]/12 border-[#A62B3E]/40 text-[#5D131F] hover:bg-[#A62B3E] hover:text-white'
                    }`}
                  >
                    <Globe2 className="w-3 h-3" />
                    <span>{t(UI_TEXT.exploreDynastyOnGlobe, lang)}</span>
                  </button>
                  {!activeDynastyId && (
                    <button
                      onClick={() => onSelectDynasty(previewDynasty.id)}
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition ${
                        dark
                          ? 'bg-white/10 border-white/25 text-white hover:bg-white hover:text-black'
                          : 'bg-black/10 border-black/25 text-black hover:bg-black hover:text-white'
                      }`}
                    >
                      {L(lang, { es: 'Filtrar esta dinastía', en: 'Filter this dynasty', fr: 'Filtrer cette dynastie', pt: 'Filtrar esta dinastia', de: 'Dynastie filtern', ar: 'تصفية هذه السلالة', zh: '筛选该王朝' })}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ─────────────── TAB 2: FUTURE EMPIRE ATLAS BLUEPRINT (NO 3D YET) ─────────────── */
        <div className="p-5 lg:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider border border-[#A62B3E]/45 text-[#E57D8C]">
                <span>
                  {L(lang, {
                    es: 'Atlas Histórico Activo · Viaje en el Tiempo sobre Globo 360°',
                    en: 'Historical Atlas Live · Time Travel on 360° Globe',
                    fr: 'Atlas Historique Actif · Voyage dans le Temps 360°',
                    pt: 'Atlas Histórico Ativo · Viagem no Tempo 360°',
                    de: 'Historischer Atlas Aktiv · Zeitreise am 360°-Globus',
                    ar: 'الأطلس التاريخي نشط · رحلة عبر الزمن على الكرة ٣٦٠°',
                    zh: '历史时空地图已就绪 · 360° 罗马地球仪',
                  })}
                </span>
              </div>
              <p className="text-xs opacity-75">
                {L(lang, {
                  es: 'Red estructurada de 12 nodos urbanos y provincias romanas vinculadas al archivo HARQ y a nuestra Simulación Documental 3D.',
                  en: 'Structured network of 12 Roman urban hubs & provinces connected to HARQ monographs and our 3D Documentary Expansion Simulation.',
                  fr: 'Réseau de 12 métropoles et provinces romaines reliées aux fiches HARQ et à la simulation documentaire 3D.',
                  pt: 'Rede de 12 polos urbanos e províncias romanas ligadas ao arquivo HARQ e à Simulação Documental 3D.',
                  de: 'Netzwerk aus 12 römischen Metropolen und Provinzen, verknüpft mit HARQ und der 3D-Doku-Simulation.',
                  ar: 'شبكة من ١٢ مركزًا حضريًا وإقليمًا رومانيًا مرتبطة بأرشيف HARQ وبالمحاكاة الوثائقية ثلاثية الأبعاد.',
                  zh: '连接 HARQ 档案与 3D 纪录片扩张模拟的 12 座罗马核心城市与行省网络。',
                })}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => onLaunchRomanTimeTravel({ documentary: true, epochId: 'rep-509bc' })}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-[#A62B3E] hover:bg-[#BE3348] text-white transition"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{t(UI_TEXT.docSimBtn, lang)}</span>
              </button>
              <button
                onClick={onOpenGlobe}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition ${
                  dark ? 'bg-white text-black hover:bg-zinc-200' : 'bg-black text-white hover:bg-zinc-800'
                }`}
              >
                <Globe2 className="w-3.5 h-3.5" />
                <span>{t(UI_TEXT.navGlobe, lang)}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
            {ROMAN_IMPERIAL_CITIES_BLUEPRINT.map((node) => (
              <div
                key={node.ancientName}
                className={`rounded-xl border p-3.5 space-y-2 transition hover:-translate-y-0.5 ${
                  dark
                    ? 'bg-white/[0.03] border-white/12 hover:border-white/30'
                    : 'bg-white border-black/10 hover:border-black/30 shadow-sm'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold tracking-tight">{node.ancientName}</div>
                    <div className="text-[10.5px] opacity-65">{t(node.modernName, lang)}</div>
                  </div>
                  <span className="font-mono text-[9.5px] px-2 py-0.5 rounded-full bg-current/10 opacity-75 shrink-0">
                    {node.workIds.length} {lang === 'es' ? (node.workIds.length === 1 ? 'obra' : 'obras') : 'works'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono opacity-60">
                  <span className="inline-flex items-center gap-1 truncate">
                    <MapPin className="w-3 h-3 shrink-0" />
                    <span className="truncate">{node.province}</span>
                  </span>
                  <span className="shrink-0">
                    {node.lat.toFixed(1)}°, {node.lng.toFixed(1)}°
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
