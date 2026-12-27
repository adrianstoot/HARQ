import type { V5WalkableCity } from './v5Data';

// Registration only. The iframe requests media for its current view on demand.
export const V51_CITIES: V5WalkableCity[] = [
  {
    id: 'edinburgh',
    name: { es: 'Edimburgo · Old Town', en: 'Edinburgh Old Town' },
    eraLabel: { es: 'Escocia · Actual', en: 'Scotland · Today' },
    year: 2026,
    lat: 55.9501, lng: -3.1904, // Old Town anchor, not either panorama’s optical centre.
    zoomTrigger: 14.5, streetZoom: 17, pitch: 60, bearing: 165.4,
    author: 'w1379',
    license: 'CC BY 4.0 · MIT',
    licenseStatus: 'verified',
    epistemicStatus: 'reconstruido',
    bundleUrl: 'assets/v5/cities/edinburgh/index.html',
    previewImage: 'assets/v5/cities/edinburgh/01-waverley-bridge.webp',
    bundleMB: 6.42, bytes: 6732439, qualityTier: 'alta',
    ready: true,
    controls: { es: 'Arrastra para mirar · Pellizca para ampliar · Flechas o WASD', en: 'Drag to look · Pinch to zoom · Arrow keys or WASD' },
    honestNote: {
      es: 'Edinburgh Through the Lens. Dos panoramas 360° en Waverley Bridge y Cockburn Street y siete encuadres con su distancia focal. Reconstrucción digital desde puntos fijos.',
      en: 'Edinburgh Through the Lens. Two 360° panoramas on Waverley Bridge and Cockburn Street and seven studies with their lens settings. Digital reconstruction from fixed viewpoints.',
    },
  },
  {
    id: 'bolivia',
    name: { es: 'Bolivia 3D · Santa Cruz de la Sierra', en: 'Bolivia 3D · Santa Cruz de la Sierra' },
    eraLabel: { es: 'Catedral de San Lorenzo · Actual', en: 'San Lorenzo Cathedral · Today' },
    year: 2026,
    lat: -17.7842491, lng: -63.1817474, // Footprint centroid, OSM way 302935722.
    zoomTrigger: 14.5, streetZoom: 17.6, pitch: 58, bearing: 175,
    author: 'Miguel Angel Flores',
    license: 'CC BY 4.0 · MIT',
    licenseStatus: 'verified',
    epistemicStatus: 'reconstruido',
    bundleUrl: 'assets/v5/cities/bolivia/index.html',
    previewImage: 'assets/v5/cities/bolivia/portada.jpg',
    bundleMB: 27.54, bytes: 28872754, qualityTier: 'alta',
    ready: true,
    controls: { es: 'Arrastra para girar · Pellizca para ampliar · 3D para orbitar', en: 'Drag to rotate · Pinch to zoom · 3D for orbit view' },
    honestNote: {
      es: 'Cinco panoramas de la plaza y el atrio. El modelo 3D exterior de la catedral se carga al elegirlo. Reconstrucción digital basada en mediciones y cartografía.',
      en: 'Five panoramas of the square and atrium. The exterior 3D model of the cathedral loads on request. Digital reconstruction based on measurements and mapping.',
    },
  },
];
