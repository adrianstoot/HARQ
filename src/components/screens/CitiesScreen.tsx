import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, ChevronRight, CircleHelp, MapPinned, Pause, Play, X } from 'lucide-react';
import type { AppSettings, WorkItem } from '@/types/harq';
import { WORKS } from '@/data/catalog';
import { CITY_STUDIES, getCityStudy, type CityStudy } from '@/data/cities';
import { t } from '@/data/translations';
import { MapCredit } from '@/components/ui/MapCredit';
import { CityMap } from './CityMap';
import './cities.css';

interface CitiesProps {
  settings: AppSettings;
  initialWork?: WorkItem;
  suspended: boolean;
  onOpenRecord: (work: WorkItem) => void;
}

const chapters = CITY_STUDIES.map(study => ({
  study,
  works: WORKS.filter(w => getCityStudy(w) === study).sort((a, b) => a.yearSort - b.yearSort),
}));

export function CitiesScreen(props: CitiesProps) {
  const requested = chapters.find(c => c.works.some(w => w.id === props.initialWork?.id));
  const [chapter, setChapter] = useState(requested ?? chapters[0]);
  useEffect(() => {
    if (requested) setChapter(requested);
  }, [requested, props.initialWork?.id]);
  return (
    <CityChapter key={chapter.study.id + (props.initialWork?.id ?? '')} {...props} {...chapter} changeCity={id => {
      const match = chapters.find(c => c.study.id === id);
      if (match) setChapter(match);
    }} />
  );
}

function CityChapter({ settings, initialWork, onOpenRecord, suspended, study, works, changeCity }:
  CitiesProps & { study: CityStudy; works: WorkItem[]; changeCity: (id: string) => void }) {
  const { lang } = settings;
  const es = lang === 'es';
  const periods = study.periods;
  const last = periods.length - 1;
  const [index, setIndex] = useState(last);
  const [playing, setPlaying] = useState(false);
  const initial = works.find(work => work.id === initialWork?.id);
  const initialRow = useRef<HTMLButtonElement>(null);
  const [selected, setSelected] = useState(initial);
  const [hovered, setHovered] = useState<string>();
  const [comparing, setComparing] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const period = periods[index];
  const visible = works.filter(w => w.yearSort <= period.until);
  const cover = works.find(w => w.id === period.cover) ?? visible[0];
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
    <main className="cities">
      <section className="city-aside">
          <div className="city-story" key={index}>
            <div className="city-cover">
              {cover && <img src={cover.image} alt={t(cover.title, lang)} />}
              <div className="city-cover-text">
                <div className="city-caption"><MapPinned size={14} />{cover && t(cover.country, lang)} · {es ? 'Atlas urbano' : 'Urban atlas'}</div>
                <div className="city-name">
                  {chapters.length === 1 ? <h1>{study.name}</h1> : (
                    <select aria-label={es ? 'Ciudad' : 'City'} value={study.id} onChange={e => changeCity(e.target.value)}>
                      {chapters.map(({study: c}) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  )}
                  <span lang="ar">{study.localName}</span>
                </div>
              </div>
            </div>
            <div className="city-intro" aria-live="polite">
              <div className="city-caption">{String(index + 1).padStart(2, '0')} / {String(periods.length).padStart(2, '0')} <i /> {t(period.date, lang)}</div>
              <h2>{t(period.title, lang)}</h2>
              <p>{t(period.story, lang)}</p>
              <button className="city-note" onClick={() => {setPlaying(false); dialog.current?.showModal();}}>
                <BookOpen size={16} /><span>{t(period.fact, lang)}</span><ArrowUpRight size={13} />
              </button>
            </div>
            <div className="city-register">
              <header className="city-caption">{es ? 'Obras hasta esta etapa' : 'Works by this period'}<b>{visible.length}</b></header>
              {visible.map((work, i) => (
                <button key={work.id} ref={initial === work ? initialRow : undefined}
                  onClick={() => inspect(work)} className={active === work.id ? 'is-over' : ''}
                  onMouseEnter={() => setHovered(work.id)} onMouseLeave={() => setHovered(undefined)}
                  onFocus={() => setHovered(work.id)} onBlur={() => setHovered(undefined)}>
                  <span className="city-index">{String(i + 1).padStart(2, '0')}</span>
                  <img src={work.image} alt="" loading="lazy" />
                  <span><strong>{t(work.title, lang)}</strong><small>{t(work.dateLabel, lang)}</small></span>
                  <ChevronRight size={14} />
                </button>
              ))}
            </div>
          </div>
      </section>

      <CityMap study={study} index={index} visible={visible} lang={lang} initialWork={initial}
        active={active} inspect={inspect} onHover={setHovered}
        comparing={comparing} onCompare={() => {
          setPlaying(false); setSelected(undefined); setComparing(val => !val);
        }} />

      <section className="city-time" aria-label={es ? 'Evolución urbana' : 'Urban evolution'}>
        <button className="city-play" aria-label={playing ? es ? 'Pausar' : 'Pause' : es ? 'Reproducir evolución' : 'Play evolution'}
          onClick={() => {
            if (playing) { setPlaying(false); return; }
            choose(index === last ? 0 : index);
            setComparing(false); setPlaying(true);
          }}>
          {playing ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
        </button>
        <div className="city-steps">
          {periods.map((p, i) => (
            <button key={p.cover} onClick={() => choose(i)} aria-pressed={i === index}
              className={i < index ? 'passed' : ''}>
              <span>{t(p.date, lang)}</span><i /><strong>{t(p.short, lang)}</strong>
              {playing && !suspended && i === index && <div className="city-elapsed" />}
            </button>
          ))}
        </div>
        <button className="city-refs" onClick={() => {setPlaying(false); dialog.current?.showModal();}}>
          <CircleHelp size={17} />{es ? 'Fuentes' : 'Sources'}
        </button>
      </section>

      <dialog className="city-biblio" ref={dialog} onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
        <div>
          <header><h2>{es ? 'Cómo leer el mapa' : 'Reading the map'}</h2>
            <button onClick={() => dialog.current?.close()} aria-label={es ? 'Cerrar' : 'Close'}><X size={19} /></button>
          </header>
          <p>{es
            ? 'La costa y el viario son actuales. Las manchas de color señalan ámbitos de desarrollo y los trazos siguen recorridos aproximados. No representan límites legales, superficies medidas ni la ocupación exacta de cada fecha.'
            : 'The coast and streets are modern. Colours show areas of development and lines indicate approximate routes. They cannot establish legal boundaries, measured areas or exact settlement at any date.'}</p>
          <p>{es
            ? 'Los números identifican obras acumuladas hasta el final de cada etapa, aunque solo se conserven restos. El extremo de cada línea señala la posición. Arrastra para recorrer el mapa y usa la rueda o los botones para acercarte.'
            : 'Numbers identify works built by the end of each period, including ruins. The end of each leader marks the location. Drag to pan and use the wheel or buttons to zoom.'}</p>
          <h3>{es ? 'Estudios de partida' : 'Research supplied'}</h3>
          <p>Arquitectura y Restauración en Rabat · cap. II, pp. 5–10. Monografía Técnico-Histórica y de Conservación Arquitectónica de los Monumentos de Rabat · caps. I–VI.</p>
          <h3>{es ? 'Documentación y cartografía' : 'Documents and maps'}</h3>
          {study.sources.map(([label, url], i) => (
            <a key={url} href={url} target="_blank" rel="noopener noreferrer" aria-current={i === period.source}>
              {label}<ArrowUpRight size={14} />
            </a>
          ))}
          <MapCredit />
        </div>
      </dialog>
    </main>
  );
}
