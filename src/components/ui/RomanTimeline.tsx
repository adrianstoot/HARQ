import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Crown,
  Film,
  Globe2,
  Landmark,
  MapPin,
  Play,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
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

/** Resolve the closest matching 3D Carrara marble sculptural bust portrait for any Roman ruler */
function getEmperorBustUrl(name: string, dynastyId: string): string {
  const n = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (n.includes('cesar') || n.includes('caesar')) return 'assets/roman-busts/julio-cesar.webp';
  if (n.includes('augusto') || n.includes('augustus')) return 'assets/roman-busts/augusto.webp';
  if (n.includes('neron') || n.includes('nero')) return 'assets/roman-busts/neron.webp';
  if (n.includes('vespasiano') || n.includes('vespasian')) return 'assets/roman-busts/vespasiano.webp';
  if (n.includes('tito') || n.includes('titus')) return 'assets/roman-busts/tito.webp';
  if (n.includes('trajano') || n.includes('trajan')) return 'assets/roman-busts/trajano.webp';
  if (n.includes('adriano') || n.includes('hadrian')) return 'assets/roman-busts/adriano.webp';
  if (n.includes('marco aurelio') || n.includes('marcus aurelius') || n.includes('antonino') || n.includes('comodo')) {
    return 'assets/roman-busts/marco-aurelio.webp';
  }
  if (n.includes('septimio') || n.includes('severo') || n.includes('severus')) return 'assets/roman-busts/septimio-severo.webp';
  if (n.includes('caracalla')) return 'assets/roman-busts/caracalla.webp';
  if (n.includes('diocleciano') || n.includes('diocletian') || n.includes('aureliano') || n.includes('galieno')) {
    return 'assets/roman-busts/diocleciano.webp';
  }
  if (n.includes('constantino') || n.includes('constantine') || n.includes('teodosio') || n.includes('majencio')) {
    return 'assets/roman-busts/constantino.webp';
  }
  // Dynasty-calibrated fallbacks so every ruler card displays a crisp sculptural marble bust
  const fallback: Record<string, string> = {
    republica: 'assets/roman-busts/julio-cesar.webp',
    'julio-claudia': 'assets/roman-busts/augusto.webp',
    flavia: 'assets/roman-busts/vespasiano.webp',
    antonina: 'assets/roman-busts/trajano.webp',
    severa: 'assets/roman-busts/septimio-severo.webp',
    'crisis-siii': 'assets/roman-busts/caracalla.webp',
    tetrarquia: 'assets/roman-busts/diocleciano.webp',
    tardio: 'assets/roman-busts/constantino.webp',
  };
  return fallback[dynastyId] ?? 'assets/roman-busts/augusto.webp';
}

interface DidacticQuizItem {
  qEs: string;
  qEn: string;
  options: { label: string; correct?: boolean }[];
  noteEs: string;
  noteEn: string;
  bust: string;
}

const DIDACTIC_QUIZ: DidacticQuizItem[] = [
  {
    qEs: '¿Qué emperador promovió la cúpula de 43,3 m en hormigón graduado del Panteón actual (118–125 d.C.)?',
    qEn: 'Which emperor commissioned the 43.3 m graded-concrete dome of today’s Pantheon (118–125 AD)?',
    options: [
      { label: 'Vespasiano (Flavia)' },
      { label: 'Adriano (Dinastía Antonina)', correct: true },
      { label: 'Septimio Severo (Severa)' },
      { label: 'Diocleciano (Tetrarquía)' },
    ],
    noteEs: 'Aunque conserva en el frontón la inscripción original de Marco Agripa, la rotonda actual de hormigón aligerado con piedra pómez fue levantada bajo Adriano.',
    noteEn: 'While retaining Agrippa’s pediment inscription, the present pumice-lightened concrete rotunda was built under Hadrian.',
    bust: 'assets/roman-busts/adriano.webp',
  },
  {
    qEs: '¿Bajo qué dinastía se erigió el Coliseo (Anfiteatro Flavio) devolviendo al pueblo los terrenos de la Domus Aurea?',
    qEn: 'Under which dynasty was the Colosseum built, returning Nero’s private grounds to the Roman public?',
    options: [
      { label: 'Dinastía Julio-Claudia' },
      { label: 'Dinastía Flavia (Vespasiano y Tito)', correct: true },
      { label: 'Tetrarquía (Diocleciano)' },
      { label: 'República Romana' },
    ],
    noteEs: 'Vespasiano inició la obra hacia el 70–72 d.C. drenando el estanque de Nerón y Tito la inauguró en el 80 d.C.',
    noteEn: 'Vespasian began construction c. 70–72 AD over Nero’s drained lake, and Titus inaugurated it in 80 AD.',
    bust: 'assets/roman-busts/vespasiano.webp',
  },
  {
    qEs: '¿Qué emperador de origen norteafricano (nacido en Leptis Magna) impulsó el gran esplendor urbano del Norte de África?',
    qEn: 'Which North African-born emperor (from Leptis Magna) sparked the urban golden age of Roman North Africa?',
    options: [
      { label: 'Septimio Severo (193–211 d.C.)', correct: true },
      { label: 'Trajano (98–117 d.C.)' },
      { label: 'Augusto (27 a.C.–14 d.C.)' },
      { label: 'Constantino I (306–337 d.C.)' },
    ],
    noteEs: 'Septimio Severo y su hijo Caracalla monumentalizaron Leptis Magna (Foro y Basílica Severiana), Volubilis (Arco de Caracalla), Djémila y las grandes Termas de Caracalla en Roma.',
    noteEn: 'Septimius Severus and Caracalla monumentalized Leptis Magna, Volubilis, Djémila, and the Baths of Caracalla in Rome.',
    bust: 'assets/roman-busts/septimio-severo.webp',
  },
  {
    qEs: '¿Qué emperador fundó Timgad (Thamugadi, 100 d.C.) con trazado en damero ortogonal perfecto y llevó al Imperio a su máxima extensión en el 117 d.C.?',
    qEn: 'Which emperor founded Timgad (100 AD) on an orthogonal grid and expanded Rome to its maximum extent in 117 AD?',
    options: [
      { label: 'Nerón' },
      { label: 'Trajano (con Apolodoro de Damasco)', correct: true },
      { label: 'Marco Aurelio' },
      { label: 'Julio César' },
    ],
    noteEs: 'Trajano y su arquitecto Apolodoro de Damasco unieron el Foro de Trajano en Roma, el Puente sobre el Danubio y colonias modelo como Timgad.',
    noteEn: 'Trajan and Apollodorus of Damascus delivered Trajan’s Forum, the Danube Bridge, and colonial grid cities like Timgad.',
    bust: 'assets/roman-busts/trajano.webp',
  },
];

const ARCHITECTURAL_LEAPS = [
  { era: '509–27 a.C.', titleEs: 'Opus Caementicium y Calzadas', titleEn: 'Roman Concrete & Highways', descEs: 'Mortero hidráulico con puzolana, primeros arcos y la Domus de atrio y peristilo.', descEn: 'Pozzolana hydraulic mortar, structural arches, and atrium-peristyle domus.' },
  { era: '27 a.C.–68 d.C.', titleEs: 'Roma de Mármol y Vitruvio', titleEn: 'Marble Rome & Vitruvius', descEs: 'Codificación de los órdenes (De Architectura), teatros pétreos y colonias de Hispania y Mauretania.', descEn: 'Codification of orders, stone theatres, and Hispanic/Mauretanian colonies.' },
  { era: '69–192 d.C.', titleEs: 'Revolución del Espacio Abovedado', titleEn: 'Vaulted Interior Revolution', descEs: 'Coliseo, cúpula de 43,3 m del Panteón y ciudades coloniales ortogonales como Timgad.', descEn: 'Colosseum, 43.3 m Pantheon dome, and orthogonal colonial grids like Timgad.' },
  { era: '193–337 d.C.', titleEs: 'Termas Imperiales y Basílicas', titleEn: 'Imperial Baths & Basilicas', descEs: 'Bóvedas de arista colosales (Caracalla, Diocleciano, Majencio) que abren paso a la basílica cristiana.', descEn: 'Colossal groin vaults (Caracalla, Maxentius) paving the way for Christian basilicas.' },
];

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
  const es = lang === 'es';
  const [panelTab, setPanelTab] = useState<'timeline' | 'empire' | 'didactic'>('timeline');
  const [selectedEmperorIdx, setSelectedEmperorIdx] = useState<number>(0);
  const [quizIdx, setQuizIdx] = useState(0);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const workById = useMemo(() => {
    const map = new Map<string, WorkItem>();
    for (const w of romanWorks) map.set(w.id, w);
    return map;
  }, [romanWorks]);

  const activeDynasty: RomanDynastyPhase | null = useMemo(
    () => (activeDynastyId ? ROMAN_DYNASTIES.find((d) => d.id === activeDynastyId) ?? null : null),
    [activeDynastyId],
  );

  const previewDynasty = activeDynasty ?? ROMAN_DYNASTIES[3]; // Default: Dinastía Antonina
  const safeEmpIdx = Math.min(selectedEmperorIdx, Math.max(0, previewDynasty.emperors.length - 1));
  const activeEmperor = previewDynasty.emperors[safeEmpIdx];
  const activeBust = getEmperorBustUrl(activeEmperor.name.es, previewDynasty.id);

  const linkedWorks = useMemo(
    () =>
      previewDynasty.linkedWorkIds
        .map((id) => workById.get(id))
        .filter((w): w is WorkItem => Boolean(w)),
    [previewDynasty, workById],
  );

  const handleDynastyClick = (id: string) => {
    setSelectedEmperorIdx(0);
    if (activeDynastyId === id) {
      onSelectDynasty(null);
    } else {
      onSelectDynasty(id);
    }
  };

  const currentQuiz = DIDACTIC_QUIZ[quizIdx];

  return (
    <section
      dir={rtl ? 'rtl' : 'ltr'}
      data-harq-roman-chronology
      className={`relative rounded-3xl border overflow-hidden transition-all duration-300 ${
        dark
          ? 'bg-gradient-to-b from-[#130E11] via-[#0E0C10] to-[#09090D] border-[#D4AF37]/25 text-[#F6F2EE] shadow-[0_24px_72px_rgba(0,0,0,0.65)]'
          : 'bg-gradient-to-b from-[#FCFBF8] to-[#F4F1EA] border-[#A62B3E]/20 text-[#141112] shadow-xl'
      }`}
    >
      {/* Subtle 3D Coffered Pantheon Oculus Architectural Background VFX */}
      <svg
        className="pointer-events-none absolute -top-24 -right-24 w-[480px] h-[480px] opacity-[0.07] text-[#E8CC6E]"
        viewBox="0 0 400 400"
        fill="none"
        aria-hidden
      >
        <circle cx="200" cy="200" r="56" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="200" cy="200" r="105" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
        <circle cx="200" cy="200" r="152" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="200" cy="200" r="192" stroke="currentColor" strokeWidth="0.9" />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i * Math.PI) / 6;
          return (
            <line
              key={i}
              x1={200 + Math.cos(a) * 56}
              y1={200 + Math.sin(a) * 56}
              x2={200 + Math.cos(a) * 192}
              y2={200 + Math.sin(a) * 192}
              stroke="currentColor"
              strokeWidth="0.8"
            />
          );
        })}
      </svg>

      {/* Top Imperial Gold-Porphyry Double Hairline Rule */}
      <div className="h-[3px] w-full bg-gradient-to-r from-[#A62B3E] via-[#E8CC6E] to-[#A62B3E]/40" />

      {/* ─── HERO STRIP: IMPERIVM ROMANVM + 3D DOCUMENTARY LAUNCH ─── */}
      <div
        className={`relative z-10 px-6 lg:px-8 py-6 border-b flex flex-col lg:flex-row lg:items-center justify-between gap-5 ${
          dark
            ? 'bg-gradient-to-r from-[#260D15]/85 via-[#160F13]/85 to-transparent border-white/10'
            : 'bg-gradient-to-r from-[#FDF2F4] via-[#FAF6EE] to-transparent border-black/10'
        }`}
      >
        <div className="flex items-start gap-4 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-[#A62B3E]/25 border border-[#E8CC6E]/45 flex items-center justify-center text-[#E8CC6E] shrink-0 shadow-[0_0_24px_rgba(166,43,62,0.35)]">
            <RomanLaurelIcon className="w-6 h-6" />
          </div>
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-mono uppercase tracking-[0.22em] text-[#E8CC6E]">
              <Film className="w-3.5 h-3.5" />
              <span>IMPERIVM ROMANVM · SPQR · 509 a.C. – 476 d.C.</span>
            </div>
            <h3
              className="text-xl lg:text-2xl font-semibold tracking-wide"
              style={{ fontFamily: "'Cinzel', 'Cormorant Garamond', Georgia, serif" }}
            >
              {t(UI_TEXT.launchRomanDocBannerTitle, lang)}
            </h3>
            <p className="text-xs lg:text-[13px] opacity-75 max-w-2xl leading-relaxed">
              {t(UI_TEXT.launchRomanDocBannerSub, lang)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={() => onLaunchRomanTimeTravel({ documentary: true, epochId: 'rep-509bc' })}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold bg-[#A62B3E] hover:bg-[#BE3348] text-white transition shadow-[0_8px_28px_rgba(166,43,62,0.5)]"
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
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium border transition ${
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

      {/* ─── NAVIGATION BAR: 3 SPACIOUS MODES (DYNASTIES & BUSTS · CITIES · DIDACTIC STUDIO) ─── */}
      <div className="relative z-10 px-6 lg:px-8 py-4 border-b border-current/10 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 text-xs font-mono uppercase tracking-[0.16em] opacity-70">
          <Crown className="w-4 h-4 text-[#E8CC6E]" />
          <span>
            {ROMAN_DYNASTIES.length} {es ? 'DINASTÍAS' : 'DYNASTIES'} · {romanWorks.length} {es ? 'OBRAS VINCULADAS' : 'LINKED WORKS'}
          </span>
          {activeDynastyId && (
            <button
              onClick={() => onSelectDynasty(null)}
              className="ml-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-[#E8CC6E] text-black hover:opacity-90 transition"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{es ? 'Ver todas' : 'Show all'}</span>
            </button>
          )}
        </div>

        <div
          className={`inline-flex p-1 rounded-full border text-xs ${
            dark ? 'bg-white/[0.04] border-white/12' : 'bg-black/[0.04] border-black/12'
          }`}
        >
          {(
            [
              { id: 'timeline', icon: Landmark, label: es ? 'Dinastías y Bustos 3D' : 'Dynasties & 3D Busts' },
              { id: 'empire', icon: Compass, label: es ? 'Ciudades del Imperio' : 'Imperial Cities' },
              { id: 'didactic', icon: BookOpen, label: es ? 'Aula Didáctica y Quiz' : 'Didactic Studio & Quiz' },
            ] as const
          ).map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setPanelTab(id)}
              className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full font-medium transition ${
                panelTab === id
                  ? 'bg-[#A62B3E] text-white font-semibold shadow-sm'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ═══════════════ TAB 1: DYNASTIES TIMELINE + 3D MARBLE BUST GALLERY ═══════════════ */}
      {panelTab === 'timeline' && (
        <div className="relative z-10 p-6 lg:p-8 space-y-8">
          {/* Clean Spacious 8-Dynasty Timeline Selector */}
          <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3">
            {ROMAN_DYNASTIES.map((dyn) => {
              const isSelected = previewDynasty.id === dyn.id;
              const isFilterLocked = activeDynastyId === dyn.id;
              const linkedCount = dyn.linkedWorkIds.filter((id) => workById.has(id)).length;
              const dynThumb = getEmperorBustUrl(dyn.emperors[0]?.name.es ?? '', dyn.id);

              return (
                <button
                  key={dyn.id}
                  type="button"
                  onClick={() => handleDynastyClick(dyn.id)}
                  className={`group text-left rounded-2xl p-3 border transition-all duration-200 hover:-translate-y-0.5 flex flex-col gap-2.5 ${
                    isSelected
                      ? dark
                        ? 'bg-[#A62B3E]/22 border-[#E8CC6E]/75 shadow-[0_10px_30px_rgba(166,43,62,0.3)]'
                        : 'bg-[#A62B3E]/10 border-[#A62B3E] shadow-md'
                      : dark
                        ? 'bg-white/[0.025] border-white/10 hover:bg-white/[0.06] hover:border-white/25'
                        : 'bg-white border-black/10 hover:border-black/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <img
                      src={dynThumb}
                      alt=""
                      className="w-9 h-9 rounded-full object-cover border border-[#E8CC6E]/45 bg-[#121014] shrink-0"
                    />
                    <span className="font-mono text-[10px] opacity-60">{dyn.code}</span>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-xs font-semibold leading-snug line-clamp-2">
                      {t(dyn.name, lang).replace(/^Dinastía\s+/i, '').replace(/\s+\(Nerva–Antoninos\)/i, '')}
                    </div>
                    <div className="font-mono text-[10px] opacity-65">{t(dyn.period, lang)}</div>
                  </div>
                  <div className="mt-auto pt-1.5 border-t border-current/10 flex items-center justify-between text-[10px] opacity-70">
                    <span>{linkedCount} {es ? 'obras' : 'works'}</span>
                    {isFilterLocked && <span className="text-[#E8CC6E] font-semibold">●</span>}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Spacious 2-Column Editorial Spotlight: Left = Dynasty Narrative & Signature | Right = 3D Marble Bust Showcase */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* LEFT COLUMN: Dynasty Overview & Architectural Signature */}
            <div
              className={`lg:col-span-5 rounded-2xl border p-6 flex flex-col justify-between gap-5 ${
                dark ? 'bg-white/[0.03] border-white/10' : 'bg-white border-black/10'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-[0.18em] text-[#E8CC6E]">
                  <span>{previewDynasty.code} · {t(previewDynasty.period, lang)}</span>
                  <span className="opacity-75">{t(previewDynasty.territoryPeakLabel, lang).slice(0, 32)}</span>
                </div>

                <h4
                  className="text-2xl font-semibold tracking-wide leading-tight"
                  style={{ fontFamily: "'Cinzel', 'Cormorant Garamond', Georgia, serif" }}
                >
                  {t(previewDynasty.name, lang)}
                </h4>

                <p className="text-[13.5px] leading-relaxed opacity-85">
                  {t(previewDynasty.summary, lang)}
                </p>

                <div
                  className={`rounded-xl border p-4 space-y-1.5 ${
                    dark ? 'bg-[#E8CC6E]/[0.06] border-[#E8CC6E]/25' : 'bg-amber-50/70 border-amber-900/15'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.18em] text-[#E8CC6E]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{es ? 'Sello Constructivo de la Época' : 'Architectural Signature'}</span>
                  </div>
                  <p className="text-xs leading-relaxed font-medium">{t(previewDynasty.architecturalSignature, lang)}</p>
                </div>

                {/* Provinces Chips */}
                <div className="flex flex-wrap gap-1.5">
                  {previewDynasty.keyProvinces.map((prov) => (
                    <span
                      key={prov}
                      className={`px-2.5 py-1 rounded-full text-[10.5px] font-mono border ${
                        dark ? 'bg-white/[0.04] border-white/12 text-zinc-200' : 'bg-black/[0.04] border-black/12 text-zinc-800'
                      }`}
                    >
                      {prov}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-current/10 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onLaunchRomanTimeTravel({
                      documentary: false,
                      epochId: getEpochIdForDynasty(previewDynasty.id),
                    })
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-[#A62B3E] hover:bg-[#BE3348] text-white transition"
                >
                  <Globe2 className="w-3.5 h-3.5" />
                  <span>{es ? 'Ver esta etapa en el Globo 3D' : 'Inspect on 3D Globe'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectDynasty(activeDynastyId === previewDynasty.id ? null : previewDynasty.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium border transition ${
                    dark ? 'border-white/20 hover:bg-white/10' : 'border-black/20 hover:bg-black/5'
                  }`}
                >
                  <span>
                    {activeDynastyId === previewDynasty.id
                      ? (es ? 'Quitar filtro de carrusel' : 'Clear carousel filter')
                      : (es ? 'Filtrar obras de esta dinastía' : 'Filter dynasty works')}
                  </span>
                </button>
              </div>
            </div>

            {/* RIGHT COLUMN: 3D MARBLE BUST GALLERY & SELECTED EMPEROR SPOTLIGHT */}
            <div
              className={`lg:col-span-7 rounded-2xl border p-6 flex flex-col justify-between gap-6 ${
                dark ? 'bg-white/[0.03] border-white/10' : 'bg-white border-black/10'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10.5px] font-mono uppercase tracking-[0.2em] text-[#E8CC6E]">
                    {es ? 'Galería Escultórica · Emperadores y Gobernantes' : 'Sculptural Gallery · Emperors & Rulers'}
                  </span>
                  <span className="text-[11px] font-mono opacity-60">
                    {safeEmpIdx + 1} / {previewDynasty.emperors.length}
                  </span>
                </div>

                {/* Featured Emperor 3D Marble Bust Card */}
                <div
                  className={`rounded-2xl border p-5 flex flex-col sm:flex-row items-center gap-6 ${
                    dark
                      ? 'bg-gradient-to-br from-[#1B1419] via-[#121014] to-[#0D0C10] border-[#E8CC6E]/30'
                      : 'bg-gradient-to-br from-[#FAF6EE] to-white border-[#A62B3E]/20'
                  }`}
                >
                  <div className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-2xl overflow-hidden shrink-0 border border-[#E8CC6E]/45 bg-[#121014] shadow-[0_14px_34px_rgba(0,0,0,0.55)]">
                    <img
                      src={activeBust}
                      alt={t(activeEmperor.name, lang)}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-black/75 to-transparent" />
                  </div>

                  <div className="space-y-2.5 text-center sm:text-left min-w-0">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10.5px] font-mono bg-[#A62B3E]/25 border border-[#A62B3E]/50 text-[#F4B6BF]">
                      <Crown className="w-3 h-3" />
                      <span>{activeEmperor.reign}</span>
                    </div>
                    <h5
                      className="text-xl sm:text-2xl font-semibold tracking-wide"
                      style={{ fontFamily: "'Cinzel', 'Cormorant Garamond', Georgia, serif" }}
                    >
                      {t(activeEmperor.name, lang)}
                    </h5>
                    <p className="text-[13px] leading-relaxed opacity-85">
                      {t(activeEmperor.architecturalLegacy, lang)}
                    </p>
                  </div>
                </div>

                {/* Interactive Emperor Bust Portraits Selector */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                  {previewDynasty.emperors.map((emp, idx) => {
                    const sel = idx === safeEmpIdx;
                    const bust = getEmperorBustUrl(emp.name.es, previewDynasty.id);
                    return (
                      <button
                        key={emp.name.es}
                        type="button"
                        onClick={() => setSelectedEmperorIdx(idx)}
                        className={`rounded-xl p-2.5 border text-left transition flex items-center gap-2.5 ${
                          sel
                            ? 'bg-[#E8CC6E]/18 border-[#E8CC6E] shadow-sm'
                            : dark
                              ? 'bg-white/[0.03] border-white/10 hover:bg-white/[0.08]'
                              : 'bg-black/[0.02] border-black/10 hover:bg-black/[0.05]'
                        }`}
                      >
                        <img
                          src={bust}
                          alt=""
                          className="w-10 h-10 rounded-full object-cover border border-[#E8CC6E]/40 bg-[#121014] shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-[11.5px] font-semibold truncate">{t(emp.name, lang).split('(')[0].trim()}</div>
                          <div className="text-[9.5px] font-mono opacity-60 truncate">{emp.reign}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Visual Cards of Linked HARQ Works from this Dynasty */}
              <div className="pt-4 border-t border-current/10 space-y-3">
                <div className="text-[10.5px] font-mono uppercase tracking-[0.18em] opacity-65">
                  {es ? `Obras construidas en esta etapa (${linkedWorks.length})` : `Monuments built in this era (${linkedWorks.length})`}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {linkedWorks.slice(0, 6).map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => onInspectWork(w)}
                      className={`group rounded-xl border p-2 flex items-center gap-3 text-left transition ${
                        dark
                          ? 'bg-white/[0.03] hover:bg-white/[0.08] border-white/10 hover:border-[#E8CC6E]/50'
                          : 'bg-black/[0.02] hover:bg-black/[0.06] border-black/10'
                      }`}
                    >
                      <img src={w.image} alt="" className="w-12 h-10 rounded-lg object-cover shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold truncate">{t(w.title, lang)}</div>
                        <div className="text-[10px] opacity-65 truncate">{t(w.city, lang)} · {t(w.dateLabel, lang)}</div>
                      </div>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-45 group-hover:opacity-100 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════ TAB 2: IMPERIAL CITIES NETWORK ═══════════════ */}
      {panelTab === 'empire' && (
        <div className="relative z-10 p-6 lg:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm opacity-80 max-w-3xl leading-relaxed">
              {es
                ? 'Principales urbes y colonias del Imperio Romano articuladas por el Mediterráneo, Hispania y el Norte de África. Haz clic en cualquier ciudad para abrir sus obras o explorarlas sobre el Globo 360°.'
                : 'Principal cities and colonies of the Roman Empire across the Mediterranean, Hispania, and North Africa.'}
            </p>
            <button
              type="button"
              onClick={onOpenGlobe}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-[#A62B3E] text-white hover:bg-[#BE3348] transition"
            >
              <Globe2 className="w-3.5 h-3.5" />
              <span>{es ? 'Abrir Globo 360°' : 'Open 360° Globe'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {ROMAN_IMPERIAL_CITIES_BLUEPRINT.map((city) => {
              const cityWorks = city.workIds.map((id) => workById.get(id)).filter((w): w is WorkItem => Boolean(w));
              return (
                <div
                  key={city.ancientName}
                  className={`rounded-2xl border p-5 space-y-3 transition ${
                    dark ? 'bg-white/[0.03] border-white/10 hover:border-[#E8CC6E]/45' : 'bg-white border-black/10'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#E8CC6E]">{city.province}</div>
                      <h4
                        className="text-lg font-semibold mt-0.5"
                        style={{ fontFamily: "'Cinzel', Georgia, serif" }}
                      >
                        {city.ancientName}
                      </h4>
                      <div className="text-xs opacity-70 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3" />
                        <span>{t(city.modernName, lang)}</span>
                      </div>
                    </div>
                    <span className="font-mono text-[10px] opacity-55">
                      {city.lat.toFixed(1)}°N, {city.lng.toFixed(1)}°
                    </span>
                  </div>

                  {cityWorks.length > 0 && (
                    <div className="pt-2 border-t border-current/10 flex flex-wrap gap-1.5">
                      {cityWorks.map((w) => (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => onInspectWork(w)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border transition ${
                            dark ? 'bg-white/[0.05] hover:bg-white/15 border-white/15' : 'bg-black/[0.04] hover:bg-black/10 border-black/15'
                          }`}
                        >
                          <span>{t(w.title, lang)}</span>
                          <ArrowUpRight className="w-3 h-3 opacity-60" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ═══════════════ TAB 3: DIDACTIC STUDIO (INNOVATIONS MATRIX + EMPERORS QUIZ) ═══════════════ */}
      {panelTab === 'didactic' && (
        <div className="relative z-10 p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: 4 Structural Leaps of Roman Architecture */}
          <div className="lg:col-span-6 space-y-4">
            <div className="text-[10.5px] font-mono uppercase tracking-[0.2em] text-[#E8CC6E]">
              {es ? 'Claves Didácticas · Evolución Constructiva Romana' : 'Didactic Keys · Roman Structural Evolution'}
            </div>
            <div className="space-y-3">
              {ARCHITECTURAL_LEAPS.map((item, i) => (
                <div
                  key={item.era}
                  className={`rounded-2xl border p-4 flex items-start gap-4 ${
                    dark ? 'bg-white/[0.03] border-white/10' : 'bg-white border-black/10'
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-[#A62B3E]/25 border border-[#E8CC6E]/40 flex items-center justify-center font-mono text-xs font-bold text-[#E8CC6E] shrink-0">
                    0{i + 1}
                  </div>
                  <div className="space-y-1">
                    <div className="font-mono text-[10.5px] opacity-65">{item.era}</div>
                    <h5 className="text-sm font-semibold">{es ? item.titleEs : item.titleEn}</h5>
                    <p className="text-xs opacity-80 leading-relaxed">{es ? item.descEs : item.descEn}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Interactive Sculptural Emperor & Architecture Quiz */}
          <div
            className={`lg:col-span-6 rounded-2xl border p-6 flex flex-col justify-between gap-5 ${
              dark ? 'bg-gradient-to-br from-[#191216] to-[#0E0D11] border-[#E8CC6E]/30' : 'bg-white border-[#A62B3E]/20'
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-mono uppercase tracking-[0.2em] text-[#E8CC6E]">
                  <Award className="w-4 h-4" />
                  <span>{es ? 'Desafío Didáctico · Emperadores y Obras' : 'Didactic Challenge · Emperors & Monuments'}</span>
                </span>
                <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-[#E8CC6E]/15 text-[#E8CC6E]">
                  {quizIdx + 1} / {DIDACTIC_QUIZ.length} · {es ? 'Aciertos' : 'Score'}: {score}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <img
                  src={currentQuiz.bust}
                  alt=""
                  className="w-20 h-20 rounded-2xl object-cover border border-[#E8CC6E]/45 bg-[#121014] shrink-0"
                />
                <h5 className="text-base font-semibold leading-snug">
                  {es ? currentQuiz.qEs : currentQuiz.qEn}
                </h5>
              </div>

              <div className="space-y-2">
                {currentQuiz.options.map((opt, idx) => {
                  const answered = pickedOption !== null;
                  const isPicked = pickedOption === idx;
                  const stateClass = !answered
                    ? dark
                      ? 'bg-white/[0.04] hover:bg-white/[0.1] border-white/12'
                      : 'bg-black/[0.03] hover:bg-black/[0.07] border-black/12'
                    : opt.correct
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                      : isPicked
                        ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                        : 'opacity-45 border-white/10';
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      disabled={answered}
                      onClick={() => {
                        setPickedOption(idx);
                        if (opt.correct) setScore((s) => s + 1);
                      }}
                      className={`w-full text-left px-4 py-3 rounded-xl border text-xs font-medium flex items-center justify-between gap-2 transition ${stateClass}`}
                    >
                      <span>{opt.label}</span>
                      {answered && opt.correct && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                      {answered && isPicked && !opt.correct && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {pickedOption !== null && (
                <div className="rounded-xl border border-[#E8CC6E]/30 bg-[#E8CC6E]/10 p-3.5 text-xs leading-relaxed">
                  {es ? currentQuiz.noteEs : currentQuiz.noteEn}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-current/10">
              <button
                type="button"
                onClick={() => {
                  setQuizIdx(0);
                  setPickedOption(null);
                  setScore(0);
                }}
                className="text-xs opacity-65 hover:opacity-100 transition inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{es ? 'Reiniciar desafío' : 'Restart challenge'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setQuizIdx((q) => (q + 1) % DIDACTIC_QUIZ.length);
                  setPickedOption(null);
                }}
                className="px-4 py-2 rounded-full text-xs font-semibold bg-[#A62B3E] hover:bg-[#BE3348] text-white transition"
              >
                {quizIdx + 1 < DIDACTIC_QUIZ.length
                  ? L(lang, { es: 'Siguiente pregunta →', en: 'Next question →', fr: 'Suivant →', pt: 'Próxima →', de: 'Nächste →', ar: 'السؤال التالي', zh: '下一题 →' })
                  : L(lang, { es: 'Volver a empezar →', en: 'Play again →', fr: 'Rejouer →', pt: 'Jogar novamente →', de: 'Neu starten →', ar: 'إعادة المحاولة', zh: '重新开始 →' })}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
