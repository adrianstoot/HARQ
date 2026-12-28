import { VisitGallery } from './VisitGallery';
import { cityDirectory, type AtlasEntry } from '@/data/cityVisits';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, BookOpen, ChevronRight, CircleHelp, List, MapPinned, Orbit, Pause, Play, X } from 'lucide-react';
import type { AppSettings, WorkItem } from '@/types/harq';
import { MAPPED_WORKS as WORKS } from '@/data/catalog';
import { CITY_STUDIES, type CityDistrict, type CityHistoricalPlan, type CityStudy } from '@/data/cities';
import { worksForCity } from '@/data/cityWorks';
import { VALENCIA_CAPA_LABELS, VALENCIA_PENDING_LAYER_ITEMS, VALENCIA_UNBUILT_CAC } from '@/data/v4Enrichment';
import { CITY_LAYERS_V4 } from '@/data/cityLayersV4';
import { isRtlLanguage, L, t } from '@/data/translations';
import { ArchiveOrbit, type Exhibit } from '@/components/ui/ArchiveOrbit';
import { useAdvance } from '@/components/ui/archiveUI';
import { MapCredit } from '@/components/ui/MapCredit';
import { PhotoCredit } from '@/components/ui/PhotoCredit';
import { CityMap } from './CityMap';
import './cities.css';
import './citiesOrbit.css';
import './citiesOrganic.css';

interface CitiesProps {
  onStudy:(id:string)=>void;
  onMap:(id:string,past:boolean)=>void;
  onRhodes:()=>void;
  settings: AppSettings;
  initialWork?: WorkItem;
  reduced?: boolean;
  suspended: boolean;
  onOpenRecord: (work: WorkItem) => void;
}

const chapters = CITY_STUDIES.map((study) => ({
  study,
  works: worksForCity(study.id, WORKS),
}));

const ATLAS_ENTRIES: AtlasEntry[] = [
  {
    id: 'rabat',
    studyId: 'rabat',
    name: { es: 'Rabat', en: 'Rabat', fr: 'Rabat', pt: 'Rabat', de: 'Rabat', ar: 'الرباط', zh: '拉巴特' },
    localName: 'الرباط',
    country: { es: 'Marruecos', en: 'Morocco' },
    span: { es: 'S. VII a.C. – 2026', en: '7th c. BCE – 2026' },
    tagline: {
      es: 'De Sala Colonia y Ribat al-Fath a sus 23 barrios y el Gran Teatro del Bouregreg · Atlas urbano activo',
      en: 'From Sala Colonia and Ribat al-Fath to its 23 neighborhoods & Bouregreg valley · Active urban atlas',
    },
    coverWorkId: 'torre-hassan',
  },
  {
    id: 'valencia',
    studyId: 'valencia',
    name: { es: 'Valencia', en: 'Valencia', fr: 'Valence', pt: 'Valência', de: 'Valencia', ar: 'بلنسية', zh: '瓦伦西亚' },
    localName: 'VALENTIA · 138 a.C.',
    country: { es: 'España', en: 'Spain' },
    span: { es: '138 a.C. – 2026', en: '138 BC – 2026' },
    tagline: {
      es: 'De Valentia romana y la Huerta histórica a la Lonja, el Ensanche, el Jardín del Turia y la Ciudad de las Artes · Atlas urbano + GIS activo',
      en: 'From Roman Valentia and the historic Huerta to the Silk Exchange, Eixample, Turia Garden & City of Arts · Active urban atlas + GIS',
    },
    coverWorkId: 'lonja-seda-valencia',
  },
  {
    id: 'barcelona',
    studyId: 'barcelona',
    name: { es: 'Barcelona', en: 'Barcelona', fr: 'Barcelone', pt: 'Barcelona', de: 'Barcelona', ar: 'برشلونة', zh: '巴塞罗那' },
    localName: 'BARCINO · 15 a.C.',
    country: { es: 'España', en: 'Spain' },
    span: { es: '15 a.C. – 2026', en: '15 BC – 2026' },
    tagline: {
      es: 'De Barcino romana y Ciutat Vella al Plan Cerdà, todo el legado de Gaudí, Mies van der Rohe y el distrito 22@ · Atlas urbano + GIS activo',
      en: 'From Roman Barcino and Ciutat Vella to Cerdà’s Eixample, Gaudí’s full oeuvre, Mies Pavilion & 22@ · Active urban atlas + GIS',
    },
    coverWorkId: 'sagrada-familia',
  },
  {
    id: 'roma',
    name: { es: 'Roma', en: 'Rome', fr: 'Rome', pt: 'Roma', de: 'Rom', ar: 'روما', zh: '罗马' },
    country: { es: 'Italia', en: 'Italy' },
    span: { es: '753 a.C. – XXI', en: '753 BC – 21st c.' },
    tagline: {
      es: 'Palimpsesto urbano del Foro, el Panteón, el Barroco y la ciudad moderna',
      en: 'Urban palimpsest of the Forum, Pantheon, Baroque Rome, and modern layers',
    },
    coverWorkId: 'panteon',
  },
  {
    id: 'atenas',
    name: { es: 'Atenas', en: 'Athens', fr: 'Athènes', pt: 'Atenas', de: 'Athen', ar: 'أثينا', zh: '雅典' },
    country: { es: 'Grecia', en: 'Greece' },
    span: { es: 'Siglo V a.C. – XXI', en: '5th c. BC – 21st c.' },
    tagline: {
      es: 'La Acrópolis, el Ágora clásica y la continuidad topográfica mediterránea',
      en: 'The Acropolis, classical Agora, and Mediterranean topographic continuity',
    },
    coverWorkId: 'partenon',
  },
  {
    id: 'marrakech',
    name: { es: 'Marrakech', en: 'Marrakech', fr: 'Marrakech', pt: 'Marraquexe', de: 'Marrakesch', ar: 'مراكش', zh: '马拉喀什' },
    localName: 'مراكش',
    country: { es: 'Marruecos', en: 'Morocco' },
    span: { es: '1062 – XXI', en: '1062 – 21st c.' },
    tagline: {
      es: 'Ciudad imperial almorávide, almohade y saadí al pie del Alto Atlas',
      en: 'Almoravid, Almohad, and Saadian imperial capital beneath the High Atlas',
    },
    coverWorkId: 'kutubiyya',
  },
  {
    id: 'fez',
    name: { es: 'Fez', en: 'Fez', fr: 'Fès', pt: 'Fez', de: 'Fès', ar: 'فاس', zh: '非斯' },
    localName: 'فاس',
    country: { es: 'Marruecos', en: 'Morocco' },
    span: { es: '789 – XXI', en: '789 – 21st c.' },
    tagline: {
      es: 'Medina idrisí, universidad de Al-Qarawiyyin y madrazas meriníes',
      en: 'Idrisid medina, Al-Qarawiyyin university, and Marinid madrasas',
    },
    coverWorkId: 'qarawiyyin',
  },
  {
    id: 'paris',
    name: { es: 'París', en: 'Paris', fr: 'Paris', pt: 'Paris', de: 'Paris', ar: 'باريس', zh: '巴黎' },
    country: { es: 'Francia', en: 'France' },
    span: { es: 'Siglo XII – XXI', en: '12th c. – 21st c.' },
    tagline: {
      es: 'De Notre-Dame y los trazados de Haussmann al Movimiento Moderno',
      en: 'From Notre-Dame and Haussmannian axes to the Modern Movement',
    },
    coverWorkId: 'notre-dame',
  },
  {
    id: 'estambul',
    name: { es: 'Estambul', en: 'Istanbul', fr: 'Istanbul', pt: 'Istambul', de: 'Istanbul', ar: 'إسطنبول', zh: '伊斯坦布尔' },
    country: { es: 'Turquía', en: 'Turkey' },
    span: { es: '330 – XXI', en: '330 – 21st c.' },
    tagline: {
      es: 'De Constantinopla bizantina y Santa Sofía al horizonte de Sinan',
      en: 'From Byzantine Constantinople and Hagia Sophia to Mimar Sinan’s skyline',
    },
    coverWorkId: 'santa-sofia',
  },
  {
    id: 'florencia',
    name: { es: 'Florencia', en: 'Florence', fr: 'Florence', pt: 'Florença', de: 'Florenz', ar: 'فلورنسا', zh: '佛罗伦萨' },
    country: { es: 'Italia', en: 'Italy' },
    span: { es: 'Siglo XIII – XXI', en: '13th c. – 21st c.' },
    tagline: {
      es: 'Laboratorio del Renacimiento: Brunelleschi, Alberti y la perspectiva urbana',
      en: 'Renaissance laboratory: Brunelleschi, Alberti, and civic perspective',
    },
    coverWorkId: 'santa-maria-fiore',
  },
  {
    id: 'volubilis',
    name: { es: 'Volubilis', en: 'Volubilis', fr: 'Volubilis', pt: 'Volubilis', de: 'Volubilis', ar: 'وليلي', zh: '瓦卢比利斯' },
    localName: 'وليلي · 217–218 d.C.',
    country: { es: 'Marruecos', en: 'Morocco' },
    span: { es: 's. III a. C. – 218 d. C.', en: '3rd c. BC – 218 AD' },
    tagline: {
      es: 'Ciudad arqueológica mauritana y romana · corte 218 d. C. · ancla Arco de Caracalla (34.07408, -5.55537)',
      en: 'Mauretanian & Roman archaeological city · 218 AD cut · Arch of Caracalla anchor (34.07408, -5.55537)',
    },
    coverWorkId: 'volubilis',
  },
];

const CITY_CAROUSEL = cityDirectory(ATLAS_ENTRIES);

export function CitiesScreen(props: CitiesProps) {
  const { settings, initialWork, reduced = false, suspended, onOpenRecord } = props;
  const { lang, theme } = settings;
  const dark = theme === 'dark';
  const es = lang === 'es';

  const requested = chapters.find((c) => c.works.some((w) => w.id === initialWork?.id));
  const [activeChapterId, setActiveChapterId] = useState<string | null>(requested?.study.id ?? null);
  const [indexOpen, setIndexOpen] = useState(!initialWork);
  const [carouselIdx, setCarouselIdx] = useState(() => Math.max(0,
    CITY_CAROUSEL.findIndex(city => city.id === requested?.study.id),
  ));
  const [stopId, setStopId] = useState<string>();
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [previewCity, setPreviewCity] = useState<AtlasEntry | null>(null);

  useEffect(() => {
    if (requested) setActiveChapterId(requested.study.id);
  }, [requested, initialWork?.id]);

  const activeChapter = chapters.find((c) => c.study.id === activeChapterId);

  const cityCounts = useMemo(() => {
    const map = new Map<string, WorkItem[]>();
    for (const c of ATLAS_ENTRIES) {
      map.set(c.id, worksForCity(c.id, WORKS));
    }
    return map;
  }, []);

  const orbitItems = useMemo<Exhibit[]>(
    () =>
      CITY_CAROUSEL.map((city, idx) => {
        const entry = city.atlas;
        const number = String(idx + 1).padStart(2, '0');
        if (!entry) {
          const { id, name, country, stops } = city;
          const era = stops.every(s => s.past) ? (es ? 'Pasado' : 'Past')
            : stops.some(s => s.past) ? (es ? 'Actual y pasado' : 'Present and past') : (es ? 'Actual' : 'Present');
          return {
            id, number, image: stops[0].image, title: t(name, lang),
            period: [t(country, lang), era].filter(Boolean).join(' · '),
            caption: stops.map(s => t(s.label, lang)).join('  /  '),
            badge: stops.length > 1 ? stops.length + (es ? ' visitas' : ' tours')
              : ['edinburgh', 'bolivia'].includes(id) ? '360°' : '3D',
          };
        }
        const cover = WORKS.find((w) => w.id === entry.coverWorkId) ?? WORKS[0];
        const count = cityCounts.get(entry.id)?.length ?? 0;
        const ready = Boolean(entry.studyId);
        return {
          id: entry.id,
          image: cover.image,
          number,
          period: `${t(entry.country, lang)} · ${t(entry.span, lang)}`,
          title: entry.localName ? `${t(entry.name, lang)} · ${entry.localName}` : t(entry.name, lang),
          caption: t(entry.tagline, lang),
          badge: ready
            ? L(lang, {
                es: `Atlas urbano activo · ${count} obras`,
                en: `Active urban atlas · ${count} works`,
                fr: `Atlas urbain actif · ${count} œuvres`,
                pt: `Atlas urbano ativo · ${count} obras`,
                de: `Aktiver Stadtatlas · ${count} Werke`,
                ar: `أطلس حضري نشط · ${count} معلماً`,
                zh: `已上线城市图谱 · ${count} 项作品`,
              })
            : L(lang, {
                es: `Próximamente · ${count} obras en catálogo`,
                en: `Coming soon · ${count} works in catalog`,
                fr: `Bientôt · ${count} œuvres au catalogue`,
                pt: `Brevemente · ${count} obras no catálogo`,
                de: `Demnächst · ${count} Werke im Katalog`,
                ar: `قريبًا · ${count} معلماً في الأرشيف`,
                zh: `筹备中 · 收录 ${count} 项作品`,
              }),
        };
      }),
    [cityCounts, lang, es],
  );

  const selectedEntry = CITY_CAROUSEL[carouselIdx] ?? CITY_CAROUSEL[0];
  const pauseAuto = indexOpen || Boolean(activeChapter) || suspended || reduced || paused || hover || Boolean(previewCity);
  const interactionStopped = Boolean(activeChapter) || suspended || Boolean(previewCity);

  useAdvance(!pauseAuto && CITY_CAROUSEL.length > 1, selectedEntry.id, 6500, () => {
    setCarouselIdx((i) => (i + 1) % CITY_CAROUSEL.length);
  });

  if (activeChapter) {
    return (
      <CityChapter
        key={activeChapter.study.id + (initialWork?.id ?? '')}
        {...props}
        {...activeChapter}
        onBackToCarousel={() => {
          setCarouselIdx(CITY_CAROUSEL.findIndex(city => city.id === activeChapter.study.id));
          setActiveChapterId(null);
        }}
        changeCity={(id) => {
          const match = chapters.find((c) => c.study.id === id);
          if (match) setActiveChapterId(match.study.id);
        }}
      />
    );
  }

  const handleOpenCity = () => {
    const { atlas } = selectedEntry;
    if (atlas?.studyId) setActiveChapterId(atlas.studyId);
    else if (atlas) setPreviewCity(atlas);
    else setIndexOpen(true);
  };

  const previewWorks = previewCity ? cityCounts.get(previewCity.id) ?? [] : [];

  return (
    <main
      className={`hq-cities-orbit ${dark ? 'is-dark' : 'is-light'}`}
      dir={isRtlLanguage(lang) ? 'rtl' : 'ltr'}
      data-harq-cities-orbit
    >
      <div className="hq-co-bar">
        <div className="hq-co-heading">
          <span className="hq-co-kicker">
            {L(lang, {
              es: 'ATLAS URBANO EVOLUTIVO · HARQ',
              en: 'EVOLUTIONARY URBAN ATLAS · HARQ',
              fr: 'ATLAS URBAIN ÉVOLUTIF · HARQ',
              pt: 'ATLAS URBANO EVOLUTIVO · HARQ',
              de: 'HISTORISCHER STADTATLAS · HARQ',
              ar: 'الأطلس الحضري التطوري · HARQ',
              zh: 'HARQ 城市演变图谱',
            })}
          </span>
          <h1 className="hq-display">
            {L(lang, {
              es: 'Ciudades',
              en: 'Cities',
              fr: 'Villes Historiques',
              pt: 'Cidades Históricas',
              de: 'Historische Städte',
              ar: 'المدن التاريخية',
              zh: '历史名城',
            })}
          </h1>
        </div>
        <div className="visit-switch" data-city-mode>
          <button aria-pressed={indexOpen} onClick={() => setIndexOpen(true)}>
            <List size={16}/>{L(lang, { es: 'Índice', en: 'Index', fr: 'Index', pt: 'Índice', de: 'Index', ar: 'الفهرس', zh: '目录' })}
          </button>
          <button aria-pressed={!indexOpen} onClick={() => { setIndexOpen(false); setHover(false); }}>
            <Orbit size={16}/>{L(lang, { es: 'Órbita', en: 'Orbit', fr: 'Orbite', pt: 'Órbita', de: 'Orbit', ar: 'المدار', zh: '轨道' })}
          </button>
        </div>
      </div>
      {indexOpen ? <VisitGallery
        lang={lang} suspended={suspended} onStudy={props.onStudy} onMap={props.onMap} onRhodes={props.onRhodes}
        cities={CITY_CAROUSEL} items={orbitItems} current={carouselIdx} stopId={stopId}
        onSelect={(index, id) => { setCarouselIdx(index); setStopId(id); }}
        onOpenAtlas={handleOpenCity}
      /> :
      <div className="hq-co-stage">
        <ArchiveOrbit
          lang={lang}
          mode="works"
          items={orbitItems}
          current={carouselIdx}
          stopped={interactionStopped}
          paused={paused}
          reduced={reduced}
          actionLabel={
            !selectedEntry.atlas ? L(lang, {
                es: 'Ver visitas', en: 'View tours', fr: 'Voir les visites', pt: 'Ver visitas',
                de: 'Touren ansehen', ar: 'عرض الجولات', zh: '查看导览',
              }) : selectedEntry.atlas.studyId
              ? L(lang, {
                  es: `Explorar ${t(selectedEntry.name, lang)}`,
                  en: `Explore ${t(selectedEntry.name, lang)}`,
                  fr: `Explorer ${t(selectedEntry.name, lang)}`,
                  pt: `Explorar ${t(selectedEntry.name, lang)}`,
                  de: `${t(selectedEntry.name, lang)} erkunden`,
                  ar: `استكشاف ${t(selectedEntry.name, lang)}`,
                  zh: `探索${t(selectedEntry.name, lang)}`,
                })
              : L(lang, {
                  es: 'Ver obras de la ciudad',
                  en: 'View city works',
                  fr: 'Voir les œuvres',
                  pt: 'Ver obras da cidade',
                  de: 'Werke ansehen',
                  ar: 'عرض معالم المدينة',
                  zh: '查看城市作品',
                })
          }
          onSelect={(i) => setCarouselIdx(i)}
          onOpen={handleOpenCity}
          onStudio={handleOpenCity}
          onPause={() => setPaused((p) => !p)}
          onHover={setHover}
          onInteract={() => setPaused(true)}
        />
      </div>}
      {/* Frosted Drawer for Upcoming Cities (opens catalog works cleanly while urban atlas is being prepared) */}
      {previewCity && (
        <div className="hq-co-modal-backdrop" onClick={() => setPreviewCity(null)}>
          <div className="hq-co-modal" onClick={(e) => e.stopPropagation()}>
            <header>
              <div>
                <span className="hq-co-kicker">
                  {L(lang, {
                    es: 'ATLAS URBANO EN PREPARACIÓN',
                    en: 'URBAN ATLAS COMING SOON',
                    fr: 'ATLAS URBAIN EN PRÉPARATION',
                    pt: 'ATLAS URBANO EM PREPARAÇÃO',
                    de: 'STADTATLAS IN VORBEREITUNG',
                    ar: 'أطلس حضري قيد الإعداد',
                    zh: '城市图谱筹备中',
                  })}
                </span>
                <h2 className="hq-display">
                  {t(previewCity.name, lang)} · {t(previewCity.country, lang)}
                </h2>
              </div>
              <button type="button" onClick={() => setPreviewCity(null)} aria-label="Close">
                <X size={18} />
              </button>
            </header>
            <p className="hq-co-modal-desc">{t(previewCity.tagline, lang)}</p>
            <div className="hq-co-modal-list">
              {previewWorks.map((w, i) => (
                <button key={w.id} type="button" onClick={() => onOpenRecord(w)}>
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  <img src={w.image} alt="" />
                  <div>
                    <strong>{t(w.title, lang)}</strong>
                    <small>{t(w.dateLabel, lang)}</small>
                  </div>
                  <ArrowUpRight size={14} />
                </button>
              ))}
              {previewWorks.length === 0 && (
                <p className="hq-co-empty">{es ? 'Próxima incorporación al archivo urbano.' : 'Upcoming addition to the urban archive.'}</p>
              )}
              {(() => {
                const layered = CITY_LAYERS_V4[previewCity.id];
                if (!layered) return null;
                return (
                  <div
                    data-city-layers-v4={previewCity.id}
                    style={{
                      marginTop: 12,
                      padding: 12,
                      borderRadius: 12,
                      border: '1px solid rgba(228,197,135,0.34)',
                      background: 'rgba(12,16,24,0.65)',
                      fontSize: 11.5,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div>
                      <strong style={{ color: '#e4c587' }}>
                        {es ? 'Capas urbanas' : 'Urban layers'} · {layered.corteReferencia}
                      </strong>
                      {layered.anclaNota && <small style={{ display: 'block', opacity: 0.78 }}>{layered.anclaNota}</small>}
                      {layered.paqueteExternoNota && <small style={{ display: 'block', opacity: 0.68, marginTop: 4 }}>{layered.paqueteExternoNota}</small>}
                    </div>
                    {layered.capas.map((capa) => (
                      <div key={capa.id} style={{ borderLeft: '2px solid rgba(228,197,135,0.5)', paddingLeft: 10 }}>
                        <strong>{capa.titulo} ({capa.fechas})</strong>
                        <p style={{ margin: '3px 0', opacity: 0.82 }}>{capa.descripcion}</p>
                        <ul style={{ margin: '4px 0 0', paddingLeft: 16, opacity: 0.85 }}>
                          {capa.elementos.map((el, idx) => (
                            <li key={idx}>
                              {el.nombre} — <em>{el.certeza}</em> ·{' '}
                              {el.coordenadas
                                ? `${el.coordenadas[0].toFixed(5)}, ${el.coordenadas[1].toFixed(5)}`
                                : 'coordenadas: null'}
                              {el.nota ? ` (${el.nota})` : ''}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function CityChapter({
  settings,
  initialWork,
  onOpenRecord,
  suspended,
  study,
  works,
  changeCity,
  onBackToCarousel,
}: CitiesProps & {
  study: CityStudy;
  works: WorkItem[];
  changeCity: (id: string) => void;
  onBackToCarousel: () => void;
}) {
  const { lang, theme } = settings;
  const dark = theme === 'dark';
  const es = lang === 'es';
  const periods = study.periods;
  const last = periods.length - 1;
  const [index, setIndex] = useState(last);
  const [playing, setPlaying] = useState(false);
  const initial = works.find((work) => work.id === initialWork?.id);
  const initialRow = useRef<HTMLButtonElement>(null);
  const [selected, setSelected] = useState(initial);
  const [hovered, setHovered] = useState<string>();
  const [comparing, setComparing] = useState(false);
  const [asideTab, setAsideTab] = useState<'districts' | 'works' | 'plans'>('districts');
  const [selectedDistrict, setSelectedDistrict] = useState<CityDistrict | null>(null);
  const [zoomPlan, setZoomPlan] = useState<CityHistoricalPlan | null>(null);
  const plans = study.historicalPlans ?? [];
  const dialog = useRef<HTMLDialogElement>(null);
  const steps=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(suspended)return;
    const strip=steps.current;
    const active=strip?.querySelector<HTMLElement>('[aria-pressed=true]');
    if(!strip||!active)return;
    const reveal=()=>{
      if(strip.scrollWidth>strip.clientWidth){
        const x=active.getBoundingClientRect().left-strip.getBoundingClientRect().left;
        strip.scrollTo({left:strip.scrollLeft+x+(active.offsetWidth-strip.clientWidth)/2,behavior:settings.reduceMotion?'instant':'smooth'});
      }
    };
    const observer=new ResizeObserver(reveal);
    observer.observe(strip);
    return ()=>observer.disconnect();
  },[index,suspended,settings.reduceMotion]);
  const period = periods[index];
  const visible = works.filter((w) => w.yearSort <= period.until);
  const visibleDistricts = study.districts.filter((d) => d.from <= index);
  const cover = works.find((w) => w.id === period.cover) ?? visible[0];
  const active = hovered ?? selected?.id;

  React.useLayoutEffect(() => {
    initialRow.current?.scrollIntoView({ block: 'nearest' });
  }, [initial]);

  function choose(i: number) {
    setIndex(i);
    setPlaying(false);
    setSelected(undefined);
    setHovered(undefined);
  }
  function inspect(work: WorkItem) {
    setSelected(work);
    setPlaying(false);
    setHovered(undefined);
    onOpenRecord(work);
  }

  useEffect(() => {
    if (!playing || suspended) return;
    const id = window.setTimeout(() => {
      if (index >= last) setPlaying(false);
      else setIndex(index + 1);
    }, 8500);
    return () => window.clearTimeout(id);
  }, [index, last, playing, suspended]);

  return (
    <main className="cities" data-harq-city-atlas={study.id}>
      <section className="city-aside">
        <div className="city-story" key={index}>
          <div className="city-cover">
            {cover && <img src={cover.image} alt={t(cover.title, lang)} />}
            {cover && <div className="city-cover-credit"><PhotoCredit workId={cover.id} src={cover.image}/></div>}
            <button type="button" className="hq-co-back-btn" onClick={onBackToCarousel}>
              <ArrowLeft size={14} />
              <span>{es ? 'Ciudades' : 'Cities'}</span>
            </button>
            <div className="city-cover-text">
              <div className="city-caption">
                <MapPinned size={14} />
                {cover && t(cover.country, lang)} · {es ? 'Atlas urbano' : 'Urban atlas'}
              </div>
              <div className="city-name">
                {chapters.length === 1 ? (
                  <h1>{study.name}</h1>
                ) : (
                  <select aria-label={es ? 'Ciudad' : 'City'} value={study.id} onChange={(e) => changeCity(e.target.value)}>
                    {chapters.map(({ study: c }) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                )}
                <span lang="ar">{study.localName}</span>
              </div>
            </div>
          </div>
          <div className="city-intro" aria-live="polite">
            <div className="city-caption">
              {String(index + 1).padStart(2, '0')} / {String(periods.length).padStart(2, '0')} <i /> {t(period.date, lang)}
            </div>
            <h2>{t(period.title, lang)}</h2>
            <p>{t(period.story, lang)}</p>
            <button
              className="city-note"
              onClick={() => {
                setPlaying(false);
                dialog.current?.showModal();
              }}
            >
              <BookOpen size={16} />
              <span>{t(period.fact, lang)}</span>
              <ArrowUpRight size={13} />
            </button>
          </div>
          <div className="city-register">
            <div className="city-aside-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={asideTab === 'districts'}
                onClick={() => setAsideTab('districts')}
              >
                <span>{L(lang, { es: 'Barrios', en: 'Neighborhoods', fr: 'Quartiers', pt: 'Bairros', de: 'Stadtviertel', ar: 'الأحياء', zh: '街区' })}</span>
                <b>{visibleDistricts.length}</b>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={asideTab === 'works'}
                onClick={() => setAsideTab('works')}
              >
                <span>{L(lang, { es: 'Obras', en: 'Works', fr: 'Œuvres', pt: 'Obras', de: 'Werke', ar: 'المعالم', zh: '建筑' })}</span>
                <b>{visible.length}</b>
              </button>
              {plans.length > 0 && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={asideTab === 'plans'}
                  onClick={() => setAsideTab('plans')}
                >
                  <span>{L(lang, { es: 'Planos', en: 'Plans', fr: 'Plans', pt: 'Plantas', de: 'Pläne', ar: 'المخططات', zh: '历史地图' })}</span>
                  <b>{plans.length}</b>
                </button>
              )}
            </div>

            {asideTab === 'plans' ? (
              <div className="city-plans-list">
                {plans.map((pl) => (
                  <button
                    key={pl.id}
                    type="button"
                    className="city-plan-card"
                    onClick={() => setZoomPlan(pl)}
                  >
                    <img src={pl.src} alt={t(pl.title, lang)} loading="lazy" />
                    <div className="city-plan-copy">
                      <span className="city-plan-year">{pl.year}</span>
                      <strong>{t(pl.title, lang)}</strong>
                      <small>{pl.credit}</small>
                    </div>
                  </button>
                ))}
              </div>
            ) : asideTab === 'districts' ? (
              <div className="city-district-list">
                {visibleDistricts.map((dist) => {
                  const isNew = dist.from === index;
                  const isSel = selectedDistrict?.id === dist.id;
                  return (
                    <button
                      key={dist.id}
                      type="button"
                      className={`city-district-row${isSel ? ' is-over' : ''}`}
                      onClick={() => setSelectedDistrict(dist)}
                    >
                      <span className="cdr-swatch" style={{ background: dist.color }} />
                      <span className="cdr-body">
                        <strong>
                          {dist.name} <em lang="ar">{dist.arabicName}</em>
                        </strong>
                        <small>
                          {t(dist.eraTag, lang)} · {t(dist.character, lang)}
                        </small>
                      </span>
                      {isNew && <span className="cdr-badge">{es ? 'Nuevo' : 'New'}</span>}
                      <ChevronRight size={14} />
                    </button>
                  );
                })}
              </div>
            ) : (
              <>
                {visible.map((work, i) => (
                  <button
                    key={work.id}
                    ref={initial === work ? initialRow : undefined}
                    onClick={() => inspect(work)}
                    className={active === work.id ? 'is-over' : ''}
                    onMouseEnter={() => setHovered(work.id)}
                    onMouseLeave={() => setHovered(undefined)}
                    onFocus={() => setHovered(work.id)}
                    onBlur={() => setHovered(undefined)}
                  >
                    <span className="city-index">{String(i + 1).padStart(2, '0')}</span>
                    <img src={work.image} alt="" loading="lazy" />
                    <span>
                      <strong>{t(work.title, lang)}</strong>
                      <small>
                        {t(work.dateLabel, lang)}
                        {work.valenciaCapa ? ` · ${es ? VALENCIA_CAPA_LABELS[work.valenciaCapa].es : VALENCIA_CAPA_LABELS[work.valenciaCapa].en}` : ''}
                      </small>
                    </span>
                    <ChevronRight size={14} />
                  </button>
                ))}
                {study.id === 'valencia' && (
                  <details
                    data-valencia-v4-layers
                    style={{
                      marginTop: 10,
                      padding: '8px 10px',
                      border: '1px solid rgba(228,197,135,0.28)',
                      borderRadius: 10,
                      background: 'rgba(12,16,23,0.45)',
                      fontSize: 11,
                    }}
                  >
                    <summary style={{ cursor: 'pointer', fontWeight: 600, color: '#e4c587' }}>
                      {es
                        ? `Capas v4 sin foto libre / no construidos (${VALENCIA_PENDING_LAYER_ITEMS.length + VALENCIA_UNBUILT_CAC.length})`
                        : `v4 layers without free photo / unbuilt (${VALENCIA_PENDING_LAYER_ITEMS.length + VALENCIA_UNBUILT_CAC.length})`}
                    </summary>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                      {VALENCIA_PENDING_LAYER_ITEMS.map((item) => (
                        <div
                          key={item.id}
                          style={{
                            borderLeft: `2px solid ${VALENCIA_CAPA_LABELS[item.capa].color}`,
                            paddingLeft: 8,
                            lineHeight: 1.35,
                          }}
                        >
                          <strong style={{ display: 'block' }}>
                            {item.nombre}{' '}
                            <span style={{ color: VALENCIA_CAPA_LABELS[item.capa].color, fontSize: 9.5 }}>
                              [{VALENCIA_CAPA_LABELS[item.capa].es}]
                            </span>
                          </strong>
                          <small style={{ display: 'block', opacity: 0.72 }}>
                            {item.coordenadas
                              ? `OSM ${item.coordenadas.lat.toFixed(4)}, ${item.coordenadas.lon.toFixed(4)}`
                              : `coordenadas: null${item.notaCoordenadas ? ` (${item.notaCoordenadas})` : ''}`}
                          </small>
                          <small style={{ display: 'block', opacity: 0.75 }}>{item.nota}</small>
                          {item.restauracion[0] && (
                            <a
                              href={item.restauracion[0].url}
                              target="_blank"
                              rel="noreferrer"
                              style={{ color: '#e4c587', textDecoration: 'underline', fontSize: 10 }}
                            >
                              {item.restauracion[0].cita}
                            </a>
                          )}
                        </div>
                      ))}
                      {VALENCIA_UNBUILT_CAC.map((u) => (
                        <div
                          key={u.id}
                          style={{
                            borderLeft: `2px solid ${VALENCIA_CAPA_LABELS['no-construido'].color}`,
                            paddingLeft: 8,
                            lineHeight: 1.35,
                          }}
                        >
                          <strong style={{ display: 'block' }}>
                            {u.nombre}{' '}
                            <span style={{ color: VALENCIA_CAPA_LABELS['no-construido'].color, fontSize: 9.5 }}>
                              [No construido]
                            </span>
                          </strong>
                          <small style={{ display: 'block', opacity: 0.72 }}>
                            {u.autor} · {u.dimensiones} · coordenadas: null
                          </small>
                        </div>
                      ))}
                    </div>
                  </details>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      <CityMap
        study={study}
        index={index}
        visible={visible}
        lang={lang}
        dark={dark}
        initialWork={initial}
        active={active}
        selectedDistrict={selectedDistrict}
        onSelectDistrict={setSelectedDistrict}
        inspect={inspect}
        onHover={setHovered}
        comparing={comparing}
        onCompare={() => {
          setPlaying(false);
          setSelected(undefined);
          setComparing((val) => !val);
        }}
      />

      <section className="city-time" aria-label={es ? 'Evolución urbana' : 'Urban evolution'}>
        <button
          className="city-play"
          aria-label={playing ? (es ? 'Pausar' : 'Pause') : es ? 'Reproducir evolución' : 'Play evolution'}
          onClick={() => {
            if (playing) {
              setPlaying(false);
              return;
            }
            choose(index === last ? 0 : index);
            setComparing(false);
            setPlaying(true);
          }}
        >
          {playing ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
        </button>
        <div ref={steps} className="city-steps">
          {periods.map((p, i) => (
            <button
              key={`${p.short.es}-${i}`}
              onClick={() => choose(i)}
              aria-pressed={i === index}
              className={i < index ? 'passed' : ''}
            >
              <span>{t(p.date, lang)}</span>
              <i />
              <strong>{t(p.short, lang)}</strong>
              {playing && !suspended && i === index && <div className="city-elapsed" />}
            </button>
          ))}
        </div>
        <button
          className="city-refs"
          onClick={() => {
            setPlaying(false);
            dialog.current?.showModal();
          }}
        >
          <CircleHelp size={17} />
          {es ? 'Guía' : 'Guide'}
        </button>
      </section>

      <dialog
        className="city-biblio"
        ref={dialog}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
      >
        <div>
          <header>
            <h2>{es ? 'Cómo leer el mapa' : 'Reading the map'}</h2>
            <button onClick={() => dialog.current?.close()} aria-label={es ? 'Cerrar' : 'Close'}>
              <X size={19} />
            </button>
          </header>
          <p>
            {es
              ? 'La costa y el viario son actuales. Las manchas de color señalan ámbitos de desarrollo y los trazos siguen recorridos aproximados. No representan límites legales, superficies medidas ni la ocupación exacta de cada fecha.'
              : 'The coast and streets are modern. Colours show areas of development and lines indicate approximate routes. They cannot establish legal boundaries, measured areas or exact settlement at any date.'}
          </p>
          <p>
            {es
              ? 'Los números identifican obras acumuladas hasta el final de cada etapa, aunque solo se conserven restos. El extremo de cada línea señala la posición. Arrastra para recorrer el mapa y usa la rueda o los botones para acercarte.'
              : 'Numbers identify works built by the end of each period, including ruins. The end of each leader marks the location. Drag to pan and use the wheel or buttons to zoom.'}
          </p>
          <MapCredit />
        </div>
      </dialog>

      {zoomPlan && (
        <div className="city-plan-lightbox" onClick={() => setZoomPlan(null)}>
          <div className="city-plan-modal" onClick={(e) => e.stopPropagation()}>
            <header>
              <div>
                <span className="city-plan-year">{zoomPlan.year}</span>
                <h3>{t(zoomPlan.title, lang)}</h3>
                <small>{zoomPlan.credit}</small>
              </div>
              <button type="button" onClick={() => setZoomPlan(null)} aria-label={es ? 'Cerrar' : 'Close'}>
                <X size={18} />
              </button>
            </header>
            <div className="city-plan-canvas">
              <img src={zoomPlan.src} alt={t(zoomPlan.title, lang)} />
            </div>
            <p>{t(zoomPlan.caption, lang)}</p>
          </div>
        </div>
      )}
    </main>
  );
}
