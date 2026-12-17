import React, { useRef, useState } from 'react';
import { ArrowUpRight, Building2, ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import type { Language, WorkItem, ArchiveWork } from '@/types/harq';
import { t, UI_TEXT } from '@/data/translations';
import { getCityStudy } from '@/data/cities';

type WorkProps = { work: WorkItem; lang: Language };

export function CityLink({ work, lang, onCity }: WorkProps & { onCity: (work: WorkItem) => void }) {
  if (!getCityStudy(work)) return null;
  return (
    <button className="flex items-center justify-center w-full gap-2 rounded-xl py-2.5 text-xs font-medium border border-current/20 hover:bg-current/5"
      onClick={() => onCity(work)}>
      <Building2 size={15} />{t(UI_TEXT.navCities, lang)} · {t(work.city, lang)}<ArrowUpRight size={14} />
    </button>
  );
}

export function WorkPhotos({ work, lang }: WorkProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const photos = [work.image, ...(work.secondaryImages ?? [])];
  const title = t(work.title, lang);
  const es = lang === 'es';
  const step = (n: number) => setIndex(i => (i + n + photos.length) % photos.length);
  const controls = photos.length > 1 && (
    <div className="absolute left-3 bottom-3 flex items-center rounded-full bg-black/75 text-white text-xs font-mono">
      <button onClick={() => step(-1)} className="p-2" aria-label={es ? 'Imagen anterior' : 'Previous image'}><ChevronLeft size={16} /></button>
      {index + 1} / {photos.length}
      <button onClick={() => step(1)} className="p-2" aria-label={es ? 'Siguiente imagen' : 'Next image'}><ChevronRight size={16} /></button>
    </div>
  );
  return (
    <>
      <button className="block h-full w-full" onClick={() => ref.current?.showModal()} aria-label={es ? 'Ampliar imagen' : 'Enlarge image'}>
        <img src={photos[index]} alt={title} className="w-full h-full object-cover" />
        <Maximize2 size={30} className="absolute bottom-3 right-3 rounded-lg bg-black/70 p-2 text-white" />
      </button>
      {controls}
      <dialog ref={ref} aria-label={title} className="m-auto rounded-2xl bg-zinc-950 text-white backdrop:bg-black/85"
        onClick={e => { if (e.target === e.currentTarget) ref.current?.close(); }}
        onKeyDown={e => {
          if (e.key === 'ArrowLeft') step(-1);
          if (e.key === 'ArrowRight') step(1);
        }}>
        <div className="flex items-center justify-between gap-4 px-4 py-2 text-sm">
          {title}
          <button onClick={() => ref.current?.close()} className="p-2" aria-label={es ? 'Cerrar imagen' : 'Close image'}><X size={18} /></button>
        </div>
        <img src={photos[index]} alt={title} className="object-contain max-w-[90vw] max-h-[82vh]" />
        {controls}
      </dialog>
    </>
  );
}

export function WorkSources({ work, lang }: { work: ArchiveWork; lang: Language }) {
  if (!work.sources.length) return null;
  return (
    <details className="text-xs border-y border-current/10 py-3">
      <summary className="cursor-pointer opacity-80">
        {lang === 'es' ? 'Fuentes y créditos' : 'Sources and credits'} · {work.sources.length}
      </summary>
      <ul className="mt-3 space-y-2 select-text text-[11px] leading-relaxed opacity-80 [overflow-wrap:anywhere]">
        {work.sources.map((source, i) => {
          const match = source.match(/https?:\/\/\S+/);
          if (!match) return <li key={i}>{source}</li>;
          const url = match[0].includes('(') ? match[0] : match[0].replace(/\)$/, '');
          const label = source.slice(0, match.index).replace(/[ ·–-]+$/, '');
          return (
            <li key={i}>
              <a className="hover:underline" target="_blank" rel="noopener noreferrer" href={url}>
                {label || url} <ArrowUpRight className="inline" size={12} />
              </a>
              {source.slice((match.index ?? 0) + url.length)}
            </li>
          );
        })}
      </ul>
    </details>
  );
}
