import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Box, Maximize2, Search, X } from 'lucide-react';
import type { AppSettings, ArchiveVolume, CodexWorkEntry, Language, WorkItem } from '@/types/harq';
import { CODEX_DIRECTORY, LE_CORBUSIER_PROFILE, type CodexDirectoryItem } from '@/data/codex';
import { ARCHITECT_PRITZKER } from '@/data/distinctions';
import { WORKS } from '@/data/catalog';
import { DocomomoIcon, PritzkerIcon, UnescoIcon } from '@/components/ui/DistinctionBadges';
import { t } from '@/data/translations';
import { BIOGRAPHIES, PORTRAITS } from '@/data/architectMedia';
import { AIA_GOLD_MEDALS, QUOTATIONS, READINGS, STIRLING_SHORTLIST_2014 } from '@/data/architectProfiles';
import './codex.css';

interface CodexScreenProps {
  settings: AppSettings;
  onOpenWork?: (id: string) => void;
  onOpenWork3D?: (id: string) => void;
  initialAuthorId?: string | null;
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

const worksByAuthor = new Map<string, WorkItem[]>();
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

function ExternalLink({ url, children }: { url: string; children: React.ReactNode }) {
  return <a className="cdx-source" href={url} target="_blank" rel="noreferrer">{children} ↗</a>;
}

function PortraitPanel({ author, lang, work, zoom }: {
  author: CodexDirectoryItem; lang: Language; work?: WorkItem; zoom: (image: Zoom) => void;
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
        <img src={src} alt={title} className="grayscale contrast-110" />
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
  work?: WorkItem; original?: CodexWorkEntry; lang: Language; zoom: (image: Zoom) => void;
  open?: (id: string) => void; open3D?: (id: string) => void;
}) {
  const entry = original ?? work;
  if (!entry) return null;
  const es = lang === 'es';
  const title = t(entry.title, lang);
  const images = Array.from(new Set([entry.image, original?.secondaryImage, work?.planImage, ...(work?.secondaryImages ?? [])]))
    .filter((src): src is string => Boolean(src));
  const disputed = work && ['panteon', 'erecteion', 'sainte-chapelle', 'teatro-epidauro'].includes(work.id);
  return (
    <article id={'codex-work-' + (work?.id ?? entry.id)} className="cdx-project rounded-2xl border overflow-hidden">
      <div className="cdx-gallery" data-count={images.length}>
        {images.map((src, index) => {
          const caption = src === work?.planImage && work.planCaption ? title + ' · ' + t(work.planCaption, lang) : title;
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
          <div><dt>{es ? 'Dimensiones' : 'Dimensions'}</dt><dd>{work ? t(work.dimensions, lang) : original?.dimensions}</dd></div>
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

export const CodexScreen: React.FC<CodexScreenProps> = ({ settings, onOpenWork, onOpenWork3D, initialAuthorId }) => {
  const { lang, theme } = settings;
  const dark = theme === 'dark';
  const es = lang === 'es';
  const [author, setAuthor] = useState<CodexDirectoryItem>(() => {
    if (initialAuthorId) {
      const found = CODEX_DIRECTORY.find((a) => a.id === initialAuthorId);
      if (found) return found;
    }
    return CODEX_DIRECTORY[0];
  });
  const [dirQuery, setDirQuery] = useState('');
  const [volFilter, setVolFilter] = useState<'ALL' | ArchiveVolume>('ALL');
  const [zoomImg, setZoomImg] = useState<Zoom | null>(null);

  useEffect(() => {
    if (!initialAuthorId) return;
    const found = CODEX_DIRECTORY.find((a) => a.id === initialAuthorId);
    if (found) setAuthor(found);
  }, [initialAuthorId]);

  const filteredDirectory = useMemo(() => {
    const q = searchKey(dirQuery.trim());
    return CODEX_DIRECTORY.filter((item) => {
      if (volFilter !== 'ALL' && item.volume !== volFilter) return false;
      if (!q) return true;
      const hay = [
        item.name,
        item.nameEn ?? '',
        item.eraLabel.es,
        item.eraLabel.en,
        item.keyWork.es,
        item.keyWork.en,
        ...(worksByAuthor.get(item.id) ?? []).flatMap(w => [w.title.es, w.title.en]),
      ]
        .join(' ');
      return searchKey(hay).includes(q);
    });
  }, [dirQuery, volFilter]);

  const profile = LE_CORBUSIER_PROFILE;
  const lc = author.id === profile.id;
  const works = worksByAuthor.get(author.id) ?? [];
  const sources = [...new Set([...(lc ? profile.bibliography : []), ...works.flatMap(w => w.sources)])];
  const reading = READINGS[author.id];
  const quote = QUOTATIONS[author.id];
  const directory = es ? 'Arquitectos' : 'Architects';
  return (
    <div className="cdx" data-theme={theme}>
      <aside className="cdx-directory">
        <header>
          <span className="cdx-label">{es ? 'Códex' : 'Codex'} / {CODEX_DIRECTORY.length}</span>
          <h2>{directory}</h2>
          <div className="cdx-dir-controls">
            <div className="cdx-dir-search">
              <Search size={13} aria-hidden />
              <input
                type="text"
                value={dirQuery}
                onChange={(e) => setDirQuery(e.target.value)}
                placeholder={es ? 'Filtrar arquitecto u obra...' : 'Filter architect or work...'}
                aria-label={es ? 'Filtrar arquitectos' : 'Filter architects'}
              />
              {dirQuery && (
                <button type="button" className="cdx-dir-clear" onClick={() => setDirQuery('')} aria-label={es ? 'Borrar filtro' : 'Clear'}>
                  <X size={12} />
                </button>
              )}
            </div>
            <div className="cdx-vol-tabs">
              {(['ALL', 'VOL1', 'VOL2'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  data-active={volFilter === v ? 'true' : undefined}
                  onClick={() => setVolFilter(v)}
                >
                  {v === 'ALL' ? (es ? 'Todos' : 'All') : v === 'VOL1' ? 'Vol. I' : 'Vol. II'}
                </button>
              ))}
            </div>
          </div>
        </header>
        <select aria-label={directory} value={author.id}
          onChange={e => setAuthor(CODEX_DIRECTORY.find(a => a.id === e.target.value)!)}>
          {CODEX_DIRECTORY.map(item => <option key={item.id} value={item.id}>{authorName(item,lang)}</option>)}
        </select>
        <nav aria-label={directory}>
          {filteredDirectory.map((item, i) => {
            const count = worksByAuthor.get(item.id)?.length ?? 0;
            const pzk = ARCHITECT_PRITZKER[item.id];
            return (
              <button key={item.id} type="button" aria-current={item.id === author.id ? 'true' : undefined}
                onClick={() => setAuthor(item)}>
                <span>{String(i + 1).padStart(2, '0')}</span>
                <span>
                  {authorName(item,lang)}
                  <small>
                    {t(item.eraLabel,lang)} · {count} {count === 1 ? (es ? 'obra' : 'work') : (es ? 'obras' : 'works')}
                    {pzk ? ` · Pritzker ${pzk.year}` : ''}
                  </small>
                </span>
              </button>
            );
          })}
        </nav>
      </aside>

      <main key={author.id} className="cdx-read cdx-le space-y-12">
        <section className="flex flex-col lg:flex-row gap-8 items-start pb-8 border-b border-current/10">
          <div className="w-full sm:w-64 lg:w-72 shrink-0 space-y-4">
            <PortraitPanel author={author} lang={lang} work={works[0]} zoom={setZoomImg} />
            <dl className="cdx-facts space-y-2.5">
              <div>
                <dt>{lc ? (es ? 'Nombre de nacimiento' : 'Birth name') : (es ? 'Nombre' : 'Name')}</dt>
                <dd>{lc ? profile.legalName : authorName(author, lang)}</dd>
              </div>
              <div>
                <dt>{es ? 'Cronología' : 'Dates'}</dt>
                <dd>{lc && es ? profile.lifespan : years(author, lang)}</dd>
              </div>
              {reading && <div>
                <dt>{es ? 'Origen o lugar de actividad' : 'Origin or place of practice'}</dt>
                <dd>{lc ? t(profile.birthPlace, lang) : reading.place}</dd>
              </div>}
              <div>
                <dt>{es ? 'Obras de referencia' : 'Reference works'}</dt>
                <dd>{t(author.keyWork, lang)}</dd>
              </div>
            </dl>
            <Prizes author={author} lang={lang} />
          </div>
          <div className="flex-1 min-w-0 space-y-5">
            <div className="space-y-2">
              <span className="cdx-label">{author.volume === 'VOL1' ? 'VOL. I' : 'VOL. II'} · {t(author.eraLabel,lang)} · {years(author, lang)}</span>
              <h1>{authorName(author, lang)}</h1>
            </div>
            {lc || quote ? (
              <blockquote className="cdx-quote">
                <p className="text-base lg:text-lg font-light italic leading-relaxed">
                  {lc ? t(profile.quote, lang) : es ? '«' + quote.text.es + '»' : '“' + quote.text.en + '”'}
                </p>
                <footer className="text-[11px] font-mono opacity-75 mt-2">
                  {lc ? profile.quoteSource : <ExternalLink url={quote.url}>{quote.attribution}</ExternalLink>}
                </footer>
              </blockquote>
            ) : null}
            <p className="text-sm leading-relaxed">{t(lc ? profile.overview : author.bio, lang)}</p>
            {reading && (
              <section className="cdx-quote">
                <span className="cdx-label">{es ? 'Conceptos e impacto' : 'Concepts and impact'}</span>
                <h3 className="mt-1 mb-2 text-lg font-semibold">{t(reading.concept, lang)}</h3>
                <p className="text-sm leading-relaxed">{t(reading.impact, lang)}</p>
              </section>
            )}
            {lc && onOpenWork3D && (
              <button className="cdx-action" onClick={() => onOpenWork3D('villa-savoye')}>
                <Box size={16} />{es ? 'Ver Villa Savoye en 3D' : 'View Villa Savoye in 3D'}<ArrowUpRight size={16} />
              </button>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {lc ? profile.chronology.map((c) => (
                <div key={c.years} className="cdx-facts">
                  <span className="text-[11px] opacity-70">{c.years}</span>
                  <h3 className="my-1 font-semibold">{t(c.stage, lang)}</h3>
                  <p>{t(c.detail, lang)}</p>
                </div>
              )) : works.map(work => (
                <button key={work.id} type="button" className="cdx-facts cdx-jump text-left"
                  onClick={() => document.getElementById('codex-work-' + work.id)?.scrollIntoView({block: 'start'})}>
                  <span className="flex justify-between opacity-70">{t(work.dateLabel, lang)}<ArrowUpRight size={14}/></span>
                  <strong className="block my-1">{t(work.title, lang)}</strong>
                  {t(work.location, lang)}
                </button>
              ))}
            </div>
            {!!reading?.writings.length && (
              <section>
                <h3 className="cdx-label mb-2">{es ? 'Libros y escritos' : 'Books and writings'}</h3>
                <ul className="space-y-1.5 text-[13px]">
                  {reading.writings.map(book => <li key={book}>
                    <ExternalLink url={'https://search.worldcat.org/search?q=' + encodeURIComponent(book.replace(/ \(\d{4}.*\)$/, ''))}>
                      {book}
                    </ExternalLink>
                  </li>)}
                </ul>
              </section>
            )}
          </div>
        </section>

        {lc && <LeCorbusierDiagrams dark={dark} lang={lang} />}

        <section className="space-y-5">
          <div className="space-y-1">
            <div className="cdx-label">{es ? 'Obras catalogadas' : 'Catalogued works'} · {works.length}</div>
            <h2>{es ? 'Obras y documentación gráfica' : 'Works and visual archive'}</h2>
          </div>
          <div className="cdx-projects">
            {lc && <WorkCard original={studies.get('dom-ino')} lang={lang} zoom={setZoomImg} />}
            {works.map(work => (
              <WorkCard key={work.id} work={work} original={lc ? studies.get(work.id) : undefined}
                lang={lang} zoom={setZoomImg} open={onOpenWork} open3D={onOpenWork3D} />
            ))}
          </div>
        </section>

        <section className="cdx-facts space-y-2">
          <h3 className="cdx-label">{es ? 'Fuentes y bibliografía' : 'Sources and bibliography'}</h3>
          {author.id === 'apolodoro-damasco' && <>
            <p><ExternalLink url="https://www.mercatiditraiano.it/en/sede/area_archeologica/foro_di_traiano">
              Mercati di Traiano · {es ? 'Foro de Trajano' : 'Forum of Trajan'}
            </ExternalLink></p>
            <p><ExternalLink url="https://smarthistory.org/the-pantheon/">
              Smarthistory · {es ? 'Autoría del Panteón' : 'Attribution of the Pantheon'}
            </ExternalLink></p>
          </>}
          {author.id === 'vo-toan' && <>
            <p><ExternalLink url="https://lecourrier.vn/une-fierte-vietnamienne-au-maroc/118371.html">Le Courrier du Vietnam · Une fierté vietnamienne au Maroc</ExternalLink></p>
            <p><ExternalLink url="https://www.getty.edu/cona/CONAFullSubject.aspx?subid=700045781">Getty · CONA 700045781</ExternalLink></p>
          </>}
          {BIOGRAPHIES[author.id]?.map(page => <p key={page}>
            <ExternalLink url={'https://en.wikipedia.org/wiki/' + encodeURIComponent(page)}>
              Wikipedia · {page.replace(/_/g, ' ')}
            </ExternalLink>
          </p>)}
          {sources.map(source => <p key={source}>
            {source.startsWith('https://') ? <ExternalLink url={source}>{source}</ExternalLink> : source}
          </p>)}
        </section>
      </main>
      {zoomImg && <PhotoDialog image={zoomImg} close={() => setZoomImg(null)} lang={lang} />}
    </div>
  );
};

