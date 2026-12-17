import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronRight, History, Info, List, Search, SlidersHorizontal, X } from 'lucide-react';
import type { AppScreen, AppSettings, ArchiveVolume, DistinctionFilter, EraId, Language, WorkItem } from '@/types/harq';
import { ERAS, WORKS } from '@/data/catalog';
import { ROMAN_DYNASTIES } from '@/data/romanTimeline';
import { isRtlLanguage, t, UI_TEXT } from '@/data/translations';
import { CardDistinctionBadges, ModernWonderIcon } from '@/components/ui/DistinctionBadges';
import { WorkDrawer } from '@/components/ui/WorkDrawer';
import { RomanTimeline } from '@/components/ui/RomanTimeline';
import { ArchiveOrbit, type Exhibit } from '@/components/ui/ArchiveOrbit';
import { archiveUI, useAdvance } from '@/components/ui/archiveUI';
import './catalog.css';

interface CatalogScreenProps {
  settings: AppSettings;
  initialWork?: WorkItem;
  reduced: boolean;
  suspended: boolean;
  onCity: (work: WorkItem) => void;
  onOpenWork3D: (workId: string) => void;
  onOpenCodex: (architectId?: string) => void;
  onNavigate: (s: AppScreen) => void;
  onLaunchRomanTimeTravel: (opts: { documentary: boolean; epochId?: string }) => void;
}

type Collection = 'eras' | 'all' | EraId;
type Panel = 'filters' | 'index' | 'detail' | 'chronology';
type Filter = {
  volume: 'ALL' | ArchiveVolume;
  status: 'ALL' | 'READY' | 'PENDING';
  distinction: DistinctionFilter;
};
const clear: Filter = {volume:'ALL', status:'ALL', distinction:'ALL'};
const periods = ERAS.filter(e => e.id !== 'maravillas');
const wonders = WORKS.filter(w => w.wonderKind);
const romanWorks = WORKS.filter(w => w.eraId === 'roma');
const normalize = (s: string) => s.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();

function workMatches(work: WorkItem, filter: Filter, query: string, lang: Language) {
  const {volume, status, distinction} = filter;
  if (volume !== 'ALL' && volume !== work.volume) return false;
  if (status !== 'ALL' && Boolean(work.hasFull3DStudio) !== (status === 'READY')) return false;
  if (distinction === 'WONDERS' && !work.wonderKind) return false;
  if (distinction === 'WONDERS_MODERN' && !['modern','both'].includes(work.wonderKind ?? '')) return false;
  if (distinction === 'WONDERS_ANCIENT' && !['ancient','both'].includes(work.wonderKind ?? '')) return false;
  if (distinction === 'UNESCO' && !work.unescoYear) return false;
  if (distinction === 'PRITZKER' && !work.pritzkerYear) return false;
  if (distinction === 'DOCOMOMO' && !work.docomomo) return false;
  if (!query) return true;
  const hay = [work.title, work.architect, work.city, work.country, work.typology, work.materials, work.dateLabel]
    .flatMap(field => [t(field,lang), field.es, field.en]);
  if (work.unescoYear) hay.push('UNESCO ' + work.unescoYear);
  if (work.pritzkerYear) hay.push('Pritzker ' + work.pritzkerYear);
  if (work.wonderKind) hay.push('maravilla wonder');
  if (work.docomomo) hay.push('docomomo');
  return normalize(hay.join(' ')).includes(query);
}

function CatalogDialog({ title, close, children, panel, lang }: {
  title: string; close: () => void; children: React.ReactNode; panel: Panel; lang: Language;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = ref.current!;
    node.showModal();
    node.querySelector('[aria-current=true]')?.scrollIntoView({block:'center'});
    return () => node.close();
  }, []);
  return <dialog ref={ref} className="hq-dialog hq-popover" data-panel={panel}
    aria-label={title} onCancel={close} onClick={e => { if (e.target===ref.current) close(); }}>
    <div>
      <header><h2 className="hq-display">{title}</h2>
        <button title={t(UI_TEXT.closeLabel,lang)} onClick={close}><X size={20} /></button>
      </header>
      {children}
    </div>
  </dialog>;
}

export const CatalogScreen: React.FC<CatalogScreenProps> = ({
  settings, initialWork, reduced, suspended, onCity, onOpenWork3D, onOpenCodex, onNavigate, onLaunchRomanTimeTravel,
}) => {
  const {lang, theme} = settings;
  const ui = archiveUI(lang);
  const [collection, setCollection] = useState<Collection>(initialWork ? 'all' : 'eras');
  const [eraFocus, setEraFocus] = useState<EraId>(periods[0].id);
  const [workFocus, setWorkFocus] = useState(initialWork?.id ?? '');
  const [filters, setFilters] = useState<Filter>(clear);
  const [query, setQuery] = useState('');
  const [dynasty, setDynasty] = useState<string | null>(null);
  const [inspected, inspect] = useState(initialWork);
  const [panel, setPanel] = useState<Panel>();
  const [paused, pause] = useState(!!initialWork);
  const [hover, setHover] = useState(false);
  const [typing, setTyping] = useState(false);
  const q = normalize(query);
  const eraMode = collection === 'eras' && !q && filters.status === 'ALL' && filters.distinction === 'ALL';
  const activeDynasty = ROMAN_DYNASTIES.find(d => d.id === dynasty);
  const filterCount = Object.values(filters).filter(f => f !== 'ALL').length + Number(!!dynasty);
  const visibleEras = useMemo(() => periods.filter(e => filters.volume==='ALL' || filters.volume===e.volume), [filters.volume]);
  const filtered = useMemo(() => {
    const source = collection === 'maravillas' && !q ? wonders : WORKS;
    return source.filter(w => {
      if (!q && collection !== 'eras' && collection !== 'all' && collection !== 'maravillas') {
        if (w.eraId !== collection || (activeDynasty && !activeDynasty.linkedWorkIds.includes(w.id))) return false;
      }
      return workMatches(w, filters, q, lang);
    });
  }, [filters,activeDynasty,collection,q,lang]);

  const items = useMemo<Exhibit[]>(() => eraMode ?
    visibleEras.map(era => {
      const entries = WORKS.filter(w => w.eraId === era.id);
      const models = entries.filter(w => w.hasInteractive3D).length;
      return {
        id:era.id, image:era.bannerImage, number:era.code, period:t(era.period,lang),
        title:t(era.name,lang), caption:t(era.tagline,lang),
        badge:entries.length + ' ' + t(UI_TEXT.navWorks,lang) + (models ? '   ·   ' + models + ' 3D' : ''),
      };
    }) : filtered.map(w => ({
      id:w.id, image:w.image, number:'#' + w.numberCode, period:t(w.dateLabel,lang),
      title:t(w.title,lang), caption:[t(w.city,lang),t(w.country,lang),t(w.architect,lang)].join(' · '),
      badge:<CardDistinctionBadges work={w} lang={lang}/>,
      studio:w.hasInteractive3D ? (w.hasFull3DStudio ? '3D 360°' : '3D') : undefined,
    })), [lang,eraMode,visibleEras,filtered]);

  const current = Math.max(0, items.findIndex(item => item.id === (eraMode ? eraFocus : workFocus)));
  const selected = items[current];
  const relevantEra = ERAS.find(e => e.id === (eraMode ? selected?.id : collection));
  const stop = suspended || !!inspected || !!panel;
  const focusItem = useCallback((index: number) => {
    if (eraMode) setEraFocus(visibleEras[index].id);
    else setWorkFocus(filtered[index].id);
  }, [eraMode,visibleEras,filtered]);
  const next = useCallback(() => focusItem((current+1)%items.length), [focusItem,current,items.length]);
  useAdvance(!stop && !hover && !typing && !paused && !reduced && items.length>1, selected?.id, 9000, next);
  useEffect(() => {
    if (suspended || panel || !inspected) return;
    const dismiss = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) inspect(undefined);
    };
    window.addEventListener('keydown', dismiss);
    return () => window.removeEventListener('keydown', dismiss);
  }, [inspected, panel, suspended]);

  function switchTo(value: Collection) {
    setFilters(value === 'eras' ? {...clear, volume:filters.volume} : clear);
    setQuery(''); setDynasty(null); setCollection(value); setWorkFocus('');
    setPanel(undefined); setHover(false); pause(false);
  }
  function select(index: number) {
    focusItem(index); setPanel(undefined); pause(true);
  }
  function open() {
    if (!selected) return;
    if (eraMode) {
      setEraFocus(visibleEras[current].id);
      setCollection(visibleEras[current].id); setWorkFocus(''); pause(false);
    } else {
      pause(true); inspect(filtered[current]);
    }
  }
  function reset() {
    setFilters(clear); setQuery(''); setDynasty(null); setWorkFocus('');
  }
  const goBack = () => {
    if (q) { setQuery(''); return; }
    switchTo('eras'); pause(true);
  };
  const filterChange = (patch: Partial<Filter>) => {
    if (patch.volume && collection !== 'eras' && collection !== 'all') {
      setCollection('eras'); setDynasty(null);
    }
    setFilters(prev => ({...prev,...patch})); setWorkFocus(''); pause(true);
  };
  const showBack = !eraMode;
  return <main className="hq-catalog" dir={isRtlLanguage(lang) ? 'rtl' : 'ltr'}>
    <div className="hq-browse">
      {selected && <div className="hq-ambient" key={selected.id} aria-hidden="true"
        style={{backgroundImage:'url("' + selected.image + '")'}}/>}
      <div className="hq-catalog-bar">
        <div className="hq-collections">
          <button onClick={() => switchTo('eras')} aria-pressed={eraMode}>
            {ui('eras')} <small>{periods.length}</small>
          </button>
          <button data-harq-all onClick={() => switchTo('all')} aria-pressed={!eraMode && !relevantEra && !q}>
            {ui('all')} <small>{WORKS.length}</small>
          </button>
          <button onClick={() => switchTo('maravillas')} aria-pressed={!q && collection==='maravillas'}>
            <ModernWonderIcon />{ui('wonders')} <small>{wonders.length}</small>
          </button>
        </div>
        <div className="hq-find">
          <label>
            <Search size={16} />
            <input data-harq-search type="search" aria-label={ui('search')} placeholder={ui('search')}
              value={query} onChange={e => { setQuery(e.target.value); setWorkFocus(''); pause(true); }}
              onKeyDown={e => {
                if (e.key==='Escape') setQuery('');
                if (e.key==='Enter' && q) open();
              }}
              onFocus={() => setTyping(true)} onBlur={() => setTyping(false)} />
          </label>
          <button onClick={() => setPanel('filters')} title={ui('filters')} data-filtered={!!filterCount}>
            <SlidersHorizontal size={16} /><span>{ui('filters')}</span>{filterCount>0 && <b>{filterCount}</b>}
          </button>
          <button onClick={() => setPanel('index')} disabled={!selected} title={ui('index')}>
            <List size={17} /><span>{ui('index')}</span>
          </button>
        </div>
      </div>
      <div className="hq-context">
        {showBack && <button className="hq-return" data-harq-back onClick={goBack} title={ui('eras')}><ArrowLeft size={17}/></button>}
        <h1 className="hq-kicker">{q ? ui('results') : eraMode ? t(UI_TEXT.navWorks,lang) + '  /  ' + ui('eras')
          : relevantEra ? t(relevantEra.name,lang) : ui('all')}</h1>
        {selected && <button title={ui('detail')} onClick={() => setPanel('detail')}><Info size={16} /></button>}
        {collection==='roma' && !q && <button className="hq-rome" title={ui('chronology')}
          onClick={() => setPanel('chronology')}><History size={16}/><span>{ui('chronology')}</span></button>}
      </div>
      {selected ? <ArchiveOrbit key={eraMode?'eras':collection+'-works'} items={items} lang={lang} current={current} mode={eraMode?'eras':'works'}
        onSelect={select} onOpen={open} onStudio={() => onOpenWork3D(selected.id)} stopped={stop}
        paused={paused} onPause={() => pause(p=>!p)} reduced={reduced} onHover={setHover} onInteract={() => pause(true)}/>
        : <div className="hq-none"><p className="hq-display">{ui('empty')}</p>
          <button className="hq-primary" onClick={reset}>{ui('reset')}</button>
        </div>}
      {panel && <CatalogDialog panel={panel} lang={lang} title={ui(panel)} close={() => setPanel(undefined)}>
        {panel === 'filters' && <div className="hq-filter-list">
          <label>{ui('volume')}
            <select value={filters.volume} onChange={e => filterChange({volume:e.target.value as Filter['volume']})}>
              <option value="ALL">{ui('any')}</option>
              {(['VOL1','VOL2'] as const).map((volume,i) => {
                const group=periods.filter(e => e.volume===volume);
                return <option key={volume} value={volume}>{i===0?'I':'II'} · {t(group[0].name,lang)} — {t(group[group.length-1].name,lang)}</option>;
              })}
            </select>
          </label>
          <label>{t(UI_TEXT.navStudio3D,lang)}
            <select value={filters.status} onChange={e => filterChange({status:e.target.value as Filter['status']})}>
              <option value="ALL">{ui('any')}</option><option value="READY">{ui('available')}</option><option value="PENDING">{ui('planned')}</option>
            </select>
          </label>
          <label>{ui('distinction')}
            <select value={filters.distinction} onChange={e => filterChange({distinction:e.target.value as DistinctionFilter})}>
              <option value="ALL">{ui('any')}</option><option value="WONDERS">{ui('wonders')}</option>
              <option value="WONDERS_MODERN">{ui('modern')}</option><option value="WONDERS_ANCIENT">{ui('ancient')}</option>
              <option>UNESCO</option><option value="PRITZKER">Pritzker</option><option>DOCOMOMO</option>
            </select>
          </label>
          <div><button onClick={reset}>{ui('reset')}</button>
            <button className="hq-primary" onClick={() => setPanel(undefined)}>{items.length} {eraMode ? ui('eras') : t(UI_TEXT.navWorks,lang)} <ChevronRight /></button>
          </div>
        </div>}
        {panel==='index' && <div className="hq-contents">
          {items.map((item, index) => <button key={item.id} aria-current={current===index} onClick={() => select(index)}>
            <small>{item.number}</small><div><strong>{item.title}</strong><p>{item.period}</p></div><ChevronRight size={16}/>
          </button>)}
        </div>}
        {panel==='detail' && selected && <div className="hq-description">
          <h3 className="hq-display">{selected.title}</h3>
          <small>{selected.period}</small><p>{selected.caption}</p>
          {eraMode && relevantEra ? <><p>{t(relevantEra.structuralKey,lang)}</p><small>{t(relevantEra.syllabusRef,lang)}</small></>
            : <><p>{t(filtered[current].summary,lang)}</p><small>{t(filtered[current].typology,lang)}</small></>}
          <button className="hq-primary" onClick={() => {setPanel(undefined); open();}}>{ui(eraMode?'explore':'view')} <ChevronRight/></button>
        </div>}
        {panel==='chronology' && <RomanTimeline lang={lang} dark={theme==='dark'} romanWorks={romanWorks}
          activeDynastyId={dynasty} onSelectDynasty={id => {setDynasty(id); setWorkFocus(''); pause(true);}}
          onOpenGlobe={() => onNavigate('globe')} onLaunchRomanTimeTravel={onLaunchRomanTimeTravel}
          onInspectWork={w => {setPanel(undefined); inspect(w); pause(true);}}/>}
      </CatalogDialog>}
    </div>
    {inspected && <WorkDrawer key={inspected.id} work={inspected} settings={settings}
      onClose={() => inspect(undefined)} onOpenCodex={onOpenCodex} onCity={onCity} onOpenWork3D={onOpenWork3D}/>}
  </main>;
};
