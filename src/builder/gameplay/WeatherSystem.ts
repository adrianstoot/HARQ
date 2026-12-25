import type { SeasonId, WeatherId, WeatherSnapshot } from '../types';

/**
 * Seasonal Roman Weather System:
 * - Spring (Ver) / Autumn (Autumnus): ideal 100% masonry productivity.
 * - Summer (Aestas): intense Mediterranean sun, heavy dust haze, rapid mortar curing.
 * - Winter (Hiems): overcast rainstorms, GPU raindrops, darkened muddy earth, adhesion/speed penalty.
 */

const WEATHER_LABELS: Record<WeatherId, string> = {
  serenum: 'Despejado · Clarius',
  calidum: 'Calor y polvo · Sol Ardens',
  nubilum: 'Cubierto · Nubilum',
  pluvia: 'Lluvia romana · Imber',
};

export class WeatherSystem {
  private weatherId: WeatherId = 'serenum';
  private shiftTimer = 0;

  update(dt: number, season: SeasonId): WeatherSnapshot {
    this.shiftTimer += dt;
    if (this.shiftTimer > 28) {
      this.shiftTimer = 0;
      const roll = Math.random();
      if (season === 'hiems') {
        this.weatherId = roll < 0.56 ? 'pluvia' : roll < 0.85 ? 'nubilum' : 'serenum';
      } else if (season === 'aestas') {
        this.weatherId = roll < 0.72 ? 'calidum' : 'serenum';
      } else if (season === 'autumnus') {
        this.weatherId = roll < 0.25 ? 'pluvia' : roll < 0.55 ? 'nubilum' : 'serenum';
      } else {
        this.weatherId = roll < 0.16 ? 'pluvia' : 'serenum';
      }
    }
    return this.getSnapshot(season);
  }

  forceWeather(id: WeatherId) {
    this.weatherId = id;
    this.shiftTimer = 0;
  }

  getSnapshot(season: SeasonId): WeatherSnapshot {
    const isRain = this.weatherId === 'pluvia';
    const isHot = this.weatherId === 'calidum';
    const isCloudy = this.weatherId === 'nubilum';

    return {
      id: this.weatherId,
      labelEs: WEATHER_LABELS[this.weatherId],
      season,
      productivityFactor: isRain ? 0.68 : isHot ? 0.90 : isCloudy ? 0.96 : 1.0,
      mortarCureRate: isHot ? 1.55 : isRain ? 0.45 : isCloudy ? 0.88 : 1.0,
      mudDarkness: isRain ? 0.62 : isCloudy ? 0.88 : 1.0,
      adhesionPenalty: isRain ? 0.28 : 0.0,
      dustMultiplier: isHot ? 1.9 : isRain ? 0.2 : 1.0,
      cloudCover: isRain ? 0.92 : isCloudy ? 0.68 : isHot ? 0.18 : 0.32,
      rainIntensity: isRain ? 1.0 : 0.0,
    };
  }
}
