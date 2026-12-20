import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve('public/assets/gis/city-districts.json');
fs.mkdirSync(path.dirname(OUT), { recursive: true });

const QUERIES = {
  // VALENCIA (real barrios / districts / huerta)
  'vlc-la-seu': ['La Seu, Ciutat Vella, Valencia, Spain', 'La Seu, Valencia, Spain'],
  'vlc-horta-nord': ["Horta Nord, Valencia, Spain"],
  'vlc-horta-sud': ["Horta Sud, Valencia, Spain"],
  'vlc-el-carmen': ['El Carme, Valencia, Spain', 'El Carmen, Valencia, Spain'],
  'vlc-el-mercat': ['El Mercat, Ciutat Vella, Valencia, Spain'],
  'vlc-velluters': ['El Pilar, Ciutat Vella, Valencia, Spain', 'Velluters, Valencia, Spain'],
  'vlc-la-xerea': ['La Xerea, Ciutat Vella, Valencia, Spain'],
  'vlc-sant-francesc': ['Sant Francesc, Ciutat Vella, Valencia, Spain'],
  'vlc-ruzafa': ['Russafa, Valencia, Spain', 'Ruzafa, Valencia, Spain'],
  'vlc-cabanyal': ['El Cabanyal-El Canyamelar, Valencia, Spain', 'El Cabanyal, Valencia, Spain'],
  'vlc-grao-marina': ['El Grau, Valencia, Spain'],
  'vlc-benimaclet': ['Benimaclet, Valencia, Spain'],
  'vlc-patraix': ['Patraix, Valencia, Spain'],
  'vlc-pla-remei': ['El Pla del Remei, Valencia, Spain'],
  'vlc-extramurs': ['Extramurs, Valencia, Spain'],
  'vlc-turia': ['Jardí del Túria, Valencia, Spain', 'Jardín del Turia, Valencia, Spain'],
  'vlc-campanar': ['Campanar, Valencia, Spain'],
  'vlc-benicalap': ['Benicalap, Valencia, Spain'],
  'vlc-algiros-mestalla': ['El Pla del Real, Valencia, Spain', 'Algirós, Valencia, Spain'],
  'vlc-jesus': ['Jesús, Valencia, Spain'],
  'vlc-camins-grau': ['Camins al Grau, Valencia, Spain'],
  'vlc-quatre-carreres': ['Quatre Carreres, Valencia, Spain'],
  // BARCELONA
  'bcn-gotico': ['Barri Gòtic, Barcelona, Spain'],
  'bcn-born': ['Sant Pere, Santa Caterina i la Ribera, Barcelona, Spain'],
  'bcn-raval': ['El Raval, Barcelona, Spain'],
  'bcn-barceloneta': ['La Barceloneta, Barcelona, Spain'],
  'bcn-eixample-dreta': ['Dreta de l\'Eixample, Barcelona, Spain'],
  'bcn-eixample-esquerra': ['Antiga Esquerra de l\'Eixample, Barcelona, Spain'],
  'bcn-sagrada-familia': ['Sagrada Família, Barcelona, Spain'],
  'bcn-gracia': ['Vila de Gràcia, Barcelona, Spain'],
  'bcn-sarria-pedralbes': ['Sarrià-Sant Gervasi, Barcelona, Spain', 'Pedralbes, Barcelona, Spain'],
  'bcn-montjuic': ['Montjuïc, Barcelona, Spain'],
  'bcn-sant-andreu': ['Sant Andreu, Barcelona, Spain'],
  'bcn-vila-olimpica': ['La Vila Olímpica del Poblenou, Barcelona, Spain'],
  'bcn-poblenou-22a': ['El Poblenou, Barcelona, Spain'],
  // RABAT
  'chellah': ['Chellah, Rabat, Morocco'],
  'oudayas': ['Kasbah of the Udayas, Rabat, Morocco', 'Oudayas, Rabat, Morocco'],
  'hassan': ['Hassan, Rabat, Morocco'],
  'sale': ['Salé, Morocco'],
  'medina': ['Médina de Rabat, Rabat, Morocco', 'Medina, Rabat, Morocco'],
  'mellah': ['Mellah, Rabat, Morocco'],
  'touarga': ['Touarga, Rabat, Morocco'],
  'ville-nouvelle': ['Centre Ville, Rabat, Morocco', 'Hassan, Rabat, Morocco'],
  'locean': ["L'Océan, Rabat, Morocco"],
  'diour-jamaa': ['Diour Jamaa, Rabat, Morocco'],
  'les-orangers': ['Les Orangers, Rabat, Morocco'],
  'jardin-dessais': ["Jardin d'Essais, Rabat, Morocco"],
  'agdal': ['Agdal, Rabat, Morocco'],
  'akkari': ['Akkari, Rabat, Morocco'],
  'yacoub-el-mansour': ['Yacoub El Mansour, Rabat, Morocco'],
  'youssoufia': ['Youssoufia, Rabat, Morocco'],
  'takaddoum': ['Takaddoum, Rabat, Morocco'],
  'aviation-mabella': ['Mabella, Rabat, Morocco'],
  'souissi': ['Souissi, Rabat, Morocco'],
  'hay-riad': ['Hay Riad, Rabat, Morocco'],
  'hay-nahda': ['Hay Nahda, Rabat, Morocco'],
  'hay-el-fath': ['Hay El Fath, Rabat, Morocco'],
  'bouregreg-vallee': ['Bouregreg, Rabat, Morocco'],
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

const existing = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
const keys = Object.keys(QUERIES);
let okCount = 0;

for (const id of keys) {
  if (existing[id]?.length >= 4) { okCount++; continue; }
  let found = null;
  for (const q of QUERIES[id]) {
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&polygon_geojson=1&limit=1&q=${encodeURIComponent(q)}`;
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'ARCHITOOL-Atlas/1.0 (educational architecture archive)',
          'Accept': 'application/json',
        },
      });
      if (res.ok) {
        const rows = await res.json();
        const g = rows?.[0]?.geojson;
        if (g?.type === 'Polygon' && g.coordinates?.[0]?.length >= 4) {
          found = simplify(g.coordinates[0]);
          break;
        }
        if (g?.type === 'MultiPolygon') {
          let best = [];
          for (const p of g.coordinates ?? []) {
            if (p?.[0]?.length > best.length) best = p[0];
          }
          if (best.length >= 4) { found = simplify(best); break; }
        }
      }
    } catch { /* retry next fallback */ }
    await new Promise((r) => setTimeout(r, 1150));
  }
  if (found) {
    existing[id] = found;
    okCount++;
    console.log(`OK ${id} (${found.length} pts)`);
  } else {
    console.log(`MISS ${id}`);
  }
  await new Promise((r) => setTimeout(r, 1100));
}

fs.writeFileSync(OUT, JSON.stringify(existing));
console.log(`DONE: ${okCount}/${keys.length} saved -> ${OUT}`);
