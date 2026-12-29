import {studySites} from '@/data/visits';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Compass, MapPin, MapPinned, Orbit, Search } from 'lucide-react';
import type { Language } from '@/types/harq';
import type { CityEntry, VisitStop } from '@/data/cityVisits';
import type { Exhibit } from '@/components/ui/ArchiveOrbit';
import { L, t } from '@/data/translations';
import { normCityName } from '@/data/cityWorks';
import { VisitStage } from '@/components/ui/VisitStage';
import { AtlasAccess } from '@/components/ui/AtlasAccess';
import { PhotoCredit } from '@/components/ui/PhotoCredit';

interface Props {
  onStudy:(id:string)=>void;
  lang: Language;
  onMap: (id: string, past: boolean) => void;
  onRhodes: () => void;
  suspended: boolean;
  cities: CityEntry[];
  items: Exhibit[];
  current: number;
  stopId?: string;
  onSelect: (index: number, stopId?: string) => void;
  onOpenAtlas: () => void;
}

type Filter = 'all' | 'modern' | 'past';

export function VisitGallery({ lang, onStudy, onMap, onRhodes, suspended, cities, items, current, stopId, onSelect, onOpenAtlas }: Props) {
  const es = lang === 'es';
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [inside, enter] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const search = L(lang, {
    es: 'Ciudad o visita', en: 'City or tour', fr: 'Ville ou visite', pt: 'Cidade ou visita',
    de: 'Stadt oder Tour', ar: 'مدينة أو جولة', zh: '城市或导览',
  });
  const filters = {
    all: L(lang, { es: 'Todas', en: 'All', fr: 'Toutes', pt: 'Todas', de: 'Alle', ar: 'الكل', zh: '全部' }),
    modern: L(lang, { es: 'Actual', en: 'Present', fr: 'Présent', pt: 'Atual', de: 'Heute', ar: 'الحاضر', zh: '现代' }),
    past: L(lang, { es: 'Pasado', en: 'Past', fr: 'Passé', pt: 'Passado', de: 'Früher', ar: 'الماضي', zh: '古代' }),
  };

  function optionsFor(scope: Filter, input: string) {
    const term = normCityName(input);
    return cities.flatMap((city, index) => {
      const stops = city.stops.filter(s => scope === 'all' || s.past === (scope === 'past'));
      if (scope !== 'all' && !stops.length) return [];
      const names = [city.name.es, city.name.en, t(city.name, lang), city.atlas?.localName, t(city.country, lang)];
      const target = term ? stops.find(s =>
        normCityName([s.id, s.label.es, s.label.en, s.scene?.name.en, s.scene?.name.es].join(' ')).includes(term)
      ) : undefined;
      if (!target && !normCityName(names.join(' ')).includes(term)) return [];
      return [{ city, index, stops, target }];
    });
  }

  const options = optionsFor(filter, query);
  const city = cities[current];
  const item = items[current];
  const chosen = options.find(row => row.index === current);
  const stops = chosen?.stops ?? [];
  const stop = stops.find(s => s.id === stopId) ?? stops[0];
  const scene = stop?.scene;
  const cover = stop?.image ?? item.image;
  const name = t(city.name, lang);

  function narrow(scope: Filter, input: string) {
    setFilter(scope);
    setQuery(input);
    const results = optionsFor(scope, input);
    const row = results.find(option => option.index === current) ?? results[0];
    if (row) onSelect(row.index, row.target?.id ?? row.stops.find(s => s.id === stopId)?.id ?? row.stops[0]?.id);
  }

  useEffect(() => {
    const strip = list.current;
    if (!strip) return;
    const reveal = () => strip.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const watch = new ResizeObserver(reveal);
    watch.observe(strip);
    return () => watch.disconnect();
  }, [current, query, filter]);

  function description(s: VisitStop) {
    if (s.id === 'manhattan') return es ? 'Explora Perry Street a pie, en bicicleta o desde el aire.' : 'Explore Perry Street on foot, by bike or from the air.';
    if (s.scene) return t(s.scene.honestNote, lang);
    if (s.id === 'rodas') return es ? 'Del puerto a la acrópolis. Recorrido por la reconstrucción helenística.' : 'Walk from the harbour to the acropolis in a Hellenistic reconstruction.';
    return es ? 'Gran Pirámide de Guiza. Examina el modelo en sección y por piezas.' : 'Study the Great Pyramid by section and in exploded view.';
  }

  const atlasLabel = city.atlas?.studyId
    ? L(lang, { es: 'Abrir atlas', en: 'Open atlas', fr: 'Ouvrir l’atlas', pt: 'Abrir atlas', de: 'Atlas öffnen', ar: 'فتح الأطلس', zh: '打开地图集' })
    : L(lang, { es: 'Ver obras', en: 'View works', fr: 'Voir les œuvres', pt: 'Ver obras', de: 'Werke ansehen', ar: 'عرض المعالم', zh: '查看作品' });

  const activeOptPos = Math.max(0, options.findIndex(o => o.index === current));
  const stepOption = (delta: number) => {
    if (!options.length) return;
    const nextPos = (activeOptPos + delta + options.length) % options.length;
    const row = options[nextPos];
    if (row) onSelect(row.index, row.target?.id ?? row.stops[0]?.id);
  };
  const selectOptionPos = (pos: number) => {
    const row = options[pos];
    if (row) onSelect(row.index, row.target?.id ?? row.stops[0]?.id);
  };
  const meterProgress = options.length > 1 ? Math.round((activeOptPos / (options.length - 1)) * 100) : 100;
  const knobAngle = activeOptPos * 32;

  return <section className="visit-gallery nm-cities-deck" data-visit-gallery>
    <aside className="nm-city-wing">
      <h2 className="nm-city-wing-title">
        {L(lang, { es: 'Ciudades', en: 'Cities', fr: 'Villes', pt: 'Cidades', de: 'Städte', ar: 'المدن', zh: '城市' })}
      </h2>
      <label className="visit-search">
        <Search size={16}/>
        <input type="search" aria-label={search} placeholder={search} value={query} onChange={e => narrow(filter, e.target.value)}/>
        <output>{options.length}</output>
      </label>
      <div className="visit-switch">
        {(Object.keys(filters) as Filter[]).map(key =>
          <button key={key} aria-pressed={key === filter} data-city-filter={key} onClick={() => narrow(key, query)}>
            {filters[key]}
          </button>)}
      </div>
      <div className="nm-city-instrument-bay">
        <button
          type="button"
          className="nm-knob is-sm"
          style={{ transform: `rotate(${-knobAngle}deg)` }}
          aria-label={es ? 'Ciudad anterior' : 'Previous city'}
          onClick={() => stepOption(-1)}
        />
        <button
          type="button"
          className="nm-knob is-sm"
          style={{ transform: `rotate(${knobAngle}deg)` }}
          aria-label={es ? 'Ciudad siguiente' : 'Next city'}
          onClick={() => stepOption(1)}
        />
        <div className="nm-city-meters" aria-hidden="true">
          <span className="nm-city-meter-col"><i style={{ height: `${Math.max(22, meterProgress)}%` }} /></span>
          <span className="nm-city-meter-col"><i style={{ height: `${Math.max(30, Math.round((options.length / Math.max(1, cities.length)) * 100))}%` }} /></span>
          <span className="nm-city-meter-col"><i style={{ height: `${Math.max(25, 100 - Math.round(meterProgress * 0.55))}%` }} /></span>
        </div>
        <button
          type="button"
          className="nm-knob is-lg"
          style={{ transform: `rotate(${knobAngle * 1.4}deg)` }}
          aria-label={es ? 'Siguiente ciudad' : 'Next city'}
          title={es ? 'Girar · Siguiente ciudad' : 'Turn · Next city'}
          onClick={() => stepOption(1)}
        />
      </div>
    </aside>
    {!chosen ? <div className="visit-empty" role="status">
      <p>{es ? 'No se encontraron ciudades.' : 'No cities found.'}</p>
      <button onClick={() => narrow('all', '')}>{es ? 'Ver todas' : 'Show all'}</button>
    </div> : <article className="nm-city-monitor">
      <div className="nm-city-screen-well">
        <img className="visit-photo" key={cover} alt="" src={cover}/>
        <div className="visit-caption nm-city-cutout">
          <small><Compass size={14}/> {stop ? [t(city.country, lang), t(stop.label, lang)].filter(Boolean).join(' · ') : item.period}
            {scene && '  /  ' + scene.lat.toFixed(4) + '°, ' + scene.lng.toFixed(4) + '°'}</small>
          <h2>{name}</h2>
          {stops.length > 1 && <div className="visit-stops">
            {stops.map(s => <button key={s.id} data-stop={s.id} aria-pressed={s === stop} onClick={() => onSelect(current, s.id)}>
              {t(s.label, lang)}
            </button>)}
          </div>}
          <p>{stop ? description(stop) : item.caption}</p>
          <div className="visit-actions">
            {city.atlas && <button data-open-city={city.id} onClick={onOpenAtlas}><MapPinned size={16}/>{atlasLabel}</button>}
            {stop && <>
              {stop.id === 'guiza' ? <AtlasAccess lang={lang} workId="piramide-guiza" compact/> :
                <button data-start-visit={stop.id} onClick={() => stop.id === 'rodas' ? onRhodes() : enter(true)}>
                  <Orbit size={16}/>{['edinburgh','bolivia'].includes(stop.id) ? (es ? 'Visita 360°' : '360° tour') : es ? 'Explorar 3D' : 'Explore 3D'}
                </button>}
              {studySites.some(study=>study.id===stop.id)&&
                <button data-study={stop.id} onClick={()=>onStudy(stop.id)}><Compass size={15}/> Atelier 3D</button>}
              <button data-map-visit={stop.id} onClick={() => onMap(stop.id, stop.past)}>
                <MapPin size={15}/>{es ? 'Ver en el globo' : 'Locate on globe'}
              </button>
            </>}
          </div>
          {city.atlas && !stop && <PhotoCredit workId={city.atlas.coverWorkId} src={item.image}/>}
        </div>
      </div>
    </article>}
    <div className="nm-city-carousel-deck">
      <div
        ref={list}
        className="visit-list nm-city-strip"
        onWheel={(e) => {
          const el = list.current;
          if (!el || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
          el.scrollLeft += e.deltaY;
        }}
      >
        {options.map(({ city: entry, index, stops: variants, target }, pos) => {
          const first = variants[0];
          const thumbnail = index === current ? cover : target?.image ?? first?.image ?? items[index].image;
          return <button key={entry.id} aria-pressed={index === current} data-place={first?.id ?? entry.id}
            onClick={() => onSelect(index, target?.id ?? first?.id)}>
            <img alt="" loading={pos < 12 ? 'eager' : 'lazy'} decoding="async" src={thumbnail}/>
            <span>
              <b>{t(entry.name, lang)}</b>
              <small>{variants.length > 1 ? variants.length + (es ? ' visitas' : ' tours')
                : first ? t(first.label, lang) : t(entry.country, lang) + ' · ' + (entry.atlas?.studyId ? 'Atlas' : es ? 'Obras' : 'Works')}</small>
            </span>
            <ArrowUpRight size={17}/>
          </button>;
        })}
      </div>
      <div className="nm-deck-controls">
        <button
          type="button"
          className="nm-knob is-sm"
          style={{ transform: `rotate(${-knobAngle}deg)` }}
          aria-label={es ? 'Ciudad anterior' : 'Previous city'}
          onClick={() => stepOption(-1)}
        />
        <div className="nm-rocker">
          <button type="button" aria-label={es ? 'Anterior' : 'Previous'} onClick={() => stepOption(-1)}><ChevronLeft size={15} /></button>
          <button type="button" aria-label={es ? 'Siguiente' : 'Next'} onClick={() => stepOption(1)}><ChevronRight size={15} /></button>
        </div>
        <input
          type="range"
          className="nm-deck-fader"
          min={0}
          max={Math.max(0, options.length - 1)}
          value={activeOptPos}
          disabled={options.length < 2}
          aria-label={es ? 'Seleccionar ciudad' : 'Select city'}
          style={{ '--progress': `${meterProgress}%` } as React.CSSProperties}
          onChange={(e) => selectOptionPos(Number(e.target.value))}
        />
        <div className="nm-counter-pill" aria-live="polite">
          {String(activeOptPos + 1).padStart(2, '0')} <span>/</span> {String(Math.max(1, options.length)).padStart(2, '0')}
        </div>
        <div className="nm-deck-nav-label">
          <span>{es ? 'ANTERIOR' : 'PREVIOUS'}</span>
          <div className="nm-rocker">
            <button type="button" aria-label={es ? 'Anterior' : 'Previous'} onClick={() => stepOption(-1)}><ChevronLeft size={14} /></button>
            <button type="button" aria-label={es ? 'Siguiente' : 'Next'} onClick={() => stepOption(1)}><ChevronRight size={14} /></button>
          </div>
          <span>{es ? 'SIGUIENTE' : 'NEXT'}</span>
        </div>
        <button
          type="button"
          className="nm-knob is-sm"
          style={{ transform: `rotate(${knobAngle}deg)` }}
          aria-label={es ? 'Siguiente ciudad' : 'Next city'}
          onClick={() => stepOption(1)}
        />
        <button
          type="button"
          className="nm-knob is-sm"
          style={{ transform: `rotate(${knobAngle * 0.7}deg)` }}
          aria-label={es ? 'Abrir atlas' : 'Open atlas'}
          onClick={onOpenAtlas}
        />
      </div>
    </div>
    {scene && inside && !suspended && <VisitStage city={scene} lang={lang} close={() => enter(false)}
      returnLabel={es && scene.id !== 'forbidden-city' ? 'Volver a ciudades' : 'Back to cities'}/>}
  </section>;
}
