import type { WorkItem } from '@/types/harq';
import type { WorldEraSnapshotId } from '@/data/worldChronology';

export interface ChingEnrichment {
  cutId: string;
  cutLabel: string;
  snapshotId: WorldEraSnapshotId;
  structuralSystem: string;
  footprintTypology: string;
  climateStrategy: string;
  proportionRule: string;
  plateId: string;
}

/**
 * Structured architectural parameters distilled from Ching, Jarzombek & Prakash (Vol. I & II)
 * for direct enrichment of every ARCHITOOL work record and future AI reasoning.
 */
const CUT_META: Record<string, Omit<ChingEnrichment, 'cutId'>> = {
  primitivas: {
    cutLabel: 'Culturas primitivas',
    snapshotId: 'y-400',
    structuralSystem: 'Muro continuo de adobe / entramado vegetal',
    footprintTypology: 'Células aglomeradas con acceso por cubierta',
    climateStrategy: 'Inercia térmica de tierra y abrigo eólico mutuo',
    proportionRule: 'Célula doméstica ~20–30 m² adosada sin calles',
    plateId: 'mass',
  },
  '2500-ac': {
    cutLabel: '2500 a. C.',
    snapshotId: 'y-400',
    structuralSystem: 'Estereotomía masiva / relleno en talud antisísmico',
    footprintTypology: 'Pirámide escalonada / retícula urbana ortogonal',
    climateStrategy: 'Orientación solar axial y ventilación por patios',
    proportionRule: 'Módulo de ladrillo 1:2:4 · ángulo de reposo ~51°',
    plateId: 'mass',
  },
  '1500-ac': {
    cutLabel: '1500 a. C.',
    snapshotId: 'y-400',
    structuralSystem: 'Sala hipóstila dintelada / entramado madera-piedra',
    footprintTypology: 'Secuencia axial pórtico → patio → santuario',
    climateStrategy: 'Pozos de luz cenital y clarestorio graduado',
    proportionRule: 'Altura central > lateral para entrada de luz rasante',
    plateId: 'hypostyle',
  },
  '800-ac': {
    cutLabel: '800 a. C.',
    snapshotId: 'y-400',
    structuralSystem: 'Basamento tripartito / murallas ceremoniales',
    footprintTypology: 'Planta ceremonial en «U» cardinal',
    climateStrategy: 'Microclima de patio hundido y sombra perimetral',
    proportionRule: 'Jerarquía tripartita base–patio–cámara ritual',
    plateId: 'courtyard-axis',
  },
  '400-ac': {
    cutLabel: '400 a. C.',
    snapshotId: 'y-400',
    structuralSystem: 'Sistema dintelado pétreo (post-and-lintel)',
    footprintTypology: 'Templo períptero octástilo / ágora',
    climateStrategy: 'Peristilo profundo como galería sombreada',
    proportionRule: 'Corrección óptica: estilóbato convexo + éntasis',
    plateId: 'trabeated',
  },
  '0': {
    cutLabel: 'Año 0',
    snapshotId: 'y117',
    structuralSystem: 'Arco de medio punto y bóveda radial anular',
    footprintTypology: 'Foro axial / anfiteatro elíptico / stūpa',
    climateStrategy: 'Galerías ventiladas y toldos textiles (velarium)',
    proportionRule: 'Órdenes superpuestos: Toscano → Jónico → Corintio',
    plateId: 'roman-arcade',
  },
  '200': {
    cutLabel: '200 d. C.',
    snapshotId: 'y117',
    structuralSystem: 'Opus caementicium · cúpula monolítica / talud-tablero',
    footprintTypology: 'Rotonda Ø=H / eje urbano cardinal',
    climateStrategy: 'Óculo cenital y gradación térmica/densa de áridos',
    proportionRule: 'Esfera inscrita (Ø 43,3 m = H 43,3 m)',
    plateId: 'pantheon-dome',
  },
  '400': {
    cutLabel: '400 d. C.',
    snapshotId: 'y117',
    structuralSystem: 'Basílica de cerchas de madera sobre columnata',
    footprintTypology: 'Cruz latina / tres o cinco naves + ábside',
    climateStrategy: 'Claristorio alto que baña la nave central sin deslumbrar',
    proportionRule: 'Relación altura/ancho de nave ≈ 1:1 a 1,5:1',
    plateId: 'basilica-truss',
  },
  '600': {
    cutLabel: '600 d. C.',
    snapshotId: 'y1200',
    structuralSystem: 'Cúpula sobre pechinas y semicúpulas escalonadas',
    footprintTypology: 'Planta centralizada con exedras axiales',
    climateStrategy: 'Corona de 40 ventanas perimetrales para luz difusa',
    proportionRule: 'Transición geométrica cuadrado → círculo vía pechinas',
    plateId: 'pendentive',
  },
  '800': {
    cutLabel: '800 d. C.',
    snapshotId: 'y1200',
    structuralSystem: 'Arcos dobles superpuestos de piedra y ladrillo',
    footprintTypology: 'Sala hipóstila + patio de abluciones (sahn)',
    climateStrategy: 'Sombra modular infinita y ventilación cruzada de patio',
    proportionRule: 'Arco de herradura inferior actuando como entibo',
    plateId: 'cordoba-arches',
  },
  '1000': {
    cutLabel: '1000 d. C.',
    snapshotId: 'y1200',
    structuralSystem: 'Falsa bóveda sikhara / muqarnas / tierra compactada',
    footprintTypology: 'Mandala Vastu / madraza cuatro iwanes',
    climateStrategy: 'Patios sombreados, celosías y drenajes en arena',
    proportionRule: 'Geometría fractal escalonada en torno al eje vertical',
    plateId: 'vastu-sikhara',
  },
  '1200': {
    cutLabel: '1200 d. C.',
    snapshotId: 'y1200',
    structuralSystem: 'Crucería con arbotantes / ensambles dou-gong',
    footprintTypology: 'Planta de tramos ojivales / pabellón en madera',
    climateStrategy: 'Vidrieras cenitales / aleros profundos monzónicos',
    proportionRule: 'Concentración de empujes y módulo Cai-Fen',
    plateId: 'gothic-buttress',
  },
  '1400': {
    cutLabel: '1400',
    snapshotId: 'y1550',
    structuralSystem: 'Cúpula de doble cáscara autoportante / adobe trapezoidal',
    footprintTypology: 'Planta central / eje imperial / ciudadela amurallada',
    climateStrategy: 'Cámara de aire entre cáscaras / celosía de adobe',
    proportionRule: 'Espina de pez y perspectiva geométrica central',
    plateId: 'brunelleschi-dome',
  },
  '1600': {
    cutLabel: '1600',
    snapshotId: 'y1550',
    structuralSystem: 'Geometría elíptica, orden gigante y muros ondulantes',
    footprintTypology: 'Óvalos de dos focos y plazas abrazadoras',
    climateStrategy: 'Luz lateral oblicua modelando volumen y profundidad',
    proportionRule: 'Trazado mediante dos triángulos equiláteros tangentes',
    plateId: 'baroque-oval',
  },
  '1700': {
    cutLabel: '1700',
    snapshotId: 'y1750',
    structuralSystem: 'Sillería racional neoclásica e hierro inicial',
    footprintTypology: 'Pabellones simétricos autónomos y cúpula tambor',
    climateStrategy: 'Ventilación transversal por galerías y patios',
    proportionRule: 'Claridad funcional y proporciones clásicas depuradas',
    plateId: 'baroque-oval',
  },
  '1800': {
    cutLabel: '1800',
    snapshotId: 'y1900',
    structuralSystem: 'Cerchas de hierro/acero roblonado y vidrio modular',
    footprintTypology: 'Naves diáfanas y primeros rascacielos de esqueleto',
    climateStrategy: 'Iluminación cenital continua y ventilación de lucernario',
    proportionRule: 'Módulo industrial prefabricado de montaje en seco',
    plateId: 'iron-truss',
  },
  '1900': {
    cutLabel: '1900',
    snapshotId: 'y1900',
    structuralSystem: 'Esqueleto independiente de hormigón/acero (Dom-Ino)',
    footprintTypology: 'Planta libre sobre pilotis y ventana corrida',
    climateStrategy: 'Transparencia selectiva y terrazas-jardín en cubierta',
    proportionRule: 'Cinco puntos y trazados reguladores 1:1,618',
    plateId: 'modern-frame',
  },
  '1950': {
    cutLabel: '1950 – Hoy',
    snapshotId: 'y1950',
    structuralSystem: 'Béton brut, cáscaras laminares, titanio y CLT/BIM',
    footprintTypology: 'Megaestructura climática y geometría fluida libre',
    climateStrategy: 'Parasoles ventilados, brise-soleil y cálculo bioclimático',
    proportionRule: 'Modulor antropométrico y optimización paramétrica',
    plateId: 'modern-frame',
  },
};

export const CUT_TO_SNAPSHOT: Record<string, WorldEraSnapshotId> = Object.fromEntries(
  Object.entries(CUT_META).map(([k, v]) => [k, v.snapshotId]),
);

export function getChingCutIdForYear(yearSort: number): string {
  if (yearSort < -4000) return 'primitivas';
  if (yearSort < -2000) return '2500-ac';
  if (yearSort < -1100) return '1500-ac';
  if (yearSort < -550) return '800-ac';
  if (yearSort < -180) return '400-ac';
  if (yearSort < 100) return '0';
  if (yearSort < 320) return '200';
  if (yearSort < 520) return '400';
  if (yearSort < 720) return '600';
  if (yearSort < 920) return '800';
  if (yearSort < 1140) return '1000';
  if (yearSort < 1340) return '1200';
  if (yearSort < 1540) return '1400';
  if (yearSort < 1680) return '1600';
  if (yearSort < 1790) return '1700';
  if (yearSort < 1895) return '1800';
  if (yearSort < 1945) return '1900';
  return '1950';
}

export function getChingEnrichmentForWork(work: Pick<WorkItem, 'yearSort'>): ChingEnrichment {
  const cutId = getChingCutIdForYear(work.yearSort);
  const meta = CUT_META[cutId] ?? CUT_META['200'];
  return { cutId, ...meta };
}
