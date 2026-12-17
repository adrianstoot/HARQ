import React from 'react';
import { ArrowUpRight, Box, BookOpen, Calendar, ChevronDown, Crosshair, Globe2, Layers, MapPin, Building2 } from 'lucide-react';
import type { AppSettings, ArchiveWork } from '@/types/harq';
import { ERAS } from '@/data/catalog';
import { getWorkAuthor } from '@/data/codexAuthors';
import { getCityStudy } from '@/data/cities';
import { geographicLabel } from '@/geo/coordinates';
import { VANISHED_WONDER_IDS } from '@/data/ancientFootprints';
import { t, UI_TEXT } from '@/data/translations';
import { DistinctionPanel } from '@/components/ui/DistinctionBadges';
import { WorkStage } from '@/components/ui/WorkStage';
import { recordText } from '@/components/ui/recordText';
import './workRecord.css';

interface WorkRecordProps {
  work: ArchiveWork;
  settings: AppSettings;
  reduced: boolean;
  onStudio: (id:string) => void;
  onAuthor: (id:string) => void;
  onCity: () => void;
  onGlobe: (mode:'atlas'|'reference') => void;
}

export function WorkRecord({work,settings,reduced,onStudio,onAuthor,onCity,onGlobe}: WorkRecordProps) {
  const {lang,theme} = settings;
  const ui = recordText(lang);
  const author = getWorkAuthor(work);
  const disputed = ['panteon','erecteion','sainte-chapelle','teatro-epidauro'].includes(work.id);
  const era = ERAS.find(e => e.id === work.eraId);
  const site = work.lat !== null && getCityStudy(work);
  const { study } = work;
  const location = t(work.city,lang) + ', ' + t(work.country,lang);

  return <main className="hq-record" data-harq-record={work.id} dir={lang === 'ar'?'rtl':'ltr'} aria-label={ui('record')}>
    <article className="wr-article">
      <header className="wr-heading">
        <div className="wr-id hq-kicker">
          <span dir="ltr">#{work.numberCode}</span><i/>{era && t(era.name,lang)}
        </div>
        <h1 className="hq-display">{t(work.title,lang)}</h1>
        <div className="wr-context">
          <span><MapPin/>{location}</span>
          <span><Calendar/>{t(work.dateLabel,lang)}</span>
          {study && <span className="wr-kind" data-record-kind={study.kind}>{ui(study.kind)}</span>}
        </div>
        <p>{t(work.architect,lang)}</p>
        {disputed && <small>{ui('attribution')}</small>}
        {author && <button className="wr-author" data-record-author onClick={() => onAuthor(author.id)}>
          <BookOpen size={16}/> <span>{t(UI_TEXT.navCodex,lang)} · {lang==='en' && author.nameEn || author.name}</span><ArrowUpRight size={15}/>
        </button>}
        {VANISHED_WONDER_IDS.has(work.id) && <small>{ui('reconstruction')}</small>}
      </header>

      <div className="wr-reading">
        {work.hasInteractive3D && <button className="hq-primary wr-studio" data-record-studio onClick={() => onStudio(work.id)}>
          <Box/>{ui(work.hasFull3DStudio?'studio':'model')} <ArrowUpRight/>
        </button>}
        <details open className="wr-chapter">
          <summary><BookOpen/>{ui('analysis')}<ChevronDown/></summary>
          <div className="wr-body">
            <p>{t(work.summary,lang)}</p>
            {!!work.highlights.length && <ul>{work.highlights.map((point,i) => <li key={i}>{t(point,lang)}</li>)}</ul>}
          </div>
        </details>
        <details className="wr-chapter" data-record-tectonics>
          <summary><Layers/>{ui('building')}<ChevronDown/></summary>
          <dl className="wr-body">
            <dt>{ui('type')}</dt><dd>{t(work.typology,lang)}</dd>
            {work.dimensions.es && <><dt>{ui('size')}</dt><dd>{t(work.dimensions,lang)}</dd></>}
            <dt>{ui('materials')}</dt><dd>{t(work.materials,lang)}</dd>
          </dl>
        </details>
        {study?.reading && <details className="wr-chapter" data-record-reading>
          <summary><BookOpen/>{ui('study')}<ChevronDown/></summary>
          <div className="wr-body">
            <p>{t(study.reading,lang)}</p>
            {study.alternateDate && <p className="wr-alternate">{ui('alternateDate')} · {t(study.alternateDate,lang)}</p>}
          </div>
        </details>}
        <DistinctionPanel work={work} lang={lang} dark={theme==='dark'} />
      </div>
    </article>
    <div className="wr-stage">
      <WorkStage work={work} settings={settings} reduced={reduced}/>
    </div>
    <footer className="wr-locator">
      <div className="wr-location"><MapPin/><span>{t(work.location,lang)}</span></div>
      {work.lat === null ? <span className="wr-note">{study?.kind === 'unbuilt' ? ui('unbuilt') : ui('sitePending')}</span> : <>
      <button title={ui('coordinates')} onClick={() => onGlobe('reference')} data-record-reference>
        <Crosshair/><span dir="ltr">{geographicLabel(work)}</span>
      </button>
      {site && <button onClick={onCity} data-record-city><Building2/>{ui('city')} · {site.name}</button>}
      <button onClick={() => onGlobe('atlas')} data-record-map><Globe2/>{ui('map')} <ArrowUpRight/></button>
      </>}
    </footer>
  </main>;
}
