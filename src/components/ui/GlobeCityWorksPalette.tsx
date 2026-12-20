import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Crosshair,
  MapPin,
  Maximize2,
  Search,
  X,
} from 'lucide-react';
import type { Language, WorkItem } from '@/types/harq';
import type { GlobeCitySelection } from '@/three/GlobeScene';
import { isRtlLanguage, L, t } from '@/data/translations';
import './globeCityWorksPalette.css';

interface GlobeCityWorksPaletteProps {
  city: GlobeCitySelection;
  lang: Language;
  dark: boolean;
  selectedWorkId: string | null;
  onOpenRecord: (work: WorkItem) => void;
  onFocusWork: (work: WorkItem) => void;
  onReframeCity: () => void;
  onClose: () => void;
}

export const GlobeCityWorksPalette: React.FC<GlobeCityWorksPaletteProps> = ({
  city,
  lang,
  dark,
  selectedWorkId,
  onOpenRecord,
  onFocusWork,
  onReframeCity,
  onClose,
}) => {
  const [minimized, setMinimized] = useState(false);
  const [localQuery, setLocalQuery] = useState('');
  const rtl = isRtlLanguage(lang);

  // Re-open automatically and clear local filter whenever user picks a different city
  useEffect(() => {
    setMinimized(false);
    setLocalQuery('');
  }, [city.key]);

  const readyCount = useMemo(
    () => city.works.filter((w) => w.hasFull3DStudio).length,
    [city.works],
  );
  const uniCount = useMemo(
    () => city.works.filter((w) => w.isMandatoryRecognition).length,
    [city.works],
  );

  const visibleWorks = useMemo(() => {
    const q = localQuery.trim().toLowerCase();
    if (!q) return city.works;
    return city.works.filter((w) =>
      [t(w.title, lang), t(w.architect, lang), t(w.dateLabel, lang), t(w.typology, lang)]
        .join(' ')
        .toLowerCase()
        .includes(q),
    );
  }, [city.works, localQuery, lang]);

  const countWord = L(lang, {
    es: city.works.length === 1 ? 'obra' : 'obras',
    en: city.works.length === 1 ? 'work' : 'works',
    fr: city.works.length === 1 ? 'œuvre' : 'œuvres',
    pt: city.works.length === 1 ? 'obra' : 'obras',
    de: city.works.length === 1 ? 'Werk' : 'Werke',
    ar: 'أعمال',
    zh: '座作品',
  });

  if (minimized) {
    return (
      <div className="hq-city-pill-wrap">
        <button
          type="button"
          className={`hq-city-pill ${dark ? 'is-dark' : 'is-light'}`}
          onClick={() => setMinimized(false)}
          data-harq-city-palette-toggle
        >
          <span className="hq-city-live-dot" />
          <MapPin size={15} />
          <span>{city.label}</span>
          <span className="hq-city-pill-count">{String(city.works.length).padStart(2, '0')}</span>
          <ChevronDown size={15} />
        </button>
      </div>
    );
  }

  return (
    <aside
      dir={rtl ? 'rtl' : 'ltr'}
      className={`hq-city-shell ${dark ? 'is-dark' : 'is-light'}`}
      data-harq-city-works-palette
      aria-label={city.label}
    >
      <div className="hq-city-panel">
        <div className="hq-city-energy-bar" />

        <header className="hq-city-head">
          <div className="hq-city-head-row">
            <div className="min-w-0">
              <div className="hq-city-kicker">
                <span className="hq-city-live-dot" />
                <span>
                  {L(lang, {
                    es: 'ARCHITOOL · ATLAS URBANO',
                    en: 'ARCHITOOL · URBAN ATLAS',
                    fr: 'ARCHITOOL · ATLAS URBAIN',
                    pt: 'ARCHITOOL · ATLAS URBANO',
                    de: 'ARCHITOOL · STADTATLAS',
                    ar: 'أركيتول · الأطلس الحضري',
                    zh: 'ARCHITOOL · 城市图谱',
                  })}
                </span>
              </div>
              <h2 className="hq-city-title truncate">{city.label}</h2>
              <div className="hq-city-sub">
                <span className="truncate">{city.country}</span>
                <span className="hq-city-count-badge">
                  {String(city.works.length).padStart(2, '0')} {countWord}
                </span>
              </div>
            </div>

            <div className="hq-city-actions">
              <button
                type="button"
                className="hq-city-icon-btn"
                onClick={() => setMinimized(true)}
                title={L(lang, { es: 'Minimizar', en: 'Minimize', fr: 'Réduire', pt: 'Minimizar', de: 'Minimieren', ar: 'تصغير', zh: '收起' })}
                aria-label="Minimize"
              >
                <ChevronUp size={16} />
              </button>
              <button
                type="button"
                className="hq-city-icon-btn"
                onClick={onClose}
                title={L(lang, { es: 'Cerrar', en: 'Close', fr: 'Fermer', pt: 'Fechar', de: 'Schließen', ar: 'إغلاق', zh: '关闭' })}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          <div className="hq-city-meta-bar">
            <div className="hq-city-stats">
              {readyCount > 0 && (
                <span className="hq-city-stat">
                  <span className="hq-city-stat-dot" style={{ background: '#22c55e' }} />
                  3D {readyCount}
                </span>
              )}
              {uniCount > 0 && (
                <span className="hq-city-stat">
                  <span className="hq-city-stat-dot" style={{ background: '#38bdf8' }} />
                  UNI {uniCount}
                </span>
              )}
              <span className="hq-city-stat">
                <span className="hq-city-stat-dot" style={{ background: '#ef4444' }} />
                {city.works.length - readyCount}
              </span>
            </div>

            <button
              type="button"
              className="hq-city-reframe-btn"
              onClick={onReframeCity}
              data-harq-city-reframe
              title={t({
                es: 'Volver a encuadrar todas las obras de la ciudad',
                en: 'Reframe all city works on the globe',
              }, lang)}
            >
              <Maximize2 size={12} />
              <span>
                {L(lang, {
                  es: 'Encuadrar',
                  en: 'Frame',
                  fr: 'Cadrer',
                  pt: 'Enquadrar',
                  de: 'Einpassen',
                  ar: 'تأطير',
                  zh: '框选全景',
                })}
              </span>
            </button>
          </div>

          {city.works.length >= 6 && (
            <div className="hq-city-filter">
              <Search size={13} className="hq-city-filter-icon" />
              <input
                type="text"
                value={localQuery}
                onChange={(e) => setLocalQuery(e.target.value)}
                placeholder={L(lang, {
                  es: 'Filtrar obras en esta ciudad…',
                  en: 'Filter works in this city…',
                  fr: 'Filtrer dans cette ville…',
                  pt: 'Filtrar nesta cidade…',
                  de: 'In dieser Stadt filtern…',
                  ar: 'تصفية أعمال المدينة…',
                  zh: '筛选本城作品…',
                })}
              />
              {localQuery && (
                <button
                  type="button"
                  className="hq-city-filter-clear"
                  onClick={() => setLocalQuery('')}
                  aria-label="Clear filter"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          )}
        </header>

        <div className="hq-city-list" role="list">
          {visibleWorks.length === 0 ? (
            <div className="hq-city-empty">
              {t({
                es: 'Ninguna obra coincide con el filtro.',
                en: 'No works match the filter.',
              }, lang)}
            </div>
          ) : (
            visibleWorks.map((w) => {
              const title = t(w.title, lang);
              const dateLabel = t(w.dateLabel, lang);
              const shortYear = dateLabel.match(/\d{3,4}(?:\s*[a-zA-Z.]*)?/)?.[0] ?? String(w.yearSort);
              const isReady = Boolean(w.hasFull3DStudio);
              const isUni = Boolean(w.isMandatoryRecognition);
              const isSelected = selectedWorkId === w.id;
              return (
                <div
                  key={w.id}
                  role="listitem"
                  className={`hq-city-card${isReady ? ' is-ready' : isUni ? ' is-uni' : ''}${isSelected ? ' is-selected' : ''}`}
                  data-city-work-id={w.id}
                  onClick={() => onOpenRecord(w)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenRecord(w);
                    }
                  }}
                  tabIndex={0}
                >
                  <div className="hq-city-thumb-wrap">
                    <img
                      src={w.image}
                      alt={title}
                      loading="lazy"
                      decoding="async"
                      className="hq-city-thumb"
                    />
                    <span className="hq-city-thumb-vignette" />
                    <span className="hq-city-thumb-year">{shortYear}</span>
                  </div>

                  <div className="hq-city-card-body">
                    <div className="hq-city-card-title">{title}</div>
                    <div className="hq-city-card-meta">{t(w.architect, lang)}</div>
                    <div className="hq-city-card-tags">
                      <span className="hq-city-tag is-year">{dateLabel}</span>
                      {isReady && <span className="hq-city-tag is-ready">3D 360°</span>}
                      {isUni && <span className="hq-city-tag is-uni">UNI</span>}
                    </div>
                  </div>

                  <div className="hq-city-card-side">
                    <button
                      type="button"
                      className="hq-city-pin-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        onFocusWork(w);
                      }}
                      title={t({
                        es: 'Centrar en el globo',
                        en: 'Center on globe',
                      }, lang)}
                      aria-label={`Locate ${title}`}
                    >
                      <Crosshair size={13} />
                    </button>
                    <ArrowUpRight size={15} className="hq-city-open-arrow" />
                  </div>
                </div>
              );
            })
          )}
        </div>

        <footer className="hq-city-foot">
          <span>
            {L(lang, {
              es: 'Clic para abrir ficha',
              en: 'Click to open monograph',
              fr: 'Cliquer pour ouvrir la fiche',
              pt: 'Clique para abrir a ficha',
              de: 'Klicken zum Öffnen',
              ar: 'انقر لفتح البطاقة',
              zh: '点击打开建筑档案',
            })}
          </span>
          <span>
            {visibleWorks.length}/{city.works.length}
          </span>
        </footer>
      </div>
    </aside>
  );
};
