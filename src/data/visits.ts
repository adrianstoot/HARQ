import type { V5WalkableCity, V5OfflinedLandmark } from './v5Data';
import { V5_WALKABLE_CITIES, V5_ANCIENT_MODERN_PAIRS } from './v5Data';

type Extra = {
  id: string; title: string; lat: number; lng: number; year: number; past?: boolean;
  author: string; license: string; bytes: number; note: string; description: string;
  model?: { tris: number; original: number }; work?: string; pair?: string;
};
const lisbon = { author: 'drcollect · © OpenStreetMap contributors', license: 'MIT · ODbL', year: 2026 };
const protocol = { author: 'Protocol314', license: 'MIT', past: true };
export const extraSites: Extra[] = [
  { ...protocol, id: 'library', title: 'Alexandria · Library', lat:31.2001, lng:29.9187, year:-250, pair:'alexandria-250', bytes:437467,
    note:'Biblioteca ptolemaica. Interpretación de su arquitectura y entorno, con ubicación aproximada.',
    description:'A speculative Ptolemaic library and its urban setting. Approximate location.' },
  { ...protocol, id:'gardens', title:'Hanging Gardens of Babylon', lat:32.5425,lng:44.4211,year:-575, work:'jardines-babilonia',pair:'babylon-575',bytes:510783,
    note:'Jardines Colgantes. Recreación hipotética de las terrazas, galerías y riego. El emplazamiento se desconoce.',
    description:'An interpretation of the garden terraces, galleries and irrigation. The original site is unknown.' },
  { id:'penn',title:'New York · Penn Station',lat:40.7503,lng:-73.9931,year:1910,past:true,author:'Peter Marreck & contributors · Lovis Odin',license:'MIT',bytes:2049203,
    note:'Reconstrucción de la estación original de 1910. La entrada, la gran sala de espera y el andén permiten leer la sección del edificio.',
    description:'Explore the original 1910 station from the entrance through the waiting room and down to platform level.' },
  { id:'tenochtitlan',title:'Tenochtitlan · 1519',lat:19.435,lng:-99.132,year:1519,past:true,author:'nim442',license:'MIT · CC0',bytes:1056952,
    note:'Reconstrucción artística del recinto sagrado. El marcador indica la zona del Templo Mayor.',
    description:'An artistic study of the sacred precinct, located near the Templo Mayor.' },
  { id:'bangor',title:'Bangor · High Street',lat:53.22733,lng:-4.12489,year:1908,past:true,author:'Christian Graham · Bangor 1908',license:'CC BY 4.0 · OGL 3.0',bytes:14692524,model:{tris:2527046,original:114538984},
    note:'Reconstrucción de High Street hacia 1908. Referencia en el reloj de la calle. Relieve LiDAR del Gobierno de Gales.',
    description:'High Street around 1908, located at the clock tower. Welsh Government LiDAR terrain.' },
  { ...lisbon,id:'jeronimos',title:'Lisboa · Mosteiro dos Jerónimos',lat:38.69778,lng:-9.20611,bytes:341728,model:{tris:69425,original:7501464},
    note:'Conjunto del monasterio. Se distinguen la iglesia, el claustro y el ala oeste.',
    description:'The monastery complex with its church, cloister and west wing.' },
  { ...lisbon,id:'belem',title:'Lisboa · Torre de Belém',lat:38.69167,lng:-9.21611,bytes:302740,model:{tris:45996,original:4977552},
    note:'La torre y el baluarte vistos desde el Tajo. Geometría generada a partir del modelo de Lisboa.',
    description:'The tower and bastion facing the Tagus. Geometry extracted from the Lisbon model.' },
  { ...lisbon,id:'comercio',title:'Lisboa · Praça do Comércio',lat:38.7075,lng:-9.13639,bytes:619108,model:{tris:167114,original:18059000},
    note:'Estudio de los frentes porticados, los dos torreones, el arco de la Rua Augusta y la estatua ecuestre.',
    description:'Study of the arcades, corner towers, Rua Augusta Arch and equestrian statue.' },
  { id:'kamakura',title:'Kamakura · Kamakurakōkōmae',lat:35.3066111,lng:139.5020833,year:2026,
    author:'freeman5860 · Poly Haven · Noto Sans JP',license:'Apache 2.0 · MIT · CC0 · OFL 1.1',bytes:8742502,
    note:'Baja por la cuesta hacia el paso a nivel del Enoden y sigue la costa hasta la playa. El trazado y el paso del tren son interpretativos.',
    description:'Walk down to the Enoden crossing and follow the coast to the beach. The layout and train movements are interpretive.' },
  { id:'longfu',title:'Beijing · Longfu',lat:39.92454,lng:116.40765,year:1452,past:true,author:'Flowith · Celestial Caisson',license:'MIT',bytes:21195,
    note:'Artesonado de Longfu. Interpretación de seis niveles en once bandas, sin carta celeste. Ubicación aproximada del antiguo recinto.',
    description:'Longfu ceiling. Six tiers interpreted as eleven bands, without the star chart. Approximate location of the former temple.' },
  { id:'valparaiso',title:'Valparaíso · Cerro Alegre',lat:-33.04392,lng:-71.62644,year:2026,author:'ammosu · Cota Cero · © OpenStreetMap contributors',license:'MIT · ODbL',bytes:1177103,
    note:'Recorre las escaleras del cerro y el ascensor Reina Victoria. Seis paradas entre el puerto y las casas. Murales y edificios de relleno interpretativos.',
    description:'Explore the steps and Reina Victoria funicular. Six stops between the port and hillside homes. Murals and infill buildings are interpretive.' },
  { id:'nara',title:'Nara · Nandaimon',lat:34.68579,lng:135.8398,year:2026,author:'Tōdai-ji Nandaimon digital model contributors',license:'CC BY-SA 4.0',bytes:4652376,model:{tris:941832,original:20368576},
    note:'Gran puerta sur del Tōdai-ji. Observa los pilares, las ménsulas y las dos cubiertas. HARQ agrupó piezas y comprimió las mallas y texturas.',
    description:'Great South Gate of Tōdai-ji. Inspect the pillars, brackets and double roof. HARQ grouped parts and compressed geometry and textures.' },
  { id:'taipei',title:'Taipei 101',lat:25.0339,lng:121.5645,year:2026,work:'taipei-101',author:'ammosu · taipei101-fireworks',license:'MIT',bytes:1255840,model:{tris:661584,original:11742120},
    note:'Estudio exterior de la torre de 508 m. Examina el basamento, los ocho cuerpos escalonados y la aguja. Anchos y ornamentos aproximados.',
    description:'Study the base, eight stacked modules and spire of the 508 m tower. Exterior only. Widths and ornaments are approximate.' },
  { id:'prambanan',title:'Prambanan',lat:-7.752,lng:110.4915,year:2026,work:'prambanan',author:'zakusworo · 0xNihilist · © OpenStreetMap contributors',license:'MIT · ODbL',bytes:152764,model:{tris:37336,original:0},
    note:'Ocho templos del patio central. Proporciones aproximadas sin relieves ni estatuas.',
    description:'Eight central courtyard temples. Approximate proportions, without reliefs or statuary.' },
  { id:'tiantan',title:'Beijing · Tiantan',lat:39.8822511,lng:116.4066228,year:2026,work:'templo-del-cielo',author:'kelaocai · Building the Temple of Heaven',license:'CC BY 4.0',bytes:4483524,model:{tris:499713,original:28557376},
    note:'Versión detallada del conjunto del Templo del Cielo. Se conservan las instancias del modelo Lite original.',
    description:'Detailed Temple of Heaven complex. The original Lite model’s instancing is preserved.' },
];
const named: Record<string,string> = {longfu:'Pekín · Longfu',library:'Alejandría · Biblioteca',gardens:'Babilonia · Jardines Colgantes',penn:'Nueva York · Penn Station',tiantan:'Pekín · Templo del Cielo'};
// Present-day GLBs used for the instrument bench. Share the list with the city index.
export const studySites = ['nara','tiantan','prambanan','belem','jeronimos','comercio','taipei']
  .flatMap(id=>extraSites.filter(site=>site.id===id && site.model && !site.past));

export const extraVisits: V5WalkableCity[] = extraSites.map(s => ({
  id:s.id,name:{es:named[s.id] ?? s.title,en:s.title},lat:s.lat,lng:s.lng,year:s.year,
  eraLabel:s.past ? {es:s.year<0 ? -s.year+' a. C.' : String(s.year),en:s.year<0 ? -s.year+' BCE' : String(s.year)} : {es:'Actual',en:'Today'},
  author:s.author,license:s.license,licenseStatus:'verified',epistemicStatus: s.author==='Protocol314'||['tenochtitlan','longfu'].includes(s.id)?'especulativo':'reconstruido',
  bundleUrl:'assets/v6/'+s.id+(s.model ? '/model.glb':'/index.html'),bytes:s.bytes,bundleMB:s.bytes/1048576,
  qualityTier:s.bytes>5000000?'alta':'ligera',ready:true,zoomTrigger:15,streetZoom:16.5,pitch:52,bearing:0,
  controls:s.id==='kamakura' ? {es:'WASD · Arrastra para mirar · Paradas 1–4 · M para sonido',en:'WASD · Drag to look · Stops 1–4 · M for sound'} : s.model ? {es:'Arrastra para orbitar · Rueda para acercar',en:'Drag to orbit · Scroll to zoom'} : {es:'Usa los controles de la escena',en:'Use the controls inside the scene'},
  honestNote:{es:s.note,en:s.description}
}));
export const visits = [...V5_WALKABLE_CITIES,...extraVisits];
export const historic = (id:string) => id==='alexandria' || id==='kowloon-1989' || !!extraSites.find(s=>s.id===id)?.past;
export const modernVisits = visits.filter(c=>c.ready&&!historic(c.id));
export const pastVisits = visits.filter(c=>c.ready&&historic(c.id));
export const pairFor = (id:string) => V5_ANCIENT_MODERN_PAIRS.find(p=>p.walkableCityId===id || p.id===extraSites.find(s=>s.id===id)?.pair);
export const visitById = (id?:string) => visits.find(c=>c.id===id && c.ready);
export function visitModel(city:V5WalkableCity, es:boolean):V5OfflinedLandmark|undefined {
  const site=extraSites.find(s=>s.id===city.id);
  if(!site?.model) return;
  return {qid:site.id,name:es?city.name.es:city.name.en,lat:site.lat,lng:site.lng,heading:0,triangles:site.model.tris,license:site.license,
    rightsStatus:'licensed',rightsBuilt:null,rightsNote:'',authors:[site.author],sourcesCount:1,sourcesTitles:[],
    notes:es?site.note:site.description,origBytes:site.model.original||site.bytes,bytes:site.bytes,compressed:true,previewBytes:0,modelPath:city.bundleUrl!,previewPath:null,
    harqWorkId:null,harqWorkTitle:null,harqHas3D:false,conflictDistanceM:null,conflictReason:'none',qualityTier:city.qualityTier!};
}
