import * as THREE from 'three';
import { lngLatToMercator } from '@/data/alarifeIfcExport';

export interface GeorefMonumentSite {
  lat: number;
  lng: number;
  spanM?: number;     // ground plane square width/depth in meters (default 320m)
  yOffset?: number;   // vertical offset beneath monument datum (default -0.18m)
  northDeg?: number;  // clockwise rotation in degrees to align model +Z/north
  opacity?: number;
  innerCutout?: boolean; // false = solid imagery beneath elevated sites (e.g., Acropolis cliffs)
}

/** Exact WGS84 coordinates for the 7 monuments with full procedural 3D studios */
export const MONUMENT_3D_SITES: Record<string, GeorefMonumentSite> = {
  // Positioned cleanly just above each studio's matte ground disc while staying underneath
  // monument stylobates, opus sectile & arena slabs. `northDeg` aligns Esri North-Up imagery
  // to each procedural studio's real local architectural axis:
  //   panteon: portico +Z vs real Piazza della Rotonda facing ~354° N  -> +174°
  //   coliseo: major axis E-W vs real Rome WNW-ESE (~112°)             -> +22°
  //   domus:   idealized imperial street reconstruction                -> 0°
  //   teatro:  cavea around -Z vs real Epidaurus cavea opening ~332°   -> -28°
  //   partenon: long axis E-W vs real Acropolis ENE-WSW (~77°)         -> -13°
  //   termas:  natatio -Z / caldarium +Z vs real Caracalla NE-SW (~37°)-> +37°
  //   santa-sofia: nave E-W vs real Hagia Sophia SE-NW (~128°)         -> +38°
  panteon:       { lat: 41.89861, lng: 12.47687, spanM: 340, yOffset: -0.075, northDeg: 174, opacity: 0.50 },
  coliseo:       { lat: 41.89021, lng: 12.49223, spanM: 480, yOffset: -0.032, northDeg: 22,  opacity: 0.56 },
  domus:         { lat: 41.89190, lng: 12.49540, spanM: 300, yOffset: -0.036, northDeg: 0,   opacity: 0.52 },
  teatro:        { lat: 37.59606, lng: 23.07933, spanM: 420, yOffset: -0.038, northDeg: -28, opacity: 0.54 },
  partenon:      { lat: 37.97153, lng: 23.72672, spanM: 1800, yOffset: -61.8, northDeg: -13, opacity: 0.94, innerCutout: false },
  termas:        { lat: 41.87904, lng: 12.49238, spanM: 520, yOffset: -5.45,  northDeg: 37,  opacity: 0.52 },
  'santa-sofia': { lat: 41.00858, lng: 28.98018, spanM: 460, yOffset: -0.032, northDeg: 38,  opacity: 0.54 },
  'villa-savoye': { lat: 48.92444, lng: 2.02833, spanM: 340, yOffset: -0.045, northDeg: 0,  opacity: 0.80 },
  'ronchamp': { lat: 47.7044, lng: 6.6207, spanM: 280, yOffset: -0.25, northDeg: 0, opacity: 0.56 },
  'presa-hoover': { lat: 36.016, lng: -114.7377, spanM: 1200, yOffset: -0.5, northDeg: 0, opacity: 0.72, innerCutout: false },
  'cabanon-roquebrune-cap-martin': { lat: 43.7601, lng: 7.4628, spanM: 220, yOffset: -5.1, northDeg: 0, opacity: 0.42, innerCutout: false },
  'crown-hall-iit': { lat: 41.83318, lng: -87.62728, spanM: 420, yOffset: -0.05, northDeg: 0, opacity: 0.62, innerCutout: true },
  'pabellon-suizo-hannover': { lat: 52.3183, lng: 9.8112, spanM: 420, yOffset: -0.18, northDeg: 0, opacity: 0.56, innerCutout: true },
  'tribuna-lenin': { lat: 55.7586, lng: 37.6186, spanM: 360, yOffset: -0.18, northDeg: 0, opacity: 0.46, innerCutout: true },
  estribanubes: { lat: 55.7582, lng: 37.5993, spanM: 480, yOffset: -0.22, northDeg: 0, opacity: 0.50, innerCutout: true },
  'sede-pravda': { lat: 55.7652, lng: 37.6054, spanM: 380, yOffset: -0.18, northDeg: 0, opacity: 0.48, innerCutout: true },
  'pabellon-sovietico-1925': { lat: 48.8648, lng: 2.3135, spanM: 380, yOffset: -0.18, northDeg: 0, opacity: 0.54, innerCutout: true },
  'esprit-nouveau': { lat: 48.8662, lng: 2.3125, spanM: 340, yOffset: -0.16, northDeg: 0, opacity: 0.52, innerCutout: true },
  'pabellon-republica': { lat: 41.4388, lng: 2.1489, spanM: 360, yOffset: -0.18, northDeg: 0, opacity: 0.54, innerCutout: true },
  'casa-winkler-goetsch': { lat: 42.7115, lng: -84.4265, spanM: 320, yOffset: -0.16, northDeg: 0, opacity: 0.52, innerCutout: true },
  'weissenhof-mies': { lat: 48.8002, lng: 9.1778, spanM: 380, yOffset: -0.18, northDeg: 0, opacity: 0.54, innerCutout: true },
  'seagram-building': { lat: 40.7585, lng: -73.9720, spanM: 460, yOffset: -0.22, northDeg: 0, opacity: 0.52, innerCutout: true },
  'lake-shore-drive': { lat: 41.8989, lng: -87.6186, spanM: 460, yOffset: -0.22, northDeg: 0, opacity: 0.52, innerCutout: true },
  'lafayette-park': { lat: 42.3408, lng: -83.0309, spanM: 480, yOffset: -0.24, northDeg: 0, opacity: 0.54, innerCutout: true },
  'san-cataldo': { lat: 44.6634, lng: 10.8920, spanM: 420, yOffset: -0.20, northDeg: 0, opacity: 0.54, innerCutout: true },
  'pabellon-suizo': { lat: 48.8184, lng: 2.3435, spanM: 380, yOffset: -0.20, northDeg: 0, opacity: 0.54, innerCutout: true },
  'vanna-venturi': { lat: 40.0680, lng: -75.2073, spanM: 320, yOffset: -0.18, northDeg: 0, opacity: 0.52, innerCutout: true },
  'villa-karma': { lat: 46.4436, lng: 6.8902, spanM: 340, yOffset: -0.22, northDeg: 0, opacity: 0.54, innerCutout: true },
  'casa-muller': { lat: 50.0925, lng: 14.3785, spanM: 340, yOffset: -0.22, northDeg: 0, opacity: 0.54, innerCutout: true },
  looshaus: { lat: 48.2081, lng: 16.3666, spanM: 380, yOffset: -0.22, northDeg: 0, opacity: 0.54, innerCutout: true },
  'monadnock-building': { lat: 41.8777, lng: -87.6295, spanM: 420, yOffset: -0.22, northDeg: 0, opacity: 0.52, innerCutout: true },
  'piscinas-leca': { lat: 41.1927, lng: -8.7073, spanM: 380, yOffset: -0.45, northDeg: 0, opacity: 0.50, innerCutout: true },
  'casa-da-musica': { lat: 41.1589, lng: -8.6307, spanM: 440, yOffset: -0.22, northDeg: 0, opacity: 0.54, innerCutout: true },
};

/**
 * Reuses Alarife's EPSG:3857 projection (`lngLatToMercator`) to drop an exact
 * north-aligned Esri World Imagery satellite base plane beneath any 3D monument
 * studio, with a soft radial edge vignette so it blends smoothly into the sky.
 */
export function attachGeoreferencedBasePlane(
  scene: THREE.Scene,
  siteId: keyof typeof MONUMENT_3D_SITES,
): THREE.Mesh | null {
  const site = MONUMENT_3D_SITES[siteId];
  if (!site) return null;

  const spanM = site.spanM ?? 360;
  const [mx, my] = lngLatToMercator(site.lng, site.lat);
  const cosLat = Math.cos((site.lat * Math.PI) / 180) || 1;
  const halfMerc = (spanM / 2) / cosLat;
  const bbox = `${(mx - halfMerc).toFixed(2)},${(my - halfMerc).toFixed(2)},${(mx + halfMerc).toFixed(2)},${(my + halfMerc).toFixed(2)}`;
  const url = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=${bbox}&bboxSR=3857&imageSR=3857&size=1024,1024&format=jpg&f=image`;

  // Annular radial alpha mask: cuts cleanly around monument center so satellite imagery
  // NEVER bleeds through excavated hypogea, cisterns, hypocausts, or interior floors,
  // while framing surrounding streets/landmarks and melting softly into the horizon.
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = 256;
  maskCanvas.height = 256;
  const mctx = maskCanvas.getContext('2d')!;
  const grad = mctx.createRadialGradient(128, 128, 30, 128, 128, 124);
  if (site.innerCutout === false) {
    grad.addColorStop(0.0, '#ffffff');
    grad.addColorStop(0.76, '#ffffff');
    grad.addColorStop(1.0, '#000000');
  } else {
    grad.addColorStop(0.0, '#000000');
    grad.addColorStop(0.14, '#000000');
    grad.addColorStop(0.28, '#ffffff');
    grad.addColorStop(0.68, '#ffffff');
    grad.addColorStop(1.0, '#000000');
  }
  mctx.fillStyle = grad;
  mctx.fillRect(0, 0, 256, 256);
  const alphaMap = new THREE.CanvasTexture(maskCanvas);

  const geo = new THREE.PlaneGeometry(spanM, spanM);
  const mat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: site.opacity ?? 0.54,
    alphaMap,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = `georef-base-${siteId}`;
  mesh.rotation.x = -Math.PI / 2;
  mesh.rotation.z = THREE.MathUtils.degToRad(site.northDeg ?? 0);
  mesh.position.y = site.yOffset ?? -0.22;
  mesh.visible = false;
  scene.add(mesh);

  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');
  loader.load(
    url,
    (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      mat.map = tex;
      mat.needsUpdate = true;
      mesh.visible = true;
    },
    undefined,
    () => {
      // Keep cleanly invisible if offline / blocked
    },
  );

  return mesh;
}
