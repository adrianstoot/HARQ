import type { AppSettings, ArchiveWork } from '@/types/harq';
import { ERAS } from '@/data/catalog';
import { t } from '@/data/translations';

export type Mode = 'recognition' | 'atlas' | 'expeditions' | 'chronology' | 'daily' | 'duel';
export type QuizCategory = 'all' | 'works-photo' | 'works-plan' | 'architects' | 'zoom' | 'site' | 'preview';
export type Point = [number, number];

export interface QuizQuestion {
  prompt: string;
  visualSrc?: string;
  visualKind?: 'photo' | 'zoom' | 'drawing' | 'preview';
  points?: Point[];
  badge: string;
  hint: string;
  answers: string[];
  solution: string;
  meta: string;
  summary: string;
  linkedWork?: ArchiveWork;
}

export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function choices(solution: string, pool: string[]) {
  const others = [...new Set(pool)].filter((label) => label && label !== solution);
  return shuffle([solution, ...shuffle(others).slice(0, 3)]);
}

// Verified matches from v5OfflinedIndex. Nearby models are not necessarily
// the same building. Only use confirmed pairs, intersected with the syllabus.
const previews: Record<string, string> = {
  coliseo: 'Q10285', partenon: 'Q10288', 'santa-sofia': 'Q12506',
  'santa-maria-fiore': 'Q191739', 'torre-eiffel': 'Q243', teatro: 'Q2700544',
  versalles: 'Q2946', 'notre-dame': 'Q2981', 'mezquita-cordoba': 'Q33200',
  alhambra: 'Q47476', 'sagrada-familia': 'Q48435', panteon: 'Q99309',
  'empire-state': 'Q9188', 'opera-sidney': 'Q45178',
};

function plates(work: ArchiveWork) {
  return [work.planImage, ...(work.secondaryImages ?? [])].filter(
    (path): path is string => !!path && (path === work.planImage || /-(plan|section)(-|\.)/.test(path)),
  );
}

export function availableFormats(works: ArchiveWork[]): Exclude<QuizCategory, 'all'>[] {
  const formats: Exclude<QuizCategory, 'all'>[] = ['works-photo', 'zoom', 'site', 'architects'];
  if (works.some((work) => plates(work).length)) formats.push('works-plan');
  if (works.some((work) => previews[work.id])) formats.push('preview');
  return formats;
}

// Produce a full run and one reserve question, so the swap never requires a request.
export function recognitionDeck(mandatory: ArchiveWork[], category: QuizCategory, lang: AppSettings['lang'], drill?: ArchiveWork[]) {
  const es = lang === 'es';
  const formats = availableFormats(mandatory);
  const title = (w: ArchiveWork) => t(w.title, lang);
  const author = (w: ArchiveWork) => t(w.architect, lang);
  const city = (w: ArchiveWork) => t(w.city, lang);
  const named = mandatory.filter((w) => !/anónimo|desconocid|talleres|varios|unknown|anonymous/i.test(w.architect.es));
  const recent: string[] = [];
  return Array.from({ length: 16 }, (_, index): QuizQuestion => {
    const mode = drill ? 'works-photo' : category === 'all' ? formats[index % formats.length] : category;
    const pool = drill ?? (mode === 'architects' ? named
      : mode === 'works-plan' ? mandatory.filter((w) => plates(w).length)
      : mode === 'preview' ? mandatory.filter((w) => previews[w.id]) : mandatory);
    const fresh = pool.filter((w) => !recent.includes(w.id));
    const work = shuffle(fresh.length ? fresh : pool.filter((w) => w.id !== recent[recent.length - 1]))[0] ?? pool[0];
    recent.push(work.id);
    const era = ERAS.find((item) => item.id === work.eraId);
    const format = mode === 'site' ? city : mode === 'architects' ? author : title;
    const solution = format(work);
    const drawing = mode === 'works-plan';
    const preview = mode === 'preview';
    const zoom = mode === 'zoom';
    const [badge, prompt] = {
      'works-photo': es ? ['Fotografía', '¿Qué obra es?'] : ['Photograph', 'Which work is this?'],
      'works-plan': es ? ['Plano / Sección', '¿A qué obra corresponde el dibujo?'] : ['Plan / Section', 'Which work does the drawing show?'],
      preview: es ? ['Modelo 3D', '¿Qué obra reproduce la maqueta?'] : ['3D model', 'Which work does the model show?'],
      zoom: es ? ['Zoom ×2', '¿De qué obra es este detalle?'] : ['Zoom ×2', 'Where is this detail from?'],
      architects: es ? ['Autoría', '¿Quién proyectó esta obra?'] : ['Attribution', 'Who designed this work?'],
      site: es ? ['Emplazamiento', '¿Dónde se encuentra esta obra?'] : ['Location', 'Where is this work located?'],
    }[mode];
    return {
      badge, prompt, solution,
      answers: choices(solution, (mode === 'architects' ? named : mandatory).map(format)),
      visualSrc: drawing ? shuffle(plates(work))[0] : preview ? 'assets/v5/offlined/previews/' + previews[work.id] + '.jpg' : work.image,
      visualKind: drawing ? 'drawing' : preview ? 'preview' : zoom ? 'zoom' : 'photo',
      hint: [era && t(era.name, lang), t(work.materials, lang)].filter(Boolean).join(' · '),
      meta: [mode === 'architects' || mode === 'site' ? title(work) : author(work), city(work), t(work.dateLabel, lang)].join(' · '),
      summary: t(work.summary, lang), linkedWork: work,
    };
  });
}
