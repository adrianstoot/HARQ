import { writeFileSync } from 'node:fs';

// Ultra-polite batched Wikipedia pageimages API fetcher: 2 HTTP calls total (zero rate limits!).
// Stores ONLY upload.wikimedia.org image URLs + attribution in src/data/grandHeritagePhotos.json.
const EN_TARGETS = [
  ['muro-adriano', "Hadrian's Wall"],
  ['termas-bath', 'Roman Baths (Bath)'],
  ['porta-nigra-treveris', 'Porta Nigra'],
  ['aula-palatina-treveris', 'Aula Palatina'],
  ['anfiteatro-nimes', 'Arena of Nîmes'],
  ['anfiteatro-arles', 'Arles Amphitheatre'],
  ['teatro-orange', 'Roman Theatre of Orange'],
  ['puente-alcantara', 'Alcántara Bridge'],
  ['anfiteatro-tarraco', 'Tarragona Amphitheatre'],
  ['anfiteatro-italica', 'Italica'],
  ['arena-verona', 'Verona Arena'],
  ['arena-pula', 'Pula Arena'],
  ['teatro-aspendos', 'Aspendos'],
  ['biblioteca-celso-efeso', 'Library of Celsus'],
  ['gerasa-jerash', 'Jerash'],
  ['acueducto-cesarea', 'Caesarea Maritima'],

  ['tesoro-atreo-micenas', 'Treasury of Atreus'],
  ['puerta-leones-micenas', 'Lion Gate'],
  ['santuario-delfos-apolo', 'Temple of Apollo (Delphi)'],
  ['templo-hefesto-atenas', 'Temple of Hephaestus'],
  ['odeon-herodes-atico', 'Odeon of Herodes Atticus'],
  ['templo-poseidon-sunion', 'Temple of Poseidon, Sounion'],
  ['templos-paestum-hera', 'Paestum'],
  ['templo-concordia-agrigento', 'Temple of Concordia, Agrigento'],
  ['templo-segesta', 'Segesta'],
  ['altar-pergamo-acropolis', 'Pergamon'],
  ['teatro-siracusa', 'Greek Theatre of Syracuse'],
  ['santuario-delos', 'Delos'],

  ['arco-orange', 'Triumphal Arch of Orange'],
  ['arco-benevento', 'Arch of Trajan (Benevento)'],
  ['arco-ancona', 'Arch of Trajan (Ancona)'],
  ['arco-bara', 'Arc de Berà'],
  ['arco-adriano-atenas', 'Arch of Hadrian (Athens)'],
  ['arco-triunfo-paris', 'Arc de Triomphe'],
  ['puerta-brandeburgo', 'Brandenburg Gate'],
  ['puerta-india-delhi', 'India Gate'],
  ['gateway-of-india', 'Gateway of India'],

  ['palacio-topkapi', 'Topkapı Palace'],
  ['palacio-dolmabahce', 'Dolmabahçe Palace'],
  ['torre-londres', 'Tower of London'],
  ['castillo-windsor', 'Windsor Castle'],
  ['castillo-edimburgo', 'Edinburgh Castle'],
  ['palacio-buckingham', 'Buckingham Palace'],
  ['castillo-chenonceau', 'Château de Chenonceau'],
  ['palacio-fontainebleau', 'Palace of Fontainebleau'],
  ['ciudadela-carcassonne', 'Cité de Carcassonne'],
  ['castillo-malbork', 'Malbork Castle'],
  ['palacio-pena-sintra', 'Pena Palace'],
  ['alcazar-segovia', 'Alcázar of Segovia'],
  ['palacio-real-caserta', 'Royal Palace of Caserta'],
  ['fuerte-amber-jaipur', 'Amber Fort'],
  ['palacio-peterhof', 'Peterhof Palace'],
  ['palacio-ducal-venecia', "Doge's Palace"],
];

const ES_TARGETS = [
  ['arco-medinaceli', 'Arco de Medinaceli'],
];

const UA = 'HARQ-ArchitectureAtlas/1.0 (https://adrianstoot.github.io/HARQ/)';

async function queryBatch(lang, pairs) {
  const results = {};
  const chunkSize = 25;
  for (let i = 0; i < pairs.length; i += chunkSize) {
    const chunk = pairs.slice(i, i + chunkSize);
    const titles = chunk.map(([, t]) => t).join('|');
    const url = `https://${lang}.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=1280&pilimit=50&titles=${encodeURIComponent(titles)}`;
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (!res.ok) {
      console.error(`HTTP ${res.status} on ${lang} chunk ${i}`);
      continue;
    }
    const j = await res.json();
    const normMap = new Map();
    for (const n of j.query?.normalized ?? []) normMap.set(n.from, n.to);
    const redirMap = new Map();
    for (const r of j.query?.redirects ?? []) redirMap.set(r.from, r.to);
    const pageByTitle = new Map();
    for (const p of Object.values(j.query?.pages ?? {})) {
      if (p.title) pageByTitle.set(p.title, p);
    }

    for (const [id, origTitle] of chunk) {
      let key = normMap.get(origTitle) ?? origTitle;
      key = redirMap.get(key) ?? key;
      const page = pageByTitle.get(key);
      const raw = (page?.thumbnail?.source || '').split('?')[0];
      if (raw && /(upload|thumb)\.wikimedia\.org/i.test(raw)) {
        results[id] = {
          image: raw,
          author: 'Wikimedia Commons',
          license: 'CC / PD (ver página de archivo)',
          title: origTitle,
        };
        console.log(`OK   ${id}`);
      } else {
        console.log(`MISS ${id} (${key})`);
      }
    }
    await new Promise((r) => setTimeout(r, 800));
  }
  return results;
}

const out = {
  ...(await queryBatch('en', EN_TARGETS)),
  ...(await queryBatch('es', ES_TARGETS)),
};

writeFileSync('src/data/grandHeritagePhotos.json', JSON.stringify(out, null, 2) + '\n', 'utf8');
console.log(`TOTAL OK: ${Object.keys(out).length}/${EN_TARGETS.length + ES_TARGETS.length}`);
