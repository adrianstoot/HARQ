import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Box, ChevronRight, Layers, List, Maximize2, Search, SlidersHorizontal, X } from 'lucide-react';
import type { AppSettings, ArchiveVolume, CodexWorkEntry, Language, ArchiveWork } from '@/types/harq';
import { CODEX_DIRECTORY, LE_CORBUSIER_PROFILE, type CodexDirectoryItem } from '@/data/codex';
import { ARCHITECT_PRITZKER } from '@/data/distinctions';
import { WORKS } from '@/data/catalog';
import { DocomomoIcon, PritzkerIcon, UnescoIcon } from '@/components/ui/DistinctionBadges';
import { t } from '@/data/translations';
import { BIOGRAPHIES, PORTRAITS } from '@/data/architectMedia';
import { AIA_GOLD_MEDALS, QUOTATIONS, READINGS, STIRLING_SHORTLIST_2014 } from '@/data/architectProfiles';
import { archiveUI, folio, useAdvance } from '@/components/ui/archiveUI';
import { ArchiveOrbit, type Exhibit } from '@/components/ui/ArchiveOrbit';
import { recordText } from '@/components/ui/recordText';
import { UI_TEXT } from '@/data/translations';
import { ChingChronologyPanel } from './ChingChronologyPanel';
import { TeoriaTarPanel } from './TeoriaTarPanel';
import { MiesCompleteArchive } from '@/components/ui/MiesCompleteArchive';
import { DistinctionMedallionModule } from '@/components/ui/DistinctionMedallion';
import { FLW_CORPUS_SUMMARY, FLW_HABS_SURVEYS } from '@/data/flwHabsInventory';
import './codex.css';
import './authorProfileOrganic.css';

interface CodexScreenProps {
  settings: AppSettings;
  reduced: boolean;
  suspended: boolean;
  onAuthor: (id:string) => void;
  onOpenWork: (id: string) => void;
  onOpenWork3D: (id: string) => void;
  onOpenGlobeCut?: (snapshotId: string, workId?: string) => void;
  initialAuthorId?: string | null;
  initialChingPlateId?: string | null;
}

type Zoom = { src: string; title: string };

function authorName(author: CodexDirectoryItem, lang: Language) {
  if (lang === 'en') return author.nameEn ?? author.name;
  return author.name.replace(' & ', ' y ');
}

function years(author: CodexDirectoryItem, lang: Language) {
  if (lang === 'en') return author.lifespanEn ?? author.lifespan;
  return author.lifespan;
}

function PhotoDialog({ image, close, lang }: { image: Zoom; close: () => void; lang: Language }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog className="cdx-dialog" ref={dialog} onCancel={close} aria-label={image.title}
      onClick={e => { if (e.target === e.currentTarget) close(); }}>
      <header>
        {image.title}
        <button type="button" onClick={close} aria-label={lang === 'es' ? 'Cerrar imagen' : 'Close image'}><X size={20} /></button>
      </header>
      <img src={image.src} alt={image.title} />
    </dialog>
  );
}

const worksByAuthor = new Map<string, ArchiveWork[]>();
for (const work of WORKS) {
  if (!work.architectId) continue;
  const group = worksByAuthor.get(work.architectId) ?? [];
  group.push(work);
  worksByAuthor.set(work.architectId, group);
}
for (const group of worksByAuthor.values()) group.sort((a, b) => a.yearSort - b.yearSort);

function searchKey(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function ExternalLink({ url: _url, children }: { url: string; children: React.ReactNode }) {
  return <span className="cdx-source">{children}</span>;
}

function PortraitPanel({ author, lang, work, zoom }: {
  author: CodexDirectoryItem; lang: Language; work?: ArchiveWork; zoom: (image: Zoom) => void;
}) {
  const [index, setIndex] = useState(0);
  const pictures = PORTRAITS[author.id] ?? [];
  const pic = pictures[index];
  const lc = author.id === LE_CORBUSIER_PROFILE.id;
  const es = lang === 'es';
  const name = authorName(author, lang);
  const src = pic ? 'assets/codex/portraits/' + pic.file : lc ? LE_CORBUSIER_PROFILE.portrait : work?.image;
  const title = pic?.subject ?? (!pic && !lc && work ? t(work.title, lang) : name);
  if (!src) return null;
  return (
    <figure className="space-y-2">
      <button type="button" className="cdx-photo cdx-portrait aspect-square w-full" onClick={() => zoom({src, title})}
        aria-label={(es ? 'Ampliar · ' : 'Enlarge · ') + title}>
        <img src={src} alt={title} />
        <Maximize2 size={16} aria-hidden />
      </button>
      {pictures.length > 1 && (
        <div className="flex flex-wrap gap-1">
          {pictures.map((photo, i) => <button key={photo.file} type="button" className="cdx-selector"
            aria-pressed={i === index} onClick={() => setIndex(i)}>{photo.subject}</button>)}
        </div>
      )}
      {pic ? (
        <figcaption className="cdx-credit">
          {pic.subject && <strong>{pic.subject} · </strong>}
          {author.id === 'pierre-montreuil' && (es ? 'Estatua conmemorativa · ' : 'Memorial statue · ')}
          {author.id === 'apolodoro-damasco' && (es ? 'Busto atribuido · ' : 'Attributed bust · ')}
          <ExternalLink url={'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(pic.source)}>
            {pic.credit} · {pic.license === 'Public domain' && es ? 'Dominio público' : pic.license}
          </ExternalLink>
        </figcaption>
      ) : !lc && (
        <figcaption className="cdx-credit">{title} · {es ? 'Obra de referencia. Sin retrato documentado en el archivo.' : 'Reference work. No documented portrait in the archive.'}</figcaption>
      )}
    </figure>
  );
}

function Prizes({ author, lang }: { author: CodexDirectoryItem; lang: Language }) {
  const p = ARCHITECT_PRITZKER[author.id];
  const aia = AIA_GOLD_MEDALS[author.id];
  const shortlisted = STIRLING_SHORTLIST_2014[author.id];
  const es = lang === 'es';
  if (!p && !aia && !shortlisted) return null;

  return (
    <section className="cdx-facts space-y-3">
      <h3 className="cdx-label">{es ? 'Premios y nominaciones' : 'Awards and nominations'}</h3>
      {p && (
        <div className="flex gap-2 items-start">
          <PritzkerIcon className="w-4 h-4 shrink-0" />
          <ExternalLink url="https://www.pritzkerprize.com/laureates">
            Pritzker · {author.id === 'venturi' && 'Robert Venturi · '}{p.note ? t(p.note, lang) : p.year}
          </ExternalLink>
        </div>
      )}
      {aia && <div><ExternalLink url="https://www.aia.org/design-excellence/awards/gold-medal">
        {es ? 'Medalla de Oro AIA' : 'AIA Gold Medal'} · {aia}
      </ExternalLink></div>}
      {shortlisted && <div><ExternalLink url="https://www.ribaj.com/buildings/stirling-prize-shortlist-announced">
        {es ? 'Finalista del premio Stirling' : 'Stirling Prize shortlist'} · 2014 · {shortlisted}
      </ExternalLink></div>}
    </section>
  );
}

function WorkCard({ work, original, lang, zoom, open, open3D }: {
  work?: ArchiveWork; original?: CodexWorkEntry; lang: Language; zoom: (image: Zoom) => void;
  open?: (id: string) => void; open3D?: (id: string) => void;
}) {
  const entry = original ?? work;
  if (!entry) return null;
  const es = lang === 'es';
  const title = t(entry.title, lang);
  const images = Array.from(new Set([entry.image, original?.secondaryImage, work?.planImage, ...(work?.secondaryImages ?? []), ...(work?.study?.plates.map(p=>p.src) ?? [])]))
    .filter((src): src is string => Boolean(src));
  const disputed = work && ['panteon', 'erecteion', 'sainte-chapelle', 'teatro-epidauro'].includes(work.id);
  return (
    <article id={'codex-work-' + (work?.id ?? entry.id)} className="cdx-project rounded-2xl border overflow-hidden">
      <div className="cdx-gallery" data-count={images.length}>
        {images.map((src, index) => {
          const label = work?.study?.plates.find(p=>p.src===src)?.label;
          const caption = label ?? (src === work?.planImage && work.planCaption ? title + ' · ' + t(work.planCaption, lang) : title);
          return (
            <button type="button" key={src} className="cdx-photo" onClick={() => zoom({src, title:caption})}
              aria-label={(es ? 'Ampliar · ' : 'Enlarge · ') + caption + ' · ' + (index + 1)}>
              <img src={src} alt={caption} loading="lazy" className={index > 0 ? 'cdx-document' : ''} />
              <Maximize2 size={16} aria-hidden />
            </button>
          );
        })}
      </div>
      <div className="p-5 space-y-3">
        <div className="flex justify-between gap-2 text-[11px] opacity-70">
          <span>{work ? t(work.dateLabel, lang) : original?.year}</span>
          <span>{t(entry.location, lang)}</span>
        </div>
        <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
        {work && (
          <div className="text-xs cdx-key">
            <strong>{disputed ? (es ? 'Atribución discutida' : 'Disputed attribution') : (es ? 'Autoría' : 'Authorship')}</strong>
            {' · '}{t(work.architect, lang)}
          </div>
        )}
        <p className="text-[13px] leading-relaxed">{t(entry.summary, lang)}</p>
        <dl>
          {work && <div><dt>{es ? 'Tipología' : 'Type'}</dt><dd>{t(work.typology, lang)}</dd></div>}
          {(!work || work.dimensions.es) && <div><dt>{es ? 'Dimensiones' : 'Dimensions'}</dt><dd>{work ? t(work.dimensions, lang) : original?.dimensions}</dd></div>}
          {work && <div><dt>{es ? 'Materiales' : 'Materials'}</dt><dd>{t(work.materials, lang)}</dd></div>}
          {original && <div><dt>{es ? 'Concepto' : 'Concept'}</dt><dd>{t(original.tectonicKey, lang)}</dd></div>}
        </dl>
        {work && <div className="flex flex-wrap items-center gap-2">
          {work.unescoYear && <span className="cdx-micro-badge"><UnescoIcon className="w-3 h-3" /> UNESCO {work.unescoYear}</span>}
          {work.docomomo && <span className="cdx-micro-badge"><DocomomoIcon className="w-3 h-3" /> DOCOMOMO</span>}
          {work.majorAward && <span className="cdx-micro-badge">{t(work.majorAward, lang)}</span>}
        </div>}
      </div>
      {work && <div className="flex flex-wrap gap-2 px-5 pb-5 mt-auto">
        {open && <button className="cdx-action" onClick={() => open(work.id)}>
          {es ? 'Ver ficha' : 'View work'} <ArrowUpRight size={14} />
        </button>}
        {open3D && work.hasInteractive3D && <button className="cdx-action cdx-outline" onClick={() => open3D(work.id)}>
          <Box size={14} /> {work.hasFull3DStudio ? (es ? 'Estudio 3D 360°' : '360° 3D Studio') : (es ? 'Maqueta 3D' : '3D model')}
        </button>}
      </div>}
    </article>
  );
}

// These historical studies predate the work catalogue and some use different identifiers.
const studyAliases: Record<string, string> = {
  'villa-savoye-codex': 'villa-savoye', 'unite-marseille': 'unite-marsella', chandigarh: 'chandigarh-asamblea',
};
const studies = new Map(LE_CORBUSIER_PROFILE.canonicalWorks.map(study => [studyAliases[study.id] ?? study.id, study]));


function LeCorbusierDiagrams({ dark, lang }: { dark: boolean; lang: Language }) {
  const es = lang === 'es';
  const [activeDomIno, setActiveDomIno] = useState<'footings' | 'columns' | 'slabs' | 'stairs'>('slabs');
  const [activePoint, setActivePoint] = useState<'pilotis' | 'roof' | 'plan' | 'window' | 'facade'>('pilotis');
  const profile = LE_CORBUSIER_PROFILE;
  const selectedDomInoObj = profile.domInoElements.find((d) => d.id === activeDomIno)!;
  const selectedPointObj = profile.fivePoints.find((p) => p.zoneId === activePoint)!;
  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <div className="text-[11px] font-mono uppercase tracking-[0.2em] opacity-55">
          {lang === 'es' ? 'ESQUEMAS INTERACTIVOS DE ARCHIVO' : 'INTERACTIVE TECTONIC DIAGRAMS'}
        </div>
        <h2 className="text-2xl font-semibold tracking-tight">
          {lang === 'es'
            ? 'Principios Estructurales y Espaciales'
            : 'Structural & Spatial Principles'}
        </h2>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* SCHEME A: SISTEMA DOM-INO (1914) INTERACTIVE AXONOMETRIC SVG */}
        <div
          className={`rounded-2xl border p-6 space-y-5 flex flex-col justify-between ${
            dark ? 'bg-[#0F0F14] border-white/12' : 'bg-white border-black/12 shadow-sm'
          }`}
        >
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider opacity-55">
              {es ? 'Esquema 01 · Estructura de hormigón' : 'Diagram 01 · Concrete frame'} · 1914
            </span>
            <h3 className="text-lg font-semibold">
              {lang === 'es' ? 'Sistema Dom-Ino (Esqueleto Independiente)' : 'Dom-Ino System (Independent Frame)'}
            </h3>
            <p className="text-xs opacity-70">
              {lang === 'es'
                ? 'Haz clic sobre cada componente del esquema axonométrico para analizar su función.'
                : 'Click any component in the axonometric diagram to inspect its structural role.'}
            </p>
          </div>

          {/* Interactive SVG Axonometric Diagram of Maison Dom-Ino */}
          <div
            className={`rounded-xl border p-4 flex items-center justify-center ${
              dark ? 'bg-black/40 border-white/10' : 'bg-zinc-50 border-black/10'
            }`}
          >
            <svg viewBox="0 0 460 250" className="w-full max-w-md h-auto select-none">
              {/* Pedestal Footings */}
              <g
                onClick={() => setActiveDomIno('footings')}
                className="cursor-pointer transition-opacity"
                opacity={activeDomIno === 'footings' ? 1 : 0.48}
              >
                {[
                  [85, 212],
                  [195, 224],
                  [305, 236],
                  [145, 184],
                  [255, 196],
                  [365, 208],
                ].map(([cx, cy], i) => (
                  <rect
                    key={i}
                    x={cx - 11}
                    y={cy - 5}
                    width={22}
                    height={11}
                    rx={1.5}
                    fill={activeDomIno === 'footings' ? (dark ? '#FFFFFF' : '#09090B') : 'none'}
                    stroke={dark ? '#E4E4E7' : '#18181B'}
                    strokeWidth={1.8}
                  />
                ))}
              </g>

              {/* 3 Flat Slabs (Losas planas en voladizo) */}
              <g
                onClick={() => setActiveDomIno('slabs')}
                className="cursor-pointer"
                opacity={activeDomIno === 'slabs' ? 1 : 0.55}
              >
                {[198, 134, 70].map((baseY, idx) => (
                  <polygon
                    key={idx}
                    points={`58,${baseY} 325,${baseY + 28} 398,${baseY - 6} 131,${baseY - 34}`}
                    fill={
                      activeDomIno === 'slabs'
                        ? dark
                          ? 'rgba(255,255,255,0.22)'
                          : 'rgba(9,9,11,0.16)'
                        : dark
                          ? 'rgba(255,255,255,0.06)'
                          : 'rgba(9,9,11,0.05)'
                    }
                    stroke={dark ? '#F4F4F5' : '#09090B'}
                    strokeWidth={activeDomIno === 'slabs' ? 2.2 : 1.3}
                  />
                ))}
              </g>

              {/* 6 Slender Recessed Columns (Pilotis) */}
              <g
                onClick={() => setActiveDomIno('columns')}
                className="cursor-pointer"
                opacity={activeDomIno === 'columns' ? 1 : 0.52}
              >
                {[
                  [85, 206, 78],
                  [195, 218, 90],
                  [305, 230, 102],
                  [145, 178, 50],
                  [255, 190, 62],
                  [365, 202, 74],
                ].map(([x, yBot, yTop], i) => (
                  <line
                    key={i}
                    x1={x}
                    y1={yBot}
                    x2={x}
                    y2={yTop}
                    stroke={dark ? '#FFFFFF' : '#09090B'}
                    strokeWidth={activeDomIno === 'columns' ? 5 : 3}
                    strokeLinecap="square"
                  />
                ))}
              </g>

              {/* Cantilevered Independent Staircase */}
              <g
                onClick={() => setActiveDomIno('stairs')}
                className="cursor-pointer"
                opacity={activeDomIno === 'stairs' ? 1 : 0.55}
              >
                <polyline
                  points="326,216 355,184 378,187 346,152"
                  fill="none"
                  stroke={dark ? '#FFFFFF' : '#09090B'}
                  strokeWidth={activeDomIno === 'stairs' ? 3.5 : 2}
                />
                <polyline
                  points="326,152 355,120 378,123 346,88"
                  fill="none"
                  stroke={dark ? '#FFFFFF' : '#09090B'}
                  strokeWidth={activeDomIno === 'stairs' ? 3.5 : 2}
                />
              </g>
            </svg>
          </div>

          {/* Selector Pills + Explanation */}
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {profile.domInoElements.map((el) => (
                <button
                  key={el.id}
                  onClick={() => setActiveDomIno(el.id)}
                  className={`px-2.5 py-2 rounded-lg text-[11px] font-medium border text-left transition ${
                    activeDomIno === el.id
                      ? dark
                        ? 'bg-white text-black border-white'
                        : 'bg-black text-white border-black'
                      : dark
                        ? 'bg-white/[0.03] border-white/10 text-zinc-300'
                        : 'bg-black/[0.03] border-black/10 text-zinc-700'
                  }`}
                >
                  {t(el.title, lang)}
                </button>
              ))}
            </div>

            <div
              className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
                dark ? 'bg-white/[0.03] border-white/10 text-zinc-200' : 'bg-black/[0.03] border-black/10 text-zinc-800'
              }`}
            >
              <strong className="block mb-1">{t(selectedDomInoObj.title, lang)}</strong>
              {t(selectedDomInoObj.detail, lang)}
            </div>
          </div>
        </div>

        {/* SCHEME B: LOS CINCO PUNTOS DE UNA NUEVA ARQUITECTURA (VILLA SAVOYE SECTION) */}
        <div
          className={`rounded-2xl border p-6 space-y-5 flex flex-col justify-between ${
            dark ? 'bg-[#0F0F14] border-white/12' : 'bg-white border-black/12 shadow-sm'
          }`}
        >
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider opacity-55">
              {es ? 'Esquema 02 · Villa Savoye' : 'Diagram 02 · Villa Savoye'} · 1926 – 1931
            </span>
            <h3 className="text-lg font-semibold">
              {lang === 'es'
                ? 'Los Cinco Puntos de una Nueva Arquitectura'
                : 'The Five Points of a New Architecture'}
            </h3>
            <p className="text-xs opacity-70">
              {lang === 'es'
                ? 'Selecciona cualquiera de los 5 puntos sobre la sección esquemática de Villa Savoye.'
                : 'Select any of the 5 points on the schematic cross-section of Villa Savoye.'}
            </p>
          </div>

          {/* Interactive SVG Diagram of Villa Savoye's 5 Points */}
          <div
            className={`rounded-xl border p-4 flex items-center justify-center ${
              dark ? 'bg-black/40 border-white/10' : 'bg-zinc-50 border-black/10'
            }`}
          >
            <svg viewBox="0 0 460 250" className="w-full max-w-md h-auto select-none">
              {/* Ground Line */}
              <line
                x1="30"
                y1="215"
                x2="430"
                y2="215"
                stroke={dark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)'}
                strokeWidth="1.5"
              />

              {/* 2. Roof Garden / Solarium curved windbreak */}
              <g
                onClick={() => setActivePoint('roof')}
                className="cursor-pointer"
                opacity={activePoint === 'roof' ? 1 : 0.48}
              >
                <path
                  d="M 185,88 L 185,54 Q 230,38 270,56 L 270,88 Z"
                  fill={
                    activePoint === 'roof'
                      ? dark
                        ? 'rgba(255,255,255,0.26)'
                        : 'rgba(0,0,0,0.2)'
                      : 'none'
                  }
                  stroke={dark ? '#FFFFFF' : '#09090B'}
                  strokeWidth={activePoint === 'roof' ? 2.4 : 1.5}
                />
                <line
                  x1="82"
                  y1="88"
                  x2="378"
                  y2="88"
                  stroke={dark ? '#FFFFFF' : '#09090B'}
                  strokeWidth={activePoint === 'roof' ? 4 : 2}
                />
              </g>

              {/* 5. Free Facade Envelope Box (cantilevered beyond inner columns) */}
              <g
                onClick={() => setActivePoint('facade')}
                className="cursor-pointer"
                opacity={activePoint === 'facade' ? 1 : 0.55}
              >
                <rect
                  x="78"
                  y="90"
                  width="304"
                  height="68"
                  fill={
                    activePoint === 'facade'
                      ? dark
                        ? 'rgba(255,255,255,0.16)'
                        : 'rgba(0,0,0,0.11)'
                      : 'none'
                  }
                  stroke={dark ? '#FFFFFF' : '#09090B'}
                  strokeWidth={activePoint === 'facade' ? 2.6 : 1.5}
                />
              </g>

              {/* 4. Fenêtre en longueur (Continuous Horizontal Ribbon Window) */}
              <g
                onClick={() => setActivePoint('window')}
                className="cursor-pointer"
                opacity={activePoint === 'window' ? 1 : 0.55}
              >
                <rect
                  x="84"
                  y="113"
                  width="292"
                  height="20"
                  fill={
                    activePoint === 'window'
                      ? dark
                        ? '#FFFFFF'
                        : '#09090B'
                      : dark
                        ? 'rgba(255,255,255,0.12)'
                        : 'rgba(0,0,0,0.08)'
                  }
                  stroke={dark ? '#FFFFFF' : '#09090B'}
                  strokeWidth="1.6"
                />
              </g>

              {/* 3. Free Plan & Central Promenade Ramp */}
              <g
                onClick={() => setActivePoint('plan')}
                className="cursor-pointer"
                opacity={activePoint === 'plan' ? 1 : 0.48}
              >
                <line
                  x1="195"
                  y1="214"
                  x2="265"
                  y2="158"
                  stroke={dark ? '#FFFFFF' : '#09090B'}
                  strokeWidth={activePoint === 'plan' ? 3.4 : 1.8}
                  strokeDasharray={activePoint === 'plan' ? 'none' : '4 3'}
                />
                <line
                  x1="265"
                  y1="158"
                  x2="200"
                  y2="90"
                  stroke={dark ? '#FFFFFF' : '#09090B'}
                  strokeWidth={activePoint === 'plan' ? 3.4 : 1.8}
                />
              </g>

              {/* 1. Pilotis Grid */}
              <g
                onClick={() => setActivePoint('pilotis')}
                className="cursor-pointer"
                opacity={activePoint === 'pilotis' ? 1 : 0.55}
              >
                {[102, 166, 230, 294, 358].map((x, idx) => (
                  <line
                    key={idx}
                    x1={x}
                    y1="215"
                    x2={x}
                    y2="158"
                    stroke={dark ? '#FFFFFF' : '#09090B'}
                    strokeWidth={activePoint === 'pilotis' ? 5 : 2.8}
                  />
                ))}
              </g>
            </svg>
          </div>

          {/* 5 Points Selector Buttons + Description */}
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {profile.fivePoints.map((pt) => (
                <button
                  key={pt.zoneId}
                  onClick={() => setActivePoint(pt.zoneId)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition ${
                    activePoint === pt.zoneId
                      ? dark
                        ? 'bg-white text-black border-white'
                        : 'bg-black text-white border-black'
                      : dark
                        ? 'bg-white/[0.03] border-white/10 text-zinc-300'
                        : 'bg-black/[0.03] border-black/10 text-zinc-700'
                  }`}
                >
                  <span className="font-mono text-[10px] opacity-65 mr-1">{pt.number}</span>
                  <span>{t(pt.title, lang)}</span>
                </button>
              ))}
            </div>

            <div
              className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
                dark ? 'bg-white/[0.03] border-white/10 text-zinc-200' : 'bg-black/[0.03] border-black/10 text-zinc-800'
              }`}
            >
              <strong className="block mb-1">
                {selectedPointObj.number} · {t(selectedPointObj.title, lang)}
              </strong>
              {t(selectedPointObj.description, lang)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const WRIGHT_TYPOLOGIES = [
  {
    id: 'prairie',
    code: '01 · 1900–1910',
    title: { es: 'Escuela de la Pradera', en: 'Prairie School' },
    plate: 'assets/works/wright/prairie-axon-plan.jpg',
    works: 'Robie House · Darwin D. Martin · Willits · Oak Park',
    bullets: {
      es: [
        'Aleros horizontales en gran voladizo que anclan la casa a la llanura del Medio Oeste.',
        'Hogar-chimenea de ladrillo romano como anclaje gravitacional central de la planta.',
        'Destrucción de la caja victoriana: ventanas en esquina y espacio fluido continuo.',
      ],
      en: [
        'Deep cantilevered horizontal eaves anchoring the residence to the Midwest horizon.',
        'Central Roman-brick hearth core serving as gravitational anchor of the open plan.',
        'Destruction of the Victorian box via corner glazing and continuous flowing rooms.',
      ],
    },
  },
  {
    id: 'textile',
    code: '02 · 1923–1925',
    title: { es: 'Bloques Textiles (Textile Block)', en: 'Textile Block System' },
    plate: 'assets/works/wright/textile-block-axon.jpg',
    works: 'Millard («La Miniatura») · Storer · Freeman · Ennis',
    bullets: {
      es: [
        'Bloques prefabricados en relieve moldeados in situ con la arena del propio solar.',
        'Doble hoja tejida mediante varillas de acero horizontales y verticales inyectadas con mortero.',
        'Muro monolítico autoportante donde estructura, textura y celosía luminosa son un solo elemento.',
      ],
      en: [
        'Patterned concrete blocks cast on site from local ravine sand and gravel.',
        'Double-wythe wall woven together by horizontal and vertical grouted steel rods.',
        'Monolithic self-supporting membrane uniting structure, relief ornament, and light.',
      ],
    },
  },
  {
    id: 'usonian',
    code: '03 · 1936–1959',
    title: { es: 'Casa Usoniana', en: 'Usonian House' },
    plate: 'assets/works/wright/usonian-jacobs-lplan.jpg',
    works: 'Jacobs House I (UNESCO) · Pope-Leighey · Zimmerman · Rosenbaum',
    bullets: {
      es: [
        'Planta en L en una sola altura, ciega a la calle y totalmente acristalada hacia el jardín, con carport.',
        'Muros sándwich laminares de madera (board-and-batten) prefabricados sin yeso ni pintura.',
        'Losa de hormigón pigmentado «rojo Cherokee» con calefacción radiante por agua caliente.',
      ],
      en: [
        'Single-storey L-plan shielded from the street, opened to the garden, introducing the carport.',
        'Three-ply board-and-batten wood sandwich walls eliminating plaster and trim.',
        'Cherokee-red concrete floor slab pioneering radiant hydronic floor heating in the US.',
      ],
    },
  },
  {
    id: 'spiral',
    code: '04 · 1943–1959',
    title: { es: 'Espiral y Núcleo Arraigado (Taproot)', en: 'Spiral & Taproot Core' },
    plate: 'assets/works/wright/price-tower-taproot.jpg',
    works: 'Museo Guggenheim NY · Price Tower · Johnson Wax Research Tower',
    bullets: {
      es: [
        'Núcleo central estructural arraigado en el terreno («taproot») que libera las esquinas en voladizo.',
        'Rampa helicoidal continua sin compartimentación muraria iluminada por lucernario cenital.',
        'Geometrías no ortogonales (círculo, hexágono, triángulo 30°–60°) que sintetizan su madurez orgánica.',
      ],
      en: [
        'Deeply anchored central “taproot” concrete core freeing cantilevered floor plates at every corner.',
        'Continuous helical gallery ramp illuminated by a crowning glazed oculus dome.',
        'Non-orthogonal circular, hexagonal, and 30°–60° geometries defining his late organic synthesis.',
      ],
    },
  },
] as const;

const WRIGHT_STRUCTURES = [
  {
    id: 'fallingwater',
    tag: '1935–1939 · POSTENSADO 2002',
    title: { es: 'Voladizos de Fallingwater (Casa de la Cascada)', en: 'Fallingwater Cantilevers (Kaufmann House)' },
    plate: 'assets/works/wright/fallingwater-cantilever-plate.jpg',
    summary: {
      es: 'Bandejas de hormigón armado empotradas en la roca viva de Bear Run y ancladas al núcleo vertical de piedra. En 2002 Robert Silman Associates detuvo la flecha histórica (≈ 18 cm) mediante cables de acero postensado ocultos dentro de las vigas principales sin alterar su imagen exterior.',
      en: 'Reinforced-concrete trays cantilevered over Bear Run waterfall from a solid sandstone hearth core. In 2002 Robert Silman Associates halted historic deflection (≈ 18 cm) via concealed post-tensioned steel cables without altering its silhouette.',
    },
  },
  {
    id: 'johnson',
    tag: '1936–1950 · DENDRIFORME & TAPROOT',
    title: { es: 'Sistema Johnson Wax (Columna Dendriforme y Torre Taproot)', en: 'Johnson Wax System (Dendriform Column & Taproot Tower)' },
    plate: 'assets/works/wright/johnson-dendriform-taproot.jpg',
    summary: {
      es: 'Columnas huecas de hormigón armado con malla metálica fina que se estrechan hasta 23 cm en la base y se abren en cálices de 5,6 m (probadas en 1937 bajo 60 toneladas de carga, cinco veces lo exigido). La Torre de Investigación (1944–1950) alterna losas cuadradas y circulares en voladizo desde un único núcleo central arraigado 16 m en el terreno.',
      en: 'Hollow concrete lily-pad columns tapering to 23 cm bases and flaring to 5.6 m capitals (load-tested to 60 tons in 1937, 5× code). The 1950 Research Tower alternates square and circular cantilevered slabs off a single central core rooted 16 m underground.',
    },
  },
  {
    id: 'guggenheim',
    tag: '1943–1959 · GUNITE & RAMPA HELICOIDAL',
    title: { es: 'Rotonda del Guggenheim (Rampa Helicoidal y Muros Radiales)', en: 'Guggenheim Rotunda (Helical Ramp & Radial Web Walls)' },
    plate: 'assets/works/wright/guggenheim-rotunda-section.jpg',
    summary: {
      es: 'Una cinta continua de hormigón proyectado (gunite) asciende seis vueltas abriéndose hacia arriba como un zigurat invertido. Doce muros radiales portantes transfieren el peso de las rampas inclinadas y de la gran cúpula acristalada cenital hasta la cimentación anular.',
      en: 'A continuous ribbon of sprayed concrete (gunite) coils upward six turns as an inverted ziggurat. Twelve radial structural web walls channel gravity and lateral loads from the cantilevered ramp and crowning glass dome directly to the ring foundation.',
    },
  },
] as const;

function WrightDiagrams({ dark, lang, zoom }: { dark: boolean; lang: Language; zoom: (image: Zoom) => void }) {
  const es = lang === 'es';
  const [activeTypo, setActiveTypo] = useState<(typeof WRIGHT_TYPOLOGIES)[number]['id']>('prairie');
  const [activeStruct, setActiveStruct] = useState<(typeof WRIGHT_STRUCTURES)[number]['id']>('fallingwater');
  const selTypo = WRIGHT_TYPOLOGIES.find((x) => x.id === activeTypo) ?? WRIGHT_TYPOLOGIES[0];
  const selStruct = WRIGHT_STRUCTURES.find((x) => x.id === activeStruct) ?? WRIGHT_STRUCTURES[0];

  const kpis = [
    { val: '1.114', label: es ? 'Diseños catalogados (1885–1959)' : 'Cataloged designs (1885–1959)' },
    { val: '532', label: es ? 'Obras construidas (47,8 %)' : 'Built works (47.8%)' },
    { val: '380', label: es ? 'Conservadas (censo 2019)' : 'Extant structures (2019)' },
    { val: '8', label: es ? 'Sitios UNESCO (2019 · completos)' : 'UNESCO sites (2019 · complete)' },
    { val: '>24.000', label: es ? 'Láminas en Avery Library / MoMA' : 'Drawings at Avery Library / MoMA' },
  ];

  return (
    <section className="space-y-7">
      <div className="space-y-1.5">
        <div className="text-[11px] font-mono uppercase tracking-[0.2em] opacity-60">
          {es ? 'ATLAS TECTÓNICO Y SISTEMAS ORGÁNICOS · 1885–1959' : 'TECTONIC ATLAS & ORGANIC SYSTEMS · 1885–1959'}
        </div>
        <h2 className="text-2xl font-semibold tracking-tight">
          {es ? 'Frank Lloyd Wright · Tipologías, Ingeniería y Balance Patrimonial' : 'Frank Lloyd Wright · Typologies, Engineering & Heritage Census'}
        </h2>
      </div>

      {/* Quantitative Archive KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {kpis.map((k) => (
          <div key={k.val} className="rounded-xl border p-4 space-y-1">
            <div className="text-2xl font-semibold font-mono tracking-tight" style={{ color: 'var(--metal)' }}>{k.val}</div>
            <div className="text-[11px] opacity-75 leading-snug">{k.label}</div>
          </div>
        ))}
      </div>

      {/* Interactive Dual Engineering Labs */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* LAB A: 4 Tipologías Constructivas */}
        <div className="rounded-2xl border p-6 space-y-5 flex flex-col justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider opacity-60">
              {es ? 'Laboratorio 01 · Cuatro Sistemas Espaciales' : 'Lab 01 · Four Spatial Systems'}
            </span>
            <h3 className="text-lg font-semibold">
              {es ? 'Evolución Tipológica de la Arquitectura Orgánica' : 'Typological Evolution of Organic Architecture'}
            </h3>
          </div>

          <button
            type="button"
            className="cdx-photo rounded-xl border overflow-hidden aspect-[16/10] bg-white"
            onClick={() => zoom({ src: 'assets/codex/wright/flw_diagram_5.png', title: es ? 'Cuatro Sistemas Tipológicos de Frank Lloyd Wright' : 'Four Typological Systems of Frank Lloyd Wright' })}
            aria-label={es ? 'Ampliar lámina completa de tipologías' : 'Enlarge full typology plate'}
          >
            <img src={selTypo.plate} alt={t(selTypo.title, lang)} className="cdx-document bg-white" />
            <Maximize2 size={16} aria-hidden />
          </button>

          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {WRIGHT_TYPOLOGIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTypo(item.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition ${
                    activeTypo === item.id
                      ? dark ? 'bg-white text-black border-white' : 'bg-black text-white border-black'
                      : dark ? 'bg-white/[0.03] border-white/10 text-zinc-300' : 'bg-black/[0.03] border-black/10 text-zinc-700'
                  }`}
                >
                  <span className="font-mono text-[10px] opacity-65 mr-1">{item.code.split(' · ')[0]}</span>
                  <span>{t(item.title, lang)}</span>
                </button>
              ))}
            </div>

            <div className="p-4 rounded-xl border text-xs leading-relaxed space-y-2">
              <div className="flex items-center justify-between gap-2">
                <strong>{t(selTypo.title, lang)}</strong>
                <span className="font-mono text-[10px] opacity-65">{selTypo.code}</span>
              </div>
              <p className="text-[11px] opacity-70">{selTypo.works}</p>
              <ul className="space-y-1 list-disc pl-4">
                {(es ? selTypo.bullets.es : selTypo.bullets.en).map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* LAB B: 3 Sistemas Estructurales */}
        <div className="rounded-2xl border p-6 space-y-5 flex flex-col justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider opacity-60">
              {es ? 'Laboratorio 02 · Secciones Estructurales' : 'Lab 02 · Structural Cutaways'}
            </span>
            <h3 className="text-lg font-semibold">
              {es ? 'Voladizos, Columnas Dendriformes y Rampa en Gunite' : 'Cantilevers, Dendriform Columns & Gunite Ramp'}
            </h3>
          </div>

          <button
            type="button"
            className="cdx-photo rounded-xl border overflow-hidden aspect-[16/10] bg-white"
            onClick={() => zoom({ src: 'assets/codex/wright/flw_diagram_2.png', title: es ? 'Secciones estructurales: Fallingwater, Johnson Wax y Guggenheim' : 'Structural cutaways: Fallingwater, Johnson Wax & Guggenheim' })}
            aria-label={es ? 'Ampliar lámina estructural completa' : 'Enlarge full structural cutaway plate'}
          >
            <img src={selStruct.plate} alt={t(selStruct.title, lang)} className="cdx-document bg-white" />
            <Maximize2 size={16} aria-hidden />
          </button>

          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {WRIGHT_STRUCTURES.map((st, idx) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setActiveStruct(st.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition ${
                    activeStruct === st.id
                      ? dark ? 'bg-white text-black border-white' : 'bg-black text-white border-black'
                      : dark ? 'bg-white/[0.03] border-white/10 text-zinc-300' : 'bg-black/[0.03] border-black/10 text-zinc-700'
                  }`}
                >
                  <span className="font-mono text-[10px] opacity-65 mr-1">0{idx + 1}</span>
                  <span>{st.id === 'fallingwater' ? 'Fallingwater' : st.id === 'johnson' ? 'Johnson Wax' : 'Guggenheim NY'}</span>
                </button>
              ))}
            </div>

            <div className="p-4 rounded-xl border text-xs leading-relaxed space-y-1.5">
              <div className="font-mono text-[10px] opacity-65">{selStruct.tag}</div>
              <strong className="block">{t(selStruct.title, lang)}</strong>
              <p>{t(selStruct.summary, lang)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Archival Data Graphics (Click to Zoom Lightbox) */}
      <div className="space-y-3">
        <div className="text-[11px] font-mono uppercase tracking-[0.18em] opacity-60">
          {es ? 'INFOGRAFÍAS DE ARCHIVO · PULSA PARA AMPLIAR EN ALTA RESOLUCIÓN' : 'ARCHIVAL DATA CHARTS · CLICK TO INSPECT IN HIGH RESOLUTION'}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              src: 'assets/codex/wright/flw_diagram_4.png',
              title: es ? 'Balance cuantitativo (1.114 diseños · Archivo Avery & MoMA)' : 'Quantitative Corpus Balance (1,114 Designs · Avery & MoMA)',
              sub: es ? '532 construidas · 380 conservadas · >200.000 piezas documentales' : '532 built · 380 extant · >200,000 archival items',
            },
            {
              src: 'assets/codex/wright/flw_diagram_1.png',
              title: es ? 'Sistemas seriados y canon de los 8 sitios UNESCO (2019)' : 'Modular Series & 8 UNESCO World Heritage Sites (2019)',
              sub: es ? '25,723 ha de zona núcleo UNESCO · Usonian Automatic y Textile Block' : '25.723 ha UNESCO core zones · Usonian Automatic & Textile Block',
            },
            {
              src: 'assets/codex/wright/flw_diagram_3.png',
              title: es ? 'Siglo en tensión: demoliciones, traslados y obra póstuma (1922–2025)' : 'A Century in Tension: Demolitions, Relocations & Posthumous Works (1922–2025)',
              sub: es ? 'Larkin, Imperial Hotel Meiji-Mura, Marin County TAA y debates contemporáneos' : 'Larkin, Imperial Hotel Meiji-Mura, Marin County TAA & preservation debates',
            },
          ].map((chart) => (
            <button
              key={chart.src}
              type="button"
              onClick={() => zoom({ src: chart.src, title: chart.title })}
              className="rounded-xl border overflow-hidden text-left flex flex-col transition hover:border-[var(--metal)]"
            >
              <div className="cdx-photo aspect-[16/10] w-full bg-white">
                <img src={chart.src} alt={chart.title} loading="lazy" className="object-cover object-top" />
                <Maximize2 size={15} aria-hidden />
              </div>
              <div className="p-3.5 space-y-1">
                <strong className="block text-xs leading-snug">{chart.title}</strong>
                <span className="block text-[11px] opacity-65 leading-snug">{chart.sub}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

const VOL1_MASTERS_ORDER = [
  'wright',            // Left of Le Corbusier
  'le-corbusier',      // Center hero portrait!
  'mies',              // Right of Le Corbusier
  'gaudi',
  'moneo',
  'aalto',
  'gropius',
  'foster',
  'hadid',
  'gehry',
  'piano-rogers',
  'tadao-ando',
  'calatrava',
  'niemeyer',
  'torroja',
  'koolhaas',
  'zumthor',
  'siza',
  'toyo-ito',
  'herzog-de-meuron',
  'scarpa',
  'barragan',
  'i-m-pei',
  'jean-nouvel',
  'saarinen',
  'tange',
  'utzon',
  'candela',
  'eiffel',
  'brunelleschi',
  'miguel-angel',
  'palladio',
  'bernini',
  'borromini',
  'sinan',
  'ictino-calicrates',
];

const VOL1_MASTER_SET = new Set(VOL1_MASTERS_ORDER);

const ORDERED_CODEX_DIRECTORY: CodexDirectoryItem[] = [
  ...VOL1_MASTERS_ORDER
    .map((id) => CODEX_DIRECTORY.find((a) => a.id === id))
    .filter((a): a is CodexDirectoryItem => Boolean(a))
    .map((a) => ({ ...a, volume: 'VOL1' as ArchiveVolume })),
  ...CODEX_DIRECTORY
    .filter((a) => !VOL1_MASTER_SET.has(a.id))
    .map((a) => ({ ...a, volume: 'VOL2' as ArchiveVolume })),
];

function AuthorGallery({settings:{lang},reduced,suspended,onAuthor,onOpenWork,onOpenGlobeCut,initialChingPlateId}:CodexScreenProps) {
  const ui = archiveUI(lang);
  const text = recordText(lang);
  const [dirQuery, search] = useState('');
  const [volFilter, changeVolume] = useState<'ALL'|ArchiveVolume>('ALL');
  const [authorId, setAuthor] = useState('le-corbusier');
  const [directory, showDirectory] = useState(false);
  const [typing, setTyping] = useState(false);
  const [paused, pause] = useState(false);
  const [hover, setHover] = useState(false);
  const [showChing, setShowChing] = useState(Boolean(initialChingPlateId));
  const [showTar, setShowTar] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const filteredDirectory = useMemo(() => {
    const q = searchKey(dirQuery.trim());
    return ORDERED_CODEX_DIRECTORY.filter((item) => {
      if (volFilter !== 'ALL' && item.volume !== volFilter) return false;
      if (!q) return true;
      const hay = [
        item.name, t(item.eraLabel,lang), READINGS[item.id]?.place,
        item.nameEn ?? '',
        item.eraLabel.es,
        item.eraLabel.en,
        item.keyWork.es,
        item.keyWork.en,
        ...(worksByAuthor.get(item.id) ?? []).flatMap(w => [w.title.es, w.title.en,t(w.city,lang),t(w.title,lang)]),
      ]
        .join(' ');
      return searchKey(hay).includes(q);
    });
  }, [dirQuery, volFilter,lang]);


  const items = useMemo<Exhibit[]>(() => filteredDirectory.map((a,i) => {
    const ref = worksByAuthor.get(a.id)!;
    const pic = PORTRAITS[a.id]?.[0];
    const lc = a.id===LE_CORBUSIER_PROFILE.id;
    const quote = QUOTATIONS[a.id];
    const caption = lc ? t(LE_CORBUSIER_PROFILE.quote, lang)
      : quote ? '«' + t(quote.text,lang) + '»' : t(READINGS[a.id].concept,lang);
    const isObraCover = Boolean(pic?.kind && pic.kind.startsWith('obra'));
    const badge = isObraCover
      ? (lang === 'es' ? 'Obra emblemática' : 'Emblematic work')
      : (pic || lc ? undefined : text('example'));
    return {
      id:a.id, title:authorName(a,lang), number:folio(i+1),
      image:pic ? 'assets/codex/portraits/'+pic.file : lc ? LE_CORBUSIER_PROFILE.portrait : ref[0].image,
      caption, period:years(a,lang), badge,
    };
  }),[filteredDirectory,lang]);
  const foundIdx = filteredDirectory.findIndex(a => a.id===authorId);
  const defaultIdx = filteredDirectory.findIndex(a => a.id==='le-corbusier');
  const index = foundIdx >= 0 ? foundIdx : (defaultIdx >= 0 ? defaultIdx : 0);
  const active = filteredDirectory[index];
  const next = useCallback(() => setAuthor(filteredDirectory[(index+1)%items.length].id),[index,filteredDirectory,items.length]);
  const stopped = suspended || directory;
  useAdvance(!stopped && !reduced && !paused && !hover && !typing && items.length>1, active?.id, 11000, next);
  function select(i:number) {setAuthor(filteredDirectory[i].id); pause(true); dialog.current?.close();}
  function open() { if (active) {pause(true);onAuthor(active.id);} }
  const projects = active ? worksByAuthor.get(active.id)! : [];
  const background = projects.find(w=>w.hasInteractive3D) ?? projects[0];
  if (showTar) {
    return (
      <TeoriaTarPanel
        lang={lang}
        onClose={() => setShowTar(false)}
        onOpenAuthor={(id) => { setShowTar(false); onAuthor(id); }}
        onOpenWork={(id) => { setShowTar(false); onOpenWork(id); }}
      />
    );
  }
  if (showChing) {
    return (
      <ChingChronologyPanel
        lang={lang}
        initialPlateId={initialChingPlateId ?? undefined}
        onClose={() => setShowChing(false)}
        onOpenWork={(id) => { setShowChing(false); onOpenWork(id); }}
        onOpenGlobeCut={onOpenGlobeCut ? (snap, workId) => { setShowChing(false); onOpenGlobeCut(snap, workId); } : undefined}
      />
    );
  }
  return <main className="cdx cdx-hall" data-harq-authors dir={lang==='ar'?'rtl':'ltr'}>
    {background && <div className="cdx-wall" key={active.id} style={{backgroundImage:'url("'+background.image+'")'}}/>}
    <div className="hq-catalog-bar">
      <div className="hq-collections">
        {(['ALL','VOL1','VOL2'] as const).map((v,i) =>
          <button key={v} aria-pressed={volFilter===v} onClick={() => {changeVolume(v);setAuthor(v === 'VOL2' ? '' : 'le-corbusier');pause(true);}}>
            {i===0?ui('any'):i===1?'Vol. I':'Vol. II'}
            <small>{i===0?ORDERED_CODEX_DIRECTORY.length:ORDERED_CODEX_DIRECTORY.filter(a=>a.volume===v).length}</small>
          </button>)}
      </div>
      <div className="hq-find">
        <label><Search size={16}/><input type="search" data-author-search placeholder={text('names')} aria-label={text('names')}
          value={dirQuery} onFocus={() => setTyping(true)} onBlur={() => setTyping(false)}
          onKeyDown={e => {if(e.key==='Enter') open();}}
          onChange={e => {search(e.target.value); setAuthor(''); pause(true);}}/></label>
        <button title={ui('index')} disabled={!active} onClick={() => {
          showDirectory(true); dialog.current?.showModal();
          dialog.current?.querySelector('[aria-current=true]')?.scrollIntoView({block:'center'});
        }}><List size={17}/><span>{ui('index')}</span></button>
        <button
          type="button"
          onClick={() => { pause(true); setShowTar(true); }}
          data-codex-open-tar
          style={{ borderColor: 'rgba(228,197,135,0.6)', color: '#f6e2b4' }}
          title={lang === 'es' ? 'Teoría y pensamiento arquitectónico' : 'Architectural theory & thought'}
        >
          <Layers size={15}/><span>{lang === 'es' ? 'Teoría y Conceptos' : 'Theory & Concepts'}</span>
        </button>
        <button
          type="button"
          onClick={() => { pause(true); setShowChing(true); }}
          style={{ borderColor: 'rgba(228,197,135,0.48)', color: '#f5dfb0', background: 'rgba(228,197,135,0.08)' }}
          title={lang === 'es' ? 'Cronología Universal Comparada 3D (Ching Vol. I y II)' : 'Comparative 3D World Timeline (Ching Vol. I & II)'}
        >
          <Layers size={15}/><span>{lang === 'es' ? 'Cronología 3D · Ching' : '3D Timeline · Ching'}</span>
        </button>
      </div>
    </div>
    {active ? <>
      <div className="cdx-sigil" key={active.id}>
        <h1 className="hq-kicker">{ui('authors')} · {t(active.eraLabel,lang)}</h1>
        <p>{t(UI_TEXT.navWorks,lang)} · {folio(projects.length)}
          {ARCHITECT_PRITZKER[active.id] && '　 /　 Pritzker ' + ARCHITECT_PRITZKER[active.id].year}</p>
      </div>
      <ArchiveOrbit items={items} lang={lang} current={index} mode="authors" onSelect={select} onOpen={open}
        onStudio={() => {}} stopped={stopped} paused={paused} onPause={() => pause(p=>!p)}
        onHover={setHover} reduced={reduced} onInteract={() => pause(true)}/>
    </> : <div className="hq-none"><p className="hq-display">{text('noAuthors')}</p>
      <button className="hq-primary" onClick={()=>{search('');changeVolume('ALL');}}>{ui('reset')}</button>
    </div>}
    <dialog ref={dialog} className="hq-dialog hq-popover" data-panel="index" aria-label={ui('authors')}
      onClose={()=>showDirectory(false)} onClick={e => { if(e.target === dialog.current) dialog.current.close(); }}>
      <div><header><h2 className="hq-display">{ui('authors')}</h2>
        <button onClick={()=>dialog.current?.close()} title={t(UI_TEXT.closeLabel,lang)}><X size={20}/></button>
      </header>
      <div className="hq-contents">
        {filteredDirectory.map((a,i) => <button key={a.id} aria-current={i===index} onClick={() => select(i)}>
          <small>{folio(i+1)}</small><div><strong>{authorName(a,lang)}</strong>
            <p>{t(a.eraLabel,lang)} · {years(a,lang)} · {worksByAuthor.get(a.id)?.length} {t(UI_TEXT.navWorks,lang)}
            {ARCHITECT_PRITZKER[a.id] && ' · Pritzker ' + ARCHITECT_PRITZKER[a.id].year}</p>
          </div><ChevronRight size={16}/>
        </button>)}
      </div></div>
    </dialog>
  </main>;
}

type Chapter = 'reading'|'works'|'diagrams'|'archive';
type TimelineSort = 'asc'|'desc'|'alpha'|'3d';

function OrganicWavesBg() {
  return (
    <svg className="cdx-org-waves" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="cdxTitaniumGroove" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.11" />
          <stop offset="50%" stopColor="#8d96a6" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="cdxBrassLine" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ecc780" stopOpacity="0.46" />
          <stop offset="55%" stopColor="#a78446" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#ecc780" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Subtle engraved machined architectural relief curves in matte titanium */}
      <path d="M 1020 -30 C 1100 180, 1260 220, 1480 180" fill="none" stroke="rgba(0,0,0,0.48)" strokeWidth="4" />
      <path d="M 1020 -28 C 1100 182, 1260 222, 1480 182" fill="none" stroke="url(#cdxBrassLine)" strokeWidth="1.2" />
      <path d="M 1490 95 C 1230 140, 1140 310, 1295 520 C 1410 680, 1260 855, 1020 930" fill="none" stroke="rgba(0,0,0,0.44)" strokeWidth="3.5" />
      <path d="M 1490 97 C 1230 142, 1140 312, 1295 522 C 1410 682, 1260 857, 1020 932" fill="none" stroke="url(#cdxBrassLine)" strokeWidth="1.1" />
      <path d="M -50 160 C 170 90, 290 290, 130 490 C 10 650, 160 850, 400 930" fill="none" stroke="rgba(0,0,0,0.42)" strokeWidth="3" />
      <path d="M -50 162 C 170 92, 290 292, 130 492 C 10 652, 160 852, 400 932" fill="none" stroke="url(#cdxTitaniumGroove)" strokeWidth="1" />
      <path d="M 280 -20 C 460 110, 740 85, 920 -20" fill="none" stroke="url(#cdxTitaniumGroove)" strokeWidth="1.1" />
    </svg>
  );
}

function OrganicPortrait({ author, lang, work, zoom }: {
  author: CodexDirectoryItem; lang: Language; work?: ArchiveWork; zoom: (image: Zoom) => void;
}) {
  const [index, setIndex] = useState(0);
  useEffect(() => { setIndex(0); }, [author.id]);
  const pictures = PORTRAITS[author.id] ?? [];
  const pic = pictures[index] ?? pictures[0];
  const lc = author.id === LE_CORBUSIER_PROFILE.id;
  const es = lang === 'es';
  const name = authorName(author, lang);
  const src = pic ? 'assets/codex/portraits/' + pic.file : lc ? LE_CORBUSIER_PROFILE.portrait : work?.image;
  const title = pic?.subject ?? (!pic && !lc && work ? t(work.title, lang) : name);
  const isFallbackWork = !pic && !lc;
  const tagLabel = isFallbackWork
    ? (es ? 'Obra de ref. · Sin retrato documentado' : 'Ref. work · No documented portrait')
    : pic && pic.kind && pic.kind !== 'retrato'
      ? (es ? pic.badgeEs : pic.badgeEn)
      : undefined;
  const resText = pic?.origWidth && pic?.origHeight ? ` · ${pic.origWidth}×${pic.origHeight} px` : '';

  if (!src) {
    return (
      <div className="cdx-org-portrait-empty" data-org-no-portrait>
        {es ? 'Sin retrato documentado en el archivo.' : 'No documented portrait in the archive.'}
      </div>
    );
  }

  return (
    <figure className="m-0 space-y-2">
      <button
        type="button"
        className="cdx-org-portrait-frame"
        data-org-portrait-kind={pic?.kind ?? (lc ? 'retrato' : 'fallback')}
        onClick={() => zoom({ src, title })}
        aria-label={(es ? 'Ampliar · ' : 'Enlarge · ') + title}
      >
        <img src={src} alt={title} />
        {tagLabel && (
          <span className="cdx-org-no-portrait-tag" data-org-no-portrait={isFallbackWork || pic?.kind?.startsWith('obra') ? '' : undefined}>
            {tagLabel}
          </span>
        )}
        <span className="cdx-org-portrait-zoom" aria-hidden="true">
          <Maximize2 size={13} />
        </span>
      </button>

      {pictures.length > 1 && (
        <div className="cdx-org-pic-chips" data-org-portrait-variants>
          {pictures.map((photo, i) => (
            <button key={photo.file + '-' + i} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>
              {photo.subject || (photo.isArchivePrev ? (es ? 'Archivo previo' : 'Prior archive') : (es ? `Vista ${i + 1}` : `View ${i + 1}`))}
            </button>
          ))}
        </div>
      )}

      {pic ? (
        <figcaption className="cdx-org-credit" data-org-portrait-credit>
          {pic.subject && <strong>{pic.subject} · </strong>}
          <span className="cdx-source">
            {pic.credit} · {pic.license === 'Public domain' && es ? 'Dominio público' : pic.license}{resText}
          </span>
          {(es ? pic.noteEs : pic.noteEn) && (
            <span className="block opacity-80 mt-0.5">{es ? pic.noteEs : pic.noteEn}</span>
          )}
        </figcaption>
      ) : !lc && (
        <figcaption className="cdx-org-credit">
          {title} · {es ? 'Obra de referencia. Sin retrato documentado en el archivo.' : 'Reference work. No documented portrait in the archive.'}
        </figcaption>
      )}
    </figure>
  );
}

function primaryCityForWorks(works: ArchiveWork[], lang: Language): string | null {
  if (!works.length) return null;
  const counts = new Map<string, number>();
  for (const w of works) {
    const city = t(w.city, lang).trim();
    if (!city) continue;
    counts.set(city, (counts.get(city) ?? 0) + 1);
  }
  let best: string | null = null;
  let bestCount = 0;
  for (const [city, c] of counts.entries()) {
    if (c > bestCount) { best = city; bestCount = c; }
  }
  return best;
}

function AuthorProfile({settings:{lang,theme},author,onOpenWork,onOpenWork3D,reduced,suspended}:CodexScreenProps & {author:CodexDirectoryItem}) {
  const ui = recordText(lang);
  const profile = LE_CORBUSIER_PROFILE;
  const lc = author.id === profile.id;
  const isWright = author.id === 'wright';
  const hasDiagrams = lc || isWright;
  const es = lang === 'es';
  const dark = theme === 'dark';
  const works = worksByAuthor.get(author.id) ?? [];
  const reading = READINGS[author.id];
  const quote = QUOTATIONS[author.id];
  const [chapter,setChapter] = useState<Chapter>('reading');
  const [zoomImg,setZoomImg] = useState<Zoom|null>(null);
  const [index,setIndex] = useState(0);
  const [domino,setDomino] = useState(false);
  const [paused,pause] = useState(false);
  const [hover,setHover] = useState(false);
  const [organizeOpen, setOrganizeOpen] = useState(false);
  const [timelineSort, setTimelineSort] = useState<TimelineSort>('asc');
  const [knobAngle, setKnobAngle] = useState(0);
  const primary = works.find(w => w.hasInteractive3D);
  const selected = works[index] ?? works[0];
  const mainCity = lc ? 'París' : primaryCityForWorks(works, lang);

  const sortedTimelineWorks = useMemo(() => {
    const list = [...works];
    if (timelineSort === 'desc') return list.sort((a, b) => b.yearSort - a.yearSort);
    if (timelineSort === 'alpha') return list.sort((a, b) => t(a.title, lang).localeCompare(t(b.title, lang)));
    if (timelineSort === '3d') return list.filter((w) => w.hasInteractive3D).sort((a, b) => a.yearSort - b.yearSort);
    return list.sort((a, b) => a.yearSort - b.yearSort);
  }, [works, timelineSort, lang]);

  const inlineWorks = useMemo(
    () => (sortedTimelineWorks.length > 0 ? sortedTimelineWorks : works),
    [sortedTimelineWorks, works],
  );
  const inlineEntries = useMemo<Exhibit[]>(() => inlineWorks.map((w) => ({
    id: w.id, title: t(w.title, lang), period: t(w.dateLabel, lang), number: '#' + w.numberCode, image: w.image,
    caption: t(w.location, lang), studio: w.hasInteractive3D ? ui(w.hasFull3DStudio ? 'studio' : 'model') : undefined,
  })), [inlineWorks, lang]);
  const [inlineIndex, setInlineIndex] = useState(0);
  const safeInlineIndex = inlineWorks.length ? Math.min(inlineIndex, inlineWorks.length - 1) : 0;
  const inlineSelected = inlineWorks[safeInlineIndex] ?? inlineWorks[0];
  const stepInlineOrbit = useCallback((dir: -1 | 1) => {
    if (!inlineWorks.length) return;
    const nextIdx = (safeInlineIndex + dir + inlineWorks.length) % inlineWorks.length;
    setInlineIndex(nextIdx);
    const orig = works.findIndex((w) => w.id === inlineWorks[nextIdx]?.id);
    if (orig >= 0) setIndex(orig);
    setKnobAngle((a) => a + dir * 36);
    pause(true);
  }, [inlineWorks, safeInlineIndex, works]);

  const entries = useMemo<Exhibit[]>(()=>works.map(w=>({
    id:w.id, title:t(w.title,lang), period:t(w.dateLabel,lang), number:'#'+w.numberCode, image:w.image,
    caption:t(w.location,lang), studio:w.hasInteractive3D ? ui(w.hasFull3DStudio?'studio':'model') : undefined,
  })),[works,lang]);
  const next = useCallback(()=>setIndex(i => works.length ? (i+1)%works.length : 0),[works.length]);
  useAdvance(chapter==='works' && !reduced && !suspended && !hover && !paused && works.length>1, selected?.id ?? '',9000,next);
  const showWork = (i:number) => {setIndex(i);setDomino(false);pause(true);};
  const go = (tab:Chapter) => {setChapter(tab);setHover(false);setDomino(false);};
  const tabs:Chapter[] = ['reading','works',...(hasDiagrams ? ['diagrams' as const] : []),'archive'];
  const name = authorName(author,lang);
  const worksLabel = t(UI_TEXT.navWorks,lang);

  useEffect(() => {
    setOrganizeOpen(false);
    setTimelineSort('asc');
    setChapter('reading');
    setIndex(0);
    setInlineIndex(0);
  }, [author.id]);

  useEffect(() => {
    setInlineIndex(0);
  }, [timelineSort]);

  return (
    <main className="cdx cdx-profile cdx-org-mode" data-harq-profile={author.id} dir={lang==='ar'?'rtl':'ltr'}>
      <OrganicWavesBg />

      <nav className="cdx-tabs" aria-label={name}>
        <span className="cdx-signature">
          <span className="cdx-nm-sig-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path d="M4 9.5 12 5l8 4.5H4Z" strokeLinejoin="round" />
              <path d="M7 11v6.5M12 11v6.5M17 11v6.5M4.5 18.5h15" strokeLinecap="round" />
            </svg>
          </span>
          <span>{chapter==='reading' ? t(UI_TEXT.navCodex,lang) : name}</span>
        </span>
        {tabs.map(tab => (
          <button key={tab} type="button" data-chapter={tab} aria-pressed={chapter===tab} onClick={()=>go(tab)}>
            {tab==='works' ? `${worksLabel} · ${works.length}` : ui(tab)}
          </button>
        ))}
      </nav>

      {chapter==='works' && selected ? (
        <>
          <div className="cdx-wall" style={{backgroundImage:'url("'+selected.image+'")'}}/>
          <ArchiveOrbit items={entries} lang={lang} current={index} mode="works" onSelect={showWork}
            onOpen={()=>{pause(true);onOpenWork(selected.id);}} onStudio={()=>{pause(true);onOpenWork3D(selected.id);}}
            stopped={suspended} reduced={reduced} paused={paused} onPause={()=>pause(p=>!p)}
            onHover={setHover} onInteract={()=>pause(true)}/>
        </>
      ) : (
        <div className="cdx-scroll" key={chapter}>
          {chapter==='reading' && (
            <section className="cdx-org-cover">
              {/* LEFT HARDWARE COLUMN: EXTRUDED PORTRAIT CHASSIS + 3D DISTINCTION MEDALLION BAY */}
              <aside className="cdx-org-left">
                <div className="cdx-nm-chassis">
                  <OrganicPortrait author={author} lang={lang} work={works[0]} zoom={setZoomImg} />

                  <dl className="cdx-org-meta">
                    <div>
                      <dt>{lc ? (es ? 'Nombre de nacimiento' : 'Birth name') : (es ? 'Nombre' : 'Name')}</dt>
                      <dd>{lc ? profile.legalName : authorName(author, lang)}</dd>
                    </div>
                    <div>
                      <dt>{es ? 'Nacimiento – Muerte' : ui('life')}</dt>
                      <dd>{lc && es ? profile.lifespan : years(author, lang)}</dd>
                    </div>
                    {reading && (
                      <div>
                        <dt>{es ? 'Lugar de nacimiento' : ui('origin')}</dt>
                        <dd>{lc ? t(profile.birthPlace, lang) : reading.place}</dd>
                      </div>
                    )}
                    <div>
                      <dt>{es ? 'Obras principales' : ui('reference')}</dt>
                      <dd>{t(author.keyWork, lang)}</dd>
                    </div>
                    {mainCity && (
                      <div>
                        <dt>{es ? 'Ciudad principal' : 'Primary city'}</dt>
                        <dd>{mainCity}</dd>
                      </div>
                    )}
                  </dl>
                </div>

                <DistinctionMedallionModule author={author} works={works} lang={lang} />
              </aside>

              {/* RIGHT EDITORIAL HARDWARE COLUMN */}
              <div className="cdx-org-right">
                <div>
                  <span className="cdx-org-kicker">
                    {author.volume === 'VOL1' ? 'VOL. I' : 'VOL. II'} · {t(author.eraLabel, lang)} · {years(author, lang)}
                  </span>
                  <h1 className="cdx-org-name">{name}</h1>
                </div>

                {(lc || quote) && (
                  <blockquote className="cdx-org-quote" data-org-quote>
                    <div className="cdx-nm-quote-body">
                      <p>{lc ? t(profile.quote, lang) : es ? `«${quote.text.es}»` : `“${quote.text.en}”`}</p>
                      <footer>
                        {lc ? profile.quoteSource : <ExternalLink url={quote.url}>{quote.attribution}</ExternalLink>}
                      </footer>
                    </div>
                    <div className="cdx-nm-quote-rail" aria-hidden="true" />
                  </blockquote>
                )}

                <p className="cdx-org-bio">{t(lc ? profile.overview : author.bio, lang)}</p>

                {reading && (
                  <section className="cdx-org-concepts" data-org-concepts>
                    <div className="cdx-nm-concept-chassis">
                      <span className="cdx-org-section-label">
                        {es ? 'Conceptos y aportes' : ui('theory')}
                      </span>
                      <div className="cdx-org-concept-body">
                        <h3>{t(reading.concept, lang)}</h3>
                        <p>{t(reading.impact, lang)}</p>
                      </div>
                    </div>
                    <div className="cdx-nm-concept-rail" aria-hidden="true">
                      <div className="cdx-nm-concept-groove">
                        <span className="cdx-nm-concept-pin" />
                        <span className="cdx-nm-concept-pin is-second" />
                      </div>
                    </div>
                  </section>
                )}

                <div className="cdx-org-actions">
                  <button type="button" className="is-gold" data-profile-works onClick={() => go('works')}>
                    <span>{worksLabel} ({works.length})</span>
                    <ArrowUpRight size={14} />
                  </button>
                  {primary && (
                    <button type="button" className="is-glass" onClick={() => onOpenWork3D(primary.id)}>
                      <Box size={14} />
                      <span>{t(primary.title, lang)} · 3D</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="is-glass"
                    data-org-organize-toggle
                    aria-pressed={organizeOpen}
                    onClick={() => setOrganizeOpen((v) => !v)}
                  >
                    <SlidersHorizontal size={13} />
                    <span>{es ? 'Organizar' : 'Organize'}</span>
                  </button>
                  {hasDiagrams && (
                    <button type="button" className="is-glass" onClick={() => go('diagrams')}>
                      <span>{ui('diagrams')}</span>
                      <ArrowUpRight size={13} />
                    </button>
                  )}
                </div>

                {organizeOpen && (
                  <div className="cdx-org-sort-bar" data-org-sort-bar role="group" aria-label={es ? 'Organizar cronología' : 'Sort timeline'}>
                    {([
                      { id: 'asc' as TimelineSort, label: es ? 'Cronológico ↑' : 'Chronological ↑' },
                      { id: 'desc' as TimelineSort, label: es ? 'Más reciente ↓' : 'Newest ↓' },
                      { id: 'alpha' as TimelineSort, label: es ? 'Alfabético A–Z' : 'A–Z' },
                      { id: '3d' as TimelineSort, label: es ? 'Solo 3D' : '3D only' },
                    ]).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={timelineSort === opt.id}
                        onClick={() => setTimelineSort(opt.id)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}

                {inlineSelected && (
                  <div className="cdx-org-inline-orbit" data-org-inline-orbit>
                    {inlineWorks.length > 1 && (
                      <>
                        <button
                          type="button"
                          className="cdx-nm-knob is-left"
                          data-nm-knob="prev"
                          aria-label={es ? 'Obra anterior' : 'Previous work'}
                          title={es ? 'Girar · Obra anterior' : 'Turn · Previous work'}
                          style={{ transform: `rotate(${knobAngle}deg)` }}
                          onClick={() => stepInlineOrbit(-1)}
                        >
                          <span className="cdx-nm-knob-cap" />
                        </button>
                        <button
                          type="button"
                          className="cdx-nm-knob is-right"
                          data-nm-knob="next"
                          aria-label={es ? 'Obra siguiente' : 'Next work'}
                          title={es ? 'Girar · Obra siguiente' : 'Turn · Next work'}
                          style={{ transform: `rotate(${-knobAngle}deg)` }}
                          onClick={() => stepInlineOrbit(1)}
                        >
                          <span className="cdx-nm-knob-cap" />
                        </button>
                      </>
                    )}
                    <ArchiveOrbit
                      items={inlineEntries}
                      lang={lang}
                      current={safeInlineIndex}
                      mode="works"
                      onSelect={(i) => {
                        setInlineIndex(i);
                        const orig = works.findIndex((w) => w.id === inlineWorks[i]?.id);
                        if (orig >= 0) setIndex(orig);
                        pause(true);
                      }}
                      onOpen={() => {
                        pause(true);
                        onOpenWork(inlineSelected.id);
                      }}
                      onStudio={() => {
                        pause(true);
                        onOpenWork3D(inlineSelected.id);
                      }}
                      stopped={suspended || chapter !== 'reading'}
                      reduced={reduced}
                      paused={paused}
                      onPause={() => pause((p) => !p)}
                      onHover={setHover}
                      onInteract={() => pause(true)}
                    />
                  </div>
                )}

                <section className="cdx-org-timeline-wrap" data-org-timeline>
                  <span className="cdx-org-section-label">{es ? 'Cronología' : ui('about')}</span>
                  {lc && timelineSort === 'asc' ? (
                    <div className="cdx-org-timeline-track">
                      {profile.chronology.map((c) => (
                        <article key={c.years} className="cdx-org-tcard">
                          <span className="cdx-org-tcard-year">{c.years}</span>
                          <h4>{t(c.stage, lang)}</h4>
                          <p>{t(c.detail, lang)}</p>
                        </article>
                      ))}
                    </div>
                  ) : sortedTimelineWorks.length > 0 ? (
                    <div className="cdx-org-timeline-track">
                      {sortedTimelineWorks.map((work) => (
                        <button
                          key={work.id}
                          type="button"
                          className="cdx-org-tcard"
                          onClick={() => { showWork(works.indexOf(work)); go('works'); }}
                        >
                          <span className="cdx-org-tcard-year">
                            <span>{t(work.dateLabel, lang)}</span>
                            <ArrowUpRight size={12} />
                          </span>
                          <h4>{t(work.title, lang)}</h4>
                          <p>{t(work.location, lang)}</p>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="cdx-org-empty-note" data-org-timeline-empty>
                      {timelineSort === '3d'
                        ? (es ? 'Este arquitecto no tiene modelos 3D activos todavía.' : 'No active 3D models for this architect yet.')
                        : (es ? 'Cronología pendiente en el archivo.' : 'Chronology pending in archive.')}
                    </p>
                  )}
                </section>
                {author.id === 'mies' && <MiesCompleteArchive es={es} />}
                {author.id === 'wright' && (
                  <section
                    className="cdx-org-timeline-wrap"
                    data-flw-habs-panel
                    style={{
                      marginTop: 18,
                      padding: 16,
                      borderRadius: 16,
                      border: '1px solid rgba(201,162,39,0.34)',
                      background: 'rgba(18,16,13,0.72)',
                    }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <span className="cdx-org-section-label" style={{ margin: 0 }}>
                        {es
                          ? `Archivo Frank Lloyd Wright · Inventario HABS / LOC (${FLW_CORPUS_SUMMARY.habsWorksDocumented} obras · ${FLW_CORPUS_SUMMARY.habsPlatesTotal} láminas)`
                          : `Frank Lloyd Wright Archive · HABS / LOC Inventory (${FLW_CORPUS_SUMMARY.habsWorksDocumented} works · ${FLW_CORPUS_SUMMARY.habsPlatesTotal} plates)`}
                      </span>
                      <span className="font-mono text-[10px] text-[#e8d9a8]/80">
                        {es
                          ? `${FLW_CORPUS_SUMMARY.worksActiveInHarq} en HARQ · ${FLW_CORPUS_SUMMARY.unesco2019Count} UNESCO 2019 · ${FLW_CORPUS_SUMMARY.selectionPendingNoCoords} sel. pendientes`
                          : `${FLW_CORPUS_SUMMARY.worksActiveInHarq} in HARQ · ${FLW_CORPUS_SUMMARY.unesco2019Count} UNESCO 2019 · ${FLW_CORPUS_SUMMARY.selectionPendingNoCoords} pending`}
                      </span>
                    </div>
                    <p className="text-[11.5px] leading-relaxed text-[#d9ccb2]/85 mb-3">
                      {es ? FLW_CORPUS_SUMMARY.noteEs : FLW_CORPUS_SUMMARY.noteEn}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {FLW_HABS_SURVEYS.map((survey) => {
                        const clickable = Boolean(survey.workId);
                        const cardStyle: React.CSSProperties = {
                          textAlign: 'left',
                          padding: '8px 10px',
                          borderRadius: 10,
                          border: clickable ? '1px solid rgba(201,162,39,0.45)' : '1px solid rgba(232,217,168,0.16)',
                          background: clickable ? 'rgba(201,162,39,0.09)' : 'rgba(255,255,255,0.02)',
                          color: '#f0e6ce',
                        };
                        const body = (
                          <>
                            <div className="flex items-center justify-between gap-2">
                              <strong className="text-[11.5px] font-medium">
                                #{survey.selectionNumber} · {es ? survey.nameEs : survey.nameEn}
                              </strong>
                              <span className="font-mono text-[10px] text-[#c9a227] shrink-0">
                                {survey.plateCount} {es ? 'lám.' : 'sh.'}
                              </span>
                            </div>
                            <div className="font-mono text-[9.5px] text-[#b8ac96] mt-0.5">
                              {survey.habsCode} · {survey.locId}
                            </div>
                            <div className="text-[10px] text-[#b8ac96]/90 mt-0.5">
                              {es ? survey.scaleNoteEs : survey.scaleNoteEn}
                            </div>
                          </>
                        );
                        return clickable ? (
                          <button
                            key={survey.habsCode}
                            type="button"
                            style={{ ...cardStyle, cursor: 'pointer' }}
                            onClick={() => onOpenWork(survey.workId!)}
                          >
                            {body}
                          </button>
                        ) : (
                          <div key={survey.habsCode} style={cardStyle}>
                            {body}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}
              </div>
            </section>
          )}
          {chapter==='diagrams' && lc && <div className="cdx-le"><LeCorbusierDiagrams dark={dark} lang={lang}/></div>}
          {chapter==='diagrams' && isWright && <div className="cdx-le"><WrightDiagrams dark={dark} lang={lang} zoom={setZoomImg}/></div>}
          {chapter==='archive' && selected && (
            <section>
              <div className="cdx-label">{ui('archive')} / {name}</div>
              <div className="cdx-docs">
                {works.map((work,i) => <button key={work.id} aria-pressed={!domino && i===index} onClick={()=>showWork(i)}>{t(work.title,lang)}</button>)}
                {lc && <button aria-pressed={domino} onClick={()=>setDomino(true)}>Dom-Ino</button>}
              </div>
              <WorkCard key={domino ? 'dom-ino' : selected.id} work={domino ? undefined : selected} original={lc ? studies.get(domino ? 'dom-ino' : selected.id) : undefined}
                lang={lang} zoom={setZoomImg} open={onOpenWork} open3D={onOpenWork3D}/>
            </section>
          )}
        </div>
      )}
      {zoomImg && <PhotoDialog image={zoomImg} close={()=>setZoomImg(null)} lang={lang}/>}
    </main>
  );
}

export function CodexScreen(props:CodexScreenProps) {
  const author = ORDERED_CODEX_DIRECTORY.find(a=>a.id===props.initialAuthorId);
  return author ? <AuthorProfile {...props} author={author}/> : <AuthorGallery {...props}/>;
}

