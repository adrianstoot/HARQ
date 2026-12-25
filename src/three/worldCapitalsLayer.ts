import type { Map as LibreMap } from 'maplibre-gl';
import type { FeatureCollection, Point } from 'geojson';
import type { Language } from '@/types/harq';
import capitalData from '@/data/worldCapitals.json';
import flagSpriteMeta from '@/data/capitalFlagSprite.json';

const FLAG_INDEX = new Map<string, number>(
  (flagSpriteMeta.codes as string[]).map((code, idx) => [code, idx]),
);

let spritePromise: Promise<HTMLImageElement | null> | null = null;
let cachedSprite: HTMLImageElement | null = null;

function loadFlagSprite(): Promise<HTMLImageElement | null> {
  if (cachedSprite) return Promise.resolve(cachedSprite);
  if (spritePromise) return spritePromise;
  if (typeof Image === 'undefined') return Promise.resolve(null);
  const base = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';
  spritePromise = new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      cachedSprite = img;
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = `${base}assets/flags/capitals-flags.png`;
  });
  return spritePromise;
}

type CapitalRole = 'capital' | 'government' | 'legislative' | 'judicial' | 'claimed';
export interface WorldCapital {
  code: string;
  lat: number;
  lng: number;
  role: CapitalRole;
  name: Record<Language, string>;
  priority: number;
}

export const WORLD_CAPITALS = capitalData as WorldCapital[];
export const CAPITAL_SOURCE = 'harq-world-capitals';
export const CAPITAL_DOTS = 'harq-capital-dots';
export const CAPITAL_LABELS = 'harq-capital-labels';

// DisplayNames is supported by modern browsers and Electron. Keep a fallback
// for environments without ICU country names.
type RegionNames = { of: (code: string) => string | undefined };
type DisplayNamesCtor = new (locales: string[], options: { type: 'region' }) => RegionNames;
const regionNames = new Map<Language, RegionNames>();
export function capitalCountryName(code: string, lang: Language): string {
  try {
    let names = regionNames.get(lang);
    if (!names) {
      const DisplayNames = (Intl as unknown as { DisplayNames: DisplayNamesCtor }).DisplayNames;
      names = new DisplayNames([lang], { type: 'region' });
      regionNames.set(lang, names);
    }
    return names.of(code) ?? code;
  } catch {
    return code;
  }
}

const roleLabels: Record<CapitalRole, Record<Language, string>> = {
  capital: { es: 'Capital', en: 'Capital', fr: 'Capitale', pt: 'Capital', de: 'Hauptstadt', ar: 'العاصمة', zh: '首都' },
  government: { es: 'Sede del gobierno', en: 'Government seat', fr: 'Siège du gouvernement', pt: 'Sede do governo', de: 'Regierungssitz', ar: 'مقر الحكومة', zh: '政府所在地' },
  legislative: { es: 'Sede legislativa', en: 'Legislative seat', fr: 'Siège législatif', pt: 'Sede legislativa', de: 'Legislativsitz', ar: 'المقر التشريعي', zh: '立法机关所在地' },
  judicial: { es: 'Sede judicial', en: 'Judicial seat', fr: 'Siège judiciaire', pt: 'Sede judicial', de: 'Gerichtssitz', ar: 'المقر القضائي', zh: '司法机关所在地' },
  claimed: { es: 'Capital reclamada', en: 'Claimed capital', fr: 'Capitale revendiquée', pt: 'Capital reivindicada', de: 'Beanspruchte Hauptstadt', ar: 'عاصمة مُعلنة', zh: '主张的首都' },
};

export function capitalDescription(index: number, lang: Language) {
  const c = WORLD_CAPITALS[index];
  return c ? { name: c.name[lang] || c.name.en, country: capitalCountryName(c.code, lang), role: roleLabels[c.role][lang], lat: c.lat, lng: c.lng } : null;
}

// Text + non-invasive 13x10px MIT flag rendered at 2x resolution via MapLibre's symbol engine.
// Avoids Windows/Electron emoji flags (which render as letters) with zero extra DOM nodes.
function makeLabel(
  name: string,
  country: string,
  code: string,
  rtl: boolean,
  sprite: HTMLImageElement | null,
): ImageData {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  const titleFont = '600 13px "Segoe UI", Arial, sans-serif';
  const countryFont = '500 10px "Segoe UI", Arial, sans-serif';
  const flagIdx = FLAG_INDEX.get(code);
  const hasFlag = flagIdx !== undefined;
  const flagW = 13;
  const flagH = 10;
  const gap = 5;
  // Reserve the flag width upfront so map.updateImage() keeps identical dimensions with zero shift.
  const flagSlot = hasFlag ? flagW + gap : 0;

  ctx.font = titleFont;
  const titleWidth = ctx.measureText(name).width + flagSlot;
  ctx.font = countryFont;
  const width = Math.ceil(Math.max(titleWidth, ctx.measureText(country).width)) + 6;
  const height = 32;
  canvas.width = width * 2;
  canvas.height = height * 2;
  ctx.scale(2, 2);
  ctx.direction = rtl ? 'rtl' : 'ltr';
  ctx.textAlign = rtl ? 'right' : 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(15, 20, 25, 0.92)';

  const textX = rtl ? width - 3 - flagSlot : 3 + flagSlot;
  const countryX = rtl ? width - 3 : 3;

  if (hasFlag && sprite && flagIdx !== undefined) {
    const col = flagIdx % flagSpriteMeta.cols;
    const row = Math.floor(flagIdx / flagSpriteMeta.cols);
    const sx = col * flagSpriteMeta.cellW + flagSpriteMeta.pad;
    const sy = row * flagSpriteMeta.cellH + flagSpriteMeta.pad;
    const fx = rtl ? width - 3 - flagW : 3;
    const fy = 4.5;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(fx, fy, flagW, flagH, 2);
    ctx.clip();
    ctx.globalAlpha = 0.92;
    ctx.drawImage(
      sprite,
      sx,
      sy,
      flagSpriteMeta.flagW,
      flagSpriteMeta.flagH,
      fx,
      fy,
      flagW,
      flagH,
    );
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(fx, fy, flagW, flagH, 2);
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = 'rgba(255, 243, 215, 0.42)';
    ctx.stroke();
    ctx.restore();
  }

  ctx.font = titleFont;
  ctx.strokeText(name, textX, 14);
  ctx.fillStyle = '#fff3d7';
  ctx.fillText(name, textX, 14);
  ctx.font = countryFont;
  ctx.strokeText(country, countryX, 27);
  ctx.fillStyle = '#e0cfac';
  ctx.fillText(country, countryX, 27);
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

export function installCapitalLayers(map: LibreMap, lang: Language, visible: boolean) {
  if (map.getSource(CAPITAL_SOURCE)) {
    setCapitalVisibility(map, visible);
    return;
  }
  const spriteNow = cachedSprite;
  const features: FeatureCollection<Point> = {
    type: 'FeatureCollection',
    features: WORLD_CAPITALS.map((c, index) => {
      const id = `harq-capital-${lang}-${index}`;
      if (!map.hasImage(id)) {
        map.addImage(
          id,
          makeLabel(c.name[lang] || c.name.en, capitalCountryName(c.code, lang), c.code, lang === 'ar', spriteNow),
          { pixelRatio: 2 },
        );
      }
      return {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [c.lng, c.lat] },
        properties: { index, icon: id, order: -Math.max(0, c.priority) },
      };
    }),
  };
  if (!spriteNow) {
    void loadFlagSprite().then((loaded) => {
      if (!loaded || !map.getSource(CAPITAL_SOURCE)) return;
      for (let index = 0; index < WORLD_CAPITALS.length; index++) {
        const c = WORLD_CAPITALS[index];
        const id = `harq-capital-${lang}-${index}`;
        if (!map.hasImage(id)) continue;
        try {
          map.updateImage(
            id,
            makeLabel(c.name[lang] || c.name.en, capitalCountryName(c.code, lang), c.code, lang === 'ar', loaded),
          );
        } catch {
          // Style may have changed mid-load; next style.load uses cachedSprite directly.
        }
      }
      map.triggerRepaint();
    });
  }
  map.addSource(CAPITAL_SOURCE, {
    type: 'geojson', data: features,
    attribution: '<a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a>',
  });
  const visibility = visible ? 'visible' : 'none';
  map.addLayer({
    id: CAPITAL_DOTS, type: 'circle', source: CAPITAL_SOURCE,
    layout: { visibility },
    paint: {
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 1.35, 2.4, 5, 3.2, 10, 4],
      'circle-color': '#f3d599',
      'circle-stroke-color': '#30271c',
      'circle-stroke-width': 1.2,
      'circle-pitch-alignment': 'viewport',
    },
  });
  map.addLayer({
    id: CAPITAL_LABELS, type: 'symbol', source: CAPITAL_SOURCE,
    layout: {
      visibility,
      'icon-image': ['get', 'icon'],
      'icon-anchor': 'left',
      'icon-offset': [6, 0],
      'icon-allow-overlap': false,
      'icon-ignore-placement': false,
      'icon-padding': 2,
      'icon-rotation-alignment': 'viewport',
      'icon-pitch-alignment': 'viewport',
      'symbol-sort-key': ['get', 'order'],
    },
  });
}

export function setCapitalVisibility(map: LibreMap, visible: boolean) {
  for (const id of [CAPITAL_DOTS, CAPITAL_LABELS]) {
    if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', visible ? 'visible' : 'none');
  }
}

export function removeCapitalLayers(map: LibreMap, lang: Language) {
  for (const id of [CAPITAL_LABELS, CAPITAL_DOTS]) if (map.getLayer(id)) map.removeLayer(id);
  if (map.getSource(CAPITAL_SOURCE)) map.removeSource(CAPITAL_SOURCE);
  for (let i = 0; i < WORLD_CAPITALS.length; i++) {
    const id = `harq-capital-${lang}-${i}`;
    if (map.hasImage(id)) map.removeImage(id);
  }
}
