import React from 'react';
import { ArrowUpRight, BookOpen, Box, Calendar, Film, Globe2, Layers, MapPin, Mic, X } from 'lucide-react';
import type { AppSettings, WorkItem } from '@/types/harq';
import { getWorkAuthor } from '@/data/codexAuthors';
import { geographicLabel } from '@/geo/coordinates';
import { VANISHED_WONDER_IDS } from '@/data/ancientFootprints';
import { t } from '@/data/translations';
import { AncientWonderIcon, DistinctionPanel } from './DistinctionBadges';
import { ArchitecturalPlanCard } from './ArchitecturalPlanCard';
import { WorkTypologyIcon } from './WorkIcons';
import { CityLink, WorkPhotos } from './WorkMedia';

interface WorkDrawerProps {
  work: WorkItem;
  settings: AppSettings;
  onClose: () => void;
  onOpenCodex: (id: string) => void;
  onOpenWork3D: (id: string) => void;
  onCity?: (work: WorkItem) => void;
  onGlobe?: (work: WorkItem) => void;
  inCity?: boolean;
}

/** Shared catalog monograph, also used alongside the city map. */
export function WorkDrawer({
  work: inspectedWork, settings, onClose, onOpenCodex, onOpenWork3D, onCity, onGlobe, inCity,
}: WorkDrawerProps) {
  const { lang, theme } = settings;
  const dark = theme === 'dark';
  const matchingCodexAuthor = getWorkAuthor(inspectedWork);
  return (
    <aside
      className={`${inCity ? 'w-full h-full' : 'w-full sm:w-[410px] xl:w-[445px] shrink-0 border-l'} overflow-y-auto p-6 space-y-5 ${
        dark ? 'bg-[#0A0A0E] border-white/12 text-[#F5F5F7]' : 'bg-white border-black/12 text-[#09090B]'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold"
              style={{
                background: inspectedWork.hasFull3DStudio ? 'rgba(34,197,94,0.16)' : 'rgba(239,68,68,0.16)',
                color: inspectedWork.hasFull3DStudio ? '#22c55e' : '#ef4444',
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: inspectedWork.hasFull3DStudio ? '#22c55e' : '#ef4444' }}
              />
              {inspectedWork.id === 'coloso-rodas'
                ? (lang === 'es' ? 'Recorrer Rodas en 3D' : 'Walk through Rhodes in 3D')
                : inspectedWork.hasFull3DStudio
                ? lang === 'es'
                  ? 'Estudio 3D 360° Activo'
                  : 'Full 3D 360° Studio'
                : lang === 'es'
                  ? '3D Realista Pendiente'
                  : 'Photoreal 3D Planned'}
            </span>
            <span className="text-[10px] font-mono opacity-55">#{inspectedWork.numberCode}</span>
          </div>
          <h3 className="text-lg font-semibold tracking-tight">{t(inspectedWork.title, lang)}</h3>
          <p className="text-xs opacity-65">{t(inspectedWork.architect, lang)}</p>
        </div>
        <button aria-label={lang === 'es' ? 'Cerrar ficha' : 'Close record'} onClick={onClose} className="p-1.5 rounded-full hover:bg-current/10 transition">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="relative rounded-2xl overflow-hidden aspect-[16/10] bg-zinc-900 border border-current/10">
        <WorkPhotos work={inspectedWork} lang={lang} />
        {VANISHED_WONDER_IDS.has(inspectedWork.id) && (
          <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/80 backdrop-blur-md border border-dashed border-[#C4B5FD]/55 text-[10px] font-mono text-[#E9D5FF]">
            <AncientWonderIcon className="w-3 h-3" />
            <span>{lang === 'es' ? 'Reconstrucción Histórica' : 'Historical Reconstruction'}</span>
          </span>
        )}
      </div>

      <div className="space-y-2">
        {inCity && onGlobe && (
          <button onClick={() => onGlobe(inspectedWork)}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-medium border border-current/20 hover:bg-current/5">
            <Globe2 size={15} />{lang === 'es' ? 'Ver en el globo' : 'View on globe'}
          </button>
        )}
        {onCity && <CityLink work={inspectedWork} lang={lang} onCity={onCity} />}
        {inspectedWork.hasInteractive3D ? (
          <button
            onClick={() => onOpenWork3D(inspectedWork.id)}
            className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-semibold transition ${
              dark ? 'bg-white text-black hover:bg-zinc-200' : 'bg-black text-white hover:bg-zinc-800'
            }`}
          >
            <Box className="w-4 h-4" />
            <span>
              {inspectedWork.hasFull3DStudio
                ? lang === 'es'
                  ? 'Abrir Estudio 3D 360° Completo'
                  : 'Open Full 3D 360° Studio'
                : lang === 'es'
                  ? 'Explorar Maqueta 3D Preliminar'
                  : 'Explore Preliminary 3D Model'}
            </span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        ) : (
          <div
            className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-medium border border-dashed opacity-75 ${
              dark ? 'bg-white/[0.03] border-white/20 text-zinc-300' : 'bg-black/[0.03] border-black/20 text-zinc-700'
            }`}
          >
            <Box className="w-4 h-4 opacity-70" />
            <span>
              {lang === 'es'
                ? 'Modelo 3D 360° realista en preparación'
                : 'Photorealistic 3D 360° model in preparation'}
            </span>
          </div>
        )}

        {matchingCodexAuthor && (
          <button
            onClick={() => onOpenCodex(matchingCodexAuthor.id)}
            className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-medium border transition ${
              dark
                ? 'bg-white/[0.04] hover:bg-white/[0.1] border-white/15 text-zinc-200'
                : 'bg-black/[0.04] hover:bg-black/[0.08] border-black/15 text-zinc-800'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>
              {lang === 'es'
                ? `Ver a ${matchingCodexAuthor.name} en el Códex`
                : `View ${matchingCodexAuthor.name} in Codex`}
            </span>
          </button>
        )}
      </div>

      <DistinctionPanel work={inspectedWork} lang={lang} dark={dark} />

      <div
        className={`rounded-2xl border p-4 space-y-2.5 text-xs ${
          dark ? 'bg-white/[0.03] border-white/10' : 'bg-black/[0.025] border-black/10'
        }`}
      >
        <div className="flex items-start gap-2.5">
          <Calendar className="w-3.5 h-3.5 mt-0.5 opacity-60 shrink-0" />
          <div>
            <span className="opacity-50 block text-[10px] font-mono uppercase">
              {lang === 'es' ? 'Cronología' : 'Chronology'}
            </span>
            <span className="font-medium">{t(inspectedWork.dateLabel, lang)}</span>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <MapPin className="w-3.5 h-3.5 mt-0.5 opacity-60 shrink-0" />
          <div>
            <span className="opacity-50 block text-[10px] font-mono uppercase">
              {lang === 'es' ? 'Ubicación' : 'Location'}
            </span>
            <span className="font-medium">
              {t(inspectedWork.city, lang)}, {t(inspectedWork.country, lang)}
            </span>
            <span className="block font-mono text-[10px] opacity-55">{geographicLabel(inspectedWork)}</span>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <WorkTypologyIcon work={inspectedWork} className="w-4 h-4 mt-0.5 opacity-80 shrink-0" />
          <div>
            <span className="opacity-50 block text-[10px] font-mono uppercase">
              {lang === 'es' ? 'Tipología y Cotas' : 'Typology & Dimensions'}
            </span>
            <span className="font-medium block">{t(inspectedWork.typology, lang)}</span>
            <span className="opacity-80">{t(inspectedWork.dimensions, lang)}</span>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <Layers className="w-3.5 h-3.5 mt-0.5 opacity-60 shrink-0" />
          <div>
            <span className="opacity-50 block text-[10px] font-mono uppercase">
              {lang === 'es' ? 'Materialidad' : 'Materials'}
            </span>
            <span className="font-medium">{t(inspectedWork.materials, lang)}</span>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <h4 className="text-[10.5px] font-mono uppercase tracking-[0.18em] opacity-55">
          {lang === 'es' ? 'Síntesis Arquitectónica' : 'Architectural Synthesis'}
        </h4>
        <p className={`text-xs leading-relaxed ${dark ? 'text-zinc-300' : 'text-zinc-700'}`}>
          {t(inspectedWork.summary, lang)}
        </p>
        <ul className="space-y-1.5 pt-1">
          {inspectedWork.highlights.map((h, i) => (
            <li key={i} className="text-xs flex items-start gap-2 opacity-85">
              <span className="mt-1.5 w-1 h-1 rounded-full bg-current shrink-0" />
              <span>{t(h, lang)}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Unified HARQ CAD Architectural Floor Plan */}
      <ArchitecturalPlanCard work={inspectedWork} lang={lang} dark={dark} />

      {/* Reserved Audiovisual Slot (Future Voice & Video Clip) */}
      <div
        className={`rounded-2xl border border-dashed p-4 space-y-2 ${
          dark ? 'bg-white/[0.02] border-white/15' : 'bg-black/[0.02] border-black/15'
        }`}
      >
        <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.16em] opacity-60">
          <span>{lang === 'es' ? 'Cápsula Audiovisual' : 'Audiovisual Capsule'}</span>
          <span>{lang === 'es' ? 'Próximamente' : 'Coming Soon'}</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div
            className={`rounded-xl px-3 py-2 border flex items-center gap-2 text-[11px] opacity-65 ${
              dark ? 'bg-black/40 border-white/10' : 'bg-white border-black/10'
            }`}
          >
            <Mic className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{lang === 'es' ? 'Narración de voz' : 'Voice narration'}</span>
          </div>
          <div
            className={`rounded-xl px-3 py-2 border flex items-center gap-2 text-[11px] opacity-65 ${
              dark ? 'bg-black/40 border-white/10' : 'bg-white border-black/10'
            }`}
          >
            <Film className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{lang === 'es' ? 'Clip documental' : 'Video clip'}</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
