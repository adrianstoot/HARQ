import React, { useMemo, useState } from 'react';
import { Box, Check, Columns, Download, Loader2, ShieldCheck, X } from 'lucide-react';
import type { AppSettings, ArchiveWork, Work3DId } from '@/types/harq';
import { WORKS } from '@/data/catalog';
import v4EnrichmentData from '@/data/v4EnrichmentData.json';
import { isRtlLanguage, L, t } from '@/data/translations';
import { ArchiveOrbit, type Exhibit } from '@/components/ui/ArchiveOrbit';
import { useAdvance } from '@/components/ui/archiveUI';
import { ComparatorOverlay } from '@/components/ui/ComparatorOverlay';
import {
  EXPORT_FORMAT_META,
  exportWorkModelById,
  type ExportFormat3D,
} from '@/three/exportModel3D';
import './downloads.css';

type AuditDecisionFilter = 'ALL' | 'usar' | 'usar_con_cautela' | 'no_usar';
type ModelAuditEntry = {
  titulo?: string;
  fuente?: string;
  autor?: string;
  licencia?: string;
  calidad?: string;
  decision?: string;
  nota?: string;
};

interface DownloadsScreenProps {
  settings: AppSettings;
  reduced: boolean;
  suspended: boolean;
  onOpenWork3D: (workId: string) => void;
  onOpenRecord: (work: ArchiveWork) => void;
}

type TierFilter = 'all' | 'flagship' | 'atelier';

const FLAGSHIP_ORDER: Work3DId[] = [
  'panteon',
  'partenon',
  'coliseo',
  'santa-sofia',
  'termas',
  'teatro',
  'domus',
];

// The Rhodes city tour runs in its own viewer and has no studio file exporter.
const MODEL_WORKS: ArchiveWork[] = WORKS.filter((w) => w.hasInteractive3D && w.id !== 'coloso-rodas').sort((a, b) => {
  const ai = FLAGSHIP_ORDER.indexOf(a.id as Work3DId);
  const bi = FLAGSHIP_ORDER.indexOf(b.id as Work3DId);
  if (ai !== -1 && bi !== -1) return ai - bi;
  if (ai !== -1) return -1;
  if (bi !== -1) return 1;
  return a.yearSort - b.yearSort;
});

export const DownloadsScreen: React.FC<DownloadsScreenProps> = ({
  settings,
  reduced,
  suspended,
  onOpenWork3D,
  onOpenRecord,
}) => {
  const { lang, theme } = settings;
  const dark = theme === 'dark';
  const es = lang === 'es';
  const [tier, setTier] = useState<TierFilter>('all');
  const [focusId, setFocusId] = useState<string>(MODEL_WORKS[0]?.id ?? 'panteon');
  const [format, setFormat] = useState<ExportFormat3D>('glb');
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [lastExported, setLastExported] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [auditOpen, setAuditOpen] = useState(false);
  const [auditFilter, setAuditFilter] = useState<AuditDecisionFilter>('usar');

  const auditRows = useMemo(() => {
    const map = v4EnrichmentData.modelMap as Record<string, ModelAuditEntry[]>;
    const rows: Array<ModelAuditEntry & { workId: string; workTitle: string }> = [];
    for (const [workId, entries] of Object.entries(map)) {
      const w = WORKS.find((item) => item.id === workId);
      const workTitle = w ? t(w.title, lang) : workId;
      for (const m of entries) {
        rows.push({ ...m, workId, workTitle });
      }
    }
    return rows;
  }, [lang]);

  const auditCounts = useMemo(() => ({
    works: Object.keys(v4EnrichmentData.modelMap).length,
    total: auditRows.length,
    verde: auditRows.filter((r) => r.decision === 'usar').length,
    ambar: auditRows.filter((r) => r.decision === 'usar_con_cautela').length,
    rojo: auditRows.filter((r) => r.decision !== 'usar' && r.decision !== 'usar_con_cautela').length,
  }), [auditRows]);

  const filteredAuditRows = useMemo(() => {
    if (auditFilter === 'ALL') return auditRows;
    if (auditFilter === 'no_usar') return auditRows.filter((r) => r.decision !== 'usar' && r.decision !== 'usar_con_cautela');
    return auditRows.filter((r) => r.decision === auditFilter);
  }, [auditRows, auditFilter]);

  const visibleWorks = useMemo(() => {
    if (tier === 'flagship') return MODEL_WORKS.filter((w) => w.hasFull3DStudio);
    if (tier === 'atelier') return MODEL_WORKS.filter((w) => !w.hasFull3DStudio);
    return MODEL_WORKS;
  }, [tier]);

  const currentIdx = Math.max(0, visibleWorks.findIndex((w) => w.id === focusId));
  const selectedWork = visibleWorks[currentIdx] ?? visibleWorks[0];

  const items = useMemo<Exhibit[]>(
    () =>
      visibleWorks.map((w) => ({
        id: w.id,
        image: w.image,
        number: w.numberCode,
        period: `${t(w.city, lang)} · ${t(w.dateLabel, lang)}`,
        title: t(w.title, lang),
        caption: `${t(w.architect, lang)} · ${t(w.dimensions, lang)}`,
        badge: w.hasFull3DStudio
          ? L(lang, {
              es: 'Estudio 360° · Multicapa',
              en: '360° Studio · Multi-layer',
              fr: 'Atelier 360° · Multicouche',
              pt: 'Estúdio 360° · Multicamada',
              de: '360°-Studio · Mehrschichtig',
              ar: 'استوديو ٣٦٠° متعدد الطبقات',
              zh: '360° 多层研究模型',
            })
          : L(lang, {
              es: 'Modelo 3D · Volumetría',
              en: '3D Model · Massing',
              fr: 'Maquette 3D · Volumétrie',
              pt: 'Modelo 3D · Volumetria',
              de: '3D-Modell · Kubatur',
              ar: 'نموذج ثلاثي الأبعاد',
              zh: '三维体量模型',
            }),
        studio: L(lang, {
          es: 'Abrir 3D',
          en: 'Open 3D',
          fr: 'Ouvrir 3D',
          pt: 'Abrir 3D',
          de: '3D öffnen',
          ar: 'فتح ٣D',
          zh: '打开 3D',
        }),
      })),
    [visibleWorks, lang],
  );

  const pauseAuto = suspended || reduced || paused || hover || compareOpen || exporting;
  const interactionStopped = suspended || compareOpen || exporting;
  useAdvance(!pauseAuto && visibleWorks.length > 1, selectedWork?.id ?? '', 6500, () => {
    const next = visibleWorks[(currentIdx + 1) % visibleWorks.length];
    if (next) setFocusId(next.id);
  });

  const handleSelect = (idx: number) => {
    const target = visibleWorks[idx];
    if (target) {
      setFocusId(target.id);
      setLastExported(null);
      setErrorMsg(null);
    }
  };

  const handleDownload = async () => {
    if (!selectedWork || exporting) return;
    setExporting(true);
    setErrorMsg(null);
    setLastExported(null);
    try {
      await exportWorkModelById(selectedWork.id as Work3DId, format);
      setLastExported(`${selectedWork.id}.${format}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : es ? 'Error al exportar' : 'Export failed');
    } finally {
      setExporting(false);
    }
  };

  const flagshipCount = MODEL_WORKS.filter((w) => w.hasFull3DStudio).length;
  const atelierCount = MODEL_WORKS.length - flagshipCount;

  return (
    <main
      className={`hq-downloads ${dark ? 'is-dark' : 'is-light'}`}
      dir={isRtlLanguage(lang) ? 'rtl' : 'ltr'}
    >
      {/* Top Header Strip */}
      <div className="hq-dl-bar">
        <div className="hq-dl-heading">
          <span className="hq-dl-kicker">
            {L(lang, {
              es: 'LIBRERÍA ABIERTA 3D · HARQ',
              en: 'OPEN 3D LIBRARY · HARQ',
              fr: 'BIBLIOTHÈQUE 3D OUVERTE · HARQ',
              pt: 'BIBLIOTECA 3D ABERTA · HARQ',
              de: 'OFFENE 3D-BIBLIOTHEK · HARQ',
              ar: 'مكتبة النماذج ثلاثية الأبعاد · HARQ',
              zh: 'HARQ 开源三维建筑模型库',
            })}
          </span>
          <h1 className="hq-display">
            {L(lang, {
              es: 'Descargas de Modelos 3D',
              en: '3D Model Downloads',
              fr: 'Téléchargements de Maquettes 3D',
              pt: 'Transferências de Modelos 3D',
              de: '3D-Modell-Downloads',
              ar: 'تنزيل النماذج ثلاثية الأبعاد',
              zh: '三维建筑模型下载',
            })}
          </h1>
        </div>

        <div className="hq-dl-filters" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tier === 'all'}
            onClick={() => {
              setTier('all');
              setFocusId(MODEL_WORKS[0].id);
            }}
          >
            {es ? 'Todos' : 'All'} <em>{MODEL_WORKS.length}</em>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tier === 'flagship'}
            onClick={() => {
              setTier('flagship');
              const first = MODEL_WORKS.find((w) => w.hasFull3DStudio);
              if (first) setFocusId(first.id);
            }}
          >
            {es ? 'Estudios 360°' : '360° Studios'} <em>{flagshipCount}</em>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tier === 'atelier'}
            onClick={() => {
              setTier('atelier');
              const first = MODEL_WORKS.find((w) => !w.hasFull3DStudio);
              if (first) setFocusId(first.id);
            }}
          >
            Atelier 3D <em>{atelierCount}</em>
          </button>
        </div>

        <div className="hq-dl-actions-right">
          <button
            type="button"
            className="hq-dl-compare-btn"
            data-fase5-toggle
            onClick={() => setAuditOpen((v) => !v)}
          >
            <ShieldCheck size={14} />
            <span>{es ? `Fase 5 · Licencias (${auditCounts.verde}/${auditCounts.total})` : `Phase 5 · Licenses (${auditCounts.verde}/${auditCounts.total})`}</span>
          </button>
          <button
            type="button"
            className="hq-dl-compare-btn"
            onClick={() => setCompareOpen(true)}
          >
            <Columns size={14} />
            <span>{es ? 'Comparar escalas' : 'Compare scales'}</span>
          </button>
        </div>
      </div>

      {/* Rotating Dynamic 3D Models Carousel */}
      <div className="hq-dl-orbit-wrap">
        <ArchiveOrbit
          lang={lang}
          mode="works"
          items={items}
          current={currentIdx}
          stopped={interactionStopped}
          paused={paused}
          reduced={reduced}
          actionLabel={es ? 'Ver ficha' : 'Open record'}
          onSelect={handleSelect}
          onOpen={() => selectedWork && onOpenRecord(selectedWork)}
          onStudio={() => selectedWork && onOpenWork3D(selectedWork.id)}
          onPause={() => setPaused((p) => !p)}
          onHover={setHover}
          onInteract={() => setPaused(true)}
        />
      </div>

      {/* Format Selector & Direct Client-Side Export Dock */}
      {selectedWork && (
        <section className="hq-dl-dock" aria-label={es ? 'Exportación 3D' : '3D export'}>
          <div className="hq-dl-formats" role="radiogroup" aria-label={es ? 'Formato 3D' : '3D Format'}>
            {EXPORT_FORMAT_META.map((item) => {
              const active = format === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`hq-dl-fmt ${active ? 'is-active' : ''}`}
                  onClick={() => {
                    setFormat(item.id);
                    setLastExported(null);
                  }}
                >
                  <span className="hq-dl-fmt-top">
                    <strong>{item.label}</strong>
                    <em>{es ? item.badge.es : item.badge.en}</em>
                  </span>
                  <small>{es ? item.desc.es : item.desc.en}</small>
                </button>
              );
            })}
          </div>

          <div className="hq-dl-cta">
            <button
              type="button"
              className="hq-dl-primary"
              disabled={exporting}
              onClick={handleDownload}
            >
              {exporting ? (
                <Loader2 size={16} className="hq-spin" />
              ) : lastExported ? (
                <Check size={16} />
              ) : (
                <Download size={16} />
              )}
              <span>
                {exporting
                  ? es
                    ? `Generando .${format.toUpperCase()}…`
                    : `Generating .${format.toUpperCase()}…`
                  : lastExported
                    ? es
                      ? `Descargado (${lastExported})`
                      : `Downloaded (${lastExported})`
                    : `${es ? 'Descargar' : 'Download'} · ${t(selectedWork.title, lang)} (.${format.toUpperCase()})`}
              </span>
            </button>

            <button
              type="button"
              className="hq-dl-secondary"
              onClick={() => onOpenWork3D(selectedWork.id)}
            >
              <Box size={15} />
              <span>{es ? 'Abrir en 3D 360°' : 'Open in 360° 3D'}</span>
            </button>
          </div>
          {errorMsg && <p className="hq-dl-error">{errorMsg}</p>}
        </section>
      )}

      <ComparatorOverlay
        open={compareOpen}
        initialIds={[
          selectedWork?.id ?? 'panteon',
          selectedWork?.id === 'partenon' ? 'panteon' : 'partenon',
          'santa-sofia',
        ]
          .filter((v, i, a) => a.indexOf(v) === i)
          .slice(0, 3)}
        lang={lang}
        onClose={() => setCompareOpen(false)}
        onOpenWork3D={onOpenWork3D}
      />

      {auditOpen && (
        <div
          className="hq-dl-audit-backdrop"
          role="dialog"
          aria-modal="true"
          data-fase5-registry
          onClick={() => setAuditOpen(false)}
        >
          <div className="hq-dl-audit-modal" onClick={(e) => e.stopPropagation()}>
            <div className="hq-dl-audit-head">
              <div>
                <span className="hq-dl-kicker">FASE 5 · 3D CLAVE Y LICENCIAS</span>
                <h2>{es ? 'Auditoría de modelos 3D (solo activos locales)' : '3D Model License Audit (local assets only)'}</h2>
                <p>
                  {es
                    ? `Solo obras clave elegidas por Jalal (nada de 3D para las ${WORKS.length} obras). Carga diferida activa (no bloquea el globo). Cero enlaces externos tipo Sketchfab: ${auditCounts.works} obras auditadas (${auditCounts.total} registros).`
                    : `Key works selected by Jalal only (no 3D for all ${WORKS.length}). Lazy-loaded. Zero external Sketchfab links: ${auditCounts.works} audited works (${auditCounts.total} entries).`}
                </p>
              </div>
              <button type="button" className="hq-dl-audit-close" onClick={() => setAuditOpen(false)} aria-label={es ? 'Cerrar' : 'Close'}>
                <X size={16} />
              </button>
            </div>

            <div className="hq-dl-audit-tabs">
              <button type="button" aria-pressed={auditFilter === 'usar'} onClick={() => setAuditFilter('usar')} className="is-green">
                VERDE · {auditCounts.verde}
              </button>
              <button type="button" aria-pressed={auditFilter === 'usar_con_cautela'} onClick={() => setAuditFilter('usar_con_cautela')} className="is-amber">
                ÁMBAR · {auditCounts.ambar}
              </button>
              <button type="button" aria-pressed={auditFilter === 'no_usar'} onClick={() => setAuditFilter('no_usar')} className="is-red">
                ROJO · {auditCounts.rojo}
              </button>
              <button type="button" aria-pressed={auditFilter === 'ALL'} onClick={() => setAuditFilter('ALL')}>
                {es ? 'Todas' : 'All'} · {auditCounts.total}
              </button>
            </div>

            <div className="hq-dl-audit-list">
              {filteredAuditRows.map((row, i) => {
                const cls = row.decision === 'usar' ? 'is-green' : row.decision === 'usar_con_cautela' ? 'is-amber' : 'is-red';
                const badge = row.decision === 'usar' ? 'VERDE · LIBRE' : row.decision === 'usar_con_cautela' ? 'ÁMBAR · CAUTELA' : 'ROJO · NO ENTRA';
                return (
                  <article key={`${row.workId}-${i}`} className={`hq-dl-audit-card ${cls}`}>
                    <div className="hq-dl-audit-top">
                      <strong>{row.workTitle} — {row.titulo || row.workId}</strong>
                      <span>{badge}</span>
                    </div>
                    <small>
                      {row.autor || 'Autor pendiente'} · {row.fuente || 'Fuente auditoría'} · {row.licencia || 'Sin licencia libre verificada'}
                    </small>
                    {row.calidad && <small>{es ? 'Calidad:' : 'Quality:'} {row.calidad}</small>}
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
