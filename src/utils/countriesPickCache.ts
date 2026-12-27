/**
 * Shared in-flight & resolved cache for `assets/geo/world-countries-pick.json`
 * so GlobeScene and GeoTrueSizeScreen only download the GeoJSON once per session.
 */
let cachedPromise: Promise<GeoJSON.FeatureCollection | null> | null = null;

export function loadWorldCountriesPick(): Promise<GeoJSON.FeatureCollection | null> {
  if (cachedPromise) return cachedPromise;
  cachedPromise = fetch('assets/geo/world-countries-pick.json')
    .then((res) => (res.ok ? (res.json() as Promise<GeoJSON.FeatureCollection>) : null))
    .catch(() => {
      cachedPromise = null;
      return null;
    });
  return cachedPromise;
}
