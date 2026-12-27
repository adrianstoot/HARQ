import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, ChevronLeft, ChevronRight, ImageOff, Palette, Search, Sparkles } from 'lucide-react';
import type { AppSettings } from '@/types/harq';
import { ERAS, WORKS } from '@/data/catalog';
import { HARTE_CATALOG, HARTE_TIPO_LABELS, type HarteItem, type HarteTipo } from '@/data/harteCatalog';
import { t } from '@/data/translations';
import './harte.css';
import './harteOrganic.css';

interface HarteScreenProps {
  settings: AppSettings;
  onOpenWork: (workId: string) => void;
  onOpenAuthor: (authorId: string) => void;
}

const TIPOS: ('ALL' | HarteTipo)[] = ['ALL', 'pintura', 'escultura', 'mosaico', 'vidriera', 'artes-aplicadas'].filter(
  (tp) => tp === 'ALL' || HARTE_CATALOG.some((i) => i.tipo === tp),
) as ('ALL' | HarteTipo)[];

const HarteWaves = React.memo(() => (
  <svg className="hrt-org-waves" viewBox="0 0 1440 820" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="hrtGoldWave" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#e4c587" stopOpacity="0" />
        <stop offset="45%" stopColor="#f2d292" stopOpacity="0.48" />
        <stop offset="100%" stopColor="#e4c587" stopOpacity="0.06" />
      </linearGradient>
      <linearGradient id="hrtCyanWave" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.08" />
        <stop offset="55%" stopColor="#5eead4" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0" />
      </linearGradient>
    </defs>
    <path d="M-40,560 C260,640 520,440 940,540 C1180,600 1320,430 1490,480" fill="none" stroke="url(#hrtGoldWave)" strokeWidth="1.4" />
    <path d="M-40,610 C320,700 620,470 980,590 C1210,660 1350,510 1490,540" fill="none" stroke="url(#hrtGoldWave)" strokeWidth="0.9" opacity="0.6" />
    <path d="M-40,220 C240,140 580,290 960,150 C1190,68 1340,190 1490,110" fill="none" stroke="url(#hrtCyanWave)" strokeWidth="1.2" />
    <path d="M1010,-20 C910,200 915,610 1015,840" fill="none" stroke="url(#hrtGoldWave)" strokeWidth="1.1" opacity="0.55" />
  </svg>
));

export const HarteScreen: React.FC<HarteScreenProps> = ({ settings, onOpenWork, onOpenAuthor }) => {
  const { lang, theme } = settings;
  const dark = theme === 'dark';
  const es = lang === 'es';

  const [tipo, setTipo] = useState<'ALL' | HarteTipo>('ALL');
  const [eraFilter, setEraFilter] = useState<string>('ALL');
  const [query, setQuery] = useState('');
  const [onlyWithPhoto, setOnlyWithPhoto] = useState(true);
  const [selected, setSelected] = useState<HarteItem>(HARTE_CATALOG.find((i) => i.imagenes.length > 0) ?? HARTE_CATALOG[0]);

  const workById = useMemo(() => new Map(WORKS.map((w) => [w.id, w])), []);
  const eraById = useMemo(() => new Map(ERAS.map((e) => [e.id, e])), []);

  const baseCatalog = useMemo(
    () => (onlyWithPhoto ? HARTE_CATALOG.filter((i) => i.imagenes.length > 0) : HARTE_CATALOG),
    [onlyWithPhoto],
  );
  const photoCount = useMemo(() => HARTE_CATALOG.filter((i) => i.imagenes.length > 0).length, []);
  const pendingCount = HARTE_CATALOG.length - photoCount;

  const availableEras = useMemo(
    () => Array.from(new Set(baseCatalog.map((item) => item.eraId))),
    [baseCatalog],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return baseCatalog.filter((item) => {
      if (tipo !== 'ALL' && item.tipo !== tipo) return false;
      if (eraFilter !== 'ALL' && item.eraId !== eraFilter) return false;
      if (!q) return true;
      return `${item.nombreEs} ${item.nombreEn} ${item.autor.nombre} ${item.movimientoEpoca} ${item.iconografiaConceptos.join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [baseCatalog, tipo, eraFilter, query]);

  const activeIdx = Math.max(0, filtered.findIndex((i) => i.id === selected.id));
  const active = filtered[activeIdx] ?? null;
  const stageRef = useRef<HTMLDivElement>(null);
  const filteredRef = useRef(filtered);
  const activeIdxRef = useRef(activeIdx);
  const ignoreClickRef = useRef(false);
  const wheelTimeRef = useRef(0);
  const cleanupDragRef = useRef<(() => void) | null>(null);
  const [dragging, setDragging] = useState(false);
  filteredRef.current = filtered;
  activeIdxRef.current = activeIdx;

  const step = (dir: number) => {
    const list = filteredRef.current;
    if (list.length < 2) return;
    const nextIdx = (activeIdxRef.current + dir + list.length) % list.length;
    activeIdxRef.current = nextIdx;
    setSelected(list[nextIdx]);
  };

  useEffect(() => () => { cleanupDragRef.current?.(); }, []);

  // Non-passive wheel stepping anywhere over the HARTE 3D carousel stage
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (e: WheelEvent) => {
      if (filteredRef.current.length < 2 || e.ctrlKey) return;
      const amt = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(amt) < 6) return;
      e.preventDefault();
      const now = e.timeStamp || performance.now();
      if (now - wheelTimeRef.current < 190) return;
      wheelTimeRef.current = now;
      step(Math.sign(amt));
    };
    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, []);

  const beginDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary || e.button !== 0 || filteredRef.current.length < 2) return;
    if ((e.target as Element | null)?.closest('.hrt-nav-arrow')) return;
    if (e.pointerType === 'mouse') e.preventDefault();
    cleanupDragRef.current?.();
    ignoreClickRef.current = false;
    const startX = e.clientX;
    const startY = e.clientY;
    let anchorX = startX;
    let lastX = startX;
    let lastT = e.timeStamp || performance.now();
    let speed = 0;
    let moved = false;
    let steps = 0;
    const stepPx = Math.max(105, Math.min(180, (stageRef.current?.clientWidth || 640) * 0.24));

    const finish = (ev: PointerEvent, cancelled = false) => {
      if (ev.pointerId !== e.pointerId) return;
      cleanupDragRef.current?.();
      cleanupDragRef.current = null;
      setDragging(false);
      if (!moved) return;
      ignoreClickRef.current = true;
      window.setTimeout(() => { ignoreClickRef.current = false; }, 120);
      if (cancelled) return;
      const impulse = ev.clientX - anchorX + speed * 90;
      if (steps === 0 && Math.abs(impulse) >= 34) step(impulse < 0 ? 1 : -1);
      else if (steps > 0 && Math.abs(impulse) >= stepPx * 0.45) step(impulse < 0 ? 1 : -1);
    };

    const onMove = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!moved) {
        if (Math.abs(dx) < 6) return;
        if (ev.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx) * 1.2) {
          finish(ev, true);
          return;
        }
        moved = true;
        setDragging(true);
      }
      if (ev.cancelable) ev.preventDefault();
      const now = ev.timeStamp || performance.now();
      speed = (ev.clientX - lastX) / Math.max(8, now - lastT);
      lastX = ev.clientX;
      lastT = now;
      while ((ev.clientX - anchorX) / stepPx <= -0.82) {
        step(1); anchorX -= stepPx; steps++;
      }
      while ((ev.clientX - anchorX) / stepPx >= 0.82) {
        step(-1); anchorX += stepPx; steps++;
      }
    };

    const onUp = (ev: PointerEvent) => finish(ev, false);
    const onCancel = (ev: PointerEvent) => finish(ev, true);
    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    cleanupDragRef.current = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
    };
  };

  const trackCursorLight = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--hx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--hy', `${e.clientY - r.top}px`);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || (e.target as Element)?.closest('input, textarea, select')) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const linkedBuilding = active?.ubicacionOriginal.obraArquitecturaId
    ? workById.get(active.ubicacionOriginal.obraArquitecturaId)
    : undefined;

  return (
    <main className={`hrt-root hrt-organic ${dark ? 'is-dark' : 'is-light'}`} data-harq-harte>
      <HarteWaves />

      <header className="hrt-header">
        <div>
          <span className="hrt-kicker">
            <Palette size={12} /> HARQ · {es ? 'PINTURA, ESCULTURA Y ARTES APLICADAS' : 'PAINTING, SCULPTURE & APPLIED ARTS'}
          </span>
          <h1 className="hq-display">HARTE</h1>
          <p className="hrt-sub">
            {es
              ? `${HARTE_CATALOG.length} fichas científicas separadas de Arquitectura, con enlaces cruzados bidireccionales hacia edificios y Arquitectos.`
              : `${HARTE_CATALOG.length} scholarly records kept distinct from Architecture, cross-linked to buildings and Architects.`}
          </p>
        </div>

        <label className="hrt-search">
          <Search size={14} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={es ? 'Buscar obra, autor o concepto…' : 'Search artwork, artist or concept…'}
          />
        </label>
      </header>

      <div className="hrt-filters">
        <div className="hrt-chips">
          {TIPOS.map((tp) => {
            const count = tp === 'ALL' ? baseCatalog.length : baseCatalog.filter((i) => i.tipo === tp).length;
            if (tp !== 'ALL' && count === 0) return null;
            return (
              <button
                key={tp}
                type="button"
                className={tipo === tp ? 'is-active' : ''}
                onClick={() => setTipo(tp)}
                data-harte-filter={tp}
              >
                {tp === 'ALL' ? (es ? 'Todas' : 'All') : es ? HARTE_TIPO_LABELS[tp].es : HARTE_TIPO_LABELS[tp].en}
                <small>{count}</small>
              </button>
            );
          })}
          {pendingCount > 0 && (
            <button
              type="button"
              className={!onlyWithPhoto ? 'is-active' : ''}
              onClick={() => {
                setOnlyWithPhoto((v) => !v);
                setTipo('ALL');
                setEraFilter('ALL');
              }}
              data-harte-toggle-pending
              title={es ? 'Mostrar u ocultar fichas cuya imagen libre local aún está pendiente' : 'Show or hide records awaiting local licensed photos'}
            >
              {onlyWithPhoto
                ? (es ? `Pendientes (${pendingCount})` : `Pending (${pendingCount})`)
                : (es ? `Solo con foto (${photoCount})` : `With photo (${photoCount})`)}
            </button>
          )}
        </div>

        <div className="hrt-era-select">
          <button type="button" className={eraFilter === 'ALL' ? 'is-active' : ''} onClick={() => setEraFilter('ALL')}>
            {es ? 'Todas las épocas' : 'All eras'}
          </button>
          {availableEras.map((id) => (
            <button
              key={id}
              type="button"
              className={eraFilter === id ? 'is-active' : ''}
              onClick={() => setEraFilter(id)}
            >
              {t(eraById.get(id as never)?.name ?? { es: id, en: id }, lang)}
            </button>
          ))}
        </div>
      </div>

      <section className="hrt-layout-3d">
        {/* LEFT: 3D Curved Organic Artwork Carousel + Bottom Thumbnail Strip */}
        <div className="hrt-carousel-col">
          <div
            ref={stageRef}
            className={`hrt-stage${dragging ? ' is-dragging' : ''}`}
            role="list"
            aria-label={es ? 'Galería HARTE' : 'HARTE gallery'}
            onPointerDown={beginDrag}
            onDragStart={(e) => e.preventDefault()}
            style={{ touchAction: 'pan-y', cursor: dragging ? 'grabbing' : 'grab', userSelect: 'none' }}
          >
            <div className="hrt-stage-arc" aria-hidden="true" />
            {filtered.length === 0 ? (
              <p className="hrt-stage-empty">
                {es ? 'Sin resultados para este filtro.' : 'No artworks match this filter.'}
              </p>
            ) : (
              filtered.map((item, idx) => {
                const count = filtered.length;
                let offset = idx - activeIdx;
                if (count > 3) {
                  if (offset > count / 2) offset -= count;
                  if (offset < -count / 2) offset += count;
                }
                const abs = Math.abs(offset);
                const visible = abs <= 3;
                const isCenter = offset === 0;
                const xPct = Math.sign(offset) * (abs === 0 ? 0 : abs === 1 ? 66 : abs === 2 ? 116 : 154);
                const scale = abs === 0 ? 1 : abs === 1 ? 0.84 : abs === 2 ? 0.7 : 0.58;
                const rotY = -Math.sign(offset) * Math.min(abs * 18, 38);
                const yPx = abs * 8;
                const opacity = visible ? (abs === 0 ? 1 : abs === 1 ? 0.86 : abs === 2 ? 0.58 : 0.34) : 0;
                const img = item.imagenes[0];

                return (
                  <button
                    key={item.id}
                    type="button"
                    role="listitem"
                    data-harte-card={item.id}
                    className={`hrt-deck-card${isCenter ? ' is-center' : ''}`}
                    aria-current={isCenter ? 'true' : undefined}
                    onClick={() => { if (!ignoreClickRef.current) setSelected(item); }}
                    style={{
                      transform: `translate(-50%, -50%) translate3d(${xPct}%, ${yPx}px, 0) rotateY(${rotY}deg) scale(${scale})`,
                      zIndex: 30 - abs * 4,
                      opacity,
                      pointerEvents: visible ? 'auto' : 'none',
                    }}
                  >
                    <div className="hrt-deck-media">
                      {img ? (
                        <img src={img.ruta} alt={es ? item.nombreEs : item.nombreEn} loading="lazy" draggable={false} />
                      ) : (
                        <div className="hrt-no-img">
                          <ImageOff size={22} />
                          <span>{es ? 'Imagen libre pendiente' : 'Licensed photo pending'}</span>
                        </div>
                      )}
                      <span className="hrt-deck-type">
                        {es ? HARTE_TIPO_LABELS[item.tipo].es : HARTE_TIPO_LABELS[item.tipo].en}
                      </span>
                      {item.ubicacionOriginal.obraArquitecturaId && (
                        <span className="hrt-deck-arq" title={es ? 'Enlazada con Arquitectura' : 'Linked to Architecture'}>
                          ↔ ARQ
                        </span>
                      )}
                    </div>
                    <div className="hrt-deck-body">
                      <strong>{es ? item.nombreEs : item.nombreEn}</strong>
                      <small>{item.autor.nombre}</small>
                      <span>{item.fechas.texto}</span>
                    </div>
                  </button>
                );
              })
            )}

            {filtered.length > 1 && (
              <>
                <button
                  type="button"
                  className="hrt-nav-arrow is-prev"
                  onClick={() => step(-1)}
                  aria-label={es ? 'Anterior' : 'Previous'}
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  className="hrt-nav-arrow is-next"
                  onClick={() => step(1)}
                  aria-label={es ? 'Siguiente' : 'Next'}
                >
                  <ChevronRight size={18} />
                </button>
              </>
            )}
          </div>

          {filtered.length > 0 && (
            <div className="hrt-thumb-bar">
              <div className="hrt-thumb-strip" aria-label={es ? 'Miniaturas' : 'Thumbnails'}>
                {filtered.map((item) => {
                  const img = item.imagenes[0];
                  const isActive = active?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`hrt-thumb${isActive ? ' is-active' : ''}`}
                      title={es ? item.nombreEs : item.nombreEn}
                      onClick={() => { if (!ignoreClickRef.current) setSelected(item); }}
                    >
                      {img ? (
                        <img src={img.ruta} alt="" loading="lazy" />
                      ) : (
                        <ImageOff size={15} />
                      )}
                    </button>
                  );
                })}
              </div>
              <span className="hrt-counter">
                {activeIdx + 1} / {filtered.length}
              </span>
            </div>
          )}
        </div>

        {/* RIGHT: Organic Sculpted Glass Detail Panel */}
        {active && (
          <aside
            className="hrt-detail harq-holo-card"
            data-harte-detail={active.id}
            onPointerMove={trackCursorLight}
          >
            <div className="hrt-detail-media">
              {active.imagenes[0] ? (
                <>
                  <img src={active.imagenes[0].ruta} alt={es ? active.nombreEs : active.nombreEn} />
                  <small className="hrt-credit">
                    {active.imagenes[0].autor} · {active.imagenes[0].licencia}{' '}
                    <a href={active.imagenes[0].fuente} target="_blank" rel="noreferrer">
                      [Fuente ↗]
                    </a>
                  </small>
                </>
              ) : (
                <div className="hrt-detail-noimg">
                  <ImageOff size={28} />
                  <p>
                    {es
                      ? 'Imagen real con licencia pendiente de descarga local (no se usan placeholders ni copias sin crédito).'
                      : 'Licensed real image pending local download (no placeholders or uncredited copies).'}
                  </p>
                </div>
              )}
            </div>

            <div className="hrt-detail-meta">
              <span className="hrt-badge">
                {es ? HARTE_TIPO_LABELS[active.tipo].es : HARTE_TIPO_LABELS[active.tipo].en} · {active.movimientoEpoca}
              </span>
              <h2>{es ? active.nombreEs : active.nombreEn}</h2>
              <p className="hrt-author">
                {active.autor.nombre}{' '}
                <em data-certeza={active.autor.certeza}>({active.autor.certeza})</em>
              </p>
              <p className="hrt-desc">{active.descripcion}</p>

              <dl className="hrt-dl">
                <div>
                  <dt>{es ? 'Fechas' : 'Date'}</dt>
                  <dd>{active.fechas.texto} ({active.fechas.certeza})</dd>
                </div>
                <div>
                  <dt>{es ? 'Técnica y soporte' : 'Medium'}</dt>
                  <dd>{active.tecnica} · {active.soporteMaterial}</dd>
                </div>
                {active.dimensiones && (
                  <div>
                    <dt>{es ? 'Dimensiones' : 'Dimensions'}</dt>
                    <dd>{active.dimensiones}</dd>
                  </div>
                )}
                <div>
                  <dt>{es ? 'Conservación actual' : 'Current location'}</dt>
                  <dd>{active.conservacionActual.institucion} · {active.conservacionActual.ciudad}</dd>
                </div>
              </dl>

              {active.iconografiaConceptos.length > 0 && (
                <div className="hrt-tags">
                  {active.iconografiaConceptos.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              )}

              <div className="hrt-actions">
                {linkedBuilding && (
                  <button
                    type="button"
                    className="hrt-cta"
                    data-harte-open-building={linkedBuilding.id}
                    onClick={() => onOpenWork(linkedBuilding.id)}
                  >
                    <Sparkles size={14} />
                    <span>{es ? `Ver edificio: ${t(linkedBuilding.title, lang)}` : `Open building: ${t(linkedBuilding.title, lang)}`}</span>
                    <ArrowUpRight size={14} />
                  </button>
                )}
                {active.autor.perfilCodexId && (
                  <button
                    type="button"
                    className="hrt-cta is-ghost"
                    onClick={() => onOpenAuthor(active.autor.perfilCodexId!)}
                  >
                    <BookOpen size={14} />
                    <span>{es ? 'Perfil en Arquitectos' : 'Open Architect profile'}</span>
                    <ArrowUpRight size={14} />
                  </button>
                )}
              </div>

              <div className="hrt-sources">
                <strong>{es ? 'Fuentes documentales (sin enlaces externos)' : 'Documented sources (no external links)'}</strong>
                {active.fuentes.map((f, idx) => (
                  <span key={idx} className="hrt-source-plain" style={{ fontSize: '12px', color: 'rgba(234,227,210,0.78)', display: 'block', padding: '2px 0' }}>
                    · {f.nombre}
                  </span>
                ))}
              </div>

              {active.pendientes.length > 0 && (
                <div className="hrt-pending">
                  <strong>{es ? 'Pendientes verificados' : 'Pending items'}</strong>
                  <ul>
                    {active.pendientes.map((p, idx) => (
                      <li key={idx}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </aside>
        )}
      </section>
    </main>
  );
};
