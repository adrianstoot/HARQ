import React, { useEffect, useState } from 'react';
import { Globe2, Landmark, MapPin, Users, Coins, Crown, Maximize2, X, ArrowUpRight } from 'lucide-react';
import type { Language, WorkItem } from '@/types/harq';
import {
  enrichCountryFacts,
  formatAreaKm2,
  getBaselineCountryFacts,
  getLocalFlagStyle,
  pickCountryHeroVisual,
  type CountryFactRecord,
} from '@/data/countryFacts';
import { t } from '@/data/translations';

export interface SelectedCountryPayload {
  iso: string;
  name: string;
  continent: string;
}

interface CountryPetPaletteProps {
  country: SelectedCountryPayload;
  works: WorkItem[];
  lang: Language;
  onClose: () => void;
  onOpenWork: (work: WorkItem) => void;
  onFilterByCountry?: (iso: string) => void;
}

export const CountryPetPalette: React.FC<CountryPetPaletteProps> = ({
  country,
  works,
  lang,
  onClose,
  onOpenWork,
  onFilterByCountry,
}) => {
  const es = lang === 'es';
  const [facts, setFacts] = useState<CountryFactRecord>(() =>
    getBaselineCountryFacts(country.iso, country.name, country.continent),
  );
  const hero = pickCountryHeroVisual(country.iso, works, lang);
  const countryWorks = works
    .filter((w) => w.countryCode.toUpperCase() === country.iso.toUpperCase())
    .sort((a, b) => (b.yearSort ?? 0) - (a.yearSort ?? 0));
  const flagStyle = getLocalFlagStyle(country.iso, 46);

  useEffect(() => {
    let active = true;
    const base = getBaselineCountryFacts(country.iso, country.name, country.continent);
    setFacts(base);
    void enrichCountryFacts(country.iso, base).then((enriched) => {
      if (active) setFacts(enriched);
    });
    return () => { active = false; };
  }, [country.iso, country.name, country.continent]);

  return (
    <aside
      data-harq-country-palette={country.iso}
      className="hq-country-org pointer-events-auto"
    >
      {/* Dual cyan/gold sculpted top edge */}
      <div className="hq-country-rim" aria-hidden="true" />

      {/* Hero standing iconic landmark image (NO ruins when standing landmarks exist) */}
      <div className="hq-country-hero">
        {hero ? (
          <img
            src={hero.image}
            alt={es ? hero.labelEs : hero.labelEn}
            className="hq-country-hero-img"
          />
        ) : (
          <div className="hq-country-hero-fallback">
            <Globe2 size={46} className="text-[#e4c587]/40" />
          </div>
        )}
        <div className="hq-country-hero-scrim" aria-hidden="true" />

        <button
          type="button"
          onClick={onClose}
          aria-label={es ? 'Cerrar ficha de país' : 'Close country panel'}
          className="hq-country-close"
        >
          <X size={13} />
        </button>

        {hero && (
          <span className="hq-country-landmark-pill">
            {es ? hero.labelEs : hero.labelEn}
          </span>
        )}

        <div className="hq-country-id-row">
          {flagStyle && (
            <span className="hq-country-flag" style={flagStyle} aria-label={facts.iso} />
          )}
          <div className="min-w-0 flex-1">
            <div className="hq-country-continent">
              {facts.continent} · {facts.iso}
            </div>
            <h2 className="hq-country-name">
              {es ? facts.nameEs : facts.nameEn}
            </h2>
          </div>
        </div>
      </div>

      {/* Justified / aligned organic metadata grid — fills vertical height cleanly */}
      <div className="hq-country-body">
        <div className="hq-country-metrics">
          <div className="hq-country-cell">
            <span className="hq-country-k"><MapPin size={10} /> {es ? 'Capital' : 'Capital'}</span>
            <strong className="hq-country-v">{facts.capital}</strong>
          </div>
          <div className="hq-country-cell">
            <span className="hq-country-k"><Users size={10} /> {es ? 'Población' : 'Population'}</span>
            <strong className="hq-country-v">{facts.population}</strong>
          </div>
          <div className="hq-country-cell">
            <span className="hq-country-k"><Maximize2 size={10} /> {es ? 'Superficie' : 'Area'}</span>
            <strong className="hq-country-v">{formatAreaKm2(facts.areaKm2, lang)}</strong>
          </div>
          <div className="hq-country-cell">
            <span className="hq-country-k"><Coins size={10} /> {es ? 'Moneda' : 'Currency'}</span>
            <strong className="hq-country-v">{facts.currency}</strong>
          </div>
        </div>

        <div className="hq-country-regime">
          <div className="hq-country-k">
            <Crown size={11} />
            <span>{es ? 'Jefatura y régimen político' : 'Head of state & regime'}</span>
          </div>
          <div className="hq-country-head">{facts.headOfState}</div>
          <p className="hq-country-regime-txt">{facts.regime}</p>
        </div>

        {facts.areaNote && (
          <div className="hq-country-note">{facts.areaNote}</div>
        )}

        <div className="hq-country-works">
          <div className="hq-country-works-hd">
            <span className="hq-country-k">
              <Landmark size={10} />
              <span>{es ? 'Patrimonio en HARQ' : 'HARQ Heritage'}</span>
            </span>
            <span className="hq-country-count">{countryWorks.length}</span>
          </div>

          {countryWorks.length > 0 ? (
            <div className="hq-country-work-list">
              {countryWorks.slice(0, 4).map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => onOpenWork(w)}
                  className="hq-country-work-btn"
                >
                  <span className="truncate">{t(w.title, lang)}</span>
                  <ArrowUpRight size={11} className="shrink-0 text-[#f0cf88]" />
                </button>
              ))}
            </div>
          ) : (
            <p className="hq-country-empty">
              {es ? 'Sin monumentos catalogados aún en este territorio.' : 'No catalogued monuments in this country yet.'}
            </p>
          )}
        </div>

        {onFilterByCountry && countryWorks.length > 0 && (
          <button
            type="button"
            onClick={() => onFilterByCountry(facts.iso)}
            className="hq-country-cta"
          >
            {es ? `Encuadrar ${countryWorks.length} obras` : `Frame ${countryWorks.length} works`}
          </button>
        )}

        <p className="hq-country-hint">
          {es ? 'Clic en el océano o Esc para deseleccionar' : 'Click ocean or Esc to deselect'}
        </p>
      </div>
    </aside>
  );
};
