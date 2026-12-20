import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  CheckCircle2,
  Clock,
  Compass,
  Crown,
  Flame,
  GraduationCap,
  Hammer,
  Image as ImageIcon,
  Layers,
  Lock,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Trophy,
  UserCheck,
  XCircle,
  Zap,
} from 'lucide-react';
import type { AppSettings, ArchiveWork, EraId } from '@/types/harq';
import { ERAS, WORKS } from '@/data/catalog';
import { CODEX_DIRECTORY, LE_CORBUSIER_PROFILE } from '@/data/codex';
import { PORTRAITS } from '@/data/architectMedia';
import { CONSTRUCTION_CODEX } from '@/data/constructionCodex';
import { ROMAN_DYNASTIES } from '@/data/romanTimeline';
import { HISTORICAL_WORLDS } from '@/data/moroccoWorld';
import { CITY_STUDIES } from '@/data/cities';
import { isRtlLanguage, L, t } from '@/data/translations';
import { ambientAudio } from '@/utils/ambientAudio';
import './quizz.css';

interface QuizzScreenProps {
  settings: AppSettings;
  suspended: boolean;
  onOpenRecord: (work: ArchiveWork) => void;
}

type QuizCategory = 'all' | 'works-photo' | 'works-plan' | 'architects' | 'techniques' | 'history';
type QuizzView = 'arena' | 'album';

interface QuizOption {
  id: string;
  label: string;
  sublabel?: string;
}

interface QuizQuestion {
  id: string;
  category: Exclude<QuizCategory, 'all'>;
  prompt: string;
  visualSrc: string;
  visualKind: 'photo' | 'plan' | 'tool3d' | 'bust';
  badge: string;
  hint?: string;
  options: QuizOption[];
  correctId: string;
  debriefTitle: string;
  debriefMeta: string;
  debriefSummary: string;
  linkedWork?: ArchiveWork;
}

interface SavedQuizzState {
  unlockedWorkIds: string[];
  bestScore: number;
  bestStreak: number;
  totalCorrect: number;
  totalAnswered: number;
}

interface ArchitectSetDef {
  id: string;
  name: string;
  lifespan: string;
  eraLabel: string;
  portrait: string;
  matchPattern: RegExp;
  works: ArchiveWork[];
}

const STORAGE_KEY = 'harq_quizz_collection_v1';
const QUESTION_DURATION_MS = 10000;

const ERA_TOOL_THUMBS: Partial<Record<EraId, string>> = {
  'antiguedad-oriental': 'assets/codex/tools3d/I1_antiguedad.webp',
  grecia: 'assets/codex/tools3d/I2_grecia.webp',
  roma: 'assets/codex/tools3d/I3_roma.webp',
  'edad-media': 'assets/codex/tools3d/I4_edad_media.webp',
  renacimiento: 'assets/codex/tools3d/I5_renacimiento.webp',
  barroco: 'assets/codex/tools3d/I6_barroco.webp',
  'industrial-vanguardias': 'assets/codex/tools3d/I7_industrial.webp',
  'movimiento-moderno': 'assets/codex/tools3d/I8_siglo_xx.webp',
  contemporanea: 'assets/codex/tools3d/I9_digital.webp',
};

const ROMAN_BUST_QUESTIONS: {
  id: string;
  bust: string;
  emperor: string;
  reign: string;
  legacyEs: string;
  legacyEn: string;
  dynastyEs: string;
  dynastyEn: string;
}[] = [
  { id: 'emp-augusto', bust: 'assets/roman-busts/augusto.webp', emperor: 'Augusto', reign: '27 a.C. – 14 d.C.', legacyEs: 'Foro de Augusto, Ara Pacis, Teatro de Marcelo y «encontré Roma de ladrillo y la dejé de mármol»', legacyEn: 'Forum of Augustus, Ara Pacis, Theatre of Marcellus', dynastyEs: 'Dinastía Julio-Claudia', dynastyEn: 'Julio-Claudian Dynasty' },
  { id: 'emp-vespasiano', bust: 'assets/roman-busts/vespasiano.webp', emperor: 'Vespasiano', reign: '69 – 79 d.C.', legacyEs: 'Inicio del Anfiteatro Flavio (Coliseo) sobre la Domus Aurea y Templo de la Paz', legacyEn: 'Initiated the Flavian Amphitheatre (Colosseum) & Temple of Peace', dynastyEs: 'Dinastía Flavia', dynastyEn: 'Flavian Dynasty' },
  { id: 'emp-tito', bust: 'assets/roman-busts/tito.webp', emperor: 'Tito', reign: '79 – 81 d.C.', legacyEs: 'Inauguración del Coliseo (80 d.C.), Termas de Tito y Arco de Tito en el Foro', legacyEn: 'Inauguration of the Colosseum (80 AD) & Arch of Titus', dynastyEs: 'Dinastía Flavia', dynastyEn: 'Flavian Dynasty' },
  { id: 'emp-trajano', bust: 'assets/roman-busts/trajano.webp', emperor: 'Trajano', reign: '98 – 117 d.C.', legacyEs: 'Foro, Mercados y Columna de Trajano (Apolodoro de Damasco), Timgad y máxima expansión del Imperio', legacyEn: 'Trajan’s Forum, Markets & Column, Timgad, peak Empire extent', dynastyEs: 'Dinastía Antonina', dynastyEn: 'Nerva-Antonine Dynasty' },
  { id: 'emp-adriano', bust: 'assets/roman-busts/adriano.webp', emperor: 'Adriano', reign: '117 – 138 d.C.', legacyEs: 'Panteón de Roma (cúpula de 43,3 m), Villa Adriana en Tívoli y Muro de Adriano en Britania', legacyEn: 'Pantheon of Rome (43.3 m dome), Villa Adriana & Hadrian’s Wall', dynastyEs: 'Dinastía Antonina', dynastyEn: 'Nerva-Antonine Dynasty' },
  { id: 'emp-septimio', bust: 'assets/roman-busts/septimio-severo.webp', emperor: 'Septimio Severo', reign: '193 – 211 d.C.', legacyEs: 'Monumentalización de Leptis Magna (Libia), Arco de Septimio Severo y esplendor africano', legacyEn: 'Monumentalization of Leptis Magna (Libya) & Severan Arch', dynastyEs: 'Dinastía Severa', dynastyEn: 'Severan Dynasty' },
  { id: 'emp-caracalla', bust: 'assets/roman-busts/caracalla.webp', emperor: 'Caracalla', reign: '211 – 217 d.C.', legacyEs: 'Termas de Caracalla (212–216 d.C.), gran complejo abovedado simétrico con hipocausto', legacyEn: 'Baths of Caracalla (212–216 AD), monumental vaulted thermal complex', dynastyEs: 'Dinastía Severa', dynastyEn: 'Severan Dynasty' },
  { id: 'emp-diocleciano', bust: 'assets/roman-busts/diocleciano.webp', emperor: 'Diocleciano', reign: '284 – 305 d.C.', legacyEs: 'Palacio fortificado de Split (Croacia), Termas de Diocleciano y reforma de la Tetrarquía', legacyEn: 'Fortified Palace of Split (Croatia), Baths & Tetrarchy reform', dynastyEs: 'Tetrarquía', dynastyEn: 'Tetrarchy' },
  { id: 'emp-constantino', bust: 'assets/roman-busts/constantino.webp', emperor: 'Constantino I', reign: '306 – 337 d.C.', legacyEs: 'Fundación de Constantinopla (330 d.C.), culminación de la Basílica de Majencio y Arco de Constantino', legacyEn: 'Founding of Constantinople (330 AD), Basilica of Maxentius & Arch', dynastyEs: 'Imperio Tardío / Cristiano', dynastyEn: 'Late / Christian Empire' },
];

function loadSavedState(): SavedQuizzState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedQuizzState>;
      return {
        unlockedWorkIds: Array.isArray(parsed.unlockedWorkIds) ? parsed.unlockedWorkIds : [],
        bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
        bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
        totalCorrect: typeof parsed.totalCorrect === 'number' ? parsed.totalCorrect : 0,
        totalAnswered: typeof parsed.totalAnswered === 'number' ? parsed.totalAnswered : 0,
      };
    }
  } catch {
    // ignore storage errors
  }
  return { unlockedWorkIds: [], bestScore: 0, bestStreak: 0, totalCorrect: 0, totalAnswered: 0 };
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const ARCHITECT_DECK_CONFIG: { id: string; name: string; pattern: RegExp }[] = [
  { id: 'le-corbusier', name: 'Le Corbusier', pattern: /le corbusier/i },
  { id: 'frank-lloyd-wright', name: 'Frank Lloyd Wright', pattern: /frank lloyd wright/i },
  { id: 'antoni-gaudi', name: 'Antoni Gaudí', pattern: /gaud[íi]/i },
  { id: 'mies-van-der-rohe', name: 'Mies van der Rohe', pattern: /mies van der rohe/i },
  { id: 'brunelleschi', name: 'Filippo Brunelleschi', pattern: /brunelleschi/i },
  { id: 'palladio', name: 'Andrea Palladio', pattern: /palladio/i },
  { id: 'bernini', name: 'Gian Lorenzo Bernini', pattern: /bernini/i },
  { id: 'borromini', name: 'Francesco Borromini', pattern: /borromini/i },
  { id: 'alvar-aalto', name: 'Alvar Aalto', pattern: /alvar aalto/i },
  { id: 'mimar-sinan', name: 'Mimar Sinan', pattern: /sinan/i },
  { id: 'walter-gropius', name: 'Walter Gropius', pattern: /gropius/i },
  { id: 'zaha-hadid', name: 'Zaha Hadid', pattern: /zaha hadid/i },
];

export const QuizzScreen: React.FC<QuizzScreenProps> = ({ settings, suspended, onOpenRecord }) => {
  const { lang, theme } = settings;
  const dark = theme === 'dark';
  const es = lang === 'es';
  const rtl = isRtlLanguage(lang);

  // View & Game Config
  const [view, setView] = useState<QuizzView>('arena');
  const [category, setCategory] = useState<QuizCategory>('all');
  const [uniOnly, setUniOnly] = useState(false);
  const [timed5s, setTimed5s] = useState(true);
  const [focusedArchitectId, setFocusedArchitectId] = useState<string | null>(null);

  // Persistent Collectible Card & Highscore State
  const [saved, setSaved] = useState<SavedQuizzState>(loadSavedState);
  const [confirmResetAlbum, setConfirmResetAlbum] = useState(false);

  // Active Match State
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [roundNum, setRoundNum] = useState(1);
  const [correctInRun, setCorrectInRun] = useState(0);
  const [question, setQuestion] = useState<QuizQuestion | null>(null);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [remainingMs, setRemainingMs] = useState(QUESTION_DURATION_MS);
  const [toastCard, setToastCard] = useState<{ kind: 'work' | 'gold'; title: string; subtitle: string } | null>(null);
  const recentIdsRef = useRef<string[]>([]);

  // Persist saved collection
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch {
      // ignore
    }
  }, [saved]);

  // Build Architect Collectible Card Sets (6 canonical works max per architect so Golden Cards are super rewarding!)
  const architectSets = useMemo<ArchitectSetDef[]>(() => {
    const codexById = new Map(CODEX_DIRECTORY.map((c) => [c.id, c]));
    return ARCHITECT_DECK_CONFIG.map((cfg) => {
      const matched = WORKS.filter(
        (w) => w.architectId === cfg.id || cfg.pattern.test(w.architect.es) || cfg.pattern.test(w.architect.en),
      )
        .sort((a, b) => Number(Boolean(b.isMandatoryRecognition)) - Number(Boolean(a.isMandatoryRecognition)) || a.yearSort - b.yearSort)
        .slice(0, 6);
      const codex = codexById.get(cfg.id);
      const pic = PORTRAITS[cfg.id]?.[0];
      const portrait = pic
        ? `assets/codex/portraits/${pic.file}`
        : cfg.id === 'le-corbusier'
          ? LE_CORBUSIER_PROFILE.portrait
          : matched[0]?.image ?? '';
      return {
        id: cfg.id,
        name: cfg.name,
        lifespan: codex?.lifespan ?? '',
        eraLabel: codex ? t(codex.eraLabel, lang) : '',
        portrait,
        matchPattern: cfg.pattern,
        works: matched,
      };
    }).filter((s) => s.works.length >= 2);
  }, [lang]);

  const unlockedSet = useMemo(() => new Set(saved.unlockedWorkIds), [saved.unlockedWorkIds]);

  const goldenUnlockedIds = useMemo(() => {
    const set = new Set<string>();
    for (const arch of architectSets) {
      if (arch.works.length > 0 && arch.works.every((w) => unlockedSet.has(w.id))) {
        set.add(arch.id);
      }
    }
    return set;
  }, [architectSets, unlockedSet]);

  // Filtered work pools
  const photoPool = useMemo(() => {
    let base = WORKS.filter((w) => Boolean(w.image));
    if (focusedArchitectId) {
      const set = architectSets.find((a) => a.id === focusedArchitectId);
      if (set && set.works.length > 0) return set.works;
    }
    if (uniOnly) {
      const uni = base.filter((w) => w.isMandatoryRecognition);
      if (uni.length >= 4) base = uni;
    }
    return base;
  }, [uniOnly, focusedArchitectId, architectSets]);

  const planPool = useMemo(() => {
    let base = WORKS.filter((w) => Boolean(w.planImage));
    if (focusedArchitectId) {
      const set = architectSets.find((a) => a.id === focusedArchitectId);
      const archPlans = set?.works.filter((w) => Boolean(w.planImage)) ?? [];
      if (archPlans.length >= 1) return archPlans;
    }
    if (uniOnly) {
      const uni = base.filter((w) => w.isMandatoryRecognition);
      if (uni.length >= 4) base = uni;
    }
    return base;
  }, [uniOnly, focusedArchitectId, architectSets]);

  const eraById = useMemo(() => new Map(ERAS.map((e) => [e.id, e])), []);

  const pickNonRecent = useCallback(<T extends { id: string }>(pool: T[]): T => {
    const fresh = pool.filter((item) => !recentIdsRef.current.includes(item.id));
    const source = fresh.length > 0 ? fresh : pool;
    const chosen = source[Math.floor(Math.random() * source.length)];
    recentIdsRef.current = [...recentIdsRef.current.slice(-14), chosen.id];
    return chosen;
  }, []);

  // Generate dynamic interactive question across all 5 categories
  const generateQuestion = useCallback(
    (cat: QuizCategory): QuizQuestion => {
      const resolvedCat: Exclude<QuizCategory, 'all'> =
        focusedArchitectId
          ? 'works-photo'
          : cat === 'all'
            ? (['works-photo', 'works-plan', 'architects', 'techniques', 'history'] as const)[Math.floor(Math.random() * 5)]
            : cat;

      // 1. PHOTO RECOGNITION
      if (resolvedCat === 'works-photo') {
        const target = pickNonRecent(photoPool);
        const sameEra = WORKS.filter((w) => w.id !== target.id && w.eraId === target.eraId);
        const other = WORKS.filter((w) => w.id !== target.id && w.eraId !== target.eraId);
        const distractors = shuffle([...shuffle(sameEra).slice(0, 2), ...shuffle(other)]).slice(0, 3);
        const options = shuffle([target, ...distractors]).map((w) => ({
          id: w.id,
          label: t(w.title, lang),
          sublabel: `${t(w.city, lang)} · ${t(w.dateLabel, lang)}`,
        }));
        return {
          id: `q-photo-${target.id}-${Date.now()}`,
          category: 'works-photo',
          prompt: es
            ? '¿Qué obra arquitectónica aparece en esta fotografía?'
            : 'Which architectural masterpiece is shown in this photograph?',
          visualSrc: target.image,
          visualKind: 'photo',
          badge: target.isMandatoryRecognition
            ? (es ? 'OBRA UNI · FOTO' : 'UNI EXAM · PHOTO')
            : (es ? 'RECONOCIMIENTO FOTOGRÁFICO' : 'PHOTO RECOGNITION'),
          hint: `${t(target.country, lang)} · ${t(eraById.get(target.eraId)?.name ?? { es: '', en: '' }, lang)}`,
          options,
          correctId: target.id,
          debriefTitle: t(target.title, lang),
          debriefMeta: `${t(target.architect, lang)} · ${t(target.city, lang)} · ${t(target.dateLabel, lang)}`,
          debriefSummary: t(target.summary, lang),
          linkedWork: target,
        };
      }

      // 2. ORTHOGRAPHIC CAD FLOOR PLAN RECOGNITION (NO PDFs — crisp vector SVGs!)
      if (resolvedCat === 'works-plan') {
        const target = pickNonRecent(planPool);
        const sameEra = planPool.filter((w) => w.id !== target.id && w.eraId === target.eraId);
        const other = WORKS.filter((w) => w.id !== target.id && w.planImage);
        const distractors = shuffle([...shuffle(sameEra).slice(0, 2), ...shuffle(other).filter((w) => !sameEra.some((s) => s.id === w.id))]).slice(0, 3);
        const options = shuffle([target, ...distractors]).map((w) => ({
          id: w.id,
          label: t(w.title, lang),
          sublabel: t(w.typology, lang),
        }));
        return {
          id: `q-plan-${target.id}-${Date.now()}`,
          category: 'works-plan',
          prompt: es
            ? 'Lee la planta constructiva CAD: ¿a qué edificio corresponde?'
            : 'Read the orthographic CAD floor plan: which building is it?',
          visualSrc: target.planImage!,
          visualKind: 'plan',
          badge: target.isMandatoryRecognition
            ? (es ? 'OBRA UNI · PLANTA CAD' : 'UNI EXAM · CAD PLAN')
            : (es ? 'LECTURA DE PLANTA CAD' : 'CAD FLOOR PLAN'),
          hint: `${t(target.country, lang)} · ${t(eraById.get(target.eraId)?.name ?? { es: '', en: '' }, lang)}`,
          options,
          correctId: target.id,
          debriefTitle: t(target.title, lang),
          debriefMeta: `${t(target.architect, lang)} · ${t(target.dimensions, lang)}`,
          debriefSummary: `${t(target.materials, lang)} — ${t(target.summary, lang)}`,
          linkedWork: target,
        };
      }

      // 3. ARCHITECT ATTRIBUTION
      if (resolvedCat === 'architects') {
        const namedWorks = photoPool.filter(
          (w) => !/anónimo|desconocid|escuela|talleres|varios|unknown|anonymous/i.test(w.architect.es),
        );
        const target = pickNonRecent(namedWorks.length >= 4 ? namedWorks : photoPool);
        const targetArch = t(target.architect, lang);
        const allArchNames = Array.from(
          new Set(
            WORKS.map((w) => t(w.architect, lang)).filter(
              (name) => name !== targetArch && !/anónimo|desconocid|unknown|anonymous/i.test(name),
            ),
          ),
        );
        const distractors = shuffle(allArchNames).slice(0, 3);
        const options = shuffle([targetArch, ...distractors]).map((name) => ({
          id: name,
          label: name,
        }));
        return {
          id: `q-arch-${target.id}-${Date.now()}`,
          category: 'architects',
          prompt: es
            ? `¿Quién proyectó «${t(target.title, lang)}» (${t(target.dateLabel, lang)})?`
            : `Who designed “${t(target.title, lang)}” (${t(target.dateLabel, lang)})?`,
          visualSrc: target.image,
          visualKind: 'photo',
          badge: es ? 'MAESTROS DE LA ARQUITECTURA' : 'MASTER ARCHITECTS',
          hint: `${t(target.city, lang)}, ${t(target.country, lang)}`,
          options,
          correctId: targetArch,
          debriefTitle: `${targetArch} — ${t(target.title, lang)}`,
          debriefMeta: `${t(target.city, lang)} · ${t(target.dateLabel, lang)}`,
          debriefSummary: t(target.summary, lang),
          linkedWork: target,
        };
      }

      // 4. CONSTRUCTION TECHNIQUES
      if (resolvedCat === 'techniques') {
        const chapter = CONSTRUCTION_CODEX[Math.floor(Math.random() * CONSTRUCTION_CODEX.length)];
        const items = [...chapter.tools, ...chapter.machines, ...chapter.systems];
        const chosenItem = items[Math.floor(Math.random() * items.length)];
        const wrongEras = shuffle(CONSTRUCTION_CODEX.filter((c) => c.eraId !== chapter.eraId)).slice(0, 3);
        const options = shuffle([chapter, ...wrongEras]).map((c) => ({
          id: c.eraId,
          label: `${c.code} · ${t(c.name, lang)}`,
          sublabel: c.materials[0] ?? '',
        }));
        return {
          id: `q-tech-${chapter.eraId}-${Date.now()}`,
          category: 'techniques',
          prompt: es
            ? `¿A qué época constructiva pertenece «${chosenItem.name}»?`
            : `Which construction era introduced “${chosenItem.name}”?`,
          visualSrc: ERA_TOOL_THUMBS[chapter.eraId] ?? 'assets/codex/tools3d/I3_roma.webp',
          visualKind: 'tool3d',
          badge: es ? 'TÉCNICAS Y SISTEMAS CONSTRUCTIVOS' : 'CONSTRUCTION TECHNIQUES',
          hint: chosenItem.detail,
          options,
          correctId: chapter.eraId,
          debriefTitle: `${chosenItem.name} (${chapter.code} · ${t(chapter.name, lang)})`,
          debriefMeta: chapter.materials.slice(0, 2).join(' · '),
          debriefSummary: chosenItem.detail,
        };
      }

      // 5. CITIES, EMPIRES & ROMAN EMPERORS
      const modeRoll = Math.random();
      if (modeRoll < 0.5) {
        const emp = ROMAN_BUST_QUESTIONS[Math.floor(Math.random() * ROMAN_BUST_QUESTIONS.length)];
        const distractors = shuffle(ROMAN_BUST_QUESTIONS.filter((e) => e.id !== emp.id)).slice(0, 3);
        const options = shuffle([emp, ...distractors]).map((e) => ({
          id: e.id,
          label: e.emperor,
          sublabel: `${e.reign} · ${es ? e.dynastyEs : e.dynastyEn}`,
        }));
        return {
          id: `q-emp-${emp.id}-${Date.now()}`,
          category: 'history',
          prompt: es
            ? `Identifica al emperador romano vinculado a: ${emp.legacyEs}`
            : `Identify the Roman Emperor behind: ${emp.legacyEn}`,
          visualSrc: emp.bust,
          visualKind: 'bust',
          badge: es ? 'EMPERADORES ROMANOS' : 'ROMAN EMPERORS',
          hint: es ? `${emp.dynastyEs} (${emp.reign})` : `${emp.dynastyEn} (${emp.reign})`,
          options,
          correctId: emp.id,
          debriefTitle: `${emp.emperor} (${emp.reign})`,
          debriefMeta: es ? emp.dynastyEs : emp.dynastyEn,
          debriefSummary: es ? emp.legacyEs : emp.legacyEn,
        };
      } else if (modeRoll < 0.78) {
        // Historical Empires expansion question
        const flagshipIds = ['roma', 'marruecos', 'espana', 'reino-unido', 'francia'] as const;
        const wId = flagshipIds[Math.floor(Math.random() * flagshipIds.length)];
        const world = HISTORICAL_WORLDS[wId];
        const epoch = world.epochs[Math.floor(Math.random() * world.epochs.length)];
        const coverWorkId =
          wId === 'roma' ? 'coliseo' : wId === 'marruecos' ? 'torre-hassan' : wId === 'espana' ? 'alhambra' : wId === 'reino-unido' ? 'crystal-palace' : 'torre-eiffel';
        const coverWork = WORKS.find((w) => w.id === coverWorkId) ?? WORKS[0];
        const otherWorlds = shuffle(flagshipIds.filter((id) => id !== wId)).slice(0, 3);
        const options = shuffle([wId, ...otherWorlds]).map((id) => ({
          id,
          label: t(HISTORICAL_WORLDS[id].title, lang),
          sublabel: HISTORICAL_WORLDS[id].spanLabel,
        }));
        return {
          id: `q-imp-${epoch.id}-${Date.now()}`,
          category: 'history',
          prompt: es
            ? `¿A qué imperio o potencia histórica corresponde la etapa «${t(epoch.phaseTitle, lang)}» (${t(epoch.yearLabel, lang)})?`
            : `Which historical empire corresponds to “${t(epoch.phaseTitle, lang)}” (${t(epoch.yearLabel, lang)})?`,
          visualSrc: coverWork.image,
          visualKind: 'photo',
          badge: es ? 'IMPERIOS Y EXPANSIÓN HISTÓRICA' : 'EMPIRES & EXPANSION',
          hint: `${es ? 'Extensión' : 'Extent'}: ${epoch.areaSqKm}`,
          options,
          correctId: wId,
          debriefTitle: `${t(world.title, lang)} · ${t(epoch.phaseTitle, lang)}`,
          debriefMeta: `${t(epoch.yearLabel, lang)} · ${epoch.areaSqKm}`,
          debriefSummary: t(epoch.summary, lang),
        };
      } else {
        // Cities Urban Evolution (Rabat, Valencia, Barcelona)
        const city = CITY_STUDIES[Math.floor(Math.random() * CITY_STUDIES.length)];
        const dist = city.districts[Math.floor(Math.random() * city.districts.length)];
        const coverId = city.periods[city.periods.length - 1]?.cover;
        const coverWork = WORKS.find((w) => w.id === coverId) ?? WORKS[0];
        const options = shuffle([
          ...CITY_STUDIES.map((c) => ({ id: c.id, label: c.name, sublabel: c.localName })),
          { id: 'roma-city', label: es ? 'Roma' : 'Rome', sublabel: 'URBS · 753 a.C.' },
        ]);
        return {
          id: `q-city-${dist.id}-${Date.now()}`,
          category: 'history',
          prompt: es
            ? `¿En qué ciudad histórica se encuentra el barrio/traza «${dist.name}» (${t(dist.eraTag, lang)})?`
            : `In which historic city is the district “${dist.name}” (${t(dist.eraTag, lang)}) located?`,
          visualSrc: coverWork.image,
          visualKind: 'photo',
          badge: es ? 'ATLAS DE CIUDADES HISTÓRICAS' : 'HISTORIC CITIES ATLAS',
          hint: t(dist.character, lang),
          options,
          correctId: city.id,
          debriefTitle: `${city.name} · ${dist.name}`,
          debriefMeta: `${t(dist.eraTag, lang)} · ${t(dist.character, lang)}`,
          debriefSummary: t(dist.summary, lang),
        };
      }
    },
    [photoPool, planPool, focusedArchitectId, pickNonRecent, lang, es, eraById],
  );

  // Deal initial question whenever filters change
  const dealNext = useCallback(
    (nextCat: QuizCategory = category, bumpRound = false) => {
      const next = generateQuestion(nextCat);
      setQuestion(next);
      setPickedId(null);
      setTimedOut(false);
      setRemainingMs(QUESTION_DURATION_MS);
      if (bumpRound) setRoundNum((r) => r + 1);
    },
    [category, generateQuestion],
  );

  useEffect(() => {
    dealNext(category, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, uniOnly, focusedArchitectId]);

  // 5-Second Precision Countdown Loop
  const answered = pickedId !== null || timedOut;
  useEffect(() => {
    if (!timed5s || answered || view !== 'arena' || suspended || !question) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = now - last;
      last = now;
      setRemainingMs((prev) => {
        const next = Math.max(0, prev - dt);
        if (next === 0) {
          setTimedOut(true);
          setStreak(0);
          setSaved((s) => ({ ...s, totalAnswered: s.totalAnswered + 1 }));
        }
        return next;
      });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [timed5s, answered, view, suspended, question]);

  // Handle Answer Selection + Unlock Collectible Work Cards & Golden Architect Cards!
  const handlePick = (optId: string) => {
    if (!question || answered) return;
    setPickedId(optId);
    const isCorrect = optId === question.correctId;
    ambientAudio.playSubtleClick();

    if (isCorrect) {
      const speedBonus = timed5s ? Math.round((remainingMs / QUESTION_DURATION_MS) * 60) : 20;
      const nextStreak = streak + 1;
      const gained = 100 + speedBonus + Math.min(100, (nextStreak - 1) * 20);
      const nextScore = score + gained;
      setScore(nextScore);
      setStreak(nextStreak);
      setCorrectInRun((c) => c + 1);

      setSaved((prev) => {
        const alreadyHadWork = question.linkedWork ? prev.unlockedWorkIds.includes(question.linkedWork.id) : true;
        const nextUnlocked =
          question.linkedWork && !alreadyHadWork
            ? [...prev.unlockedWorkIds, question.linkedWork.id]
            : prev.unlockedWorkIds;

        // Check if this unlock completes an Architect's Golden Card!
        if (question.linkedWork && !alreadyHadWork) {
          const nextSet = new Set(nextUnlocked);
          const newlyCompletedArch = architectSets.find(
            (a) =>
              a.works.some((w) => w.id === question.linkedWork!.id) &&
              a.works.every((w) => nextSet.has(w.id)) &&
              !a.works.every((w) => prev.unlockedWorkIds.includes(w.id)),
          );
          if (newlyCompletedArch) {
            setToastCard({
              kind: 'gold',
              title: es ? `¡CARTA DORADA DESBLOQUEADA! · ${newlyCompletedArch.name}` : `GOLDEN CARD UNLOCKED! · ${newlyCompletedArch.name}`,
              subtitle: es ? 'Has coleccionado todas sus obras clave' : 'All signature works collected',
            });
          } else {
            setToastCard({
              kind: 'work',
              title: es ? `+ Carta desbloqueada: ${t(question.linkedWork.title, lang)}` : `+ Card unlocked: ${t(question.linkedWork.title, lang)}`,
              subtitle: `${t(question.linkedWork.architect, lang)} · ${t(question.linkedWork.city, lang)}`,
            });
          }
        }

        return {
          unlockedWorkIds: nextUnlocked,
          bestScore: Math.max(prev.bestScore, nextScore),
          bestStreak: Math.max(prev.bestStreak, nextStreak),
          totalCorrect: prev.totalCorrect + 1,
          totalAnswered: prev.totalAnswered + 1,
        };
      });
    } else {
      setStreak(0);
      setSaved((prev) => ({ ...prev, totalAnswered: prev.totalAnswered + 1 }));
    }
  };

  // Auto-dismiss card unlock toast
  useEffect(() => {
    if (!toastCard) return;
    const id = window.setTimeout(() => setToastCard(null), 4200);
    return () => window.clearTimeout(id);
  }, [toastCard]);

  const handleRestartMatch = () => {
    setScore(0);
    setStreak(0);
    setRoundNum(1);
    setCorrectInRun(0);
    recentIdsRef.current = [];
    dealNext(category, false);
    ambientAudio.playSubtleClick();
  };

  const handleResetCollection = () => {
    if (!confirmResetAlbum) {
      setConfirmResetAlbum(true);
      window.setTimeout(() => setConfirmResetAlbum(false), 4500);
      return;
    }
    const clean: SavedQuizzState = { unlockedWorkIds: [], bestScore: 0, bestStreak: 0, totalCorrect: 0, totalAnswered: 0 };
    setSaved(clean);
    setConfirmResetAlbum(false);
    handleRestartMatch();
  };

  const pctTime = timed5s ? (remainingMs / QUESTION_DURATION_MS) * 100 : 100;
  const timerColor = pctTime > 52 ? '#34d399' : pctTime > 26 ? '#f59e0b' : '#ef4444';
  const uniCount = useMemo(() => WORKS.filter((w) => w.isMandatoryRecognition).length, []);
  const romanDynastyCount = ROMAN_DYNASTIES.length;

  const categories: { id: QuizCategory; label: string; icon: React.ComponentType<{ size?: number | string }> }[] = [
    { id: 'all', label: L(lang, { es: 'Mix Total', en: 'All Mix', fr: 'Mix Total', pt: 'Mix Total', de: 'Alle', ar: 'الكل', zh: '全类综合' }), icon: Sparkles },
    { id: 'works-photo', label: L(lang, { es: 'Obras (Foto)', en: 'Works (Photo)', fr: 'Œuvres (Photo)', pt: 'Obras (Foto)', de: 'Werke (Foto)', ar: 'المعالم (صور)', zh: '实景识图' }), icon: ImageIcon },
    { id: 'works-plan', label: L(lang, { es: 'Plantas CAD', en: 'CAD Plans', fr: 'Plans CAD', pt: 'Plantas CAD', de: 'Grundrisse', ar: 'المخططات', zh: '平面识图' }), icon: Layers },
    { id: 'architects', label: L(lang, { es: 'Arquitectos', en: 'Architects', fr: 'Architectes', pt: 'Arquitetos', de: 'Architekten', ar: 'المعماريون', zh: '建筑大师' }), icon: UserCheck },
    { id: 'techniques', label: L(lang, { es: 'Técnicas', en: 'Techniques', fr: 'Techniques', pt: 'Técnicas', de: 'Techniken', ar: 'التقنيات', zh: '建造技术' }), icon: Hammer },
    { id: 'history', label: L(lang, { es: 'Imperios y Ciudades', en: 'Empires & Cities', fr: 'Empires & Villes', pt: 'Impérios e Cidades', de: 'Reiche & Städte', ar: 'الإمبراطوريات والمدن', zh: '帝国与城市' }), icon: Compass },
  ];

  return (
    <main
      dir={rtl ? 'rtl' : 'ltr'}
      className={`hq-quizz ${dark ? 'is-dark' : 'is-light'}`}
      data-harq-quizz
    >
      <div className="hq-qz-glow-l" />
      <div className="hq-qz-glow-r" />

      {/* TOP COMMAND HEADER */}
      <header className="hq-qz-header">
        <div className="hq-qz-brand">
          <span className="hq-qz-kicker">
            <Zap size={12} /> ARCHITOOL · {es ? 'DESAFÍO ARQUITECTÓNICO & EXAMEN UNI' : 'ARCHITECTURAL QUIZ & EXAM ARENA'}
          </span>
          <h1>
            {view === 'arena'
              ? (es ? 'Quizz Interactivo 10 s' : '10-Second Interactive Quizz')
              : (es ? 'Álbum de Cartas y Maestros Dorados' : 'Collectible Card Album & Golden Masters')}
          </h1>
        </div>

        <div className="hq-qz-top-stats">
          <div className="hq-qz-stat">
            <Trophy size={14} />
            <div>
              <b>{score}</b>
              <small>{es ? 'Puntos' : 'Score'}</small>
            </div>
          </div>
          <div className="hq-qz-stat is-fire">
            <Flame size={14} />
            <div>
              <b>{streak}×</b>
              <small>{es ? 'Racha' : 'Streak'}</small>
            </div>
          </div>
          <div className="hq-qz-stat is-gold">
            <Crown size={14} />
            <div>
              <b>{goldenUnlockedIds.size}/{architectSets.length}</b>
              <small>{es ? 'Doradas' : 'Golden'}</small>
            </div>
          </div>

          <div className="hq-qz-view-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={view === 'arena'}
              className={view === 'arena' ? 'is-active' : ''}
              onClick={() => setView('arena')}
              data-quizz-tab="arena"
            >
              <Play size={13} />
              <span>{es ? 'Jugar Quizz' : 'Play Quizz'}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === 'album'}
              className={view === 'album' ? 'is-active' : ''}
              onClick={() => setView('album')}
              data-quizz-tab="album"
            >
              <Award size={13} />
              <span>
                {es ? `Álbum (${saved.unlockedWorkIds.length})` : `Album (${saved.unlockedWorkIds.length})`}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* FILTER & CONTROLS BAR */}
      <section className="hq-qz-toolbar">
        <div className="hq-qz-cats">
          {categories.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`hq-qz-cat${category === id && !focusedArchitectId ? ' is-active' : ''}`}
              onClick={() => {
                setFocusedArchitectId(null);
                setCategory(id);
                setView('arena');
              }}
              data-quizz-cat={id}
            >
              <Icon size={13} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div className="hq-qz-switches">
          <button
            type="button"
            className={`hq-qz-pill${uniOnly ? ' is-uni-on' : ''}`}
            onClick={() => {
              setFocusedArchitectId(null);
              setUniOnly((v) => !v);
            }}
            data-quizz-uni-toggle
            title={es ? `Filtrar estrictamente las ${uniCount} obras de examen universitario` : `Strictly filter ${uniCount} mandatory exam works`}
          >
            <GraduationCap size={14} />
            <span>{es ? `Solo Obras UNI (${uniCount})` : `UNI Exam Only (${uniCount})`}</span>
          </button>

          <button
            type="button"
            className={`hq-qz-pill${timed5s ? ' is-timer-on' : ''}`}
            onClick={() => {
              setTimed5s((v) => !v);
              setRemainingMs(QUESTION_DURATION_MS);
            }}
            data-quizz-timer-toggle
          >
            <Clock size={14} />
            <span>{timed5s ? (es ? 'Contrarreloj 10 s' : '10s Blitz') : (es ? 'Modo Estudio' : 'Study Mode')}</span>
          </button>

          <button type="button" className="hq-qz-action" onClick={handleRestartMatch} data-quizz-restart>
            <RotateCcw size={13} />
            <span>{es ? 'Reiniciar partida' : 'Restart game'}</span>
          </button>

          <button
            type="button"
            className={`hq-qz-action is-danger${confirmResetAlbum ? ' is-confirm' : ''}`}
            onClick={handleResetCollection}
            data-quizz-reset-album
          >
            <Trash2 size={13} />
            <span>
              {confirmResetAlbum
                ? (es ? 'Confirmar reset' : 'Confirm reset')
                : (es ? 'Reset colección' : 'Reset album')}
            </span>
          </button>
        </div>
      </section>

      {/* CARD UNLOCK CELEBRATION TOAST */}
      {toastCard && (
        <div className={`hq-qz-toast ${toastCard.kind === 'gold' ? 'is-gold' : ''}`} role="status">
          {toastCard.kind === 'gold' ? <Crown size={18} /> : <Sparkles size={16} />}
          <div>
            <strong>{toastCard.title}</strong>
            <small>{toastCard.subtitle}</small>
          </div>
        </div>
      )}

      {/* MAIN STAGE: LIVE ARENA vs COLLECTIBLE CARD ALBUM */}
      {view === 'arena' && question ? (
        <section className="hq-qz-arena" data-quizz-arena>
          {/* LEFT: VISUAL SPECIMEN STAGE (PHOTO / CAD PLAN / 3D TOOL / ROMAN BUST) */}
          <div className={`hq-qz-visual-card is-${question.visualKind}`}>
            <div className="hq-qz-visual-top">
              <span className="hq-qz-qbadge">{question.badge}</span>
              <span className="hq-qz-round">
                {es ? `Pregunta #${roundNum}` : `Question #${roundNum}`}
                {focusedArchitectId ? ` · ${architectSets.find((a) => a.id === focusedArchitectId)?.name}` : ''}
              </span>
            </div>

            {/* 5-SECOND NEON COUNTDOWN BAR */}
            <div className="hq-qz-timer-wrap">
              <div className="hq-qz-timer-track">
                <div
                  className="hq-qz-timer-fill"
                  style={{ width: `${pctTime}%`, background: timerColor }}
                />
              </div>
              <span className="hq-qz-timer-num" style={{ color: timerColor }}>
                {timed5s ? `${(remainingMs / 1000).toFixed(1)} s` : '∞'}
              </span>
            </div>

            <div className="hq-qz-media-frame">
              <img src={question.visualSrc} alt="" draggable={false} />
              {question.visualKind === 'plan' && !answered && (
                <div className="hq-qz-plan-mask" aria-hidden="true">
                  <span>{es ? 'CAJETÍN CAD OCULTO HASTA RESPONDER' : 'CAD TITLE BLOCK HIDDEN UNTIL ANSWERED'}</span>
                </div>
              )}
              {question.visualKind === 'plan' && (
                <span className="hq-qz-cad-stamp">HARQ · ORTHOGRAPHIC CAD FLOOR PLAN</span>
              )}
              <span className="hq-qz-reticle tl" />
              <span className="hq-qz-reticle tr" />
              <span className="hq-qz-reticle bl" />
              <span className="hq-qz-reticle br" />
            </div>

            {question.hint && (
              <div className="hq-qz-hint-bar">
                <ShieldCheck size={13} />
                <span>{question.hint}</span>
              </div>
            )}
          </div>

          {/* RIGHT: INTERACTIVE QUESTION, 4 CHOICES & INSTANT DEBRIEF */}
          <div className="hq-qz-control-col">
            <div className="hq-qz-prompt-card">
              <h2>{question.prompt}</h2>
              {focusedArchitectId && (
                <button
                  type="button"
                  className="hq-qz-clear-focus"
                  onClick={() => setFocusedArchitectId(null)}
                >
                  {es ? 'Salir del entrenamiento por arquitecto ×' : 'Exit architect focus ×'}
                </button>
              )}
            </div>

            <div className="hq-qz-options" role="radiogroup">
              {question.options.map((opt, idx) => {
                const isPicked = pickedId === opt.id;
                const isRight = opt.id === question.correctId;
                let stateCls = '';
                if (answered) {
                  if (isRight) stateCls = 'is-correct';
                  else if (isPicked) stateCls = 'is-wrong';
                  else stateCls = 'is-dim';
                }
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={answered}
                    className={`hq-qz-opt ${stateCls}`}
                    onClick={() => handlePick(opt.id)}
                    data-quizz-option={idx}
                    data-quizz-correct={isRight ? 'true' : 'false'}
                  >
                    <span className="hq-qz-opt-key">{String.fromCharCode(65 + idx)}</span>
                    <span className="hq-qz-opt-text">
                      <strong>{opt.label}</strong>
                      {opt.sublabel && <small>{opt.sublabel}</small>}
                    </span>
                    {answered && isRight && <CheckCircle2 size={18} className="hq-qz-ico-ok" />}
                    {answered && isPicked && !isRight && <XCircle size={18} className="hq-qz-ico-bad" />}
                  </button>
                );
              })}
            </div>

            {/* EDUCATIONAL DEBRIEF + NEXT ROUND BUTTON */}
            {answered ? (
              <div className={`hq-qz-debrief ${pickedId === question.correctId ? 'is-win' : 'is-miss'}`} data-quizz-debrief>
                <div className="hq-qz-debrief-head">
                  <span className="hq-qz-debrief-status">
                    {pickedId === question.correctId
                      ? (es ? '¡RESPUESTA CORRECTA!' : 'CORRECT ANSWER!')
                      : timedOut
                        ? (es ? 'TIEMPO AGOTADO (10 s)' : 'TIME UP (10 s)')
                        : (es ? 'RESPUESTA INCORRECTA' : 'INCORRECT')}
                  </span>
                  {question.linkedWork && (
                    <button
                      type="button"
                      className="hq-qz-open-work"
                      onClick={() => onOpenRecord(question.linkedWork!)}
                    >
                      <span>{es ? 'Abrir ficha completa' : 'Open full record'}</span>
                      <ArrowUpRight size={13} />
                    </button>
                  )}
                </div>
                <h3>{question.debriefTitle}</h3>
                <div className="hq-qz-debrief-meta">{question.debriefMeta}</div>
                <p>{question.debriefSummary}</p>

                <button
                  type="button"
                  className="hq-qz-next-btn"
                  onClick={() => dealNext(category, true)}
                  data-quizz-next
                >
                  <span>{es ? 'Siguiente pregunta' : 'Next question'}</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            ) : (
              <div className="hq-qz-run-footer">
                <span>
                  {es
                    ? `Aciertos en partida: ${correctInRun} · Récord histórico: ${saved.bestScore} pts · ${romanDynastyCount} dinastías romanas y ${WORKS.length} obras indexadas`
                    : `Run hits: ${correctInRun} · All-time high: ${saved.bestScore} pts · ${WORKS.length} indexed works`}
                </span>
              </div>
            )}
          </div>
        </section>
      ) : (
        /* ═══════════════ COLLECTIBLE CARD ALBUM & GOLDEN ARCHITECT CARDS ═══════════════ */
        <section className="hq-qz-album" data-quizz-album>
          <div className="hq-qz-album-banner">
            <div>
              <span className="hq-qz-kicker">
                <Crown size={12} /> {es ? 'COLECCIÓN DE CARTAS ARQUITECTÓNICAS' : 'ARCHITECTURAL CARD COLLECTION'}
              </span>
              <h2>
                {es
                  ? `${saved.unlockedWorkIds.length} ${saved.unlockedWorkIds.length === 1 ? 'carta de obra' : 'cartas de obra'} · ${goldenUnlockedIds.size} de ${architectSets.length} Cartas Doradas de Arquitecto`
                  : `${saved.unlockedWorkIds.length} ${saved.unlockedWorkIds.length === 1 ? 'work card' : 'work cards'} · ${goldenUnlockedIds.size} of ${architectSets.length} Golden Architect Cards`}
              </h2>
              <p>
                {es
                  ? 'Acierta preguntas de fotografía, planta CAD o autoría para desbloquear cada obra. Al completar todas las obras clave de un arquitecto ganas automáticamente su Carta Dorada holográfica.'
                  : 'Answer photo, CAD plan, or architect questions correctly to unlock work cards. Completing every key work of an architect unlocks their holographic Golden Architect Card.'}
              </p>
            </div>
            <div className="hq-qz-album-kpis">
              <div>
                <strong>{saved.totalAnswered > 0 ? Math.round((saved.totalCorrect / saved.totalAnswered) * 100) : 0}%</strong>
                <small>{es ? 'Precisión' : 'Accuracy'}</small>
              </div>
              <div>
                <strong>{saved.bestScore}</strong>
                <small>{es ? 'Mejor Puntuación' : 'Best Score'}</small>
              </div>
              <div>
                <strong>{saved.bestStreak}×</strong>
                <small>{es ? 'Mejor Racha' : 'Best Streak'}</small>
              </div>
            </div>
          </div>

          <div className="hq-qz-deck-list">
            {architectSets.map((arch) => {
              const collectedCount = arch.works.filter((w) => unlockedSet.has(w.id)).length;
              const isGolden = goldenUnlockedIds.has(arch.id);
              const pct = Math.round((collectedCount / Math.max(1, arch.works.length)) * 100);
              return (
                <article key={arch.id} className={`hq-qz-arch-shelf${isGolden ? ' is-golden-done' : ''}`}>
                  {/* GOLDEN ARCHITECT MASTER CARD */}
                  <div className={`hq-gold-card${isGolden ? ' is-unlocked' : ' is-locked'}`} data-golden-card={arch.id}>
                    <div className="hq-gold-foil" />
                    <div className="hq-gold-head">
                      <span>{isGolden ? '★ CARTA DORADA' : 'CARTA DORADA'}</span>
                      <Crown size={15} />
                    </div>
                    <div className="hq-gold-portrait">
                      <img src={arch.portrait} alt={arch.name} />
                      {!isGolden && (
                        <div className="hq-gold-lock-overlay">
                          <Lock size={22} />
                          <span>{collectedCount}/{arch.works.length}</span>
                        </div>
                      )}
                    </div>
                    <div className="hq-gold-foot">
                      <h3>{arch.name}</h3>
                      <small>{arch.lifespan || arch.eraLabel}</small>
                      <div className="hq-gold-bar">
                        <div style={{ width: `${pct}%` }} />
                      </div>
                      <button
                        type="button"
                        className="hq-gold-train"
                        onClick={() => {
                          setFocusedArchitectId(arch.id);
                          setView('arena');
                        }}
                      >
                        <Zap size={12} />
                        <span>{es ? 'Practicar sus obras' : 'Drill their works'}</span>
                      </button>
                    </div>
                  </div>

                  {/* INDIVIDUAL WORK CARDS FOR THIS ARCHITECT */}
                  <div className="hq-qz-work-cards">
                    {arch.works.map((w) => {
                      const unlocked = unlockedSet.has(w.id);
                      return (
                        <button
                          key={w.id}
                          type="button"
                          className={`hq-work-card${unlocked ? ' is-unlocked' : ' is-locked'}`}
                          onClick={() => {
                            if (unlocked) onOpenRecord(w);
                            else {
                              setFocusedArchitectId(arch.id);
                              setView('arena');
                            }
                          }}
                        >
                          <div className="hq-wc-img">
                            <img src={w.image} alt="" loading="lazy" />
                            {!unlocked && (
                              <span className="hq-wc-lock">
                                <Lock size={16} />
                              </span>
                            )}
                            {w.isMandatoryRecognition && <span className="hq-wc-uni">UNI</span>}
                          </div>
                          <div className="hq-wc-body">
                            <strong>{t(w.title, lang)}</strong>
                            <small>{t(w.city, lang)} · {t(w.dateLabel, lang)}</small>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
};
