import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve('public/assets/gis/city-districts.json');
const existing = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};

const RETRIES = {
  // 3 missing Barcelona districts
  'bcn-born': [
    'Sant Pere, Santa Caterina i la Ribera, Ciutat Vella, Barcelona, Catalunya, Spain',
    'El Born, Barcelona, Spain',
    'la Ribera, Barcelona, Spain',
  ],
  'bcn-eixample-dreta': [
    "la Dreta de l'Eixample, Eixample, Barcelona, Spain",
    'Dreta de l Eixample, Barcelona',
    'Eixample, Barcelona, Spain',
  ],
  'bcn-montjuic': [
    'el Poble-sec, Sants-Montjuïc, Barcelona, Spain',
    'Montjuïc, Sants-Montjuïc, Barcelona, Spain',
    'Parc de Montjuïc, Barcelona, Spain',
    'Sants-Montjuïc, Barcelona, Spain',
  ],
  // 17 missing Rabat districts (French / Arabic / administrative names + Rabat-Salé-Kénitra)
  'chellah': [
    'Chellah, Rabat-Salé-Kénitra, Morocco',
    'شالة، الرباط، المغرب',
    'Nécropole du Chellah, Rabat',
    'Tour Hassan, Chellah, Rabat',
  ],
  'hassan': [
    'Arrondissement Hassan, Rabat, Morocco',
    'حسان، الرباط، المغرب',
    'Hassan, Rabat-Salé-Kénitra, Morocco',
  ],
  'medina': [
    'Médina, Arrondissement Hassan, Rabat, Morocco',
    'المدينة العتيقة، الرباط، المغرب',
    'Ancienne Médina, Rabat, Morocco',
    'Medina of Rabat, Morocco',
  ],
  'mellah': [
    'Mellah, Rabat-Salé-Kénitra, Morocco',
    'الملاح، الرباط، المغرب',
    'Quartier Mellah, Rabat, Morocco',
  ],
  'ville-nouvelle': [
    'Quartier Hassan, Rabat, Morocco',
    'Centre Ville, Rabat-Salé-Kénitra, Morocco',
    'Avenue Mohammed V, Rabat, Morocco',
    'Arrondissement Hassan, Rabat-Salé-Kénitra, Morocco',
  ],
  'locean': [
    "Quartier L'Océan, Rabat, Morocco",
    'حي المحيط، الرباط، المغرب',
    'Ocean, Rabat, Morocco',
    "L'Ocean, Rabat-Salé-Kénitra, Morocco",
  ],
  'diour-jamaa': [
    'Diour Jamaa, Rabat-Salé-Kénitra, Morocco',
    'ديور الجامع، الرباط، المغرب',
    'Quartier Diour Jamaa, Rabat',
  ],
  'les-orangers': [
    'Les Orangers, Rabat-Salé-Kénitra, Morocco',
    'الليمون، الرباط، المغرب',
    'Quartier Les Orangers, Rabat',
  ],
  'agdal': [
    'Agdal-Ryad, Rabat, Morocco',
    'أكدال، الرباط، المغرب',
    'Arrondissement Agdal-Ryad, Rabat, Morocco',
    'Haut Agdal, Rabat, Morocco',
  ],
  'akkari': [
    'El Akkari, Rabat, Morocco',
    'العكاري، الرباط، المغرب',
    'Quartier Akkari, Rabat, Morocco',
    'Akkari, Rabat-Salé-Kénitra, Morocco',
  ],
  'youssoufia': [
    'Arrondissement El Youssoufia, Rabat, Morocco',
    'اليوسفية، الرباط، المغرب',
    'El Youssoufia, Rabat, Morocco',
    'Youssoufia, Rabat-Salé-Kénitra, Morocco',
  ],
  'takaddoum': [
    'Takaddoum, Rabat-Salé-Kénitra, Morocco',
    'التقدم، الرباط، المغرب',
    'Quartier Takaddoum, Rabat, Morocco',
  ],
  'aviation-mabella': [
    'Mabella, Rabat-Salé-Kénitra, Morocco',
    'مابيلا، الرباط، المغرب',
    'Quartier Aviation, Rabat, Morocco',
    'Aviation, Rabat, Morocco',
  ],
  'souissi': [
    'Arrondissement Souissi, Rabat, Morocco',
    'السويسي، الرباط، المغرب',
    'Souissi, Rabat-Salé-Kénitra, Morocco',
  ],
  'hay-riad': [
    'Hay Ryad, Rabat, Morocco',
    'حي الرياض، الرباط، المغرب',
    'Hay Riad, Rabat-Salé-Kénitra, Morocco',
    'Riad, Rabat, Morocco',
  ],
  'hay-nahda': [
    'Hay Ennahda, Rabat, Morocco',
    'حي النهضة، الرباط، المغرب',
    'Ennahda, Rabat, Morocco',
    'Hay Nahda 1, Rabat, Morocco',
  ],
  'bouregreg-vallee': [
    'Bouregreg, Rabat-Salé-Kénitra, Morocco',
    'Oued Bouregreg, Rabat, Morocco',
    'أبي رقراق، الرباط، المغرب',
    'Marina Bouregreg, Salé, Morocco',
  ],
};

function simplify(ring, maxPts = 85) {
  if (!Array.isArray(ring) || ring.length <= maxPts) return ring;
  const step = ring.length / maxPts;
  const out = [];
  for (let i = 0; i < maxPts; i++) {
    const pt = ring[Math.floor(i * step)];
    out.push([+pt[0].toFixed(5), +pt[1].toFixed(5)]);
  }
  out.push(out[0]);
  return out;
}

async function fetchNominatimPoly(q) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&polygon_geojson=1&limit=5&q=${encodeURIComponent(q)}`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'ARCHITOOL-Atlas/1.0 (educational architecture archive)',
      'Accept': 'application/json',
    },
  });
  if (!res.ok) return null;
  const rows = await res.json();
  // Prefer actual Polygon/MultiPolygon results (skip point-only results!)
  for (const r of rows) {
    const g = r?.geojson;
    if (g?.type === 'Polygon' && g.coordinates?.[0]?.length >= 4) {
      return simplify(g.coordinates[0]);
    }
    if (g?.type === 'MultiPolygon') {
      let best = [];
      for (const p of g.coordinates ?? []) {
        if (p?.[0]?.length > best.length) best = p[0];
      }
      if (best.length >= 4) return simplify(best);
    }
  }
  return null;
}

async function run() {
  let added = 0;
  for (const [id, queries] of Object.entries(RETRIES)) {
    if (existing[id]?.length >= 4) continue;
    let found = null;
    for (const q of queries) {
      try {
        found = await fetchNominatimPoly(q);
      } catch { /* ignore */ }
      if (found) break;
      await new Promise((r) => setTimeout(r, 1100));
    }
    if (found) {
      existing[id] = found;
      added++;
      console.log(`OK ${id} (${found.length} pts)`);
      fs.writeFileSync(OUT, JSON.stringify(existing));
    } else {
      console.log(`MISS ${id}`);
    }
    await new Promise((r) => setTimeout(r, 1100));
  }
  console.log(`PATCH DONE: +${added} new | Total=${Object.keys(existing).length}/58`);
}

run();
