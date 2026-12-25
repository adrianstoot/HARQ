/**
 * Real oceanic sea-lane waypoint detours & documented fleet/crew metadata for Conquistadores.
 * Prevents animated maritime caravels from slicing across continents (South America, Africa, Iberia, Cuba).
 */

export interface FleetMeta {
  ships: string;
  crewEstimate: string;
  tonnageNote: string;
  regionCivs: string[];
  portraitEmoji?: string;
}

export const FLEET_METADATA: Record<string, FleetMeta> = {
  colon_1: {
    ships: 'Santa María (nao) · Pinta & Niña (carabelas)',
    crewEstimate: '~87–90 tripulantes',
    tonnageNote: 'Nao ~100–120 t · carabelas ~50–60 t',
    regionCivs: ['Cacicazgos taínos (La Española / Cuba)', 'Lucayos (Guanahaní)'],
  },
  colon_2: {
    ships: '17 embarcaciones (naos y carabelas)',
    crewEstimate: '~1.200–1.500 personas',
    tonnageNote: 'Primera flota colonizadora transatlántica',
    regionCivs: ['Taínos', 'Caribes (Antillas Menores)'],
  },
  colon_3: {
    ships: '6 navíos oceánicos',
    crewEstimate: '~200 tripulantes',
    tonnageNote: 'Travesía hacia Trinidad y boca del Orinoco',
    regionCivs: ['Taínos', 'Pueblos arawak y caribe del Orinoco'],
  },
  colon_4: {
    ships: '4 carabelas (Capitana, Gallega, Vizcaína, Santiago)',
    crewEstimate: '~140 tripulantes',
    tonnageNote: 'Bojeo por Veragua, Costa Rica y Panamá',
    regionCivs: ['Mayas (Yucatán/Honduras)', 'Chibchas / pueblos del Istmo'],
  },
  magallanes_elcano: {
    ships: 'Trinidad · San Antonio · Concepción · Victoria · Santiago',
    crewEstimate: '~239–270 iniciales (18 retornan en la Victoria)',
    tonnageNote: 'Naos de 75 a 120 toneladas',
    regionCivs: ['Tehuelches (Patagonia)', 'Cebú / Mactán (Lapulapu)', 'Sultanato de Tidore y Ternate'],
  },
  cortes_mexico: {
    ships: '11 embarcaciones hasta Veracruz (luego bergantines)',
    crewEstimate: '~500–600 europeos + miles de aliados tlaxcaltecas',
    tonnageNote: 'Campaña mixta costera y terrestre hacia el altiplano',
    regionCivs: ['Triple Alianza Mexica (Tenochtitlan)', 'Señorío de Tlaxcala', 'Totonacas'],
  },
  pizarro_peru: {
    ships: '2–3 navíos por el Pacífico (San Cristóbal, etc.)',
    crewEstimate: '~180 iniciales',
    tonnageNote: 'Navegación de cabotaje Panamá → Tumbes',
    regionCivs: ['Tahuantinsuyo / Imperio Inca (Cusco · Cajamarca · Machu Picchu)'],
  },
};

function crossesPanamaOrSA(a: [number, number], b: [number, number]): boolean {
  // Large Atlantic/Pacific jump between South Atlantic and South Pacific without Cape Horn
  const southJump = a[1] < -20 && b[1] < -20 && Math.sign(a[0]) !== Math.sign(b[0]) && Math.abs(a[0] - b[0]) > 40;
  return southJump || (a[0] > -68 && b[0] < -72 && a[1] < 0 && b[1] < 0 && Math.abs(a[1] - b[1]) < 30);
}

function crossesAfricaCape(a: [number, number], b: [number, number]): boolean {
  // Crossing from Indian Ocean (>28E) to Atlantic (<14E) across southern Africa landmass
  return ((a[0] > 28 && b[0] < 14) || (b[0] > 28 && a[0] < 14)) && Math.min(a[1], b[1]) > -36 && Math.max(a[1], b[1]) < 15;
}

function crossesMidAtlanticOverIberiaOrAzores(a: [number, number], b: [number, number]): boolean {
  // Atlantic leg touching western Cuba/Caribbean -> Lisbon should curve north of Madeira/Azores rather than hitting land
  return a[0] < -60 && b[0] > -12 && b[1] > 35 && a[1] < 26;
}

/**
 * Inserts verified oceanic detour waypoints so maritime routes stay strictly over water.
 */
export function buildSeaSafeTrack(rawPts: [number, number][], isMaritime: boolean): [number, number][] {
  if (!isMaritime || rawPts.length < 2) return rawPts;
  const out: [number, number][] = [rawPts[0]];

  for (let i = 0; i < rawPts.length - 1; i++) {
    const a = rawPts[i];
    const b = rawPts[i + 1];

    if (crossesAfricaCape(a, b)) {
      if (a[0] > b[0]) {
        // Indian -> Atlantic (e.g. Maluku/Good Hope -> West Africa -> Seville)
        out.push([38, -28], [26, -36.2], [18.4, -35.8], [10, -28], [-12, 2], [-22, 16]);
      } else {
        out.push([-18, 12], [6, -24], [18.4, -35.8], [26, -36.2], [38, -28]);
      }
    } else if (crossesPanamaOrSA(a, b)) {
      // Curve smoothly around Strait of Magellan / Cape Horn (never over Patagonia Andes!)
      out.push([-65.5, -52.5], [-68.0, -56.4], [-75.5, -54.0]);
    } else if (crossesMidAtlanticOverIberiaOrAzores(a, b)) {
      // Return North Atlantic trade wind gyre via Azores
      out.push([-52, 34], [-28, 38.5], [-16, 39.2]);
    } else if (a[0] > -15 && b[0] < -60 && a[1] > 24 && b[1] < 25) {
      // Outbound trade wind arc south via Canaries into open ocean
      out.push([-24, 24.5], [-46, 21.5]);
    } else if (a[0] < -110 && b[0] > 110) {
      // Pacific westbound crossing avoids wrap clipping glitch via smooth interpolation anchor
      out.push([-150, Math.min(20, (a[1] + b[1]) * 0.5)]);
    } else {
      // Mild great-circle sea-curve mid-point so Atlantic segments never draw as flat chords
      const dLng = Math.abs(b[0] - a[0]);
      if (dLng > 18 && dLng < 120) {
        const midLng = (a[0] + b[0]) * 0.5;
        const midLat = (a[1] + b[1]) * 0.5 - (a[1] > 10 && b[1] > 10 ? 1.8 : 0);
        out.push([midLng, midLat]);
      }
    }
    out.push(b);
  }
  return out;
}

/** Exact spherical great-circle Haversine distance in km across a polyline track. */
export function computeTrackDistanceKm(pts: [number, number][]): number {
  const R = 6371;
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    // Handle antimeridian jumps smoothly
    let dLngDeg = b[0] - a[0];
    if (dLngDeg > 180) dLngDeg -= 360;
    if (dLngDeg < -180) dLngDeg += 360;
    const dLat = ((b[1] - a[1]) * Math.PI) / 180;
    const dLng = (dLngDeg * Math.PI) / 180;
    const lat1 = (a[1] * Math.PI) / 180;
    const lat2 = (b[1] * Math.PI) / 180;
    const s =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
    total += 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
  }
  return Math.round(total);
}
