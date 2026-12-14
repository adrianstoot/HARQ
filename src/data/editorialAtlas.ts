import type { Feature, FeatureCollection, LineString } from 'geojson';
import { Language } from '@/types/harq';

export interface EditorialGeoLabel {
  id: string;
  kind: 'country' | 'ocean';
  /** 1 = spacious global scale, 2 = appears cleanly from zoom >= 3.2 */
  tier: 1 | 2;
  lat: number;
  lng: number;
  labels: Record<Language, string>;
}

/**
 * Generates an ultra-delicate Swiss-architectural 3D sphere graticule (meridians & parallels)
 * with smooth curved interpolation so lines hug the 3D globe cleanly.
 */
export function buildEditorialGraticuleGeoJSON(): FeatureCollection<LineString> {
  const features: Feature<LineString>[] = [];

  // Parallels every 15° (-60°..75°) + Tropics (±23.44°)
  const latitudes = [-60, -45, -30, -23.44, -15, 0, 15, 23.44, 30, 45, 60, 75];
  for (const lat of latitudes) {
    const coords: [number, number][] = [];
    for (let lng = -180; lng <= 180; lng += 4) {
      coords.push([lng, lat]);
    }
    const kind = lat === 0 ? 'equator' : Math.abs(lat) === 23.44 ? 'tropic' : 'grid';
    features.push({
      type: 'Feature',
      properties: { kind },
      geometry: { type: 'LineString', coordinates: coords },
    });
  }

  // Meridians every 20° (-160°..180°)
  for (let lng = -160; lng <= 180; lng += 20) {
    const coords: [number, number][] = [];
    for (let lat = -80; lat <= 80; lat += 4) {
      coords.push([lng, lat]);
    }
    features.push({
      type: 'Feature',
      properties: { kind: lng === 0 ? 'prime' : 'grid' },
      geometry: { type: 'LineString', coordinates: coords },
    });
  }

  return { type: 'FeatureCollection', features };
}

/**
 * Curated, breathable, Swiss-editorial country & ocean labels in all 7 HARQ languages.
 * Carefully positioned to never clutter architectural clusters while giving instant geographic poise.
 */
export const EDITORIAL_GEO_LABELS: EditorialGeoLabel[] = [
  // ─── OCEANS & SEAS (Whisper-quiet italic serif) ───
  {
    id: 'ocean-atlantic-n',
    kind: 'ocean',
    tier: 1,
    lat: 31.5,
    lng: -36.0,
    labels: { es: 'Océano Atlántico', en: 'Atlantic Ocean', fr: 'Océan Atlantique', pt: 'Oceano Atlântico', de: 'Atlantischer Ozean', ar: 'المحيط الأطلسي', zh: '大西洋' },
  },
  {
    id: 'ocean-atlantic-s',
    kind: 'ocean',
    tier: 1,
    lat: -18.0,
    lng: -16.0,
    labels: { es: 'Atlántico Sur', en: 'South Atlantic', fr: 'Atlantique Sud', pt: 'Atlântico Sul', de: 'Südatlantik', ar: 'الأطلسي الجنوبي', zh: '南大西洋' },
  },
  {
    id: 'sea-mediterranean',
    kind: 'ocean',
    tier: 1,
    lat: 35.2,
    lng: 18.2,
    labels: { es: 'Mar Mediterráneo', en: 'Mediterranean Sea', fr: 'Mer Méditerranée', pt: 'Mar Mediterrâneo', de: 'Mittelmeer', ar: 'البحر المتوسط', zh: '地中海' },
  },
  {
    id: 'ocean-indian',
    kind: 'ocean',
    tier: 1,
    lat: -12.0,
    lng: 76.0,
    labels: { es: 'Océano Índico', en: 'Indian Ocean', fr: 'Océan Indien', pt: 'Oceano Índico', de: 'Indischer Ozean', ar: 'المحيط الهندي', zh: '印度洋' },
  },
  {
    id: 'ocean-pacific',
    kind: 'ocean',
    tier: 1,
    lat: 12.0,
    lng: -145.0,
    labels: { es: 'Océano Pacífico', en: 'Pacific Ocean', fr: 'Océan Pacifique', pt: 'Oceano Pacífico', de: 'Pazifischer Ozean', ar: 'المحيط الهادئ', zh: '太平洋' },
  },

  // ─── TIER 1 COUNTRIES (Spacious global composition) ───
  { id: 'c-ma', kind: 'country', tier: 1, lat: 31.4, lng: -7.6, labels: { es: 'Marruecos', en: 'Morocco', fr: 'Maroc', pt: 'Marrocos', de: 'Marokko', ar: 'المغرب', zh: '摩洛哥' } },
  { id: 'c-dz', kind: 'country', tier: 1, lat: 27.8, lng: 2.8, labels: { es: 'Argelia', en: 'Algeria', fr: 'Algérie', pt: 'Argélia', de: 'Algerien', ar: 'الجزائر', zh: '阿尔及利亚' } },
  { id: 'c-ly', kind: 'country', tier: 1, lat: 26.8, lng: 17.6, labels: { es: 'Libia', en: 'Libya', fr: 'Libye', pt: 'Líbia', de: 'Libyen', ar: 'ليبيا', zh: '利比亚' } },
  { id: 'c-eg', kind: 'country', tier: 1, lat: 26.4, lng: 29.8, labels: { es: 'Egipto', en: 'Egypt', fr: 'Égypte', pt: 'Egito', de: 'Ägypten', ar: 'مصر', zh: '埃及' } },
  { id: 'c-es', kind: 'country', tier: 1, lat: 40.2, lng: -3.9, labels: { es: 'España', en: 'Spain', fr: 'Espagne', pt: 'Espanha', de: 'Spanien', ar: 'إسبانيا', zh: '西班牙' } },
  { id: 'c-fr', kind: 'country', tier: 1, lat: 46.6, lng: 2.2, labels: { es: 'Francia', en: 'France', fr: 'France', pt: 'França', de: 'Frankreich', ar: 'فرنسا', zh: '法国' } },
  { id: 'c-it', kind: 'country', tier: 1, lat: 42.6, lng: 12.6, labels: { es: 'Italia', en: 'Italy', fr: 'Italie', pt: 'Itália', de: 'Italien', ar: 'إيطاليا', zh: '意大利' } },
  { id: 'c-de', kind: 'country', tier: 1, lat: 51.3, lng: 10.4, labels: { es: 'Alemania', en: 'Germany', fr: 'Allemagne', pt: 'Alemanha', de: 'Deutschland', ar: 'ألمانيا', zh: '德国' } },
  { id: 'c-gb', kind: 'country', tier: 1, lat: 54.4, lng: -2.4, labels: { es: 'Reino Unido', en: 'United Kingdom', fr: 'Royaume-Uni', pt: 'Reino Unido', de: 'Großbritannien', ar: 'المملكة المتحدة', zh: '英国' } },
  { id: 'c-gr', kind: 'country', tier: 1, lat: 39.2, lng: 22.0, labels: { es: 'Grecia', en: 'Greece', fr: 'Grèce', pt: 'Grécia', de: 'Griechenland', ar: 'اليونان', zh: '希腊' } },
  { id: 'c-tr', kind: 'country', tier: 1, lat: 39.1, lng: 35.2, labels: { es: 'Turquía', en: 'Turkey', fr: 'Turquie', pt: 'Turquia', de: 'Türkei', ar: 'تركيا', zh: '土耳其' } },
  { id: 'c-sa', kind: 'country', tier: 1, lat: 24.0, lng: 44.5, labels: { es: 'Arabia Saudí', en: 'Saudi Arabia', fr: 'Arabie saoudite', pt: 'Arábia Saudita', de: 'Saudi-Arabien', ar: 'السعودية', zh: '沙特阿拉伯' } },
  { id: 'c-ir', kind: 'country', tier: 1, lat: 32.6, lng: 53.6, labels: { es: 'Irán', en: 'Iran', fr: 'Iran', pt: 'Irão', de: 'Iran', ar: 'إيران', zh: '伊朗' } },
  { id: 'c-in', kind: 'country', tier: 1, lat: 21.8, lng: 79.0, labels: { es: 'India', en: 'India', fr: 'Inde', pt: 'Índia', de: 'Indien', ar: 'الهند', zh: '印度' } },
  { id: 'c-cn', kind: 'country', tier: 1, lat: 35.8, lng: 104.2, labels: { es: 'China', en: 'China', fr: 'Chine', pt: 'China', de: 'China', ar: 'الصين', zh: '中国' } },
  { id: 'c-jp', kind: 'country', tier: 1, lat: 36.2, lng: 138.2, labels: { es: 'Japón', en: 'Japan', fr: 'Japon', pt: 'Japão', de: 'Japan', ar: 'اليابان', zh: '日本' } },
  { id: 'c-ru', kind: 'country', tier: 1, lat: 60.5, lng: 54.0, labels: { es: 'Rusia', en: 'Russia', fr: 'Russie', pt: 'Rússia', de: 'Russland', ar: 'روسيا', zh: '俄罗斯' } },
  { id: 'c-se', kind: 'country', tier: 1, lat: 62.5, lng: 15.8, labels: { es: 'Suecia', en: 'Sweden', fr: 'Suède', pt: 'Suécia', de: 'Schweden', ar: 'السويد', zh: '瑞典' } },
  { id: 'c-ua', kind: 'country', tier: 1, lat: 49.0, lng: 31.8, labels: { es: 'Ucrania', en: 'Ukraine', fr: 'Ukraine', pt: 'Ucrânia', de: 'Ukraine', ar: 'أوكرانيا', zh: '乌克兰' } },
  { id: 'c-us', kind: 'country', tier: 1, lat: 39.8, lng: -98.5, labels: { es: 'Estados Unidos', en: 'United States', fr: 'États-Unis', pt: 'Estados Unidos', de: 'USA', ar: 'الولايات المتحدة', zh: '美国' } },
  { id: 'c-ca', kind: 'country', tier: 1, lat: 56.5, lng: -104.0, labels: { es: 'Canadá', en: 'Canada', fr: 'Canada', pt: 'Canadá', de: 'Kanada', ar: 'كندا', zh: '加拿大' } },
  { id: 'c-mx', kind: 'country', tier: 1, lat: 23.6, lng: -102.5, labels: { es: 'México', en: 'Mexico', fr: 'Mexique', pt: 'México', de: 'Mexiko', ar: 'المكسيك', zh: '墨西哥' } },
  { id: 'c-br', kind: 'country', tier: 1, lat: -11.5, lng: -53.0, labels: { es: 'Brasil', en: 'Brazil', fr: 'Brésil', pt: 'Brasil', de: 'Brasilien', ar: 'البرازيل', zh: '巴西' } },
  { id: 'c-pe', kind: 'country', tier: 1, lat: -10.0, lng: -75.5, labels: { es: 'Perú', en: 'Peru', fr: 'Pérou', pt: 'Peru', de: 'Peru', ar: 'بيرو', zh: '秘鲁' } },
  { id: 'c-ar', kind: 'country', tier: 1, lat: -35.5, lng: -64.8, labels: { es: 'Argentina', en: 'Argentina', fr: 'Argentine', pt: 'Argentina', de: 'Argentinien', ar: 'الأرجنتين', zh: '阿根廷' } },
  { id: 'c-au', kind: 'country', tier: 1, lat: -25.2, lng: 134.0, labels: { es: 'Australia', en: 'Australia', fr: 'Australie', pt: 'Austrália', de: 'Australien', ar: 'أستراليا', zh: '澳大利亚' } },
  { id: 'c-za', kind: 'country', tier: 1, lat: -29.0, lng: 24.5, labels: { es: 'Sudáfrica', en: 'South Africa', fr: 'Afrique du Sud', pt: 'África do Sul', de: 'Südafrika', ar: 'جنوب إفريقيا', zh: '南非' } },
  { id: 'c-et', kind: 'country', tier: 1, lat: 9.0, lng: 39.8, labels: { es: 'Etiopía', en: 'Ethiopia', fr: 'Éthiopie', pt: 'Etiópia', de: 'Äthiopien', ar: 'إثيوبيا', zh: '埃塞俄比亚' } },
  { id: 'c-sd', kind: 'country', tier: 1, lat: 15.8, lng: 30.2, labels: { es: 'Sudán', en: 'Sudan', fr: 'Soudan', pt: 'Sudão', de: 'Sudan', ar: 'السودان', zh: '苏丹' } },
  { id: 'c-ng', kind: 'country', tier: 1, lat: 9.5, lng: 8.2, labels: { es: 'Nigeria', en: 'Nigeria', fr: 'Nigeria', pt: 'Nigéria', de: 'Nigeria', ar: 'نيجيريا', zh: '尼日利亚' } },
  { id: 'c-ml', kind: 'country', tier: 1, lat: 17.5, lng: -3.5, labels: { es: 'Malí', en: 'Mali', fr: 'Mali', pt: 'Mali', de: 'Mali', ar: 'مالي', zh: '马里' } },
  { id: 'c-cd', kind: 'country', tier: 1, lat: -3.0, lng: 23.5, labels: { es: 'R. D. Congo', en: 'D. R. Congo', fr: 'R. D. Congo', pt: 'R. D. Congo', de: 'DR Kongo', ar: 'الكونغو', zh: '刚果(金)' } },
  { id: 'c-kz', kind: 'country', tier: 1, lat: 48.0, lng: 67.0, labels: { es: 'Kazajistán', en: 'Kazakhstan', fr: 'Kazakhstan', pt: 'Cazaquistão', de: 'Kasachstan', ar: 'كازاخستان', zh: '哈萨克斯坦' } },

  // ─── TIER 2 COUNTRIES (Appear softly from zoom >= 3.2) ───
  { id: 'c-pt', kind: 'country', tier: 2, lat: 39.6, lng: -8.1, labels: { es: 'Portugal', en: 'Portugal', fr: 'Portugal', pt: 'Portugal', de: 'Portugal', ar: 'البرتغال', zh: '葡萄牙' } },
  { id: 'c-tn', kind: 'country', tier: 2, lat: 34.0, lng: 9.4, labels: { es: 'Túnez', en: 'Tunisia', fr: 'Tunisie', pt: 'Tunísia', de: 'Tunesien', ar: 'تونس', zh: '突尼斯' } },
  { id: 'c-ch', kind: 'country', tier: 2, lat: 46.8, lng: 8.2, labels: { es: 'Suiza', en: 'Switzerland', fr: 'Suisse', pt: 'Suíça', de: 'Schweiz', ar: 'سويسرا', zh: '瑞士' } },
  { id: 'c-at', kind: 'country', tier: 2, lat: 47.6, lng: 14.5, labels: { es: 'Austria', en: 'Austria', fr: 'Autriche', pt: 'Áustria', de: 'Österreich', ar: 'النمسا', zh: '奥地利' } },
  { id: 'c-nl', kind: 'country', tier: 2, lat: 52.3, lng: 5.4, labels: { es: 'Países Bajos', en: 'Netherlands', fr: 'Pays-Bas', pt: 'Países Baixos', de: 'Niederlande', ar: 'هولندا', zh: '荷兰' } },
  { id: 'c-be', kind: 'country', tier: 2, lat: 50.6, lng: 4.5, labels: { es: 'Bélgica', en: 'Belgium', fr: 'Belgique', pt: 'Bélgica', de: 'Belgien', ar: 'بلجيكا', zh: '比利时' } },
  { id: 'c-pl', kind: 'country', tier: 2, lat: 52.1, lng: 19.2, labels: { es: 'Polonia', en: 'Poland', fr: 'Pologne', pt: 'Polónia', de: 'Polen', ar: 'بولندا', zh: '波兰' } },
  { id: 'c-cz', kind: 'country', tier: 2, lat: 49.8, lng: 15.5, labels: { es: 'Chequia', en: 'Czechia', fr: 'Tchéquie', pt: 'Chéquia', de: 'Tschechien', ar: 'التشيك', zh: '捷克' } },
  { id: 'c-no', kind: 'country', tier: 2, lat: 61.8, lng: 8.6, labels: { es: 'Noruega', en: 'Norway', fr: 'Norvège', pt: 'Noruega', de: 'Norwegen', ar: 'النرويج', zh: '挪威' } },
  { id: 'c-fi', kind: 'country', tier: 2, lat: 64.0, lng: 26.0, labels: { es: 'Finlandia', en: 'Finland', fr: 'Finlande', pt: 'Finlândia', de: 'Finnland', ar: 'فنلندا', zh: '芬兰' } },
  { id: 'c-dk', kind: 'country', tier: 2, lat: 56.1, lng: 9.5, labels: { es: 'Dinamarca', en: 'Denmark', fr: 'Danemark', pt: 'Dinamarca', de: 'Dänemark', ar: 'الدنمارك', zh: '丹麦' } },
  { id: 'c-jo', kind: 'country', tier: 2, lat: 31.2, lng: 36.8, labels: { es: 'Jordania', en: 'Jordan', fr: 'Jordanie', pt: 'Jordânia', de: 'Jordanien', ar: 'الأردن', zh: '约旦' } },
  { id: 'c-iq', kind: 'country', tier: 2, lat: 33.2, lng: 43.7, labels: { es: 'Irak', en: 'Iraq', fr: 'Irak', pt: 'Iraque', de: 'Irak', ar: 'العراق', zh: '伊拉克' } },
  { id: 'c-sy', kind: 'country', tier: 2, lat: 35.0, lng: 38.4, labels: { es: 'Siria', en: 'Syria', fr: 'Syrie', pt: 'Síria', de: 'Syrien', ar: 'سوريا', zh: '叙利亚' } },
  { id: 'c-ae', kind: 'country', tier: 2, lat: 24.0, lng: 54.4, labels: { es: 'Emiratos Árabes', en: 'UAE', fr: 'Émirats arabes', pt: 'Emirados Árabes', de: 'VAE', ar: 'الإمارات', zh: '阿联酋' } },
  { id: 'c-kr', kind: 'country', tier: 2, lat: 36.4, lng: 127.9, labels: { es: 'Corea del Sur', en: 'South Korea', fr: 'Corée du Sud', pt: 'Coreia do Sul', de: 'Südkorea', ar: 'كوريا الجنوبية', zh: '韩国' } },
  { id: 'c-kh', kind: 'country', tier: 2, lat: 12.6, lng: 105.0, labels: { es: 'Camboya', en: 'Cambodia', fr: 'Cambodge', pt: 'Camboja', de: 'Kambodscha', ar: 'كمبوديا', zh: '柬埔寨' } },
  { id: 'c-co', kind: 'country', tier: 2, lat: 4.2, lng: -73.0, labels: { es: 'Colombia', en: 'Colombia', fr: 'Colombie', pt: 'Colômbia', de: 'Kolumbien', ar: 'كولومبيا', zh: '哥伦比亚' } },
  { id: 'c-cl', kind: 'country', tier: 2, lat: -33.0, lng: -70.6, labels: { es: 'Chile', en: 'Chile', fr: 'Chili', pt: 'Chile', de: 'Chile', ar: 'تشيلي', zh: '智利' } },
];
