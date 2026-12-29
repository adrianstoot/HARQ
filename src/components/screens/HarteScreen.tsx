import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Compass,
  Landmark,
  Layers,
  Palette,
  Search,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import type { AppSettings } from '@/types/harq';
import { ERAS, WORKS } from '@/data/catalog';
import {
  getHarteArtistsByDiscipline,
  getHarteWorksByArtist,
  HARTE_ARTISTS,
  HARTE_CATALOG,
  HARTE_TIPO_LABELS,
  type HarteArtistProfile,
  type HarteDiscipline,
  type HarteItem,
} from '@/data/harteCatalog';
import { ArchiveOrbit, type Exhibit } from '@/components/ui/ArchiveOrbit';
import { t } from '@/data/translations';

interface HarteScreenProps {
  settings: AppSettings;
  onOpenWork: (workId: string) => void;
  onOpenAuthor: (authorId: string) => void;
}

type HarteView = 'landing' | 'pintura' | 'escultura';
type DisciplineTab = 'artists' | 'eras' | 'works';

function matchesDiscipline(item: HarteItem, d: HarteDiscipline): boolean {
  if (d === 'pintura') return item.tipo === 'pintura' || item.tipo === 'mosaico' || item.tipo === 'vidriera';
  return item.tipo === 'escultura' || item.tipo === 'artes-aplicadas';
}

export const HarteScreen: React.FC<HarteScreenProps> = ({ settings, onOpenWork, onOpenAuthor }) => {
  const { lang } = settings;
  const es = lang === 'es';

  const [view, setView] = useState<HarteView>('landing');
  const [subTab, setSubTab] = useState<DisciplineTab>('artists');
  const [eraFilter, setEraFilter] = useState<string>('ALL');
  const [query, setQuery] = useState('');
  const [selectedArtistId, setSelectedArtistId] = useState<string | null>(null);
  const [activeArtwork, setActiveArtwork] = useState<HarteItem | null>(null);

  const [orbitIdx, setOrbitIdx] = useState(0);
  const [artistWorkIdx, setArtistWorkIdx] = useState(0);
  const [paused, setPaused] = useState(true);

  const workById = useMemo(() => new Map(WORKS.map((w) => [w.id, w])), []);
  const eraById = useMemo(() => new Map(ERAS.map((e) => [e.id, e])), []);
  const artistById = useMemo(() => new Map(HARTE_ARTISTS.map((a) => [a.id, a])), []);

  // Listen for direct discipline navigation from TitleBar HARTE dropdown
  useEffect(() => {
    const onDiscipline = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail === 'pintura' || detail === 'escultura' || detail === 'landing') {
        setView(detail);
        setSelectedArtistId(null);
        setSubTab('artists');
        setEraFilter('ALL');
        setOrbitIdx(0);
      }
    };
    window.addEventListener('harq:harte-discipline', onDiscipline);
    return () => window.removeEventListener('harq:harte-discipline', onDiscipline);
  }, []);

  // Close PhD modal on Escape
  useEffect(() => {
    if (!activeArtwork) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setActiveArtwork(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeArtwork]);

  const paintingCount = useMemo(() => HARTE_CATALOG.filter((i) => matchesDiscipline(i, 'pintura')).length, []);
  const sculptureCount = useMemo(() => HARTE_CATALOG.filter((i) => matchesDiscipline(i, 'escultura')).length, []);
  const paintersCount = useMemo(() => getHarteArtistsByDiscipline('pintura').length, []);
  const sculptorsCount = useMemo(() => getHarteArtistsByDiscipline('escultura').length, []);

  // Landing curated thumbnail rail (starts with Leonardo da Vinci #1!)
  const landingRail = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HARTE_CATALOG.filter((item) => {
      if (eraFilter !== 'ALL' && item.eraId !== eraFilter) return false;
      if (!q) return true;
      return `${item.nombreEs} ${item.nombreEn} ${item.autor.nombre} ${item.movimientoEpoca}`
        .toLowerCase()
        .includes(q);
    });
  }, [eraFilter, query]);

  const landingEras = useMemo(() => Array.from(new Set(HARTE_CATALOG.map((i) => i.eraId))), []);

  // Active discipline artists & works
  const discipline: HarteDiscipline = view === 'escultura' ? 'escultura' : 'pintura';

  const disciplineArtists = useMemo(() => {
    const q = query.trim().toLowerCase();
    return getHarteArtistsByDiscipline(discipline).filter((a) => {
      if (eraFilter !== 'ALL' && a.eraId !== eraFilter) return false;
      if (!q) return true;
      return `${a.nombre} ${a.movimiento} ${a.origen} ${a.biografia}`.toLowerCase().includes(q);
    });
  }, [discipline, eraFilter, query]);

  const disciplineWorks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HARTE_CATALOG.filter((item) => {
      if (!matchesDiscipline(item, discipline)) return false;
      if (eraFilter !== 'ALL' && item.eraId !== eraFilter) return false;
      if (!q) return true;
      return `${item.nombreEs} ${item.nombreEn} ${item.autor.nombre} ${item.movimientoEpoca} ${item.iconografiaConceptos.join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [discipline, eraFilter, query]);

  const disciplineEras = useMemo(() => {
    const ids = Array.from(new Set(HARTE_CATALOG.filter((i) => matchesDiscipline(i, discipline)).map((i) => i.eraId)));
    return ids;
  }, [discipline]);

  // Build ArchiveOrbit exhibits for current discipline sub-tab
  const orbitExhibits = useMemo<Exhibit[]>(() => {
    if (subTab === 'artists') {
      return disciplineArtists.map((artist, idx) => {
        const works = getHarteWorksByArtist(artist.id, discipline);
        return {
          id: artist.id,
          image: artist.retrato,
          number: String(idx + 1).padStart(2, '0'),
          period: `${artist.fechas} · ${artist.movimiento}`,
          title: artist.nombre,
          caption: `${artist.origen} · ${works.length} ${es ? (works.length === 1 ? 'obra' : 'obras') : (works.length === 1 ? 'work' : 'works')}`,
          badge: artist.id === 'leonardo'
            ? (es ? 'MAESTRO PROTAGONISTA · #01' : 'LEAD MASTER · #01')
            : artist.movimiento,
        };
      });
    }
    return disciplineWorks.map((item, idx) => ({
      id: item.id,
      image: item.imagenes[0]?.ruta ?? 'assets/harte/leonardo-gioconda.jpg',
      number: String(idx + 1).padStart(2, '0'),
      period: `${item.fechas.texto} · ${item.movimientoEpoca}`,
      title: es ? item.nombreEs : item.nombreEn,
      caption: `${item.autor.nombre} · ${item.conservacionActual.institucion}`,
      badge: es ? HARTE_TIPO_LABELS[item.tipo].es : HARTE_TIPO_LABELS[item.tipo].en,
    }));
  }, [subTab, disciplineArtists, disciplineWorks, discipline, es]);

  const safeOrbitIdx = Math.min(orbitIdx, Math.max(0, orbitExhibits.length - 1));

  // Selected artist profile & their works
  const selectedArtist: HarteArtistProfile | null = selectedArtistId ? artistById.get(selectedArtistId) ?? null : null;
  const selectedArtistWorks = useMemo(
    () => (selectedArtist ? getHarteWorksByArtist(selectedArtist.id) : []),
    [selectedArtist],
  );
  const artistWorkExhibits = useMemo<Exhibit[]>(
    () =>
      selectedArtistWorks.map((item, idx) => ({
        id: item.id,
        image: item.imagenes[0]?.ruta ?? 'assets/harte/leonardo-gioconda.jpg',
        number: String(idx + 1).padStart(2, '0'),
        period: `${item.fechas.texto} · ${item.tecnica}`,
        title: es ? item.nombreEs : item.nombreEn,
        caption: `${item.conservacionActual.institucion} · ${item.conservacionActual.ciudad}`,
        badge: item.dimensiones ?? item.movimientoEpoca,
      })),
    [selectedArtistWorks, es],
  );
  const safeArtistWorkIdx = Math.min(artistWorkIdx, Math.max(0, artistWorkExhibits.length - 1));

  const enterDiscipline = (target: HarteDiscipline, defaultTab: DisciplineTab = 'artists') => {
    setView(target);
    setSubTab(defaultTab);
    setSelectedArtistId(null);
    setEraFilter('ALL');
    setOrbitIdx(0);
  };

  const openArtistProfile = (artistId: string) => {
    setSelectedArtistId(artistId);
    setArtistWorkIdx(0);
    setActiveArtwork(null);
  };

  const linkedBuilding = activeArtwork?.ubicacionOriginal.obraArquitecturaId
    ? workById.get(activeArtwork.ubicacionOriginal.obraArquitecturaId)
    : undefined;

  return (
    <main className="nm-harte-root" data-harq-harte>
      {/* Top Machined Titanium Bar */}
      <header className="nm-harte-topbar">
        <div className="nm-harte-title-grp">
          {selectedArtist ? (
            <button
              type="button"
              className="hpt-mini-btn"
              onClick={() => setSelectedArtistId(null)}
            >
              <ArrowLeft size={13} />
              <span>{es ? 'Volver a galería' : 'Back to gallery'}</span>
            </button>
          ) : view !== 'landing' ? (
            <button
              type="button"
              className="hpt-mini-btn"
              onClick={() => {
                setView('landing');
                setSelectedArtistId(null);
                setEraFilter('ALL');
              }}
            >
              <ArrowLeft size={13} />
              <span>HARTE</span>
            </button>
          ) : null}
          <h1>
            {selectedArtist
              ? selectedArtist.nombre
              : view === 'pintura'
                ? (es ? 'ARTE · PINTURA' : 'ART · PAINTING')
                : view === 'escultura'
                  ? (es ? 'ESCULTURA' : 'SCULPTURE')
                  : 'HARTE'}
          </h1>
          <small>
            {selectedArtist
              ? `${selectedArtist.fechas} · ${selectedArtist.movimiento}`
              : es
                ? `${HARTE_ARTISTS.length} MAESTROS · ${HARTE_CATALOG.length} OBRAS · ANÁLISIS PHD`
                : `${HARTE_ARTISTS.length} MASTERS · ${HARTE_CATALOG.length} WORKS · PHD ANALYSIS`}
          </small>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="nm-harte-pillbar" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={view === 'landing'}
              className={view === 'landing' ? 'is-active' : ''}
              data-harte-filter="ALL"
              onClick={() => {
                setView('landing');
                setSelectedArtistId(null);
                setEraFilter('ALL');
              }}
            >
              {es ? 'Portada' : 'Overview'}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === 'pintura'}
              className={view === 'pintura' ? 'is-active' : ''}
              data-harte-filter="pintura"
              onClick={() => enterDiscipline('pintura', 'artists')}
            >
              {es ? `Pintura (${paintingCount})` : `Painting (${paintingCount})`}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === 'escultura'}
              className={view === 'escultura' ? 'is-active' : ''}
              data-harte-filter="escultura"
              onClick={() => enterDiscipline('escultura', 'artists')}
            >
              {es ? `Escultura (${sculptureCount})` : `Sculpture (${sculptureCount})`}
            </button>
          </div>

          <label className="nm-harte-search">
            <Search size={13} />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setOrbitIdx(0);
              }}
              placeholder={es ? 'Buscar Leonardo, obra o época…' : 'Search Leonardo, work or era…'}
            />
          </label>
        </div>
      </header>

      {/* ═══════════════════ 1. LANDING: TWO 3D RECESSED VITRINES (Ref Image 4) ═══════════════════ */}
      {view === 'landing' && !selectedArtist && (
        <>
          <section className="nm-harte-vitrines" aria-label={es ? 'Disciplinas HARTE' : 'HARTE disciplines'}>
            {/* Left Silver-Titanium Vitrine: ARTE · PINTURA */}
            <article
              role="button"
              tabIndex={0}
              className="nm-harte-vitrine is-silver"
              data-harte-vitrine="pintura"
              onClick={() => enterDiscipline('pintura', 'artists')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  enterDiscipline('pintura', 'artists');
                }
              }}
            >
              <div className="nm-harte-vitrine-well">
                <img
                  src="assets/harte/monet-nenufares.jpg"
                  alt={es ? 'Nenúfares de Claude Monet — Galería de Pintura HARTE' : 'Claude Monet Water Lilies — HARTE Painting Gallery'}
                />
                <div className="nm-harte-vitrine-scrim" />
                <div className="nm-harte-vitrine-overlay">
                  <span className="nm-harte-vitrine-kicker">
                    <Palette size={11} className="inline mr-1" />
                    {es
                      ? `${paintersCount} PINTORES · ${paintingCount} OBRAS · LEONARDO DA VINCI #01`
                      : `${paintersCount} PAINTERS · ${paintingCount} WORKS · LEONARDO DA VINCI #01`}
                  </span>
                  <h2>{es ? 'ARTE · PINTURA' : 'ART · PAINTING'}</h2>
                  <p>
                    {es
                      ? 'Desde el sfumato y la perspectiva arquitectónica de Leonardo da Vinci hasta Rafael, Caravaggio, Velázquez, Vermeer, Goya, Monet y Van Gogh con estudio científico PhD.'
                      : 'From Leonardo da Vinci’s sfumato and architectural perspective to Raphael, Caravaggio, Velázquez, Vermeer, Goya, Monet and Van Gogh with scholarly PhD analysis.'}
                  </p>
                  <span className="nm-harte-vitrine-cta">
                    <span>{es ? 'EXPLORAR GALERÍA DE PINTURA' : 'EXPLORE ART GALLERY'}</span>
                    <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            </article>

            {/* Right Bronze-Titanium Vitrine: ESCULTURA */}
            <article
              role="button"
              tabIndex={0}
              className="nm-harte-vitrine is-bronze"
              data-harte-vitrine="escultura"
              onClick={() => enterDiscipline('escultura', 'artists')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  enterDiscipline('escultura', 'artists');
                }
              }}
            >
              <div className="nm-harte-vitrine-well">
                <img
                  src="assets/harte/cma-apollo-sauroctonos.jpg"
                  alt={es ? 'Apolo Sauróctono de Praxíteles — Galería de Escultura HARTE' : 'Apollo Sauroctonos — HARTE Sculpture Gallery'}
                />
                <div className="nm-harte-vitrine-scrim" />
                <div className="nm-harte-vitrine-overlay">
                  <span className="nm-harte-vitrine-kicker">
                    <Landmark size={11} className="inline mr-1" />
                    {es
                      ? `${sculptorsCount} ESCULTORES · ${sculptureCount} OBRAS MONUMENTALES`
                      : `${sculptorsCount} SCULPTORS · ${sculptureCount} MONUMENTAL WORKS`}
                  </span>
                  <h2>{es ? 'ESCULTURA' : 'SCULPTURE'}</h2>
                  <p>
                    {es
                      ? 'Del mármol del Partenón de Fidias, Praxíteles y el Helenismo a Donatello, el David de Miguel Ángel, el bel composto de Bernini, Canova y Auguste Rodin.'
                      : 'From Phidias’s Parthenon marbles, Praxiteles and Hellenism to Donatello, Michelangelo’s David, Bernini’s bel composto, Canova and Auguste Rodin.'}
                  </p>
                  <span className="nm-harte-vitrine-cta">
                    <span>{es ? 'EXPLORAR ESCULTURA' : 'EXPLORE SCULPTURE'}</span>
                    <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            </article>
          </section>

          {/* Bottom Museum Console Strip + Rotary Knob + Era Quick-Filter */}
          <footer className="nm-harte-bottom-deck">
            <div className="nm-harte-strip-row">
              {landingRail.slice(0, 18).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-harte-card={item.id}
                  className={`nm-harte-mini-card ${activeArtwork?.id === item.id ? 'is-active' : ''}`}
                  onClick={() => setActiveArtwork(item)}
                >
                  <img src={item.imagenes[0]?.ruta ?? 'assets/harte/leonardo-gioconda.jpg'} alt="" loading="lazy" />
                  <span>
                    <strong>{es ? item.nombreEs : item.nombreEn}</strong>
                    <small>{item.autor.nombre.split('(')[0].trim()}</small>
                  </span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/10">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  className="nm-knob is-sm"
                  aria-label="Leonardo da Vinci"
                  title={es ? 'Abrir perfil protagonista: Leonardo da Vinci' : 'Open lead profile: Leonardo da Vinci'}
                  onClick={() => {
                    setView('pintura');
                    openArtistProfile('leonardo');
                  }}
                />
                <button
                  type="button"
                  className="hpt-mini-btn is-active"
                  data-harte-open-leonardo
                  onClick={() => {
                    setView('pintura');
                    openArtistProfile('leonardo');
                  }}
                >
                  <Sparkles size={12} />
                  <span>{es ? 'Protagonista #1 · Leonardo da Vinci (8 obras)' : 'Featured #1 · Leonardo da Vinci (8 works)'}</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  className={`hpt-mini-btn ${eraFilter === 'ALL' ? 'is-active' : ''}`}
                  onClick={() => setEraFilter('ALL')}
                >
                  {es ? 'Todas las épocas' : 'All eras'}
                </button>
                {landingEras.map((id) => (
                  <button
                    key={id}
                    type="button"
                    className={`hpt-mini-btn ${eraFilter === id ? 'is-active' : ''}`}
                    onClick={() => setEraFilter(id)}
                  >
                    {t(eraById.get(id as never)?.name ?? { es: id, en: id }, lang).split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
          </footer>
        </>
      )}

      {/* ═══════════════════ 2. NEOMORPHIC ARTIST PROFILE (LEONARDO #1 & ALL 22 MASTERS) ═══════════════════ */}
      {selectedArtist && (
        <section className="nm-harte-artist-profile" data-harte-artist-profile={selectedArtist.id}>
          <aside className="nm-harte-artist-side">
            <div className="nm-harte-artist-portrait">
              <img src={selectedArtist.retrato} alt={selectedArtist.nombre} />
            </div>

            <div className="nm-harte-well">
              <span>{es ? 'CRONOLOGÍA' : 'DATES'}</span>
              <strong>{selectedArtist.fechas}</strong>
            </div>
            <div className="nm-harte-well">
              <span>{es ? 'ORIGEN Y CENTROS' : 'ORIGIN & CENTERS'}</span>
              <strong>{selectedArtist.origen}</strong>
            </div>
            <div className="nm-harte-well">
              <span>{es ? 'MOVIMIENTO' : 'MOVEMENT'}</span>
              <strong>{selectedArtist.movimiento}</strong>
            </div>
            <div className="nm-harte-well">
              <span>{es ? 'OBRAS CATALOGADAS EN HARTE' : 'WORKS IN HARTE'}</span>
              <strong>{selectedArtistWorks.length} {es ? 'obras maestras con análisis PhD' : 'masterworks with PhD study'}</strong>
            </div>

            {selectedArtist.perfilCodexId && (
              <button
                type="button"
                className="hpt-primary-btn w-full flex items-center justify-center gap-2"
                onClick={() => onOpenAuthor(selectedArtist.perfilCodexId!)}
              >
                <BookOpen size={14} />
                <span>{es ? 'Abrir en Códice de Arquitectos' : 'Open in Architects Codex'}</span>
                <ArrowUpRight size={14} />
              </button>
            )}
          </aside>

          <div className="nm-harte-artist-main">
            <blockquote className="nm-harte-quote">{selectedArtist.cita}</blockquote>
            <p className="nm-harte-bio">{selectedArtist.biografia}</p>

            <div className="flex flex-wrap gap-2">
              {selectedArtist.clavesTecnicas.map((clave) => (
                <span key={clave} className="hpt-pill is-gold">
                  {clave}
                </span>
              ))}
            </div>

            <div className="nm-harte-artist-orbit">
              <div className="flex items-center justify-between gap-2 px-2 pb-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#e6c484]">
                  <Layers size={12} className="inline mr-1.5" />
                  {es
                    ? `OBRA DE ${selectedArtist.nombre.toUpperCase()} (${selectedArtistWorks.length})`
                    : `WORKS BY ${selectedArtist.nombre.toUpperCase()} (${selectedArtistWorks.length})`}
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  {es ? 'Clic en obra para análisis PhD completo' : 'Click work for full PhD analysis'}
                </span>
              </div>

              {artistWorkExhibits.length > 0 && (
                <ArchiveOrbit
                  lang={lang}
                  mode="works"
                  items={artistWorkExhibits}
                  current={safeArtistWorkIdx}
                  stopped={Boolean(activeArtwork)}
                  paused={true}
                  reduced={Boolean(settings.reduceMotion)}
                  actionLabel={es ? 'Abrir análisis PhD' : 'Open PhD monograph'}
                  onSelect={(idx) => setArtistWorkIdx(idx)}
                  onOpen={() => {
                    const chosen = selectedArtistWorks[safeArtistWorkIdx];
                    if (chosen) setActiveArtwork(chosen);
                  }}
                  onStudio={() => {}}
                  onPause={() => {}}
                  onHover={() => {}}
                  onInteract={() => {}}
                />
              )}
            </div>
          </div>
        </section>
      )}

      {/* ═══════════════════ 3. DISCIPLINE GALLERY (PINTURA / ESCULTURA — ARTISTS, ERAS, WORKS) ═══════════════════ */}
      {view !== 'landing' && !selectedArtist && (
        <section className="nm-harte-gallery-body" data-harte-discipline-view={discipline}>
          <div className="flex flex-wrap items-center justify-between gap-2 px-6 pt-3">
            <div className="nm-harte-pillbar" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={subTab === 'artists'}
                className={subTab === 'artists' ? 'is-active' : ''}
                onClick={() => {
                  setSubTab('artists');
                  setOrbitIdx(0);
                }}
              >
                <User size={12} className="inline mr-1" />
                {discipline === 'pintura'
                  ? (es ? `Pintores (${disciplineArtists.length})` : `Painters (${disciplineArtists.length})`)
                  : (es ? `Escultores (${disciplineArtists.length})` : `Sculptors (${disciplineArtists.length})`)}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={subTab === 'eras'}
                className={subTab === 'eras' ? 'is-active' : ''}
                onClick={() => {
                  setSubTab('eras');
                  setOrbitIdx(0);
                }}
              >
                <Compass size={12} className="inline mr-1" />
                {es ? 'Épocas y Movimientos' : 'Eras & Movements'}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={subTab === 'works'}
                className={subTab === 'works' ? 'is-active' : ''}
                onClick={() => {
                  setSubTab('works');
                  setOrbitIdx(0);
                }}
              >
                <Palette size={12} className="inline mr-1" />
                {es ? `Todas las obras (${disciplineWorks.length})` : `All works (${disciplineWorks.length})`}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                className={`hpt-mini-btn ${eraFilter === 'ALL' ? 'is-active' : ''}`}
                onClick={() => {
                  setEraFilter('ALL');
                  setOrbitIdx(0);
                }}
              >
                {es ? 'Todas las épocas' : 'All eras'}
              </button>
              {disciplineEras.map((id) => (
                <button
                  key={id}
                  type="button"
                  className={`hpt-mini-btn ${eraFilter === id ? 'is-active' : ''}`}
                  onClick={() => {
                    setEraFilter(id);
                    setOrbitIdx(0);
                  }}
                >
                  {t(eraById.get(id as never)?.name ?? { es: id, en: id }, lang)}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 min-h-0 flex flex-col">
            {orbitExhibits.length === 0 ? (
              <div className="flex-1 grid place-items-center text-sm text-slate-400">
                {es ? 'Sin resultados para este filtro.' : 'No entries match this filter.'}
              </div>
            ) : (
              <ArchiveOrbit
                lang={lang}
                mode="works"
                items={orbitExhibits}
                current={safeOrbitIdx}
                stopped={Boolean(activeArtwork)}
                paused={paused}
                reduced={Boolean(settings.reduceMotion)}
                actionLabel={
                  subTab === 'artists'
                    ? (es ? 'Abrir perfil del maestro' : 'Open master profile')
                    : (es ? 'Abrir análisis PhD' : 'Open PhD analysis')
                }
                onSelect={(idx) => setOrbitIdx(idx)}
                onOpen={() => {
                  if (subTab === 'artists') {
                    const a = disciplineArtists[safeOrbitIdx];
                    if (a) openArtistProfile(a.id);
                  } else {
                    const item = disciplineWorks[safeOrbitIdx];
                    if (item) setActiveArtwork(item);
                  }
                }}
                onStudio={() => {}}
                onPause={() => setPaused((p) => !p)}
                onHover={() => {}}
                onInteract={() => setPaused(true)}
              />
            )}
          </div>
        </section>
      )}

      {/* ═══════════════════ 4. PHD ARTWORK MONOGRAPH MODAL (ZERO EXTERNAL LINKS) ═══════════════════ */}
      {activeArtwork && (
        <div
          className="nm-harte-phd-modal"
          role="dialog"
          aria-modal="true"
          data-harte-detail={activeArtwork.id}
          onClick={() => setActiveArtwork(null)}
        >
          <div className="nm-harte-phd-card" onClick={(e) => e.stopPropagation()}>
            <div className="flex flex-col gap-3">
              <div className="nm-harte-phd-img">
                <img
                  src={activeArtwork.imagenes[0]?.ruta ?? 'assets/harte/leonardo-gioconda.jpg'}
                  alt={es ? activeArtwork.nombreEs : activeArtwork.nombreEn}
                />
              </div>
              {activeArtwork.imagenes[0] && (
                <div className="nm-harte-well">
                  <span>{es ? 'CRÉDITO Y LICENCIA VERIFICADA (ARCHIVO LOCAL)' : 'VERIFIED CREDIT & LICENSE (LOCAL ASSET)'}</span>
                  <strong className="text-[11.5px] font-normal text-slate-300">
                    {activeArtwork.imagenes[0].autor} · {activeArtwork.imagenes[0].licencia} · {activeArtwork.imagenes[0].fuente}
                  </strong>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {artistById.has(activeArtwork.artistId) && (
                  <button
                    type="button"
                    className="hpt-primary-btn flex-1 inline-flex items-center justify-center gap-1.5"
                    onClick={() => {
                      const a = artistById.get(activeArtwork.artistId);
                      if (a) {
                        setView(a.disciplina === 'escultura' ? 'escultura' : 'pintura');
                        openArtistProfile(a.id);
                      }
                    }}
                  >
                    <User size={14} />
                    <span>{es ? 'Perfil del artista' : 'Artist profile'}</span>
                  </button>
                )}
                {linkedBuilding && (
                  <button
                    type="button"
                    className="hpt-mini-btn inline-flex items-center gap-1.5"
                    data-harte-open-building={linkedBuilding.id}
                    onClick={() => {
                      setActiveArtwork(null);
                      onOpenWork(linkedBuilding.id);
                    }}
                  >
                    <Landmark size={13} />
                    <span>{t(linkedBuilding.title, lang)}</span>
                    <ArrowUpRight size={13} />
                  </button>
                )}
                {activeArtwork.autor.perfilCodexId && (
                  <button
                    type="button"
                    className="hpt-mini-btn inline-flex items-center gap-1.5"
                    onClick={() => {
                      setActiveArtwork(null);
                      onOpenAuthor(activeArtwork.autor.perfilCodexId!);
                    }}
                  >
                    <BookOpen size={13} />
                    <span>{es ? 'Códice' : 'Codex'}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-3 min-w-0">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#e6c484]">
                    {es ? HARTE_TIPO_LABELS[activeArtwork.tipo].es : HARTE_TIPO_LABELS[activeArtwork.tipo].en} · {activeArtwork.movimientoEpoca}
                  </span>
                  <h2 className="font-serif text-[26px] leading-tight text-[#fff8ea] m-0 mt-1">
                    {es ? activeArtwork.nombreEs : activeArtwork.nombreEn}
                  </h2>
                  <div className="text-[13px] text-[#e6c484] mt-0.5">
                    {activeArtwork.autor.nombre} · <span className="font-mono text-[11px] text-slate-300">{activeArtwork.fechas.texto}</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="hpt-mini-btn"
                  onClick={() => setActiveArtwork(null)}
                  aria-label={es ? 'Cerrar ficha' : 'Close monograph'}
                >
                  <X size={15} />
                </button>
              </div>

              <p className="text-[13px] leading-relaxed text-slate-200/90 m-0">{activeArtwork.descripcion}</p>

              <div className="grid grid-cols-2 gap-2">
                <div className="nm-harte-well">
                  <span>{es ? 'TÉCNICA Y SOPORTE' : 'MEDIUM'}</span>
                  <strong className="text-[12px] font-medium">{activeArtwork.tecnica} · {activeArtwork.soporteMaterial}</strong>
                </div>
                <div className="nm-harte-well">
                  <span>{es ? 'CONSERVACIÓN ACTUAL' : 'COLLECTION'}</span>
                  <strong className="text-[12px] font-medium">{activeArtwork.conservacionActual.institucion} · {activeArtwork.conservacionActual.ciudad}</strong>
                </div>
                {activeArtwork.dimensiones && (
                  <div className="nm-harte-well">
                    <span>{es ? 'DIMENSIONES' : 'DIMENSIONS'}</span>
                    <strong className="text-[12px] font-medium">{activeArtwork.dimensiones}</strong>
                  </div>
                )}
                {activeArtwork.ubicacionOriginal.obraEtiqueta && (
                  <div className="nm-harte-well">
                    <span>{es ? 'EMPLAZAMIENTO ORIGINAL' : 'ORIGINAL SITE'}</span>
                    <strong className="text-[12px] font-medium">{activeArtwork.ubicacionOriginal.obraEtiqueta}</strong>
                  </div>
                )}
              </div>

              {/* 5 PhD Art-Historical Analysis Chambers */}
              <div className="nm-harte-phd-grid">
                <div className="nm-harte-phd-box">
                  <h4>{es ? 'I. Composición y Geometría' : 'I. Composition & Geometry'}</h4>
                  <p>{activeArtwork.analisisPhd.composicion}</p>
                </div>
                <div className="nm-harte-phd-box">
                  <h4>{es ? 'II. Luz, Color y Atmósfera' : 'II. Light, Color & Atmosphere'}</h4>
                  <p>{activeArtwork.analisisPhd.luzColor}</p>
                </div>
                <div className="nm-harte-phd-box">
                  <h4>{es ? 'III. Técnica y Materialidad' : 'III. Technique & Materiality'}</h4>
                  <p>{activeArtwork.analisisPhd.tecnica}</p>
                </div>
                <div className="nm-harte-phd-box">
                  <h4>{es ? 'IV. Contexto Histórico' : 'IV. Historical Context'}</h4>
                  <p>{activeArtwork.analisisPhd.contextoHistorico}</p>
                </div>
              </div>

              <div className="nm-harte-phd-box">
                <h4>{es ? 'V. Diálogo con la Arquitectura (HARQ)' : 'V. Architectural Dialogue (HARQ)'}</h4>
                <p>{activeArtwork.analisisPhd.dialogoArquitectura}</p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {activeArtwork.iconografiaConceptos.map((tag) => (
                  <span key={tag} className="hpt-pill is-gold">{tag}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
