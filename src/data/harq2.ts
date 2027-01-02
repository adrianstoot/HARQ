import type { ArchivePlate, ArchiveWork, ArchCategoryId, BilingualText, EraId, StudyKind, WorkItem } from '@/types/harq';
import studies from './harq2works.json';
import media from './harq2plates.json';

interface StudyRow {
  id: string;
  target: string | null;
  kind: StudyKind;
  year: number;
  eraId: EraId;
  category: ArchCategoryId;
  countryCode: string;
  architectId: string | null;
  architect: string;
  title: BilingualText;
  dateLabel: BilingualText;
  city: BilingualText;
  country: BilingualText;
  typology: BilingualText;
  materials: BilingualText;
  dimensions: BilingualText;
  summary: BilingualText;
  sources: string[];
}

const plates: Record<string, ArchivePlate[]> = media;

const SITE_COORDS: Record<string, { lat: number; lng: number; coordinates: string }> = {
  'villa-karma': { lat: 46.4436, lng: 6.8902, coordinates: '46°26′37″N 6°53′25″E' },
  looshaus: { lat: 48.2081, lng: 16.3666, coordinates: '48°12′29″N 16°22′00″E' },
  'hangares-orly': { lat: 48.7262, lng: 2.3652, coordinates: '48°43′34″N 2°21′55″E' },
  'planetario-jena': { lat: 50.9333, lng: 11.5867, coordinates: '50°56′00″N 11°35′12″E' },
  'pabellon-sovietico-1925': { lat: 48.8648, lng: 2.3135, coordinates: '48°51′53″N 2°18′49″E' },
  'esprit-nouveau': { lat: 48.8662, lng: 2.3125, coordinates: '48°51′58″N 2°18′45″E' },
  'almacenes-schocken': { lat: 48.7731, lng: 9.1773, coordinates: '48°46′23″N 9°10′38″E' },
  'fronton-recoletos': { lat: 40.4227, lng: -3.6897, coordinates: '40°25′22″N 3°41′23″O' },
  'casa-winkler-goetsch': { lat: 42.7115, lng: -84.4265, coordinates: '42°42′41″N 84°25′35″O' },
  'pabellon-cemento': { lat: 47.3586, lng: 8.5364, coordinates: '47°21′31″N 8°32′11″E' },
  'rayos-cosmicos': { lat: 19.3338, lng: -99.1818, coordinates: '19°20′02″N 99°10′54″O' },
  'lafayette-park': { lat: 42.3408, lng: -83.0309, coordinates: '42°20′27″N 83°01′51″O' },
  'pabellon-philips': { lat: 50.8965, lng: 4.3442, coordinates: '50°53′47″N 4°20′39″E' },
  'museo-kimbell': { lat: 32.7484, lng: -97.3652, coordinates: '32°44′54″N 97°21′55″O' },
};

function enrich(work: WorkItem, row: StudyRow): WorkItem {
  const images = plates[row.id] ?? [];
  const years = (s: string) => s.match(/\b\d{4}\b/g)?.join('-');
  return {
    ...work,
    study: {
      kind: row.kind, plates: images, diagram: false, reading: row.summary,
      alternateDate: years(work.dateLabel.es) !== years(row.dateLabel.es) ? row.dateLabel : undefined,
      credits: row.architect !== work.architect.es ? row.architect : undefined,
    },
  };
}

const HD_COVERS: Record<string, string> = {
  'rayos-cosmicos': 'assets/works/rayos-cosmicos.jpg',
  'casa-winkler-goetsch': 'assets/works/casa-winkler-goetsch.jpg',
  'fronton-recoletos': 'assets/harq2/fronton-recoletos.jpg',
  looshaus: 'assets/works/looshaus-hd.jpg',
  'esprit-nouveau': 'assets/works/esprit-nouveau-hd.jpg',
  'sede-pravda': 'assets/works/reconstructions/sede-pravda.jpg',
  'plan-argel': 'assets/works/reconstructions/argel-obus-hd.jpg',
  'palacio-soviets': 'assets/works/reconstructions/palacio-soviets.jpg',
  'broadacre-city': 'assets/works/reconstructions/broadacre-city.jpg',
  'citta-nuova': 'assets/works/reconstructions/citta-nuova.jpg',
  'pabellon-cemento': 'assets/works/reconstructions/pabellon-cemento.jpg',
  estribanubes: 'assets/works/reconstructions/estribanubes.jpg',
  'tribuna-lenin': 'assets/works/reconstructions/tribuna-lenin.jpg',
};

const FULL_3D_STUDIO_IDS = new Set<string>([
  'tribuna-lenin',
  'estribanubes',
  'sede-pravda',
  'pabellon-sovietico-1925',
  'esprit-nouveau',
  'casa-winkler-goetsch',
  'lafayette-park',
  'villa-karma',
  'looshaus',
  'museo-kimbell',
]);

function newWork(row: StudyRow, number: number): ArchiveWork {
  const images = plates[row.id] ?? [];
  const cover = images.find(image => !image.plan);
  const hdCover = HD_COVERS[row.id];
  const city = row.city, country = row.country;
  const geo = SITE_COORDS[row.id];
  const hasStudio = FULL_3D_STUDIO_IDS.has(row.id);
  return {
    id: row.id, numberCode: 'M2·' + String(number).padStart(2, '0'),
    title: row.title, architect: { es: row.architect, en: row.architect },
    architectId: row.architectId ?? undefined, volume: 'VOL2', eraId: row.eraId,
    category: row.category, syllabusTopic: { es: 'Vol. II · Vanguardias y Siglo XX', en: 'Vol. II · 20th-Century Avant-Garde & Modernism' },
    dateLabel: row.dateLabel, yearSort: row.year, city, country, countryCode: row.countryCode,
    location: { es: city.es + ', ' + country.es, en: city.en + ', ' + country.en },
    lat: geo?.lat ?? null, lng: geo?.lng ?? null, coordinates: geo?.coordinates ?? null,
    typology: row.typology, materials: row.materials, dimensions: row.dimensions,
    image: hdCover ?? cover?.src ?? 'assets/studies/' + row.id + '.svg',
    summary: row.summary, highlights: [], sources: row.sources?.length ? row.sources : ['Archivo HARQ · Vanguardias y Siglo XX'],
    hasInteractive3D: hasStudio, hasFull3DStudio: hasStudio, isMandatoryRecognition: true,
    study: { kind: row.kind, plates: images, diagram: !hdCover && !cover },
  };
}

// Preserve original identifiers, coordinates, models, distinctions and primary dates.
// The input distinguishes reviewed targets from first editions explicitly.
export function integrateStudies(base: WorkItem[]): ArchiveWork[] {
  const rows = studies as StudyRow[];
  const byTarget = new Map(rows.filter(r => r.target).map(r => [r.target, r]));
  const works: ArchiveWork[] = base.map(work => {
    const row = byTarget.get(work.id);
    return row ? enrich(work, row) : work;
  });
  rows.forEach((row, i) => { if (!row.target) works.push(newWork(row, i + 1)); });
  return works;
}
