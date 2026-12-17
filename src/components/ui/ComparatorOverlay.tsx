import React, { useMemo, useState } from 'react';
import { Plus, Ruler, X } from 'lucide-react';
import type { ArchiveWork, Language } from '@/types/harq';
import { WORKS } from '@/data/catalog';
import { getDrawingForWork } from '@/data/architecturalDrawings';
import { t } from '@/data/translations';
import './comparator.css';

interface ComparatorOverlayProps {
  open: boolean;
  initialIds: string[];
  lang: Language;
  onClose: () => void;
  onOpenWork3D?: (id: string) => void;
}

const PRESETS: { labelEs: string; labelEn: string; ids: string[] }[] = [
  { labelEs: 'Clásico · Partenón · Panteón · Santa Sofía', labelEn: 'Classical · Parthenon · Pantheon · Hagia Sophia', ids: ['partenon', 'panteon', 'santa-sofia'] },
  { labelEs: 'Cúpulas · Panteón · Florencia · San Pedro', labelEn: 'Domes · Pantheon · Florence · St. Peter’s', ids: ['panteon', 'santa-maria-fiore', 'san-pedro-vaticano'] },
  { labelEs: 'Alturas · Guiza · Torre Eiffel · Burj Khalifa', labelEn: 'Heights · Giza · Eiffel Tower · Burj Khalifa', ids: ['piramide-guiza', 'torre-eiffel', 'burj-khalifa'] },
  { labelEs: 'Moderno · Pabellón Barcelona · Villa Savoye · Guggenheim', labelEn: 'Modern · Barcelona Pavilion · Villa Savoye · Guggenheim', ids: ['pabellon-barcelona', 'villa-savoye', 'guggenheim-bilbao'] },
];

function haversineKm(a: ArchiveWork, b: ArchiveWork): number | null {
  if (a.lat == null || a.lng == null || b.lat == null || b.lng == null) return null;
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(s)));
}

export const ComparatorOverlay: React.FC<ComparatorOverlayProps> = ({
  open,
  initialIds,
  lang,
  onClose,
  onOpenWork3D,
}) => {
  const es = lang === 'es';
  const [slotIds, setSlotIds] = useState<string[]>(() =>
    initialIds.length >= 2 ? initialIds.slice(0, 3) : ['partenon', 'panteon', 'santa-sofia']
  );

  React.useEffect(() => {
    if (open && initialIds.length >= 1) {
      if (initialIds.length === 1) {
        const first = initialIds[0];
        const fallback = first === 'panteon' ? 'partenon' : 'panteon';
        setSlotIds([first, fallback]);
      } else {
        setSlotIds(initialIds.slice(0, 3));
      }
    }
  }, [open, initialIds.join(',')]);

  const sortedWorks = useMemo(
    () => [...WORKS].sort((a, b) => t(a.title, lang).localeCompare(t(b.title, lang))),
    [lang]
  );

  if (!open) return null;

  const works = slotIds
    .map((id) => WORKS.find((w) => w.id === id))
    .filter((w): w is ArchiveWork => Boolean(w));

  const entries = works.map((work) => ({
    work,
    drawing: getDrawingForWork(work),
  }));

  const maxH = Math.max(...entries.map((e) => e.drawing.heightMeters), 10);
  // Compute exact pixel height for the tallest building so NO drawing ever gets width-clamped
  const maxColW = entries.length <= 2 ? 420 : 340;
  const stageMaxPx = Math.floor(
    Math.min(
      290,
      ...entries.map((e) => {
        const innerH = Math.max(20, e.drawing.vbH - 16);
        const aspect = e.drawing.vbW / innerH;
        const rel = Math.max(0.05, e.drawing.heightMeters / maxH);
        return maxColW / (aspect * rel);
      }),
    ),
  );

  const setSlot = (index: number, newId: string) => {
    setSlotIds((prev) => prev.map((v, i) => (i === index ? newId : v)));
  };

  const addThirdSlot = () => {
    if (slotIds.length >= 3) return;
    const candidate = ['santa-sofia', 'coliseo', 'partenon', 'panteon'].find((id) => !slotIds.includes(id)) ?? 'coliseo';
    setSlotIds((prev) => [...prev, candidate]);
  };

  const removeSlot = (index: number) => {
    if (slotIds.length <= 2) return;
    setSlotIds((prev) => prev.filter((_, i) => i !== index));
  };

  const distKm = entries.length >= 2 ? haversineKm(entries[0].work, entries[1].work) : null;
  const ratio =
    entries.length >= 2
      ? (Math.max(entries[0].drawing.heightMeters, entries[1].drawing.heightMeters) /
          Math.max(0.5, Math.min(entries[0].drawing.heightMeters, entries[1].drawing.heightMeters))).toFixed(1)
      : null;

  // Deduplicated datum lines sorted from tallest to shortest
  const datums = [...new Map(entries.map((e) => [e.drawing.heightMeters.toFixed(1), e.drawing.heightMeters])).values()].sort(
    (a, b) => b - a
  );

  return (
    <div className="hq-comp-backdrop" role="dialog" aria-modal="true" aria-label="HARQ Comparador">
      <header className="hq-comp-header">
        <div className="hq-comp-brand">
          <span className="hq-comp-kicker">HARQ · {es ? 'COMPARADOR' : 'COMPARATOR'}</span>
          <h2>{es ? 'Secciones comparadas' : 'Compared sections'}</h2>
          <p>{es ? 'Secciones esquemáticas a la misma escala · Metros' : 'Schematic sections at identical metric scale · Meters'}</p>
        </div>
        <button type="button" className="hq-comp-close" onClick={onClose} aria-label={es ? 'Cerrar' : 'Close'}>
          <X size={20} />
        </button>
      </header>

      {/* Main Proportional Scale Stage */}
      <section className="hq-comp-stage">
        <div className="hq-comp-canvas" style={{ height: `${stageMaxPx + 44}px` }}>
          {/* Ground datum baseline */}
          <div className="hq-comp-baseline" />

          {/* Golden Horizontal Height Datum Lines */}
          {datums.map((h) => {
            const px = Math.max(18, (h / maxH) * stageMaxPx);
            return (
              <div key={h} className="hq-comp-datum" style={{ bottom: `${px}px` }}>
                <span>{`${h.toFixed(1).replace('.', ',')} m`}</span>
              </div>
            );
          })}

          {/* Scaled Architectural Sections */}
          <div className="hq-comp-row">
            {entries.map(({ work, drawing }, idx) => {
              const innerH = Math.max(20, drawing.vbH - 16);
              const renderH = Math.max(18, (drawing.heightMeters / maxH) * stageMaxPx);
              const aspect = drawing.vbW / innerH;
              const renderW = Math.max(44, renderH * aspect);
              return (
                <div key={`${work.id}-${idx}`} className="hq-comp-figure">
                  <svg
                    viewBox={`0 8 ${drawing.vbW} ${innerH}`}
                    style={{ height: `${renderH}px`, width: `${renderW}px` }}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.05"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    preserveAspectRatio="xMidYMax meet"
                    dangerouslySetInnerHTML={{ __html: drawing.sectionSvg }}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Clean Monument Captions & Direct Selectors */}
        <div className="hq-comp-captions">
          {entries.map(({ work, drawing }, idx) => (
            <div key={`${work.id}-cap-${idx}`} className="hq-comp-col">
              <div className="hq-comp-select-row">
                <select
                  value={work.id}
                  onChange={(e) => setSlot(idx, e.target.value)}
                  aria-label={`${es ? 'Obra' : 'Work'} ${idx + 1}`}
                >
                  {sortedWorks.map((w) => (
                    <option key={w.id} value={w.id}>
                      {t(w.title, lang)} ({t(w.city, lang)})
                    </option>
                  ))}
                </select>
                {slotIds.length > 2 && (
                  <button
                    type="button"
                    className="hq-comp-rm"
                    onClick={() => removeSlot(idx)}
                    title={es ? 'Quitar' : 'Remove'}
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
              <h3>{t(work.title, lang).toUpperCase()}</h3>
              <p className="hq-comp-meta">
                {t(work.city, lang)} · {t(work.dateLabel, lang)}
              </p>
              <p className="hq-comp-height">{es ? drawing.heightLabelEs : drawing.heightLabelEn}</p>
              {work.hasInteractive3D && onOpenWork3D && (
                <button
                  type="button"
                  className="hq-comp-3dlink"
                  onClick={() => {
                    onClose();
                    onOpenWork3D(work.id);
                  }}
                >
                  {es ? 'Abrir 3D ↗' : 'Open 3D ↗'}
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Bottom Metric Strip & Quick Presets */}
      <footer className="hq-comp-footer">
        <div className="hq-comp-metrics">
          {ratio && (
            <span>
              <Ruler size={13} /> {es ? `Relación de altura 1 : ${ratio}×` : `Height ratio 1 : ${ratio}×`}
            </span>
          )}
          {distKm !== null && (
            <span>
              {es ? `Distancia entre obras: ${distKm.toLocaleString('es-ES')} km` : `Distance: ${distKm.toLocaleString('en-US')} km`}
            </span>
          )}
        </div>

        <div className="hq-comp-presets">
          {PRESETS.map((p) => (
            <button key={p.ids.join('-')} type="button" onClick={() => setSlotIds(p.ids)}>
              {es ? p.labelEs : p.labelEn}
            </button>
          ))}
          {slotIds.length < 3 && (
            <button type="button" className="hq-comp-add" onClick={addThirdSlot}>
              <Plus size={13} /> {es ? 'Añadir 3ª obra' : 'Add 3rd work'}
            </button>
          )}
        </div>
      </footer>
    </div>
  );
};
