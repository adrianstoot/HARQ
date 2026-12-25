import React, { useEffect, useState } from 'react';
import {
  Box,
  ChevronDown,
  Columns,
  Download,
  Eye,
  EyeOff,
  Footprints,
  Hammer,
  History,
  Info,
  Layers,
  Map as MapIcon,
  RotateCcw,
  Scissors,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import type * as THREE from 'three';
import type { ArchiveWork, Language } from '@/types/harq';
import { t } from '@/data/translations';
import { ARCHITECTURAL_DRAWINGS } from '@/data/architecturalDrawings';
import { extractMaterialSwatches } from '@/components/ui/EraMotif';
import { StudioLoader } from '@/components/ui/StudioLoader';
import { ComparatorOverlay } from '@/components/ui/ComparatorOverlay';
import { readViewerParams, updateViewerParams } from '@/utils/deepLink';
import { EXPORT_FORMAT_META, exportObject3D, type ExportFormat3D } from '@/three/exportModel3D';
import './studio3DShell.css';

export type StudioDockPanel = 'none' | 'plans' | 'layers' | 'construction' | 'history' | 'info';

export interface StudioCameraOption {
  id: string;
  label: string;
}

export interface StudioLayerItem {
  id: string;
  label: string;
  visible: boolean;
  onToggle: () => void;
}

export interface StudioTimelineItem {
  year: string;
  title: string;
  detail: string;
  actionLabel?: string;
  onAction?: () => void;
}

export interface Studio3DShellProps {
  work: ArchiveWork;
  lang: Language;
  dark: boolean;
  /** The full-bleed 3D WebGL viewport element */
  children: React.ReactNode;
  /** Camera presets shown in the top-right "Perspectiva ▾" dropdown */
  cameraPresets: StudioCameraOption[];
  activePreset: string;
  onSelectPreset: (id: string) => void;
  /** Constructive layer visibility list */
  layers: StudioLayerItem[];
  onResetLayers?: () => void;
  /** Vertical exploded separation slider (0..1) */
  exploded?: number;
  onExplodedChange?: (v: number) => void;
  /** Hotspots ("● Puntos") toggle */
  showHotspots?: boolean;
  onToggleHotspots?: () => void;
  /** Walkthrough ("Recorrer") toggle */
  walking?: boolean;
  onToggleWalk?: () => void;
  /** Section cut ("Cortar") */
  cutEnabled?: boolean;
  onToggleCut?: () => void;
  cutLevel?: number;
  onCutLevelChange?: (v: number) => void;
  /** Maquette / clay mode ("Maqueta") */
  maquetteMode?: boolean;
  onToggleMaquette?: () => void;
  /** Solar hour (6..19) */
  sunHour?: number;
  onSunHourChange?: (h: number) => void;
  /** Optional extra controls rendered at the bottom of the Capas panel (e.g. Inscribed Sphere, Attic Era) */
  extraLayerControls?: React.ReactNode;
  /** Optional rich custom construction/history timeline items */
  historyItems?: StudioTimelineItem[];
  /** Optional custom construction panel body */
  constructionContent?: React.ReactNode;
  /** Provide live Three.js Object3D root for direct Export (.GLB/.OBJ/.STL/.USDZ) */
  getExportRoot?: () => THREE.Object3D | null;
  /** Allow switching directly from Comparator to another 3D work */
  onOpenWork3D?: (id: string) => void;
  /** Subtle floating tooltip label when hovering a 3D mesh element */
  hoveredLabel?: string | null;
  /** Optional imperative trigger to open a drawer tab (e.g. clicking an element on the 3D model) */
  openPanelTrigger?: { panel: StudioDockPanel; nonce: number } | null;
}

function formatHour(h: number): string {
  const hrs = Math.floor(h);
  const mins = Math.round((h - hrs) * 60);
  return `${String(hrs).padStart(2, '0')}:${String(mins === 60 ? 0 : mins).padStart(2, '0')}`;
}

/**
 * Unified, minimalist Apple-inspired 3D 360° Studio Shell.
 * Starts 100% uncluttered (drawer hidden), provides Pet Palette bottom dock,
 * floating top-right controls (Comparar, Exportar, Puntos, Perspectiva, Recorrer),
 * Cortar/Maqueta pills, and a sleek right-edge translucent glass drawer.
 */
export const Studio3DShell: React.FC<Studio3DShellProps> = ({
  work,
  lang,
  dark,
  children,
  cameraPresets,
  activePreset,
  onSelectPreset,
  layers,
  onResetLayers,
  exploded,
  onExplodedChange,
  showHotspots,
  onToggleHotspots,
  walking,
  onToggleWalk,
  cutEnabled,
  onToggleCut,
  cutLevel = 0.5,
  onCutLevelChange,
  maquetteMode,
  onToggleMaquette,
  sunHour = 11.75,
  onSunHourChange,
  extraLayerControls,
  historyItems,
  constructionContent,
  getExportRoot,
  onOpenWork3D,
  hoveredLabel,
  openPanelTrigger,
}) => {
  const es = lang === 'es';
  const [panel, setPanel] = useState<StudioDockPanel>(() => {
    const p = readViewerParams().capa;
    return p === 'plans' || p === 'layers' || p === 'construction' || p === 'history' || p === 'info' ? p : 'none';
  });
  const [sunOpen, setSunOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [exporting, setExporting] = useState<ExportFormat3D | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);

  useEffect(() => {
    updateViewerParams({ capa: panel === 'none' ? '' : panel, corte: Boolean(cutEnabled) });
  }, [panel, cutEnabled]);

  useEffect(() => {
    if (openPanelTrigger && openPanelTrigger.nonce > 0) {
      setPanel(openPanelTrigger.panel);
    }
  }, [openPanelTrigger]);

  const drawing = ARCHITECTURAL_DRAWINGS[work.id];
  const swatches = extractMaterialSwatches(t(work.materials, lang), lang);
  const visibleCount = layers.filter((l) => l.visible).length;

  const togglePanel = (next: StudioDockPanel) => {
    setPanel((cur) => (cur === next ? 'none' : next));
  };

  const handleExport = async (fmt: ExportFormat3D) => {
    const root = getExportRoot?.();
    if (!root || exporting) return;
    setExporting(fmt);
    try {
      await exportObject3D(root, work.id, fmt);
    } finally {
      setExporting(null);
      setExportOpen(false);
    }
  };

  const defaultTimeline: StudioTimelineItem[] =
    historyItems && historyItems.length > 0
      ? historyItems
      : [
          {
            year: t(work.dateLabel, lang),
            title: t(work.title, lang),
            detail: t(work.summary, lang),
          },
          ...work.highlights.map((h, i) => ({
            year: `0${i + 2}`,
            title: es ? `Clave constructiva ${i + 1}` : `Constructive key ${i + 1}`,
            detail: t(h, lang),
          })),
        ];

  return (
    <div className={`hq-s3d ${dark ? 'is-dark' : 'is-light'}`} data-panel-open={panel !== 'none'}>
      {/* Full-bleed 3D WebGL Canvas */}
      <div className="hq-s3d-viewport">{children}</div>

      {/* Custom Architectural Section Loader for the 7 Flagship 3D Studios */}
      <StudioLoader workId={work.id} lang={lang} dark={dark} />

      {/* Subtle Floating Hover Pill when inspecting a 3D architectural element */}
      {hoveredLabel && <div className="hq-s3d-hover-pill">{hoveredLabel}</div>}

      {/* Top-Left Minimal Monument Title */}
      <div className="hq-s3d-title">
        <h1>{t(work.title, lang)}</h1>
        <p>
          {t(work.city, lang).toUpperCase()}, {t(work.country, lang).toUpperCase()} · {t(work.dateLabel, lang).toUpperCase()}
        </p>
      </div>

      {/* Top-Right Quiet Utility & View Controls */}
      <div className="hq-s3d-topright">
        <div className="hq-s3d-actions">
          <button type="button" className="hq-s3d-pill" onClick={() => setCompareOpen(true)}>
            <Columns size={14} />
            <span>{es ? 'Comparar' : 'Compare'}</span>
          </button>

          {getExportRoot && (
            <div className="hq-s3d-export-wrap">
              <button
                type="button"
                className="hq-s3d-pill"
                aria-expanded={exportOpen}
                onClick={() => setExportOpen((o) => !o)}
              >
                <Download size={14} />
                <span>{exporting ? `${exporting.toUpperCase()}…` : es ? 'Exportar' : 'Export'}</span>
              </button>
              {exportOpen && (
                <div className="hq-s3d-popover">
                  {EXPORT_FORMAT_META.map((fmt) => (
                    <button
                      key={fmt.id}
                      type="button"
                      disabled={Boolean(exporting)}
                      onClick={() => handleExport(fmt.id)}
                    >
                      <strong>{fmt.label}</strong>
                      <small>{es ? fmt.badge.es : fmt.badge.en}</small>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="hq-s3d-viewbar">
          {onToggleHotspots && (
            <button
              type="button"
              className="hq-s3d-chip"
              data-active={Boolean(showHotspots)}
              onClick={onToggleHotspots}
            >
              <i className="hq-s3d-dot" />
              <span>{es ? 'Puntos' : 'Points'}</span>
            </button>
          )}

          {cameraPresets.length > 0 && (
            <label className="hq-s3d-select">
              <SlidersHorizontal size={13} />
              <select
                value={activePreset}
                onChange={(e) => onSelectPreset(e.target.value)}
                aria-label={es ? 'Perspectiva' : 'Perspective'}
              >
                {cameraPresets.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={12} />
            </label>
          )}

          {onToggleWalk && (
            <button
              type="button"
              className="hq-s3d-chip"
              data-active={Boolean(walking)}
              onClick={onToggleWalk}
            >
              <Footprints size={13} />
              <span>{es ? 'Recorrer' : 'Walk'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Bottom-Right Subtle Cut & Maquette Toggles */}
      <div className="hq-s3d-bottomright">
        {cutEnabled && onCutLevelChange && (
          <div className="hq-s3d-cut-slider">
            <span>{es ? 'Plano de corte' : 'Cut plane'}</span>
            <input
              type="range"
              min={0.05}
              max={1}
              step={0.01}
              value={cutLevel}
              onChange={(e) => onCutLevelChange(parseFloat(e.target.value))}
            />
          </div>
        )}
        <div className="hq-s3d-br-row">
          {onToggleCut && (
            <button type="button" className="hq-s3d-chip" data-active={Boolean(cutEnabled)} onClick={onToggleCut}>
              <Scissors size={13} />
              <span>{es ? 'Cortar' : 'Section'}</span>
            </button>
          )}
          {onToggleMaquette && (
            <button
              type="button"
              className="hq-s3d-chip"
              data-active={Boolean(maquetteMode)}
              onClick={onToggleMaquette}
            >
              <Box size={13} />
              <span>{es ? 'Maqueta' : 'Maquette'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Bottom-Center Floating Pet Palette Dock */}
      <nav className="hq-s3d-dock" aria-label={es ? 'Herramientas 3D' : '3D tools'}>
        <button type="button" data-active={panel === 'none'} onClick={() => setPanel('none')}>
          <Box size={14} />
          <span>3D</span>
        </button>
        <button type="button" data-active={panel === 'plans'} onClick={() => togglePanel('plans')}>
          <MapIcon size={14} />
          <span>{es ? 'Planos' : 'Plans'}</span>
        </button>
        <button type="button" data-active={panel === 'layers'} onClick={() => togglePanel('layers')}>
          <Layers size={14} />
          <span>{es ? 'Capas' : 'Layers'}</span>
        </button>
        <button type="button" data-active={panel === 'construction'} onClick={() => togglePanel('construction')}>
          <Hammer size={14} />
          <span>{es ? 'Construcción' : 'Construction'}</span>
        </button>
        <button type="button" data-active={panel === 'history'} onClick={() => togglePanel('history')}>
          <History size={14} />
          <span>{es ? 'Historia' : 'History'}</span>
        </button>
        <button type="button" data-active={panel === 'info'} onClick={() => togglePanel('info')}>
          <Info size={14} />
          <span>{es ? 'Información' : 'Info'}</span>
        </button>
        {onSunHourChange && (
          <div className="hq-s3d-sun-wrap">
            <button type="button" data-active={sunOpen} onClick={() => setSunOpen((s) => !s)}>
              <Sun size={14} />
              <span>{formatHour(sunHour)}</span>
            </button>
            {sunOpen && (
              <div className="hq-s3d-sun-pop">
                <span>{es ? 'Luz solar' : 'Daylight'} · {formatHour(sunHour)}</span>
                <input
                  type="range"
                  min={6.5}
                  max={19.5}
                  step={0.1}
                  value={sunHour}
                  onChange={(e) => onSunHourChange(parseFloat(e.target.value))}
                />
              </div>
            )}
          </div>
        )}
      </nav>

      {/* Right-Edge Apple-Glass Slide-Out Drawer (Hidden on entry) */}
      <aside className={`hq-s3d-drawer ${panel !== 'none' ? 'is-open' : ''}`} aria-hidden={panel === 'none'}>
        <header className="hq-s3d-drawer-head">
          <span>
            {panel === 'plans' && (es ? 'PLANOS · ANÁLISIS · DATOS' : 'PLANS · ANALYSIS · DATA')}
            {panel === 'layers' && (es ? 'CAPAS' : 'LAYERS')}
            {panel === 'construction' && (es ? 'CONSTRUCCIÓN' : 'CONSTRUCTION')}
            {panel === 'history' && (es ? 'HISTORIA' : 'HISTORY')}
            {panel === 'info' && (es ? 'INFORMACIÓN' : 'INFORMATION')}
          </span>
          <button type="button" onClick={() => setPanel('none')} aria-label={es ? 'Cerrar panel' : 'Close panel'}>
            <X size={16} />
          </button>
        </header>

        <div className="hq-s3d-drawer-body">
          {/* PLANOS TAB */}
          {panel === 'plans' && (
            <div className="hq-s3d-plans">
              {drawing?.planSvg && (
                <div className="hq-s3d-plate">
                  <span className="hq-s3d-plate-label">01 {es ? 'Planta general' : 'General floor plan'}</span>
                  <svg
                    viewBox="0 0 220 150"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                    dangerouslySetInnerHTML={{ __html: drawing.planSvg }}
                  />
                </div>
              )}

              {drawing?.sectionSvg ? (
                <div className="hq-s3d-plate">
                  <span className="hq-s3d-plate-label">
                    02 {es ? 'Sección longitudinal' : 'Longitudinal section'} · {drawing.heightMeters.toFixed(1).replace('.', ',')} m
                  </span>
                  <svg
                    viewBox={`0 0 ${drawing.vbW} ${drawing.vbH}`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                    dangerouslySetInnerHTML={{ __html: drawing.sectionSvg }}
                  />
                </div>
              ) : (
                work.planImage && (
                  <div className="hq-s3d-plate">
                    <span className="hq-s3d-plate-label">{es ? 'Planimetría arquitectónica' : 'Architectural plan'}</span>
                    <img src={work.planImage} alt={t(work.title, lang)} />
                  </div>
                )
              )}

              <div className="hq-s3d-mat-strip">
                {swatches.slice(0, 4).map((sw) => (
                  <div key={sw.id} className="hq-s3d-mat-tile">
                    <span style={{ background: sw.gradient }} />
                    <small>{sw.label}</small>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CAPAS / DESPIECE TAB */}
          {panel === 'layers' && (
            <div className="hq-s3d-layers">
              <div className="hq-s3d-layers-top">
                <h2>{es ? 'Despiece' : 'Exploded view'}</h2>
                {onResetLayers && (
                  <button type="button" onClick={onResetLayers}>
                    <RotateCcw size={12} /> {es ? 'Restaurar' : 'Reset'}
                  </button>
                )}
              </div>

              {onExplodedChange && (
                <div className="hq-s3d-explode">
                  <div>
                    <span>{es ? 'Separación vertical' : 'Vertical separation'}</span>
                    <strong>{Math.round((exploded ?? 0) * 100)} %</strong>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={exploded ?? 0}
                    onChange={(e) => onExplodedChange(parseFloat(e.target.value))}
                  />
                </div>
              )}

              <div className="hq-s3d-layer-head">
                <span>{es ? 'VISIBILIDAD' : 'VISIBILITY'}</span>
                <span>
                  {visibleCount}/{layers.length}
                </span>
              </div>

              <ul className="hq-s3d-layer-list">
                {layers.map((layer) => (
                  <li key={layer.id}>
                    <button type="button" data-visible={layer.visible} onClick={layer.onToggle}>
                      <span>{layer.label}</span>
                      {layer.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                    </button>
                  </li>
                ))}
              </ul>

              {extraLayerControls && <div className="hq-s3d-extra">{extraLayerControls}</div>}
            </div>
          )}

          {/* CONSTRUCCIÓN TAB */}
          {panel === 'construction' && (
            <div className="hq-s3d-info">
              {constructionContent ?? (
                <>
                  <h3>{es ? 'Materiales y sistema' : 'Materials & system'}</h3>
                  <p>{t(work.materials, lang)}</p>
                  <div className="hq-s3d-mat-strip">
                    {swatches.map((sw) => (
                      <div key={sw.id} className="hq-s3d-mat-tile">
                        <span style={{ background: sw.gradient }} />
                        <small>{sw.label}</small>
                      </div>
                    ))}
                  </div>
                  <h3>{es ? 'Dimensiones' : 'Dimensions'}</h3>
                  <p>{t(work.dimensions, lang)}</p>
                  <h3>{es ? 'Tipología' : 'Typology'}</h3>
                  <p>{t(work.typology, lang)}</p>
                </>
              )}
            </div>
          )}

          {/* HISTORIA TAB */}
          {panel === 'history' && (
            <div className="hq-s3d-timeline">
              <h2>{t(work.title, lang)}</h2>
              <p className="hq-s3d-tl-sub">
                {t(work.city, lang)} · {t(work.dateLabel, lang)}
              </p>
              <ol>
                {defaultTimeline.map((item, idx) => (
                  <li key={idx}>
                    <div className="hq-s3d-tl-row">
                      <span className="hq-s3d-tl-year">{item.year}</span>
                      <strong>{item.title}</strong>
                      <span className="hq-s3d-tl-idx">{String(idx + 1).padStart(2, '0')}</span>
                    </div>
                    <p>{item.detail}</p>
                    {item.actionLabel && item.onAction && (
                      <button type="button" className="hq-s3d-tl-btn" onClick={item.onAction}>
                        {item.actionLabel} ↗
                      </button>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* INFORMACIÓN TAB (Zero PDFs / Zero book links) */}
          {panel === 'info' && (
            <div className="hq-s3d-info">
              <h2>{t(work.title, lang)}</h2>
              <p className="hq-s3d-tl-sub">
                {t(work.architect, lang)} · {t(work.location, lang)}
              </p>
              <p>{t(work.summary, lang)}</p>
              {work.highlights.length > 0 && (
                <>
                  <h3>{es ? 'Claves espaciales' : 'Spatial keys'}</h3>
                  <ul>
                    {work.highlights.map((h, i) => (
                      <li key={i}>{t(h, lang)}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
        </div>
      </aside>

      {/* Full-Screen HARQ · COMPARADOR triggered straight from the 3D top bar */}
      <ComparatorOverlay
        open={compareOpen}
        initialIds={[work.id, work.id === 'panteon' ? 'partenon' : 'panteon', 'santa-sofia'].filter((v, i, a) => a.indexOf(v) === i).slice(0, 3)}
        lang={lang}
        onClose={() => setCompareOpen(false)}
        onOpenWork3D={onOpenWork3D}
      />
    </div>
  );
};
