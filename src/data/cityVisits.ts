import type { BilingualText } from '@/types/harq';
import { normCityName } from './cityWorks';
import { modernVisits, pastVisits } from './visits';
import type { V5WalkableCity } from './v5Data';

export interface AtlasEntry {
  id: string;
  studyId?: string;
  name: BilingualText;
  localName?: string;
  country: BilingualText;
  span: BilingualText;
  tagline: BilingualText;
  coverWorkId: string;
}

export interface VisitStop {
  id: string;
  label: BilingualText;
  image: string;
  past: boolean;
  scene?: V5WalkableCity;
}

export interface CityEntry {
  id: string;
  name: BilingualText;
  country: BilingualText;
  atlas?: AtlasEntry;
  stops: VisitStop[];
}

const bi = (es: string, en = es) => ({ es, en });

// Editorial names for the places where the tour title describes a landmark or district.
// The globe registries below determine which stops actually exist.
const places: Record<string, { name: BilingualText; country: BilingualText }> = {
  manhattan: { name: bi('Nueva York', 'New York'), country: bi('Estados Unidos', 'United States') },
  edinburgh: { name: bi('Edimburgo', 'Edinburgh'), country: bi('Escocia', 'Scotland') },
  'forbidden-city': { name: bi('Pekín', 'Beijing'), country: bi('China') },
  bolivia: { name: bi('Santa Cruz de la Sierra'), country: bi('Bolivia') },
  jeronimos: { name: bi('Lisboa', 'Lisbon'), country: bi('Portugal') },
  kamakura: { name: bi('Kamakura'), country: bi('Japón', 'Japan') },
  valparaiso: { name: bi('Valparaíso'), country: bi('Chile') },
  nara: { name: bi('Nara'), country: bi('Japón', 'Japan') },
  taipei: { name: bi('Taipéi', 'Taipei'), country: bi('Taiwán', 'Taiwan') },
  prambanan: { name: bi('Prambanan'), country: bi('Indonesia') },
  rodas: { name: bi('Rodas', 'Rhodes'), country: bi('Grecia', 'Greece') },
  alexandria: { name: bi('Alejandría', 'Alexandria'), country: bi('Egipto', 'Egypt') },
  guiza: { name: bi('Guiza', 'Giza'), country: bi('Egipto', 'Egypt') },
  gardens: { name: bi('Babilonia', 'Babylon'), country: bi('Irak', 'Iraq') },
  tenochtitlan: { name: bi('Tenochtitlan'), country: bi('México', 'Mexico') },
  bangor: { name: bi('Bangor'), country: bi('Gales', 'Wales') },
  'kowloon-1989': { name: bi('Kowloon'), country: bi('Hong Kong') },
};

const stopLabels: Record<string, BilingualText> = {
  'kowloon-1989': bi('Ciudad amurallada', 'Walled City'),
  edinburgh: bi('Old Town'),
  bolivia: bi('Catedral de San Lorenzo', 'San Lorenzo Cathedral'),
  tenochtitlan: bi('Recinto sagrado', 'Sacred precinct'),
  alexandria: bi('Mouseion'),
  tiantan: bi('Templo del Cielo', 'Temple of Heaven'),
};

const covers: Record<string, string> = {
  manhattan: 'works/empire-state.jpg',
  'forbidden-city': 'works/ciudad-prohibida.jpg',
  alexandria: 'v5/cities/alexandria/alexandria-city.jpg',
  'kowloon-1989': 'v5/cities/kowloon/opening.jpg',
};

function fromGlobe(scene: V5WalkableCity, past: boolean): VisitStop {
  const { id, name, year } = scene;
  const label = stopLabels[id] ?? bi(name.es.split(' · ').at(-1)!, name.en.split(' · ').at(-1)!);
  const image = covers[id] ? 'assets/' + covers[id] : scene.previewImage ?? 'assets/v6/' + id + '/cover.jpg';
  return {
    id, scene, past, image: './' + image,
    label: past ? bi(
      label.es + ' · ' + (year < 0 ? -year + ' a. C.' : year),
      label.en + ' · ' + (year < 0 ? -year + ' BCE' : year),
    ) : label,
  };
}

// Rhodes and Giza use the dedicated ancient globe and pyramid viewers.
const globeStops: VisitStop[] = [
  ...modernVisits.map(scene => fromGlobe(scene, false)),
  { id: 'rodas', past: true, label: bi('280 a. C.', '280 BCE'), image: './assets/rodas/puerto.jpg' },
  { id: 'guiza', past: true, label: bi('2560 a. C.', '2560 BCE'), image: './assets/works/piramide-guiza.jpg' },
  ...pastVisits.map(scene => fromGlobe(scene, true)),
];

export function cityDirectory(atlases: AtlasEntry[]): CityEntry[] {
  const cities = new Map<string, CityEntry>();
  const names = new Map<string, string>();
  function register(id: string, name: BilingualText) {
    for (const key of [name.es, name.en]) names.set(normCityName(key), id);
  }
  for (const [id, place] of Object.entries(places)) register(id, place.name);
  for (const atlas of atlases) {
    register(atlas.id, atlas.name);
    cities.set(atlas.id, { id: atlas.id, name: atlas.name, country: atlas.country, atlas, stops: [] });
  }
  // All named stops with a shared city prefix belong to one card, even across eras.
  for (const stop of globeStops) {
    const title = stop.scene?.name ?? places[stop.id].name;
    const name = places[stop.id]?.name ?? bi(title.es.split(' · ')[0], title.en.split(' · ')[0]);
    const id = names.get(normCityName(name.es)) ?? names.get(normCityName(name.en)) ?? stop.id;
    if (!cities.has(id)) {
      register(id, name);
      cities.set(id, { id, name: places[id]?.name ?? name, country: places[id]?.country ?? bi(''), stops: [] });
    }
    cities.get(id)!.stops.push(stop);
  }
  const rank = (city: CityEntry) => city.atlas?.studyId ? 0 : city.stops.length ? 1 : 2;
  return Array.from(cities.values()).sort((a, b) => rank(a) - rank(b));
}
