import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronRight, ChevronUp, Hammer, History, Info, List, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import type { AppScreen, AppSettings, ArchiveVolume, DistinctionFilter, EraId, Language, ArchiveWork } from '@/types/harq';
import { ERAS, WORKS, MAPPED_WORKS } from '@/data/catalog';
import { CONSTRUCTION_CODEX } from '@/data/constructionCodex';
import { recordText } from '@/components/ui/recordText';
import { ROMAN_DYNASTIES } from '@/data/romanTimeline';
import { isRtlLanguage, L, t, UI_TEXT } from '@/data/translations';
import { CardDistinctionBadges, ModernWonderIcon } from '@/components/ui/DistinctionBadges';
import { RomanTimeline } from '@/components/ui/RomanTimeline';
import { ArchiveOrbit, type Exhibit } from '@/components/ui/ArchiveOrbit';
import { archiveUI, useAdvance } from '@/components/ui/archiveUI';
import { EraMotif } from '@/components/ui/EraMotif';
import { EraStageBackdrop } from '@/components/ui/EraStageBackdrop';
import { scoreWorkMatch } from '@/utils/searchWorks';
import { ConstructionCodexPanel } from './ConstructionCodexPanel';
import '@/styles/eraThemes.css';
import './catalog.css';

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

interface CatalogScreenProps {
  settings: AppSettings;
  reduced: boolean;
  suspended: boolean;
  onOpenRecord: (work: ArchiveWork) => void;
  onOpenWork3D: (workId: string) => void;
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
const romanWorks = MAPPED_WORKS.filter(w => w.eraId === 'roma');
const normalize = (s: string) => s.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();

function workMatches(work: ArchiveWork, filter: Filter, query: string, lang: Language) {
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
  return scoreWorkMatch(work, query, lang) > 0;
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
  settings, reduced, suspended, onOpenRecord, onOpenWork3D, onNavigate, onLaunchRomanTimeTravel,
}) => {
  const {lang, theme} = settings;
  const ui = archiveUI(lang);
  const label = recordText(lang);
  const [collection, setCollection] = useState<Collection>('eras');
  const [eraFocus, setEraFocus] = useState<EraId>(periods[0].id);
  const [workFocus, setWorkFocus] = useState('');
  const [filters, setFilters] = useState<Filter>(clear);
  const [query, setQuery] = useState(() => {
    const qs = location.hash.split('?')[1];
    return qs ? (new URLSearchParams(qs).get('q') ?? '') : '';
  });
  useEffect(() => {
    const [base, existingQs] = location.hash.split('?');
    if (!base.startsWith('#/obras')) return;
    const params = new URLSearchParams(existingQs ?? '');
    if (query.trim()) params.set('q', query.trim());
    else params.delete('q');
    const qs = params.toString();
    const target = qs ? `${base}?${qs}` : base;
    if (location.hash !== target) {
      try { history.replaceState(history.state, '', target); } catch { /* ignore */ }
    }
  }, [query]);
  const [dynasty, setDynasty] = useState<string | null>(null);
  const [panel, setPanel] = useState<Panel>();
  const [techniquesEra, setTechniquesEra] = useState<EraId | null>(null);
  const [petMinimized, setPetMinimized] = useState(true);
  const [paused, pause] = useState(false);
  const [hover, setHover] = useState(false);
  const [typing, setTyping] = useState(false);
  const q = normalize(query);
  const eraMode = collection === 'eras' && !q && filters.status === 'ALL' && filters.distinction === 'ALL';
  const activeDynasty = ROMAN_DYNASTIES.find(d => d.id === dynasty);
  const filterCount = Object.values(filters).filter(f => f !== 'ALL').length + Number(!!dynasty);
  const visibleEras = useMemo(() => periods.filter(e => filters.volume==='ALL' || filters.volume===e.volume), [filters.volume]);
  const filtered = useMemo(() => {
    const source = collection === 'maravillas' && !q ? wonders : WORKS;
    const matched = source.filter(w => {
      if (!q && collection !== 'eras' && collection !== 'all' && collection !== 'maravillas') {
        if (w.eraId !== collection || (activeDynasty && !activeDynasty.linkedWorkIds.includes(w.id))) return false;
      }
      return workMatches(w, filters, q, lang);
    });
    if (!q) return matched;
    return [...matched].sort((a, b) => scoreWorkMatch(b, q, lang) - scoreWorkMatch(a, q, lang));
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
      id:w.id, image:w.image, number:'#' + w.numberCode,
      period:[t(w.dateLabel,lang), w.study && label(w.study.kind)].filter(Boolean).join(' · '),
      title:t(w.title,lang), caption:[t(w.city,lang),t(w.country,lang),t(w.architect,lang)].join(' · '),
      badge:<CardDistinctionBadges work={w} lang={lang}/>,
      studio:w.hasInteractive3D ? (w.hasFull3DStudio ? '3D 360°' : '3D') : undefined,
    })), [lang,eraMode,visibleEras,filtered]);

  const current = Math.max(0, items.findIndex(item => item.id === (eraMode ? eraFocus : workFocus)));
  const selected = items[current];
  const relevantEra = ERAS.find(e => e.id === (eraMode ? selected?.id : collection));
  const stop = suspended || !!panel;
  const focusItem = useCallback((index: number) => {
    if (eraMode) setEraFocus(visibleEras[index].id);
    else setWorkFocus(filtered[index].id);
  }, [eraMode,visibleEras,filtered]);
  const next = useCallback(() => focusItem((current+1)%items.length), [focusItem,current,items.length]);
  useAdvance(!stop && !hover && !typing && !paused && !reduced && items.length>1, selected?.id, 9000, next);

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
      pause(true); onOpenRecord(filtered[current]);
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
  const activeEraTheme = relevantEra?.id ?? (collection === 'maravillas' ? 'maravillas' : !eraMode && filtered[current]?.eraId ? filtered[current].eraId : undefined);
  const eraChapter = useMemo(() => {
    if (!relevantEra || relevantEra.id === 'maravillas') return undefined;
    return CONSTRUCTION_CODEX.find((c) => c.eraId === relevantEra.id);
  }, [relevantEra]);

  if (techniquesEra) {
    const eraDef = ERAS.find((e) => e.id === techniquesEra);
    return (
      <ConstructionCodexPanel
        lang={lang}
        dark={theme === 'dark'}
        reduced={reduced}
        suspended={suspended}
        initialEraId={techniquesEra}
        backLabel={eraDef ? t(eraDef.name, lang) : t(UI_TEXT.navWorks, lang)}
        onBackToAuthors={() => setTechniquesEra(null)}
        onOpenWork={(workId) => {
          const w = WORKS.find((item) => item.id === workId);
          if (w) {
            setTechniquesEra(null);
            onOpenRecord(w);
          }
        }}
      />
    );
  }

  return <main className="hq-catalog" data-era={activeEraTheme} dir={isRtlLanguage(lang) ? 'rtl' : 'ltr'}>
    <div className="hq-browse">
      {selected && <div className="hq-ambient" key={selected.id} aria-hidden="true"
        style={{backgroundImage:'url("' + selected.image + '")'}}/>}
      <EraStageBackdrop eraId={activeEraTheme} immersive={!eraMode} />
      {relevantEra && (
        <div className="nm-era-watermark" key={relevantEra.id} aria-hidden="true">
          {t(relevantEra.period, lang)} — {t(relevantEra.name, lang)}
        </div>
      )}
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
          <span
            className="inline-flex items-center gap-1 px-2 py-1 font-mono text-[9.5px] uppercase tracking-wider text-[#c48a5a] whitespace-nowrap"
            style={{ borderLeft: '1px solid rgba(235,228,214,0.14)', marginLeft: 4 }}
            data-catalog-uni-progress
            title={lang === 'es' ? 'Progreso 3D sobre las obras de reconocimiento obligado (Track UNI)' : '3D progress on mandatory recognition works (UNI Track)'}
          >
            UNI 3D <small className="text-[#eae3d2]">{WORKS.filter(w => w.isMandatoryRecognition && w.hasInteractive3D).length}/{WORKS.filter(w => w.isMandatoryRecognition).length}</small>
            <small className="text-[#8c887e]">· {WORKS.filter(w => w.isMandatoryRecognition && !w.hasInteractive3D).length} {lang === 'es' ? 'pend.' : 'left'}</small>
          </span>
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
        {eraChapter && relevantEra && !q && (
          <button
            type="button"
            className="hq-tech-link"
            data-era-techniques
            title={t({ es: 'Técnicas Constructivas 3D de esta época', en: '3D Construction Techniques of this era' }, lang)}
            onClick={() => setTechniquesEra(relevantEra.id)}
          >
            <Hammer size={14} />
            <span>
              {L(lang, {
                es: 'Técnicas Constructivas 3D',
                en: '3D Construction Techniques',
                fr: 'Techniques Constructives 3D',
                pt: 'Técnicas Construtivas 3D',
                de: '3D-Bautechniken',
                ar: 'تقنيات البناء ثلاثية الأبعاد',
                zh: '3D 建造技术',
              })}
            </span>
          </button>
        )}
        {collection==='roma' && !q && <button className="hq-rome" title={ui('chronology')}
          onClick={() => setPanel('chronology')}><History size={16}/><span>{ui('chronology')}</span></button>}
      </div>
      {activeEraTheme && <div className="hq-era-ribbon"><EraMotif eraId={activeEraTheme} /></div>}
      {selected ? <ArchiveOrbit key={eraMode?'eras':collection+'-works'} items={items} lang={lang} current={current} mode={eraMode?'eras':'works'}
        onSelect={select} onOpen={open} onStudio={() => onOpenWork3D(selected.id)} stopped={stop}
        paused={paused} onPause={() => pause(p=>!p)} reduced={reduced} onHover={setHover} onInteract={() => pause(true)}/>
        : <div className="hq-none"><p className="hq-display">{ui('empty')}</p>
          <button className="hq-primary" onClick={reset}>{ui('reset')}</button>
        </div>}

      {/* Floating Era Construction Techniques Pet Palette (appears inside any Era view in Obras) */}
      {!eraMode && eraChapter && relevantEra && !q && (
        <aside className={`hq-era-tech-pet ${petMinimized ? 'is-min' : ''}`} data-era-tech-palette>
          {petMinimized ? (
            <button type="button" className="hq-etp-pill" onClick={() => setPetMinimized(false)}>
              <Hammer size={14} />
              <span>{L(lang, { es: 'Técnicas 3D', en: '3D Techniques', fr: 'Techniques 3D', pt: 'Técnicas 3D', de: '3D-Techniken', ar: 'تقنيات ٣D', zh: '3D 建造技术' })}</span>
            </button>
          ) : (
            <>
              <div className="hq-etp-head">
                <span className="hq-etp-kicker"><Sparkles size={11} /> {eraChapter.code} · {t({ es: 'TALLER CONSTRUCTIVO 3D', en: '3D CONSTRUCTION LAB' }, lang)}</span>
                <button type="button" onClick={() => setPetMinimized(true)} aria-label={t(UI_TEXT.closeLabel, lang)}><ChevronUp size={14} /></button>
              </div>
              <div className="hq-etp-body">
                {ERA_TOOL_THUMBS[relevantEra.id] && (
                  <img src={ERA_TOOL_THUMBS[relevantEra.id]} alt="" className="hq-etp-thumb" />
                )}
                <div className="hq-etp-copy">
                  <strong>{t(eraChapter.name, lang)}</strong>
                  <small>
                    {eraChapter.tools.length} {lang === 'es' ? 'herramientas' : 'tools'} · {eraChapter.machines.length} {lang === 'es' ? 'máquinas' : 'machines'} · {eraChapter.systems.length} {lang === 'es' ? 'sistemas' : 'systems'}
                  </small>
                </div>
              </div>
              <button type="button" className="hq-etp-open" onClick={() => setTechniquesEra(relevantEra.id)}>
                <Hammer size={14} />
                <span>{L(lang, { es: 'Abrir simulaciones 3D', en: 'Open 3D simulations', fr: 'Ouvrir simulations 3D', pt: 'Abrir simulações 3D', de: '3D-Simulationen öffnen', ar: 'فتح المحاكاة ثلاثية الأبعاد', zh: '开启 3D 建造模拟' })}</span>
                <ChevronRight size={14} />
              </button>
            </>
          )}
        </aside>
      )}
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
          onOpenGlobe={() => onNavigate('globe')} onLaunchRomanTimeTravel={opts => { setPanel(undefined); onLaunchRomanTimeTravel(opts); }}
          onInspectWork={w => {setPanel(undefined); onOpenRecord(w); pause(true);}}/>}
      </CatalogDialog>}
    </div>

  </main>;
};
