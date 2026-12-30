import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight, ArrowUpRight, ArrowLeft, Crown, Flame, Lightbulb, Lock, Pause,
  Play, RotateCcw, Trash2, Trophy, Zap, Globe2, Landmark, Swords, CalendarDays,
  History, Ship, BookOpen, Box, SkipForward, Check, X, Clock, ChevronRight,
} from 'lucide-react';
import type { AppSettings, ArchiveWork } from '@/types/harq';
import { WORKS } from '@/data/catalog';
import { CODEX_DIRECTORY, LE_CORBUSIER_PROFILE } from '@/data/codex';
import { PORTRAITS } from '@/data/architectMedia';
import { isRtlLanguage, t } from '@/data/translations';
import { ambientAudio } from '@/utils/ambientAudio';
import { GoldenPackOpener, type GoldenPackReveal } from '@/components/ui/GoldenPackOpener';
import './quizz.css';
import { availableFormats, recognitionDeck, shuffle, type QuizCategory, type QuizQuestion, type Mode } from './quizChallenges';
import { QuizMap } from './QuizMap';
import { FEATURE_FLAGS } from '@/config/featureFlags';
import './quizHub.css';

interface QuizzScreenProps {
  settings: AppSettings;
  suspended: boolean;
  onOpenRecord: (work: ArchiveWork) => void;
  onOpen3D: (workId: string) => void;
  onExplore: (page: 'daily' | 'geo' | 'timeline' | 'worlds' | 'campaign' | 'civilizations' | 'concepts') => void;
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

// Recognition and its distractors use only mandatory works, including in author drills.
const MANDATORY_WORKS = WORKS.filter((w) => w.isMandatoryRecognition && Boolean(w.image));
const FORMATS = ['all', ...availableFormats(MANDATORY_WORKS)] as QuizCategory[];
const STEPS = [
  ['Aprendiz', 'Apprentice'], ['Delineante', 'Draftsperson'], ['Cantero', 'Stonemason'],
  ['Oficial', 'Artisan'], ['Alarife', 'Master builder'], ['Geómetra', 'Geometer'],
  ['Topógrafo', 'Surveyor'], ['Proyectista', 'Designer'], ['Maestro de obras', 'Master mason'],
  ['Vitruvio', 'Vitruvius'], ['Arquitecto', 'Architect'], ['Urbanista', 'Urbanist'],
  ['Teórico', 'Theorist'], ['Académico', 'Scholar'], ['Maestro Universal', 'Universal Master'],
];
const ROUNDS = STEPS.length;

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

type Stage = 'hub' | 'play' | 'review' | 'album';
type Aid = 'half' | 'hint' | 'swap';
type Entry = { question: QuizQuestion; pick: string | null; earned: number };

export const QuizzScreen: React.FC<QuizzScreenProps> = ({ settings, suspended, onOpenRecord, onOpen3D, onExplore }) => {
  const { lang } = settings;

  const es = lang === 'es';
  const rtl = isRtlLanguage(lang);
  const copy = (esText: string, enText: string) => t({ es: esText, en: enText }, lang);
  const [view, setView] = useState<Stage>('hub');
  const [mode, setMode] = useState<Mode>('recognition');
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [category, setCategory] = useState<QuizCategory>('all');
  const [timed, setTimed] = useState(true);
  const [focusedArchitectId, setFocusedArchitectId] = useState<string | null>(null);

  // Persistent Collectible Card & Highscore State
  const [saved, setSaved] = useState<SavedQuizzState>(loadSavedState);
  const [confirmResetAlbum, setConfirmResetAlbum] = useState(false);
  const [packReveal, setPackReveal] = useState<GoldenPackReveal | null>(null);
  const [chestOpen, setChestOpen] = useState(false);

  const [deck, setDeck] = useState<QuizQuestion[]>([]);
  const [round, setRound] = useState(0);
  const [log, setLog] = useState<Entry[]>([]);
  const [used, setUsed] = useState<Aid[]>([]);
  const [hidden, setHidden] = useState<string[]>([]);
  const [hint, setHint] = useState(false);
  const [paused, setPaused] = useState(false);
  const [imageReady, setImageReady] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [time, setTime] = useState(QUESTION_DURATION_MS);
  const [choice, setChoice] = useState<string | null>(null);
  const [bonus, setBonus] = useState('');
  const mainRef = useRef<HTMLElement>(null);
  const remaining = useRef(QUESTION_DURATION_MS);
  const question = deck[round];
  const answered = log.length > round;
  const score = log.reduce((sum, record) => sum + record.earned, 0);
  const hits = log.filter((entry) => entry.earned).length;
  const streak = log.reduce((run, entry) => entry.earned ? run + 1 : 0, 0);
  const active = !suspended && view === 'play' && !paused && !answered;
  const canAnswer = active && imageReady && choice === null;
  const allMenu = [
    { id: 'recognition', label: copy('Reconocimiento Oficial', 'Official recognition'), icon: Landmark, image: 'pantheon-interior.jpg',
      caption: copy('143 obras obligatorias', '143 mandatory works'), detail: copy('Identifica la obra por su forma, un detalle, el autor o el lugar.', 'Identify works by their forms, details, authors and locations.') },
    { id: 'daily', label: copy('Reto Diario', 'Daily challenge'), icon: CalendarDays, image: 'villa-rotonda.jpg',
      caption: copy('Desafío del día', 'Today’s challenge'), detail: copy('Descubre qué obras te esperan hoy y conserva tu racha.', 'Discover today’s works and build a streak.') },
    { id: 'atlas', label: copy('Atlas & Geografía', 'Atlas & Geography'), icon: Globe2, image: 'alhambra.jpg',
      caption: copy('Relieve y territorio', 'Terrain and territory'), detail: copy('Localiza capitales, sigue cuencas y compara el tamaño real de los países.', 'Find capitals, trace river basins and compare the true size of countries.') },
    { id: 'expeditions', label: copy('Conquistadores & Expediciones', 'Conquistadors & Expeditions'), icon: Ship, image: 'colosseum-aerial-plate.jpg',
      caption: copy('Travesías marítimas', 'Sea journeys'), detail: copy('Lee las rutas del atlas y estima sus distancias y fechas de partida.', 'Read routes in the atlas and estimate their lengths and departure dates.') },
    { id: 'chronology', label: copy('Cronología Viva', 'Living chronology'), icon: History, image: 'parthenon.jpg',
      caption: copy('Tiempo y civilizaciones', 'Time and civilizations'), detail: copy('Relaciona obras, imperios y movimientos arquitectónicos en el tiempo.', 'Place works, empires and architectural movements in time.') },
    { id: 'duel', label: copy('Duelo', 'Duel'), icon: Swords, image: 'colosseum.jpg',
      caption: copy('Duelo de Reinos', 'Duel of Kingdoms · ES'), detail: copy('Abre el tablero de estrategia de HARQ.', 'Open the HARQ strategy board in Spanish.') },
  ] as const;
  const menu = allMenu.filter((item) => {
    if (item.id === 'daily' || item.id === 'duel') return FEATURE_FLAGS.dailyChallengeAndDuel;
    if (item.id === 'atlas') return FEATURE_FLAGS.geoAtlas;
    if (item.id === 'expeditions') return FEATURE_FLAGS.conquistadores;
    return true;
  });
  const selected = menu.find((item) => item.id === mode) ?? menu[0];
  const arena = mode !== 'daily' && mode !== 'duel';
  const formats: Record<QuizCategory, string> = {
    all: copy('Mixto', 'Mixed'), 'works-photo': copy('Fotografía', 'Photo'), 'works-plan': copy('Plano / Sección', 'Plan / Section'),
    zoom: 'Zoom ×2', site: copy('Emplazamiento', 'Location'), preview: copy('Modelo 3D', '3D model'), architects: copy('Autoría', 'Attribution'),
  };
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
  const drill = architectSets.find((a) => a.id === focusedArchitectId);

  function resetRound() {
    setChoice(null);
    setImageReady(false);
    setImageError(false);
    setPaused(false);
    setHint(false);
    setHidden([]);
    setBonus('');
    remaining.current = QUESTION_DURATION_MS;
    setTime(QUESTION_DURATION_MS);
  }

  async function start() {
    if (mode === 'daily') return onExplore('daily');
    if (mode === 'duel') return window.location.assign('duelo.html');
    setLoading(true);
    setFailed(false);
    try {
      const questions = mode === 'recognition' ? recognitionDeck(MANDATORY_WORKS, category, lang, drill?.works)
        : mode === 'expeditions' ? await (await import('./quizAtlas')).expeditionsDeck(lang)
        : mode === 'atlas' ? (await import('./quizAtlas')).atlasDeck(lang)
        : (await import('./quizAtlas')).chronologyDeck(MANDATORY_WORKS, lang);
      setDeck(questions);
      setView('play');
      setRound(0);
      setLog([]);
      setUsed([]);
      resetRound();
      ambientAudio.playSfx('quiz-step');
    } catch {
      setFailed(true);
    } finally { setLoading(false); }
  }

  function useAid(aid: Aid) {
    if (!canAnswer || used.includes(aid)) return;
    setUsed([...used, aid]);
    if (aid === 'hint') setHint(true);
    if (aid === 'half') setHidden(shuffle(question.answers.filter((a) => a !== question.solution)).slice(0, 2));
    if (aid === 'swap') {
      // Preserve round number and score. The last question becomes playable.
      setDeck(deck.filter((_, i) => i !== round));
      resetRound();
    }
  }

  useEffect(() => { mainRef.current?.scrollTo(0, 0); }, [view, round]);

  useEffect(() => {
    if (view !== 'play') return;
    if (!question.visualSrc) { setImageReady(true); return; }
    let cancelled = false;
    const preload = new Image();
    preload.src = question.visualSrc;
    preload.decode().then(() => { if (!cancelled) setImageReady(true); })
      .catch(() => { if (!cancelled) setImageError(true); });
    return () => { cancelled = true; };
  }, [question, view]);

  useEffect(() => {
    if (!active && !paused) return;
    const toggle = (e: KeyboardEvent) => {
      if (suspended || choice || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.key.toLowerCase() !== 'p') return;
      e.preventDefault();
      setPaused((v) => !v);
    };
    const blur = () => { if (document.hidden && !choice) setPaused(true); };
    window.addEventListener('keydown', toggle);
    document.addEventListener('visibilitychange', blur);
    return () => {
      window.removeEventListener('keydown', toggle);
      document.removeEventListener('visibilitychange', blur);
    };
  }, [active, paused, choice, suspended]);

  useEffect(() => {
    if (!canAnswer || !timed) return;
    const deadline = performance.now() + remaining.current;
    const id = window.setInterval(() => {
      const next = Math.max(0, deadline - performance.now());
      if (next > 0 && next < 5100 && Math.ceil(next / 1000) < Math.ceil(remaining.current / 1000)) ambientAudio.playSfx('quiz-pulse');
      remaining.current = next;
      setTime(next);
      if (!next) {
        window.clearInterval(id);
        setChoice('');
      }
    }, 75);
    return () => window.clearInterval(id);
  }, [canAnswer, timed, question]);

  useEffect(() => {
    if (choice === null || !active) return;
    const timer = window.setTimeout(() => {
      const win = choice === question.solution;
      const earned = win ? 100 + (timed ? Math.round(remaining.current / 200) : 0) + streak * 10 : 0;
      setLog([...log, { question, pick: choice || null, earned }]);
      const work = win && mode === 'recognition' ? question.linkedWork : undefined;
      const unlocked = [...saved.unlockedWorkIds];
      if (work && !unlocked.includes(work.id)) {
        unlocked.push(work.id);
        const author = architectSets.find((a) => a.works.some((w) => w.id === work.id) && a.works.every((w) => unlocked.includes(w.id)));
        setBonus(author ? copy('Carta dorada · ', 'Golden card · ') + author.name : copy('Nueva carta en el álbum', 'New card in album'));
      }
      setSaved({
        unlockedWorkIds: unlocked, totalAnswered: saved.totalAnswered + 1,
        totalCorrect: saved.totalCorrect + Number(win), bestScore: Math.max(saved.bestScore, score + earned),
        bestStreak: Math.max(saved.bestStreak, win ? streak + 1 : 0),
      });
      ambientAudio.playSfx(win ? 'quiz-win' : 'quiz-miss');
    }, choice ? 820 : 80);
    return () => window.clearTimeout(timer);
  }, [active, choice, question, score, streak, log, saved, architectSets, es, timed, mode]);

  function finish() {
    if (log.length === ROUNDS) ambientAudio.playSfx('quiz-finale');
    setView(log.length ? 'review' : 'hub');
    setPaused(false);
  }

  function next() {
    if (log.length >= ROUNDS) return finish();
    if (choice === question.solution) ambientAudio.playSfx('quiz-step');
    setRound(round + 1);
    resetRound();
  }

  function workLinks(work?: ArchiveWork) {
    return work && <div className="q51-tools">
      <button onClick={() => onOpenRecord(work)}><ArrowUpRight size={16} />{copy('Ficha', 'Record')}</button>
      {work.hasInteractive3D && <button onClick={() => onOpen3D(work.id)}><Box size={16} />3D</button>}
    </div>;
  }

  const handleResetCollection = () => {
    if (!confirmResetAlbum) {
      setConfirmResetAlbum(true);
      window.setTimeout(() => setConfirmResetAlbum(false), 4500);
      return;
    }
    const clean: SavedQuizzState = { unlockedWorkIds: [], bestScore: 0, bestStreak: 0, totalCorrect: 0, totalAnswered: 0 };
    setSaved(clean);
    setConfirmResetAlbum(false);
    setLog([]);
  };

  const level = hits ? STEPS[hits - 1][es ? 0 : 1] : '—';
  const review = log.filter((entry) => !entry.earned);
  const number = (n: number) => String(n).padStart(2, '0');
  return (
    <main ref={mainRef} dir={rtl ? 'rtl' : 'ltr'} className={'q51 ' + (view === 'album' ? 'hq-quizz is-dark' : '')} data-harq-quizz>
      <header className="q51-top">
        <div className="nm-q51-brand-box">
          <span className="nm-grille" aria-hidden="true">
            <i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i />
          </span>
          {view === 'hub' ? <h1>HARQ <i>/</i> Quiz</h1>
            : <button data-quizz-tab="arena" disabled={view === 'play' && choice !== null && !answered}
                onClick={() => view === 'play' ? finish() : setView('hub')}>
              <ArrowLeft size={16}/>{view === 'play' && log.length ? copy('Terminar', 'End run') : 'Quiz'}</button>}
        </div>
        <div className="q51-tools">
          <span title={copy('Puntuación', 'Score')}><Trophy size={16}/>{view === 'hub' ? saved.bestScore : score}</span>
          <span title={copy('Racha', 'Streak')}><Flame size={16}/>{view === 'hub' ? saved.bestStreak : streak}×</span>
          {view === 'hub' && <button data-quizz-tab="album" onClick={() => setView('album')}><BookOpen size={16}/>{copy('Álbum', 'Album')}</button>}
          {view === 'album' && <button data-quizz-reset-album onClick={handleResetCollection}><Trash2 size={16}/>{confirmResetAlbum ? copy('Confirmar', 'Confirm') : copy('Borrar', 'Reset')}</button>}
          {view === 'play' && <button data-quizz-pause-toggle onClick={() => setPaused(!paused)} disabled={answered || choice !== null}>
            {paused ? <Play size={16}/> : <Pause size={16}/>} P</button>}
          <button
            type="button"
            className="nm-knob is-sm"
            style={{ transform: `rotate(${timed ? 40 : -40}deg)` }}
            title={timed ? copy('Temporizador: 10 s', 'Timer: 10 s') : copy('Sin tiempo', 'Untimed')}
            aria-label={timed ? copy('Temporizador 10 s', 'Timer 10 s') : copy('Sin tiempo', 'Untimed')}
            onClick={() => setTimed((v) => !v)}
          />
        </div>
      </header>
      {view === 'hub' && (
        <section className="q51-hub" data-quizz-start-screen>
          <nav aria-label={copy('Modos de juego', 'Game modes')}>
            {menu.map(({ id, label, icon: Icon }, index) => (
              <button key={id} disabled={loading} data-quiz-mode={id} aria-pressed={id === mode}
                onClick={() => {setMode(id); setFailed(false); setFocusedArchitectId(null);}}>
                <small>{number(index + 1)}</small><Icon size={20} strokeWidth={1.5}/><strong>{label}</strong><ChevronRight size={17}/>
              </button>
            ))}
          </nav>
          <article className="q51-hero">
            <span className="nm-screw is-tl" aria-hidden="true" />
            <span className="nm-screw is-tr" aria-hidden="true" />
            <span className="nm-screw is-bl" aria-hidden="true" />
            <span className="nm-screw is-br" aria-hidden="true" />
            <div className="nm-q51-crt-well">
              <img key={mode} src={'assets/works/' + selected.image} alt="" />
              <div className="q51-info">
                <small>{selected.caption}{arena && ' · 15 ' + copy('preguntas', 'questions')}</small>
                <h2>{drill?.name ?? selected.label}</h2>
                <p>{selected.detail}</p>
                {mode === 'recognition' && <div className="q51-tools q51-formats">
                  {drill ? <button onClick={() => setFocusedArchitectId(null)}><X size={15}/>{copy('Quitar filtro', 'Clear filter')}</button>
                    : FORMATS.map((id) => <button key={id} data-quizz-cat={id} aria-pressed={category === id}
                      onClick={() => setCategory(id)}>{formats[id]}</button>)}
                </div>}
                <div className="q51-tools">
                  <button className="q51-gold" data-quizz-start-btn onClick={start} disabled={loading}>
                    {loading ? copy('Preparando…', 'Preparing…') : copy('Jugar', 'Play')} <ArrowRight size={18}/></button>
                  {arena && <button data-quizz-timer-toggle aria-pressed={timed} onClick={() => setTimed(!timed)}>
                    <Clock size={16}/>{timed ? '10 s' : copy('Sin tiempo', 'Untimed')}</button>}
                  {mode === 'atlas' && <button onClick={() => onExplore('geo')}>True Size <ArrowUpRight size={15}/></button>}
                  {mode === 'expeditions' && <button onClick={() => onExplore('worlds')}>{copy('Nuevo Mundo', 'New World')} <ArrowUpRight size={15}/></button>}
                  {mode === 'chronology' && <button onClick={() => onExplore('timeline')}>{copy('Línea del tiempo', 'Timeline')} <ArrowUpRight size={15}/></button>}
                </div>
                {failed && <p role="alert">{copy('No se pudo cargar el reto. Vuelve a intentarlo.', 'Could not load challenge. Please try again.')}</p>}
              </div>
            </div>
          </article>
          <footer className="q51-tools">
            <small>{copy('Explorar', 'Explore')}</small>
            {FEATURE_FLAGS.dailyChallengeAndDuel && (
              <button onClick={() => onExplore('campaign')}>{copy('Campaña', 'Campaign')}</button>
            )}
            <button onClick={() => onExplore('civilizations')}>{copy('Civilizaciones', 'Civilizations')}</button>
            <button onClick={() => onExplore('concepts')}>{copy('Conceptos', 'Concepts')}</button>
          </footer>
        </section>
      )}
      {view === 'play' && (
        <section className="q51-arena" data-quizz-arena>
          {paused ? <div data-quizz-paused-overlay className="q51-paused">
            <Pause size={32}/><h2>{copy('En pausa', 'Paused')}</h2>
            <button className="q51-gold" onClick={() => setPaused(false)}>{copy('Continuar', 'Continue')} · P</button>
          </div> : <>
            <div className="q51-main">
              <span className="nm-screw is-tl" aria-hidden="true" />
              <span className="nm-screw is-tr" aria-hidden="true" />
              <span className="nm-screw is-bl" aria-hidden="true" />
              <span className="nm-screw is-br" aria-hidden="true" />
              <div className="q51-line"><small>{number(round + 1)} / 15 · {question.badge}</small>
                <span>{timed ? Math.ceil(time / 1000) + ' s' : '∞'}</span>
              </div>
              <div className="q51-meter"><span style={{ width: time / QUESTION_DURATION_MS * 100 + '%' }} /></div>
              <figure className={'q51-photo ' + question.visualKind}>
                {question.points && <QuizMap points={question.points} />}
                {question.visualSrc && imageReady && <img src={question.visualSrc} alt={answered ? question.meta : question.badge}/>}
                {question.visualKind === 'preview' && <figcaption>Álvaro C. Chulvi · CC BY 4.0</figcaption>}
                {!imageReady && !imageError && <small>{copy('Preparando imagen…', 'Preparing image…')}</small>}
                {imageError && <button onClick={() => {
                  setDeck(deck.map((q, idx) => idx === round ? {...q, visualSrc: q.linkedWork?.image, visualKind: 'photo'} : q));
                  setImageError(false);
                }}>{copy('Recargar fotografía', 'Reload photo')}</button>}
              </figure>
              <h2>{question.prompt}</h2>
              {!answered && <div className="q51-tools q51-lifelines">
                <button data-quiz-half disabled={!canAnswer || used.includes('half')} onClick={() => useAid('half')}>50:50</button>
                <button data-quizz-hint-btn disabled={!canAnswer || used.includes('hint')} onClick={() => useAid('hint')}>
                  <Lightbulb size={16}/>{copy('Pista', 'Hint')}</button>
                <button data-quiz-swap disabled={!canAnswer || used.includes('swap')} onClick={() => useAid('swap')}>
                  <SkipForward size={16}/>{copy('Cambiar', 'Swap')}</button>
              </div>}
              {hint && !answered && <p data-quizz-hint-visible>{question.hint}</p>}
              <div className="q51-answers">
                {question.answers.map((answer, idx) => {
                  const picked = answer === choice;
                  const correct = answered && answer === question.solution;
                  const removed = hidden.includes(answer);
                  return <button key={idx} data-quizz-option={idx} disabled={!canAnswer || removed}
                    onClick={() => {setChoice(answer); ambientAudio.playSfx('quiz-lock');}}
                    className={correct ? 'win' : picked ? answered ? 'miss' : 'locked' : removed ? 'out' : ''}>
                    <b>{'ABCD'[idx]}</b>{removed ? '—' : answer}{correct ? <Check size={18}/> : answered && picked ? <X size={18}/> : null}
                  </button>;
                })}
              </div>
              {answered && <article className="q51-explain" data-quizz-debrief aria-live="polite">
                <div className="q51-line">
                  <strong>{log[round].earned ? '+' + log[round].earned + ' · ' + STEPS[hits - 1][es ? 0 : 1]
                    : !choice ? copy('Tiempo agotado', 'Time is up') : copy('Respuesta incorrecta', 'Incorrect answer')}</strong>
                  <button className="q51-gold" data-quizz-next onClick={next}>
                    {log.length === ROUNDS ? copy('Resultados', 'Results') : copy('Siguiente', 'Next')}<ArrowRight size={17}/></button>
                </div>
                <h3>{question.solution}</h3>
                <p>{question.meta}</p><p>{question.summary}</p>{bonus && <small>{bonus}</small>}
                {workLinks(question.linkedWork)}
              </article>}
            </div>
            <aside className="q51-ladder">
              <span className="nm-screw is-tl" aria-hidden="true" />
              <span className="nm-screw is-tr" aria-hidden="true" />
              <small><Crown size={16}/> {hits} / 15 · {copy('Aciertos', 'Correct')}</small>
              <ol>{STEPS.map((titles, i) => <li key={i} className={i < hits ? 'done' : i === hits ? 'current' : ''}>
                <span>{number(i + 1)}</span>{titles[es ? 0 : 1]}{i < hits && <Check size={14}/>}
              </li>)}</ol>
            </aside>
          </>}
        </section>
      )}
      {view === 'review' && (
        <section data-quiz-results className="q51-review">
          <small>{selected.label} · {copy('Resultados', 'Results')}</small>
          <h2>{hits ? level : copy('Sigue practicando', 'Keep practising')}</h2>
          <p>{hits} / {log.length} {copy('aciertos', 'correct')} · {score} {copy('puntos', 'points')}</p>
          <div className="q51-tools">
            <button className="q51-gold" data-quizz-restart disabled={loading} onClick={start}><RotateCcw size={16}/>{copy('Otra partida', 'Play again')}</button>
            <button onClick={() => setView('hub')}>{copy('Cambiar de modo', 'Change mode')}</button>
          </div>
          <h3>{review.length ? copy('Repaso de fallos', 'Review mistakes') : copy('Sin fallos', 'Perfect accuracy')}</h3>
          {(review.length ? review : log).map(({ question: q, pick, earned }, i) => <article key={i}>
            {q.visualSrc && <img src={q.visualSrc} alt="" />}
            <div><p>{q.prompt}</p>
              {!earned && <p><s>{pick || copy('Tiempo agotado', 'Time is up')}</s></p>}
              <strong>{q.solution}</strong><p>{q.meta}</p></div>
            {workLinks(q.linkedWork)}
          </article>)}
        </section>
      )}
      {view === 'album' && (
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
                  fontSize: 12,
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
                  fontSize: 12,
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
                          setMode('recognition');
                          setView('hub');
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
                              setMode('recognition');
                          setView('hub');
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
            <div style={{ fontFamily: 'var(--at-mono)', fontSize: 12, letterSpacing: '0.18em', color: '#e4c587', textTransform: 'uppercase' }}>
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
                  <small style={{ color: '#e4c587', fontFamily: 'var(--at-mono)', fontSize: 12 }}>{m.sub} →</small>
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
                  fontFamily: 'var(--at-mono)', fontSize: 12, cursor: 'pointer',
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
