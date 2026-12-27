import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  CheckCircle2,
  Clock,
  Crown,
  Flame,
  GraduationCap,
  Image as ImageIcon,
  Layers,
  Lightbulb,
  Lock,
  Pause,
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
import type { AppSettings, ArchiveWork } from '@/types/harq';
import { ERAS, WORKS } from '@/data/catalog';
import { CODEX_DIRECTORY, LE_CORBUSIER_PROFILE } from '@/data/codex';
import { PORTRAITS } from '@/data/architectMedia';
import { isRtlLanguage, L, t } from '@/data/translations';
import { ambientAudio } from '@/utils/ambientAudio';
import { GoldenPackOpener, type GoldenPackReveal } from '@/components/ui/GoldenPackOpener';
import './quizz.css';
import './quizzOrganic.css';

interface QuizzScreenProps {
  settings: AppSettings;
  suspended: boolean;
  onOpenRecord: (work: ArchiveWork) => void;
}

type QuizCategory = 'all' | 'works-photo' | 'works-plan' | 'architects';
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
  visualKind: 'photo' | 'plan';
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

// Regla de Jalal: el Quiz solo usa obras de obligado reconocimiento del
// programa docente (143). Ni herramientas/técnicas, ni emperadores/imperios/
// ciudades, ni edificios fuera del programa, ni siquiera como distractores.
const MANDATORY_WORKS = WORKS.filter((w) => w.isMandatoryRecognition && Boolean(w.image));
const MANDATORY_PLAN_WORKS = MANDATORY_WORKS.filter((w) => Boolean(w.planImage));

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
  const [timed, setTimed] = useState(true);
  const [focusedArchitectId, setFocusedArchitectId] = useState<string | null>(null);

  // Persistent Collectible Card & Highscore State
  const [saved, setSaved] = useState<SavedQuizzState>(loadSavedState);
  const [confirmResetAlbum, setConfirmResetAlbum] = useState(false);
  const [packReveal, setPackReveal] = useState<GoldenPackReveal | null>(null);
  const [chestOpen, setChestOpen] = useState(false);

  // Active Match State
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [roundNum, setRoundNum] = useState(1);
  const [correctInRun, setCorrectInRun] = useState(0);
  const [question, setQuestion] = useState<QuizQuestion | null>(null);
  const [imageReady, setImageReady] = useState(false);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [remainingMs, setRemainingMs] = useState(QUESTION_DURATION_MS);
  const [matchStarted, setMatchStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);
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
      const matched = MANDATORY_WORKS.filter(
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
    if (focusedArchitectId) {
      const set = architectSets.find((a) => a.id === focusedArchitectId);
      if (set && set.works.length > 0) return set.works;
    }
    return MANDATORY_WORKS;
  }, [focusedArchitectId, architectSets]);

  // Hoy ninguna obra de obligado reconocimiento tiene planImage, así que la
  // categoría de plantas queda oculta hasta que el programa docente las tenga.
  const planPool = useMemo(() => {
    if (focusedArchitectId) {
      const set = architectSets.find((a) => a.id === focusedArchitectId);
      const archPlans = set?.works.filter((w) => Boolean(w.planImage)) ?? [];
      if (archPlans.length >= 1) return archPlans;
    }
    return MANDATORY_PLAN_WORKS;
  }, [focusedArchitectId, architectSets]);

  const eraById = useMemo(() => new Map(ERAS.map((e) => [e.id, e])), []);

  const pickNonRecent = useCallback(<T extends { id: string }>(pool: T[]): T => {
    const fresh = pool.filter((item) => !recentIdsRef.current.includes(item.id));
    const source = fresh.length > 0 ? fresh : pool;
    const chosen = source[Math.floor(Math.random() * source.length)];
    recentIdsRef.current = [...recentIdsRef.current.slice(-14), chosen.id];
    return chosen;
  }, []);

  // Generate dynamic interactive question (mandatory-recognition works only)
  const generateQuestion = useCallback(
    (cat: QuizCategory): QuizQuestion => {
      const availableCats: Exclude<QuizCategory, 'all'>[] = [
        'works-photo',
        'architects',
        ...(planPool.length >= 4 ? (['works-plan'] as const) : []),
      ];
      const resolvedCat: Exclude<QuizCategory, 'all'> =
        focusedArchitectId || (cat === 'works-plan' && planPool.length < 4)
          ? 'works-photo'
          : cat === 'all'
            ? availableCats[Math.floor(Math.random() * availableCats.length)]
            : cat;

      // 1. PHOTO RECOGNITION
      if (resolvedCat === 'works-photo') {
        const target = pickNonRecent(photoPool);
        const sameEra = MANDATORY_WORKS.filter((w) => w.id !== target.id && w.eraId === target.eraId);
        const other = MANDATORY_WORKS.filter((w) => w.id !== target.id && w.eraId !== target.eraId);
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
        const other = MANDATORY_PLAN_WORKS.filter((w) => w.id !== target.id);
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

      // 3. ARCHITECT ATTRIBUTION (only mandatory-recognition works)
      {
        const namedWorks = photoPool.filter(
          (w) => !/anónimo|desconocid|escuela|talleres|varios|unknown|anonymous/i.test(w.architect.es),
        );
        const target = pickNonRecent(namedWorks.length >= 4 ? namedWorks : photoPool);
        const targetArch = t(target.architect, lang);
        const allArchNames = Array.from(
          new Set(
            MANDATORY_WORKS.map((w) => t(w.architect, lang)).filter(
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
    },
    [photoPool, planPool, focusedArchitectId, pickNonRecent, lang, es, eraById],
  );

  // Deal initial question whenever filters change
  const dealNext = useCallback(
    (nextCat: QuizCategory = category, bumpRound = false) => {
      const next = generateQuestion(nextCat);
      setImageReady(false);
      // Preload/decode the question image before the countdown can start.
      const preload = new Image();
      preload.src = next.visualSrc;
      preload.decode?.().then(() => setImageReady(true)).catch(() => setImageReady(true));
      setQuestion(next);
      setPickedId(null);
      setTimedOut(false);
      setHintOpen(false);
      setPaused(false);
      setRemainingMs(QUESTION_DURATION_MS);
      if (bumpRound) setRoundNum((r) => r + 1);
    },
    [category, generateQuestion],
  );

  useEffect(() => {
    dealNext(category, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, focusedArchitectId]);

  // 10-Second Precision Countdown Loop (never runs before Start, pauses on P/Pause, waits for image decode)
  const answered = pickedId !== null || timedOut;
  useEffect(() => {
    if (!matchStarted || paused || !timed || answered || view !== 'arena' || suspended || !question || !imageReady) return;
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
  }, [matchStarted, paused, timed, answered, view, suspended, question, imageReady]);

  // Keyboard P to pause/resume active quiz
  useEffect(() => {
    if (view !== 'arena' || !matchStarted || answered) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tg = e.target as HTMLElement | null;
      if (tg?.closest('input,textarea,select,[contenteditable="true"]')) return;
      if (e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setPaused((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [view, matchStarted, answered]);

  // Handle Answer Selection + Unlock Collectible Work Cards & Golden Architect Cards!
  const handlePick = (optId: string) => {
    if (!question || answered || !matchStarted || paused) return;
    setPickedId(optId);
    const isCorrect = optId === question.correctId;
    ambientAudio.playSubtleClick();

    if (isCorrect) {
      const speedBonus = timed ? Math.round((remainingMs / QUESTION_DURATION_MS) * 60) : 20;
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
    setPaused(false);
    setHintOpen(false);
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

  const pctTime = timed ? (remainingMs / QUESTION_DURATION_MS) * 100 : 100;
  const timerColor = pctTime > 52 ? '#34d399' : pctTime > 26 ? '#f59e0b' : '#ef4444';
  const uniCount = MANDATORY_WORKS.length;

  const categories: { id: QuizCategory; label: string; icon: React.ComponentType<{ size?: number | string }> }[] = [
    { id: 'all', label: L(lang, { es: 'Mix Total', en: 'All Mix', fr: 'Mix Total', pt: 'Mix Total', de: 'Alle', ar: 'الكل', zh: '全类综合' }), icon: Sparkles },
    { id: 'works-photo', label: L(lang, { es: 'Obras (Foto)', en: 'Works (Photo)', fr: 'Œuvres (Photo)', pt: 'Obras (Foto)', de: 'Werke (Foto)', ar: 'المعالم (صور)', zh: '实景识图' }), icon: ImageIcon },
    ...(planPool.length >= 4
      ? [{ id: 'works-plan' as QuizCategory, label: L(lang, { es: 'Plantas CAD', en: 'CAD Plans', fr: 'Plans CAD', pt: 'Plantas CAD', de: 'Grundrisse', ar: 'المخططات', zh: '平面识图' }), icon: Layers }]
      : []),
    { id: 'architects', label: L(lang, { es: 'Arquitectos', en: 'Architects', fr: 'Architectes', pt: 'Arquitetos', de: 'Architekten', ar: 'المعماريون', zh: '建筑大师' }), icon: UserCheck },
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
            <Zap size={12} /> HARQ · {es ? 'DESAFÍO ARQUITECTÓNICO & EXAMEN UNI' : 'ARCHITECTURAL QUIZ & EXAM ARENA'}
          </span>
          <h1>
            {view === 'arena'
              ? (es ? 'Quiz Interactivo 10 s' : '10-Second Interactive Quiz')
              : (es ? 'Álbum de Cartas y Maestros Dorados' : 'Collectible Card Album & Golden Masters')}
          </h1>
        </div>

        <div className="hq-qz-top-stats">
          <button type="button" className="hq-qz-action" onClick={() => location.assign('duelo.html')}>
            <Crown size={15} /> {es ? 'Duelo de Reinos' : 'Duel of Kingdoms · ES'}
          </button>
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
              <span>{es ? 'Jugar Quiz' : 'Play Quiz'}</span>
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
            className="hq-qz-pill is-uni-on"
            aria-pressed="true"
            data-quizz-uni-toggle
            title={es ? `El Quiz solo usa las ${uniCount} obras de obligado reconocimiento del programa docente` : `The Quiz only uses the ${uniCount} mandatory-recognition works from the teaching programme`}
          >
            <GraduationCap size={14} />
            <span>{es ? `Solo obligado reconocimiento (${uniCount})` : `Mandatory recognition only (${uniCount})`}</span>
          </button>

          <button
            type="button"
            className={`hq-qz-pill${timed ? ' is-timer-on' : ''}`}
            onClick={() => {
              setTimed((v) => !v);
              setRemainingMs(QUESTION_DURATION_MS);
            }}
            data-quizz-timer-toggle
          >
            <Clock size={14} />
            <span>{timed ? (es ? 'Contrarreloj 10 s' : '10s Blitz') : (es ? 'Modo Estudio' : 'Study Mode')}</span>
          </button>

          {timed && (
            <span
              style={{
                fontFamily: 'var(--at-mono)',
                fontSize: 9.5,
                color: '#f8df9c',
                padding: '4px 10px',
                background: 'rgba(238, 198, 120, 0.14)',
                border: '1px solid rgba(238, 198, 120, 0.35)',
              }}
            >
              {es ? '⏱ El reloj corre al mostrarse la foto' : '⏱ Clock starts on photo load'}
            </span>
          )}

          {matchStarted && view === 'arena' && !answered && (
            <button
              type="button"
              className="hq-qz-action"
              data-quizz-pause-toggle
              aria-pressed={paused}
              aria-label={paused
                ? L(lang, { es: 'Reanudar partida', en: 'Resume game', fr: 'Reprendre', pt: 'Retomar', de: 'Fortsetzen', ar: 'استئناف', zh: '继续' })
                : L(lang, { es: 'Pausar partida', en: 'Pause game', fr: 'Pause', pt: 'Pausar', de: 'Pause', ar: 'إيقاف مؤقت', zh: '暂停' })}
              onClick={() => setPaused((v) => !v)}
              style={{ minHeight: '44px' }}
            >
              {paused ? <Play size={13} /> : <Pause size={13} />}
              <span>{paused ? L(lang, { es: 'Reanudar', en: 'Resume', fr: 'Reprendre', pt: 'Retomar', de: 'Weiter', ar: 'استئناف', zh: '继续' }) : L(lang, { es: 'Pausa', en: 'Pause', fr: 'Pause', pt: 'Pausa', de: 'Pause', ar: 'إيقاف', zh: '暂停' })}</span>
            </button>
          )}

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

      {/* MAIN STAGE: START GATE vs LIVE ARENA vs COLLECTIBLE CARD ALBUM */}
      {view === 'arena' && !matchStarted ? (
        <section
          data-quizz-start-screen
          style={{
            maxWidth: '580px',
            margin: '32px auto',
            padding: '32px 28px',
            borderRadius: '20px',
            border: '1px solid rgba(228,197,135,0.42)',
            background: 'linear-gradient(160deg, rgba(16,18,24,0.92), rgba(10,12,16,0.96))',
            boxShadow: '0 24px 64px rgba(0,0,0,0.52)',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--at-mono)',
              fontSize: '11px',
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: '#e4c587',
            }}
          >
            {L(lang, {
              es: `${uniCount} obras obligatorias · Cronómetro detenido`,
              en: `${uniCount} mandatory works · Timer stopped`,
              fr: `${uniCount} œuvres obligatoires · Chrono arrêté`,
              pt: `${uniCount} obras obrigatórias · Cronômetro parado`,
              de: `${uniCount} Pflichtwerke · Timer gestoppt`,
              ar: `${uniCount} معلماً إلزامياً · المؤقت متوقف`,
              zh: `${uniCount} 项必考作品 · 计时未开始`,
            })}
          </span>
          <h2
            style={{
              margin: 0,
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              fontSize: 'clamp(28px, 4vw, 38px)',
              fontWeight: 500,
              color: '#fffbf2',
            }}
          >
            {L(lang, {
              es: '¿Listo para el reconocimiento visual?',
              en: 'Ready for visual recognition?',
              fr: 'Prêt pour la reconnaissance visuelle ?',
              pt: 'Pronto para o reconhecimento visual?',
              de: 'Bereit für die Bilderkennung?',
              ar: 'هل أنت مستعد للتعرف البصري؟',
              zh: '准备好进行识图挑战了吗？',
            })}
          </h2>
          <p style={{ margin: 0, fontSize: '13.5px', lineHeight: 1.55, color: 'rgba(234,227,210,0.76)' }}>
            {L(lang, {
              es: `Modo: ${timed ? 'Contrarreloj 10 s' : 'Estudio sin límite'} · Pulsa P para pausar en cualquier momento. La pista solo aparece si la pides.`,
              en: `Mode: ${timed ? '10s Blitz' : 'Untimed Study'} · Press P to pause anytime. Hints appear only on demand.`,
              fr: `Mode : ${timed ? '10 s chrono' : 'Étude libre'} · Touche P pour mettre en pause. Indice sur demande.`,
              pt: `Modo: ${timed ? '10 s' : 'Estudo livre'} · Prima P para pausar. Dica apenas a pedido.`,
              de: `Modus: ${timed ? '10 s Blitz' : 'Lernmodus'} · Drücke P für Pause. Hinweis nur auf Abruf.`,
              ar: `الوضع: ${timed ? '10 ثوانٍ' : 'دراسة حرة'} · اضغط P للإيقاف المؤقت. التلميح عند الطلب فقط.`,
              zh: `模式：${timed ? '10 秒限时' : '自由练习'} · 按 P 键随时暂停，提示按需显示。`,
            })}
          </p>
          <button
            type="button"
            data-quizz-start-btn
            onClick={() => {
              setMatchStarted(true);
              setPaused(false);
              setRemainingMs(QUESTION_DURATION_MS);
              ambientAudio.playSubtleClick();
            }}
            style={{
              marginTop: '6px',
              minHeight: '46px',
              padding: '0 32px',
              borderRadius: '9999px',
              border: '1.5px solid rgba(242,208,136,0.9)',
              background: 'linear-gradient(135deg, rgba(228,197,135,0.34), rgba(164,126,62,0.22))',
              color: '#fff6de',
              fontFamily: 'var(--at-mono)',
              fontSize: '12px',
              fontWeight: 600,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              boxShadow: '0 0 26px rgba(228,197,135,0.28)',
            }}
          >
            <Play size={14} />
            <span>
              {L(lang, { es: 'Empezar', en: 'Start', fr: 'Commencer', pt: 'Começar', de: 'Starten', ar: 'ابدأ', zh: '开始' })}
            </span>
          </button>
        </section>
      ) : view === 'arena' && question ? (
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

            {/* 10-SECOND CYAN WAVE COUNTDOWN BAR */}
            <div className="hq-qz-timer-wrap">
              <div className="hq-qz-timer-track">
                <div
                  className="hq-qz-timer-fill"
                  style={{ width: `${pctTime}%`, background: timerColor, color: timerColor }}
                />
                <svg className="hq-qz-timer-wave" viewBox="0 0 360 18" preserveAspectRatio="none" aria-hidden="true">
                  <path
                    d="M0 9 Q 30 2, 60 9 T 120 9 T 180 9 T 240 9 T 300 9 T 360 9"
                    fill="none"
                    stroke={timerColor}
                    strokeWidth="1.2"
                    strokeOpacity="0.65"
                  />
                  <path
                    d="M0 9 Q 30 16, 60 9 T 120 9 T 180 9 T 240 9 T 300 9 T 360 9"
                    fill="none"
                    stroke="#d8fff9"
                    strokeWidth="0.9"
                    strokeOpacity="0.5"
                  />
                </svg>
              </div>
              <span className="hq-qz-timer-num" style={{ color: timerColor }}>
                {timed ? `${(remainingMs / 1000).toFixed(1)} s / 10 s` : '∞'}
              </span>
            </div>

            {paused && !answered && (
              <div
                data-quizz-paused-overlay
                style={{
                  position: 'relative',
                  margin: '8px 0',
                  padding: '10px 14px',
                  borderRadius: '12px',
                  border: '1px solid rgba(228,197,135,0.48)',
                  background: 'rgba(12,14,20,0.92)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  zIndex: 5,
                }}
              >
                <span style={{ fontFamily: 'var(--at-mono)', fontSize: '11.5px', letterSpacing: '0.12em', color: '#f5d996' }}>
                  {L(lang, { es: 'EN PAUSA · RELOJ DETENIDO', en: 'PAUSED · CLOCK STOPPED', fr: 'EN PAUSE', pt: 'EM PAUSA', de: 'PAUSIERT', ar: 'متوقف مؤقتاً', zh: '已暂停' })}
                </span>
                <button
                  type="button"
                  onClick={() => setPaused(false)}
                  style={{
                    minHeight: '44px',
                    padding: '0 16px',
                    borderRadius: '9999px',
                    border: '1px solid rgba(228,197,135,0.75)',
                    background: 'rgba(228,197,135,0.18)',
                    color: '#fff6de',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  {L(lang, { es: 'Reanudar', en: 'Resume', fr: 'Reprendre', pt: 'Retomar', de: 'Fortsetzen', ar: 'استئناف', zh: '继续' })}
                </button>
              </div>
            )}

            <div className="hq-qz-media-frame">
              <img src={question.visualSrc} alt="" draggable={false} onLoad={() => setImageReady(true)} onError={() => setImageReady(true)} />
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
              hintOpen || answered ? (
                <div className="hq-qz-hint-bar" data-quizz-hint-visible>
                  <ShieldCheck size={13} />
                  <span>{question.hint}</span>
                </div>
              ) : (
                <button
                  type="button"
                  data-quizz-hint-btn
                  className="hq-qz-hint-bar"
                  onClick={() => setHintOpen(true)}
                  aria-label={L(lang, { es: 'Mostrar pista', en: 'Show hint', fr: 'Afficher un indice', pt: 'Mostrar dica', de: 'Hinweis zeigen', ar: 'عرض التلميح', zh: '显示提示' })}
                  style={{ cursor: 'pointer', width: '100%', minHeight: '44px', justifyContent: 'center' }}
                >
                  <Lightbulb size={13} />
                  <span>{L(lang, { es: 'Ver pista', en: 'Show hint', fr: 'Voir l’indice', pt: 'Ver dica', de: 'Hinweis anzeigen', ar: 'إظهار التلميح', zh: '查看提示' })}</span>
                </button>
              )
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
                    disabled={answered || paused || !imageReady}
                    className={`hq-qz-opt ${stateCls}`}
                    onClick={() => handlePick(opt.id)}
                    data-quizz-option={idx}
                  >
                    <span className="hq-qz-opt-key">{idx + 1}</span>
                    <span className="hq-qz-opt-text">
                      <strong>{opt.label}</strong>
                      {opt.sublabel && <small>{opt.sublabel}</small>}
                    </span>
                    {answered && isRight ? (
                      <CheckCircle2 size={18} className="hq-qz-ico-ok" />
                    ) : answered && isPicked && !isRight ? (
                      <XCircle size={18} className="hq-qz-ico-bad" />
                    ) : (
                      <span className="hq-qz-opt-dot" aria-hidden="true" />
                    )}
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
                {pickedId === question.correctId && (
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      marginBottom: 6,
                      padding: '5px 11px',
                      background: 'linear-gradient(90deg, rgba(16, 86, 62, 0.6), rgba(44, 34, 14, 0.5))',
                      borderLeft: '2px solid #7eeab9',
                      fontSize: 11,
                      color: '#d8fff0',
                    }}
                  >
                    <strong>🎉</strong>
                    <span>
                      {/le corbusier/i.test(question.debriefMeta)
                        ? 'Le Corbusier: «Formidable ! C’est l’esprit nouveau.»'
                        : /gaud[íi]/i.test(question.debriefMeta)
                          ? 'Antoni Gaudí: «¡Magnífico! La naturaleza guía la forma.»'
                          : /mies/i.test(question.debriefMeta)
                            ? 'Mies van der Rohe: «Weniger ist mehr — exacto.»'
                            : (es ? `¡Excelente! Racha ${streak}× · +${100 + Math.min(streak * 25, 150)} XP` : `Brilliant! Streak ${streak}×`)}
                    </span>
                  </div>
                )}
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
                    ? `Aciertos en partida: ${correctInRun} · Récord histórico: ${saved.bestScore} pts · ${uniCount} obras de obligado reconocimiento`
                    : `Run hits: ${correctInRun} · All-time high: ${saved.bestScore} pts · ${uniCount} mandatory-recognition works`}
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
              <button
                type="button"
                data-open-golden-pack
                onClick={() => {
                  const pick =
                    architectSets.find((a) => !goldenUnlockedIds.has(a.id)) ??
                    architectSets[0];
                  if (pick) {
                    setPackReveal({
                      id: pick.id,
                      name: pick.name,
                      eraLabel: pick.eraLabel,
                      lifespan: pick.lifespan,
                      portrait: pick.portrait,
                      workTitle: pick.works[0] ? t(pick.works[0].title, lang) : undefined,
                    });
                  }
                }}
                style={{
                  padding: '9px 16px',
                  background: 'linear-gradient(90deg, #b8914f, #f5da94, #b8914f)',
                  border: '1px solid #fff2c6',
                  color: '#141008',
                  fontFamily: 'var(--at-mono)',
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  clipPath: 'polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%)',
                }}
              >
                ✦ {es ? 'Abrir Sobre 3D' : 'Open 3D Pack'}
              </button>
              <button
                type="button"
                data-open-lc-chest
                onClick={() => setChestOpen(true)}
                style={{
                  padding: '9px 14px',
                  background: 'rgba(12, 20, 34, 0.85)',
                  border: '1px solid rgba(145, 198, 242, 0.42)',
                  color: '#d9ecff',
                  fontFamily: 'var(--at-mono)',
                  fontSize: 10,
                  fontWeight: 600,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  clipPath: 'polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%)',
                }}
              >
                ⛨ {es ? 'Cofre 3D' : '3D Chest'}
              </button>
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

      {chestOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={es ? 'Cofre 3D de Le Corbusier' : 'Le Corbusier 3D Chest'}
          data-lc-chest-modal
          onClick={() => setChestOpen(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 9600,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(4,7,13,0.78)', backdropFilter: 'blur(12px)',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 'min(560px, 92vw)', padding: '22px 24px',
              background: 'linear-gradient(155deg, rgba(14,21,34,0.96), rgba(7,10,16,0.98))',
              border: '1px solid rgba(228,197,135,0.45)',
              boxShadow: '0 24px 60px rgba(0,0,0,0.65)',
              clipPath: 'polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px)',
            }}
          >
            <div style={{ fontFamily: 'var(--at-mono)', fontSize: 10, letterSpacing: '0.18em', color: '#e4c587', textTransform: 'uppercase' }}>
              {es ? 'RECOMPENSA DEL ÁLBUM · MODELOS LOCALES HARQ' : 'ALBUM REWARD · LOCAL HARQ MODELS'}
            </div>
            <h3 style={{ margin: '4px 0 8px', fontSize: 22, color: '#f6f2ea' }}>
              {es ? 'Cofre 3D · Le Corbusier' : '3D Chest · Le Corbusier'}
            </h3>
            <p style={{ margin: '0 0 14px', fontSize: 12.5, color: 'rgba(203,213,225,0.85)', lineHeight: 1.5 }}>
              {es
                ? 'Accede directamente a los estudios 3D locales con recorrido interactivo y capas constructivas de Le Corbusier (cero enlaces externos).'
                : 'Jump directly into local interactive 3D studios for Le Corbusier works (zero external links).'}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
              {[
                { label: 'Villa Savoye', sub: 'Poissy · 1929', hash: '#/3d/villa-savoye' },
                { label: 'Le Cabanon', sub: 'Roquebrune · 1952', hash: '#/3d/cabanon-roquebrune-cap-martin' },
                { label: 'Ronchamp', sub: 'Visita 1ª persona', hash: '#/obra/ronchamp/visita-3d' },
              ].map((m) => (
                <button
                  key={m.hash}
                  type="button"
                  onClick={() => {
                    setChestOpen(false);
                    window.location.hash = m.hash;
                  }}
                  style={{
                    padding: '12px', textAlign: 'left',
                    background: 'rgba(228,197,135,0.09)',
                    border: '1px solid rgba(228,197,135,0.34)',
                    color: '#f6f2ea', cursor: 'pointer',
                  }}
                >
                  <strong style={{ display: 'block', fontSize: 13 }}>{m.label}</strong>
                  <small style={{ color: '#e4c587', fontFamily: 'var(--at-mono)', fontSize: 10 }}>{m.sub} →</small>
                </button>
              ))}
            </div>
            <div style={{ marginTop: 16, textAlign: 'right' }}>
              <button
                type="button"
                onClick={() => setChestOpen(false)}
                style={{
                  padding: '6px 14px', background: 'transparent',
                  border: '1px solid rgba(145,198,242,0.35)', color: '#d7e7f7',
                  fontFamily: 'var(--at-mono)', fontSize: 10, cursor: 'pointer',
                }}
              >
                {es ? 'Cerrar' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {packReveal && (
        <GoldenPackOpener
          es={es}
          card={packReveal}
          onCollect={() => {
            ambientAudio.playSfx('confirm');
            const targetArch = architectSets.find((a) => a.id === packReveal.id);
            if (targetArch && targetArch.works[0] && !saved.unlockedWorkIds.includes(targetArch.works[0].id)) {
              const next: SavedQuizzState = {
                ...saved,
                unlockedWorkIds: [...saved.unlockedWorkIds, targetArch.works[0].id],
              };
              setSaved(next);
              try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
            }
          }}
          onClose={() => setPackReveal(null)}
        />
      )}
    </main>
  );
};
