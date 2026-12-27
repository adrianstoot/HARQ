import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Crown,
  Flame,
  Swords,
  X,
} from 'lucide-react';
import type { AppSettings, ArchiveWork, EraId } from '@/types/harq';
import {
  buildMandatoryDuelOptions,
  CAMPAIGN_ROADS,
  getRankForCount,
  loadCampaignProgress,
  markBossDefeated,
  markCampComplete,
  type CampaignCamp,
  type CampaignProgress,
} from '@/data/campaignData';
import { WORKS } from '@/data/catalog';
import { LivingLoadingScreen } from '@/components/ui/LivingLoadingScreen';
import { getLoadingConfig } from '@/data/loadingScreens';
import { t } from '@/data/translations';
import { ambientAudio } from '@/utils/ambientAudio';
import './campaign.css';
import './voyageHud.css';
import { historicalStyle, paintCoast, duration, glide, navigateStrip } from '@/geo/voyageAtlas';

interface CampaignScreenProps {
  settings: AppSettings;
  onBack: () => void;
  onOpenRecord: (work: ArchiveWork) => void;
}

type ModalMode =
  | { kind: 'camp'; camp: CampaignCamp; step: 'story' | 'duel' | 'done'; slideIdx: number }
  | { kind: 'boss'; eraId: EraId; qIdx: number; won: boolean };

export const CampaignScreen: React.FC<CampaignScreenProps> = ({
  settings,
  onBack,
  onOpenRecord,
}) => {
  const es = settings.lang === 'es';
  const [selectedEraId, setSelectedEraId] = useState<EraId>(CAMPAIGN_ROADS[1]?.eraId ?? CAMPAIGN_ROADS[0].eraId);
  const [progress, setProgress] = useState<CampaignProgress>(() => loadCampaignProgress());
  const [view, setView] = useState<'road' | 'album'>('road');
  const [modal, setModal] = useState<ModalMode | null>(null);
  const [pickedOpt, setPickedOpt] = useState<string | null>(null);
  const [duelFeedback, setDuelFeedback] = useState<'idle' | 'ok' | 'bad'>('idle');
  const [showLoader, setShowLoader] = useState(true);

  const mapHostRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);

  const road = useMemo(
    () => CAMPAIGN_ROADS.find((r) => r.eraId === selectedEraId) ?? CAMPAIGN_ROADS[0],
    [selectedEraId],
  );
  const rankInfo = useMemo(() => getRankForCount(progress.completedCamps.length), [progress.completedCamps.length]);
  const worksById = useMemo(() => new Map(WORKS.map((w) => [w.id, w])), []);

  useEffect(()=>{
    if (!modal) return;
    const close = (e:KeyboardEvent)=>{ if(e.key==='Escape'){ e.stopPropagation(); setModal(null); } };
    window.addEventListener('keydown',close,true);
    return ()=>window.removeEventListener('keydown',close,true);
  },[modal]);

  // Mount 3D Globe showing chronological campaign road across the era
  useEffect(() => {
    if (view !== 'road' || !mapHostRef.current) return;
    const map = new maplibregl.Map({
      container: mapHostRef.current,
      style: historicalStyle(),
      center: [12, 36],
      zoom: 2.3,
      pitch: 24,
      attributionControl: false,
    });
    mapRef.current = map;

    map.on('load', () => {
      paintCoast(map);
      try {
        map.setSky({ 'sky-color': '#050d1d', 'horizon-color': '#18365c', 'atmosphere-blend': 0.6 } as Parameters<maplibregl.Map['setSky']>[0]);
      } catch { /* ignore */ }
      map.addSource('cmp-road', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addLayer({ id: 'cmp-road-glow', type: 'line', source: 'cmp-road', paint: { 'line-color': '#f4cf7c', 'line-width': 6, 'line-blur': 4, 'line-opacity': 0.35 } });
      map.addLayer({ id: 'cmp-road-line', type: 'line', source: 'cmp-road', paint: { 'line-color': '#ffe7a6', 'line-width': 2.2, 'line-dasharray': [2.5, 2] } });
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [view]);

  // Sync road polyline & camp pins whenever selected era or progress changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || view !== 'road') return;
    const markers: maplibregl.Marker[] = [];

    const paint = () => {
      const coords: [number, number][] = [];
      const b = new maplibregl.LngLatBounds();
      for (const c of road.camps) {
        if (c.work.lat === null || c.work.lng === null) continue;
        coords.push([c.work.lng, c.work.lat]);
        b.extend([c.work.lng, c.work.lat]);
        const done = progress.completedCamps.includes(c.work.id);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `hq-cmp-node ${done ? 'is-done' : ''}`;
        btn.textContent = done ? '✓' : String(c.index + 1);
        btn.title = t(c.work.title, settings.lang);
        btn.ariaLabel = btn.textContent+' · '+btn.title;
        btn.onclick = () => openCamp(c);
        markers.push(new maplibregl.Marker({ element: btn }).setLngLat([c.work.lng, c.work.lat]).addTo(map));
      }
      const src = map.getSource('cmp-road') as maplibregl.GeoJSONSource | undefined;
      src?.setData({
        type: 'FeatureCollection',
        features: coords.length >= 2
          ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: coords } }]
          : [],
      });
      if (!b.isEmpty()) map.fitBounds(b, { padding: 52, maxZoom: 5.2, duration: duration(1100), easing: glide });
    };

    if (map.getSource('cmp-road')) paint();
    else map.once('load', paint);

    return () => {map.off('load', paint); markers.forEach((m) => m.remove());};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [road, progress.completedCamps, view, settings.lang]);

  const openCamp = (camp: CampaignCamp) => {
    setPickedOpt(null);
    setDuelFeedback('idle');
    setModal({ kind: 'camp', camp, step: 'story', slideIdx: 0 });
    ambientAudio.playSubtleClick();
  };

  const openBossDuel = () => {
    setPickedOpt(null);
    setDuelFeedback('idle');
    setModal({ kind: 'boss', eraId: road.eraId, qIdx: 0, won: false });
    ambientAudio.playSubtleClick();
  };

  const currentCampDoneCount = road.camps.filter((c) => progress.completedCamps.includes(c.work.id)).length;
  const bossDefeated = progress.defeatedBosses.includes(road.eraId);
  const backdropImg = road.camps[0]?.work.image ?? 'assets/eras/era-roma.jpg';

  const bossDuelWork = useMemo(() => {
    if (!modal || modal.kind !== 'boss') return null;
    const wid = road.boss.duelWorkIds[modal.qIdx];
    return (wid ? worksById.get(wid) : road.camps[0]?.work) ?? null;
  }, [modal, road, worksById]);

  const duelOptions = useMemo(() => {
    if (!modal) return [];
    if (modal.kind === 'camp') return buildMandatoryDuelOptions(modal.camp.work);
    return bossDuelWork ? buildMandatoryDuelOptions(bossDuelWork) : [];
  }, [modal, bossDuelWork]);

  return (
    <div className="hq-cmp-shell" data-harq-campaign-screen>
      <div className="hq-cmp-bg" aria-hidden="true">
        <img src={backdropImg} alt="" className="hq-cmp-bg-img" />
        <div className="hq-cmp-bg-aurora" />
      </div>

      {/* Top Organic HUD */}
      <header className="hq-cmp-top">
        <div className="flex items-center gap-3">
          <button type="button" className="hq-cmp-btn" onClick={onBack}>
            <ArrowLeft size={12} /> {es ? 'Volver' : 'Back'}
          </button>
          <div>
            <div className="hq-cmp-kicker">HARQ · {es?'CAMPAÑA':'CAMPAIGN'} · {CAMPAIGN_ROADS.reduce((n,r)=>n+r.camps.length,0)} {es?'OBRAS':'WORKS'}</div>
            <h1 className="hq-cmp-h1">{es ? 'Campaña de la Arquitectura' : 'Architecture Campaign'}</h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="hq-cmp-rank-pill" data-campaign-rank>
            <span>{rankInfo.current.glyph}</span>
            <strong>{es ? rankInfo.current.labelEs : rankInfo.current.labelEn}</strong>
            <small className="opacity-70">· {progress.completedCamps.length} camps</small>
          </span>
          <span className="hq-cmp-rank-pill">
            <Flame size={12} /> <strong>{progress.streak}d</strong>
          </span>
          <button type="button" className={`hq-cmp-btn ${view === 'road' ? 'is-active' : ''}`} onClick={() => setView('road')}>
            {es ? 'Ruta 3D' : '3D Road'}
          </button>
          <button type="button" className={`hq-cmp-btn ${view === 'album' ? 'is-active' : ''}`} onClick={() => setView('album')}>
            <Award size={12} /> {es ? 'Álbum' : 'Album'} ({progress.defeatedBosses.length}/{CAMPAIGN_ROADS.length})
          </button>
        </div>
      </header>

      {/* Era Roads Strip */}
      <nav className="hq-cmp-eras" onKeyDown={navigateStrip} aria-label={es ? 'Rutas por época' : 'Era roads'}>
        {CAMPAIGN_ROADS.map((r) => {
          const done = r.camps.filter((c) => progress.completedCamps.includes(c.work.id)).length;
          const bossOk = progress.defeatedBosses.includes(r.eraId);
          return (
            <button
              key={r.eraId}
              type="button"
              data-campaign-era={r.eraId}
              aria-pressed={r.eraId===selectedEraId}
              className={`hq-cmp-era-pill ${r.eraId === selectedEraId ? 'is-active' : ''}`}
              onClick={() => {
                setSelectedEraId(r.eraId);
                setView('road');
              }}
            >
              <small>{r.code} · {done}/{r.camps.length} {bossOk ? '♛' : ''}</small>
              <strong>{es ? r.nameEs : r.nameEn}</strong>
            </button>
          );
        })}
      </nav>

      {/* ROAD VIEW */}
      {view === 'road' && (
        <div className="hq-cmp-grid">
          <section className="hq-cmp-map-card">
            <span className="hq-cmp-road-badge">
              {road.code} · {es ? road.nameEs : road.nameEn} · {currentCampDoneCount}/{road.camps.length} {es ? 'campamentos' : 'camps'}
            </span>
            <div ref={mapHostRef} className="hq-cmp-map" />
          </section>

          <aside className="hq-cmp-panel">
            {/* Final Boss Card */}
            <div className="hq-cmp-boss-card" data-campaign-boss-card>
              <div className="hq-cmp-boss-avatar">
                {road.boss.portrait ? (
                  <img src={road.boss.portrait} alt={road.boss.name} />
                ) : (
                  <span>{road.boss.cardGlyph}</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-[#f4cf7c]">
                  <Crown size={10} className="inline mr-1" />
                  {es ? 'JEFE DE ÉPOCA' : 'ERA BOSS'} {bossDefeated ? '· ✓' : ''}
                </div>
                <strong className="font-serif text-[15.5px] text-[#fff6df] block truncate">{road.boss.name}</strong>
                <small className="text-[10px] text-slate-300/80 block truncate">{es ? road.boss.roleEs : road.boss.roleEn}</small>
              </div>
              <button type="button" className="hq-cmp-cta" data-campaign-boss-btn onClick={openBossDuel} style={{ padding: '7px 11px', fontSize: 9 }}>
                <Swords size={12} /> {bossDefeated ? (es ? 'Revancha' : 'Rematch') : (es ? 'Duelo' : 'Duel')}
              </button>
            </div>

            {/* Chronological Camps */}
            <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#8ccaff]">
              {es ? 'Campamentos cronológicos (obra obligatoria)' : 'Chronological camps (mandatory works)'}
            </div>
            <div className="hq-cmp-camps">
              {road.camps.map((c) => {
                const done = progress.completedCamps.includes(c.work.id);
                return (
                  <button
                    key={c.work.id}
                    type="button"
                    data-campaign-camp={c.work.id}
                    onClick={() => openCamp(c)}
                    className={`hq-cmp-camp-btn ${done ? 'is-done' : ''}`}
                  >
                    <span className="hq-cmp-camp-num">{done ? <Check size={12} /> : c.index + 1}</span>
                    <span className="min-w-0 flex-1">
                      <strong className="block text-[11.5px] text-[#fff5dd] truncate">{t(c.work.title, settings.lang)}</strong>
                      <small className="font-mono text-[9px] text-slate-300/75">{t(c.work.city, settings.lang)} · {t(c.work.dateLabel, settings.lang)}</small>
                    </span>
                    <ChevronRight size={12} className="text-[#f0cf88] shrink-0" />
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      )}

      {/* COLLECTIBLE BOSS CARDS ALBUM */}
      {view === 'album' && (
        <div className="hq-cmp-album" data-campaign-album>
          {CAMPAIGN_ROADS.map((r) => {
            const owned = progress.defeatedBosses.includes(r.eraId);
            return (
              <div key={r.eraId} className={`hq-cmp-card-collect ${owned ? 'is-owned' : ''}`}>
                <div className="hq-cmp-boss-avatar" style={{ width: 64, height: 64, opacity: owned ? 1 : 0.45 }}>
                  {r.boss.portrait ? (
                    <img src={r.boss.portrait} alt={r.boss.name} />
                  ) : (
                    <span>{r.boss.cardGlyph}</span>
                  )}
                </div>
                <div className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-[#8ccaff]">{r.boss.eraLabel}</div>
                <strong className="font-serif text-[16px] text-[#fff6df]">{r.boss.name}</strong>
                <small className="text-[10.5px] text-slate-300/80">{es ? r.boss.roleEs : r.boss.roleEn}</small>
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#f0cf88] mt-1">
                  {owned ? (es ? '✦ Carta en tu Codex' : '✦ Collected') : (es ? 'Derrota al Jefe' : 'Defeat Era Boss')}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* CAMP STORY & MANDATORY DUEL MODAL */}
      {modal && (
        <div className="hq-cmp-modal-scrim" role="dialog" aria-label={es?'Campaña':'Campaign'} aria-modal="true" data-campaign-modal>
          <div className="hq-cmp-modal">
            <div className="hq-cmp-modal-photo">
              <img
                src={modal.kind === 'camp' ? modal.camp.work.image : (bossDuelWork?.image ?? road.camps[0].work.image)}
                alt=""
              />
              <button
                type="button"
                className="hq-cmp-btn"
                style={{ position: 'absolute', top: 12, left: 12 }}
                onClick={() => setModal(null)}
              >
                <X size={12} /> {es ? 'Cerrar' : 'Close'}
              </button>
            </div>

            <div className="hq-cmp-modal-body">
              {modal.kind === 'camp' && modal.step === 'story' && (() => {
                const sl = modal.camp.slides[modal.slideIdx];
                return (
                  <>
                    <div className="hq-cmp-kicker">{es ? sl.kickerEs : sl.kickerEn} · {modal.slideIdx + 1}/3</div>
                    <h2 className="font-serif text-[23px] font-medium text-[#fff6df] m-0">{es ? sl.titleEs : sl.titleEn}</h2>
                    <p className="text-[12.5px] leading-relaxed text-slate-200/90 text-justify">{es ? sl.bodyEs : sl.bodyEn}</p>
                    <div className="font-mono text-[10px] text-[#f0cf88] pt-2 border-t border-white/10">
                      {es ? sl.metaEs : sl.metaEn}
                    </div>
                    <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                      <button
                        type="button"
                        className="hq-cmp-btn"
                        disabled={modal.slideIdx === 0}
                        onClick={() => setModal({ ...modal, slideIdx: Math.max(0, modal.slideIdx - 1) })}
                      >
                        <ChevronLeft size={12} /> {es ? 'Anterior' : 'Prev'}
                      </button>
                      {modal.slideIdx < 2 ? (
                        <button
                          type="button"
                          className="hq-cmp-cta"
                          onClick={() => setModal({ ...modal, slideIdx: modal.slideIdx + 1 })}
                        >
                          {es ? 'Siguiente' : 'Next'} <ChevronRight size={13} />
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="hq-cmp-cta"
                          onClick={() => {
                            setPickedOpt(null);
                            setDuelFeedback('idle');
                            setModal({ ...modal, step: 'duel' });
                          }}
                        >
                          <Swords size={13} /> {es ? 'Pasar al duelo' : 'Start duel'}
                        </button>
                      )}
                    </div>
                  </>
                );
              })()}

              {modal.kind === 'camp' && modal.step === 'duel' && (
                <>
                  <div className="hq-cmp-kicker">{es ? 'DUELO DEL CAMPAMENTO · OBLIGATORIAS' : 'CAMP DUEL · MANDATORY WORKS'}</div>
                  <h2 className="font-serif text-[20px] text-[#fff6df] m-0">
                    {es ? '¿Qué obra acabas de estudiar?' : 'Which monument did you just explore?'}
                  </h2>
                  <div className="hq-cmp-camps">
                    {duelOptions.map((opt) => {
                      const ok = pickedOpt === opt.id && opt.id === modal.camp.work.id;
                      const bad = pickedOpt === opt.id && opt.id !== modal.camp.work.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          className={`hq-cmp-camp-btn ${ok ? 'is-done' : ''}`}
                          style={bad ? { borderColor: '#f07884' } : undefined}
                          onClick={() => {
                            setPickedOpt(opt.id);
                            if (opt.id === modal.camp.work.id) {
                              const next = markCampComplete(modal.camp.work.id);
                              setProgress(next);
                              setDuelFeedback('ok');
                              ambientAudio.playSfx('confirm');
                              setModal({ ...modal, step: 'done' });
                            } else {
                              setDuelFeedback('bad');
                              ambientAudio.playSfx('error');
                            }
                          }}
                        >
                          <span className="truncate text-[12px]">{t(opt.title, settings.lang)}</span>
                        </button>
                      );
                    })}
                  </div>
                  {duelFeedback === 'bad' && (
                    <p className="text-[11px] text-rose-300">{es ? 'Casi — revisa la fotografía e inténtalo de nuevo.' : 'Close — check the photo and retry.'}</p>
                  )}
                </>
              )}

              {modal.kind === 'camp' && modal.step === 'done' && (
                <>
                  <div className="hq-cmp-kicker text-[#7eeab9]">{es ? '✦ CAMPAMENTO COMPLETADO' : '✦ CAMP CLEARED'}</div>
                  <h2 className="font-serif text-[23px] text-[#fff6df] m-0">{t(modal.camp.work.title, settings.lang)}</h2>
                  <p className="text-[12px] text-slate-200/85">
                    {es
                      ? 'Sin nota de examen: esta obra queda marcada como dominada en tu ruta y suma progreso hacia tu próximo rango.'
                      : 'No exam grade: this work is marked mastered along your chronological road.'}
                  </p>
                  <div className="mt-auto flex flex-wrap gap-2 pt-3">
                    <button type="button" className="hq-cmp-cta" onClick={() => setModal(null)}>
                      {es ? 'Seguir la ruta' : 'Continue road'}
                    </button>
                    <button type="button" className="hq-cmp-btn" onClick={() => { setModal(null); onOpenRecord(modal.camp.work); }}>
                      <ArrowUpRight size={12} /> {es ? 'Abrir ficha' : 'Open monograph'}
                    </button>
                  </div>
                </>
              )}

              {modal.kind === 'boss' && !modal.won && bossDuelWork && (
                <>
                  <div className="hq-cmp-kicker text-[#f4cf7c]">
                    <Crown size={11} className="inline mr-1" />
                    {road.boss.name} · {modal.qIdx + 1}/{road.boss.duelWorkIds.length}
                  </div>
                  <h2 className="font-serif text-[20px] text-[#fff6df] m-0">
                    {es ? 'Reconoce esta obra clave de la época' : 'Identify this era’s key monument'}
                  </h2>
                  <div className="hq-cmp-camps">
                    {duelOptions.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className="hq-cmp-camp-btn"
                        style={pickedOpt === opt.id && opt.id !== bossDuelWork.id ? { borderColor: '#f07884' } : undefined}
                        onClick={() => {
                          setPickedOpt(opt.id);
                          if (opt.id === bossDuelWork.id) {
                            ambientAudio.playSfx('confirm');
                            if (modal.qIdx + 1 >= road.boss.duelWorkIds.length) {
                              const next = markBossDefeated(road.eraId);
                              setProgress(next);
                              setModal({ ...modal, won: true });
                            } else {
                              setPickedOpt(null);
                              setModal({ ...modal, qIdx: modal.qIdx + 1 });
                            }
                          } else {
                            ambientAudio.playSfx('error');
                          }
                        }}
                      >
                        <span className="truncate text-[12px]">{t(opt.title, settings.lang)}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {modal.kind === 'boss' && modal.won && (
                <>
                  <div className="hq-cmp-kicker text-[#7eeab9]">{es ? '♛ CARTA DESBLOQUEADA' : '♛ BOSS CARD UNLOCKED'}</div>
                  <h2 className="font-serif text-[24px] text-[#fff6df] m-0">{road.boss.name}</h2>
                  <p className="text-[12px] text-slate-200/85">
                    {es
                      ? 'Has superado el duelo del Jefe de época. Su carta ilustrada ya forma parte de tu álbum del Codex.'
                      : 'You cleared the Era Boss duel. Their card is now collected in your Codex album.'}
                  </p>
                  <div className="mt-auto flex gap-2 pt-3">
                    <button type="button" className="hq-cmp-cta" onClick={() => { setModal(null); setView('album'); }}>
                      {es ? 'Ver álbum' : 'View album'}
                    </button>
                    <button type="button" className="hq-cmp-btn" onClick={() => setModal(null)}>
                      {es ? 'Volver a ruta' : 'Back to road'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {showLoader && (
        <LivingLoadingScreen
          config={getLoadingConfig('campaign')}
          lang={settings.lang}
          onComplete={() => setShowLoader(false)}
        />
      )}
    </div>
  );
};
