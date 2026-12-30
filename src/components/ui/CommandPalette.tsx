import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Compass, FileDown, Film, Search, Sparkles, X } from 'lucide-react';
import type { AppScreen, ArchiveWork, Language } from '@/types/harq';
import { WORKS } from '@/data/catalog';
import { searchAndRankWorks } from '@/utils/searchWorks';
import { t } from '@/data/translations';
import { FEATURE_FLAGS } from '@/config/featureFlags';

const RECENT_KEY = 'harq_recent_works_v1';

export function recordRecentWork(workId: string) {
  try {
    const prev: string[] = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    const next = [workId, ...prev.filter((id) => id !== workId)].slice(0, 6);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

interface CommandPaletteProps {
  open: boolean;
  lang: Language;
  activeWork?: ArchiveWork | null;
  onClose: () => void;
  onNavigate: (s: AppScreen) => void;
  onOpenRecord: (w: ArchiveWork) => void;
  onTogglePresentation: () => void;
}

interface PaletteItem {
  id: string;
  group: string;
  label: string;
  meta: string;
  action: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  lang,
  activeWork,
  onClose,
  onNavigate,
  onOpenRecord,
  onTogglePresentation,
}) => {
  const es = lang === 'es';
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setSelected(0);
    window.setTimeout(() => inputRef.current?.focus(), 25);
  }, [open]);

  const recentWorks = useMemo(() => {
    if (!open) return [];
    try {
      const ids: string[] = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      const byId = new Map(WORKS.map((w) => [w.id, w]));
      return ids.map((id) => byId.get(id)).filter((w): w is ArchiveWork => Boolean(w));
    } catch {
      return [];
    }
  }, [open]);

  const items: PaletteItem[] = useMemo(() => {
    const navItems: PaletteItem[] = [
      { id: 'nav-globe', group: es ? 'Navegación' : 'Navigation', label: 'Globo 360°', meta: es ? 'Calzadas · Linajes · Zona' : 'Roads · Lineage · Slice', action: () => onNavigate('globe') },
      { id: 'nav-ancient', group: es ? 'Navegación' : 'Navigation', label: es ? 'Mundo Antiguo' : 'Ancient World', meta: es ? 'Maravillas y ciudades antiguas' : 'Wonders & ancient cities', action: () => onNavigate('ancient-globe') },
      { id: 'nav-catalog', group: es ? 'Navegación' : 'Navigation', label: `${es ? 'Obras' : 'Works'} (${WORKS.length})`, meta: es ? 'Carrusel 3D · UNI 143' : '3D Carousel · UNI 143', action: () => onNavigate('catalog') },
      { id: 'nav-cities', group: es ? 'Navegación' : 'Navigation', label: es ? 'Ciudades' : 'Cities', meta: es ? 'Atlas urbanos y 3D' : 'Urban atlases & 3D', action: () => onNavigate('cities') },
      { id: 'nav-codex', group: es ? 'Navegación' : 'Navigation', label: es ? 'Arquitectos' : 'Architects', meta: es ? '81 perfiles' : '81 profiles', action: () => onNavigate('codex') },
      { id: 'nav-harte', group: es ? 'Navegación' : 'Navigation', label: 'HARTE', meta: es ? 'Pintura y escultura' : 'Art & sculpture', action: () => onNavigate('harte') },
      { id: 'nav-quizz', group: es ? 'Navegación' : 'Navigation', label: 'Quiz UNI 143', meta: es ? 'Reconocimiento oficial' : 'Official recognition', action: () => onNavigate('quizz') },
      ...(FEATURE_FLAGS.conquistadores
        ? [{ id: 'nav-worlds', group: es ? 'Navegación' : 'Navigation', label: es ? 'Mundos · Nuevo Mundo' : 'Worlds · New World', meta: es ? 'Conquistadores · 27 rutas' : '27 routes', action: () => { window.location.hash = '#/mundos/nuevo-mundo'; } }]
        : []),
      ...(FEATURE_FLAGS.geoAtlas
        ? [{ id: 'nav-geo', group: es ? 'Navegación' : 'Navigation', label: es ? 'Atlas Geográfico · True Size' : 'Geography Atlas · True Size', meta: es ? 'Ríos · Relieve · Geología' : 'Rivers · Relief · Geology', action: () => { window.dispatchEvent(new CustomEvent('harq:open-geo')); onNavigate('globe'); } }]
        : []),
      ...(FEATURE_FLAGS.dailyChallengeAndDuel
        ? [{ id: 'nav-daily', group: es ? 'Navegación' : 'Navigation', label: es ? 'Reto Diario' : 'Daily Challenge', meta: es ? 'Racha local' : 'Streak', action: () => onNavigate('daily') }]
        : []),
      { id: 'act-cine', group: es ? 'Acciones' : 'Actions', label: es ? 'Modo Presentación (HUD limpio)' : 'Presentation Mode (clean HUD)', meta: 'F', action: onTogglePresentation },
    ];

    if (activeWork) {
      navItems.unshift({
        id: 'act-pdf',
        group: es ? 'Acciones' : 'Actions',
        label: es ? `Exportar Lámina PDF · ${t(activeWork.title, lang)}` : `Export PDF Plate · ${t(activeWork.title, lang)}`,
        meta: 'A4 PDF',
        action: () => {
          void import('@/utils/exportEditorialSheet').then(({ exportEditorialSheetPdf }) =>
            exportEditorialSheetPdf(activeWork, lang)
          );
        },
      });
    }

    const q = query.trim();
    if (!q) {
      const recents: PaletteItem[] = recentWorks.slice(0, 4).map((w) => ({
        id: `rec-${w.id}`,
        group: es ? 'Recientes' : 'Recent',
        label: t(w.title, lang),
        meta: `${t(w.city, lang)} · ${w.dateLabel.es}`,
        action: () => onOpenRecord(w),
      }));
      return [...recents, ...navItems];
    }

    const qLow = q.toLowerCase();
    const matchedNav = navItems.filter(
      (n) => n.label.toLowerCase().includes(qLow) || n.meta.toLowerCase().includes(qLow),
    );
    const matchedWorks: PaletteItem[] = searchAndRankWorks(WORKS, q, lang)
      .slice(0, 8)
      .map((w) => ({
        id: `w-${w.id}`,
        group: es ? 'Obras' : 'Works',
        label: t(w.title, lang),
        meta: `${t(w.city, lang)} · ${w.yearSort < 0 ? `${Math.abs(w.yearSort)} a.C.` : w.yearSort}`,
        action: () => onOpenRecord(w),
      }));
    return [...matchedWorks, ...matchedNav];
  }, [query, es, lang, recentWorks, activeWork, onNavigate, onOpenRecord, onTogglePresentation]);

  useEffect(() => {
    setSelected(0);
  }, [query]);

  if (!open) return null;

  const runItem = (item?: PaletteItem) => {
    if (!item) return;
    onClose();
    item.action();
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-start justify-center pt-[12vh] px-4"
      style={{ background: 'rgba(5, 6, 8, 0.72)', backdropFilter: 'blur(6px)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={es ? 'Paleta de comandos HARQ' : 'HARQ command palette'}
      data-command-palette
    >
      <div
        className="hq-cad-frame w-full max-w-[580px] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center gap-2.5 px-3.5 py-2.5"
          style={{ borderBottom: '1px solid var(--hq-hairline)' }}
        >
          <Search size={15} color="#c48a5a" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelected((i) => Math.min(items.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelected((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                runItem(items[selected]);
              }
            }}
            placeholder={es ? 'Buscar obra, ciudad, arquitecto o comando… (Esc para cerrar)' : 'Search work, city, architect or command…'}
            className="flex-1 bg-transparent outline-none text-[13px] text-[#eae3d2] placeholder:text-[#8c887e] font-mono"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#8c887e] hover:text-[#eae3d2]"
            aria-label={es ? 'Cerrar' : 'Close'}
          >
            <X size={14} />
          </button>
        </div>

        <div className="max-h-[54vh] overflow-y-auto py-1.5">
          {items.length === 0 ? (
            <div className="px-4 py-6 text-center font-mono text-[11px] text-[#8c887e]">
              {es ? 'Sin resultados.' : 'No results.'}
            </div>
          ) : (
            items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setSelected(idx)}
                onClick={() => runItem(item)}
                className="w-full text-left flex items-center justify-between gap-3 px-3.5 py-2 transition-colors"
                style={{
                  background: idx === selected ? 'rgba(196, 138, 90, 0.16)' : 'transparent',
                  borderLeft: idx === selected ? '2px solid #c48a5a' : '2px solid transparent',
                }}
              >
                <span className="flex items-center gap-2 min-w-0">
                  {item.id === 'act-pdf' ? (
                    <FileDown size={12} color="#c48a5a" />
                  ) : item.id === 'act-cine' ? (
                    <Film size={12} color="#c48a5a" />
                  ) : item.id.startsWith('nav-') ? (
                    <Compass size={12} color="#8c887e" />
                  ) : (
                    <Sparkles size={12} color="#c48a5a" />
                  )}
                  <span className="truncate text-[12.5px] text-[#eae3d2]">{item.label}</span>
                </span>
                <span className="font-mono text-[10px] text-[#8c887e] shrink-0">
                  {item.meta}
                </span>
              </button>
            ))
          )}
        </div>

        <div
          className="flex items-center justify-between px-3.5 py-1.5 font-mono text-[9.5px] text-[#8c887e]"
          style={{ borderTop: '1px solid var(--hq-hairline)' }}
        >
          <span>↑↓ {es ? 'Navegar' : 'Navigate'} · Enter {es ? 'Abrir' : 'Open'} · Esc {es ? 'Cerrar' : 'Close'}</span>
          <span>Ctrl+K · F ({es ? 'Presentación' : 'Cinema'})</span>
        </div>
      </div>
    </div>
  );
};
