/* ============================================================================
 * HARQ · HORMIGÓN Y ACERO · BASE CIENTÍFICA Y NORMATIVA
 * Fuentes procesadas: Código Estructural (RD 470/2021), CTE Parte I, LOE,
 * Materiales de Construcción II/III (ETSIE UPV), Construcción III y V (ETSA/ETSIE UPV),
 * Calidad en la Edificación y Ficha Técnica Sika ViscoCrete-3425.
 * ============================================================================ */

export type ConcreteLabMode = 'etsie' | 'interactive' | 'manufacturing' | 'details' | 'calculo' | 'calidad' | 'compendium';

export interface InteractiveLabStepSpec {
  step: number;
  stationId: 'cement' | 'sand' | 'gravel' | 'water' | 'mixer' | 'pour' | 'vibrate' | 'result';
  machineLabel: string;
  actionVerb: string;
  instruction: string;
  technicalTip: string;
  normRef: string;
  camera: { pos: [number, number, number]; target: [number, number, number] };
}

export const INTERACTIVE_LAB_STEPS: InteractiveLabStepSpec[] = [
  {
    step: 1,
    stationId: 'cement',
    machineLabel: 'Palé de Cemento CEM II/A-L 42,5 R + Báscula',
    actionVerb: 'Pesar y verter Cemento',
    instruction: 'Haz clic en los sacos de cemento (izquierda) para pesar el conglomerante y verterlo en el bombo de la amasadora.',
    technicalTip: 'El cemento reacciona con el agua formando gel C-S-H y portlandita; la precisión de pesaje UNE-EN 206 es ±1 %.',
    normRef: 'UNE-EN 197-1 · CE Art. 28',
    camera: { pos: [-1.4, 3.3, 5.2], target: [-1.6, 1.0, 0.7] },
  },
  {
    step: 2,
    stationId: 'sand',
    machineLabel: 'Tolva de Arena Silícea (0/4 mm)',
    actionVerb: 'Añadir Árido Fino (Arena)',
    instruction: 'Haz clic en la tolva amarilla de arena (fondo izquierda) para dosificar la fracción fina 0/4 mm.',
    technicalTip: 'La arena aporta compacidad al mortero y envuelve al árido grueso reduciendo huecos capilares (curva de Bolomey).',
    normRef: 'UNE-EN 12620 · CE Art. 30',
    camera: { pos: [-1.8, 3.6, 4.4], target: [-1.5, 1.3, -0.7] },
  },
  {
    step: 3,
    stationId: 'gravel',
    machineLabel: 'Tolva Doble de Grava Caliza (4/12 y 12/20 mm)',
    actionVerb: 'Añadir Árido Grueso (Grava)',
    instruction: 'Haz clic en la tolva de grava triturada (fondo centro) para incorporar el esqueleto pétreo al tambor.',
    technicalTip: 'El árido machaqueo angular mejora la adherencia en la zona de transición interfacial (ITZ) y la resistencia a flexotracción.',
    normRef: 'UNE-EN 12620 · D_max ≤ 20 mm',
    camera: { pos: [0.4, 3.7, 4.5], target: [-0.5, 1.4, -1.0] },
  },
  {
    step: 4,
    stationId: 'water',
    machineLabel: 'Probeta de Agua + Sika ViscoCrete-3425',
    actionVerb: 'Dosificar Agua + Superplastificante',
    instruction: 'Haz clic en la mesa de dosificación líquida (fondo derecha) para añadir agua y aditivo policarboxilato.',
    technicalTip: 'El superplastificante dispersa los flóculos de cemento por repulsión estérica, reduciendo agua hasta un 20 % sin perder fluidez.',
    normRef: 'UNE-EN 934-2 · Ley de Abrams a/c',
    camera: { pos: [2.2, 3.3, 4.0], target: [0.7, 1.3, -0.9] },
  },
  {
    step: 5,
    stationId: 'mixer',
    machineLabel: 'Amasadora Planetaria Industrial',
    actionVerb: 'Arrancar Amasado (90 s)',
    instruction: 'Haz clic en la hormigonera roja central para iniciar el amasado mecánico hasta homogeneizar la pasta.',
    technicalTip: 'Amasado mínimo de 90 s (CE Art. 52.3): evita sobre-amasado prolongado que aumenta la evaporación y pérdida de consistencia.',
    normRef: 'RD 470/2021 Art. 52.3',
    camera: { pos: [1.8, 2.9, 4.3], target: [-0.1, 1.25, 0.1] },
  },
  {
    step: 6,
    stationId: 'pour',
    machineLabel: 'Mesa de Moldeo Ø150×300 mm + Cono de Abrams',
    actionVerb: 'Volcar y Verter Hormigón Fresco',
    instruction: 'Haz clic en la mesa de moldeo (derecha) para inclinar el bombo y rellenar el molde cilíndrico y el Cono de Abrams.',
    technicalTip: 'El llenado del Cono de Abrams se ejecuta en 3 tongadas de igual volumen, picando 25 golpes cada una con barra Ø16 mm.',
    normRef: 'UNE-EN 12350-2 · UNE-EN 12390-2',
    camera: { pos: [3.2, 2.8, 4.2], target: [1.2, 1.1, 0.4] },
  },
  {
    step: 7,
    stationId: 'vibrate',
    machineLabel: 'Aguja Vibradora de Inmersión (12.000 vpm)',
    actionVerb: 'Vibrar y Expulsar Aire Ocluido',
    instruction: 'Haz clic en la aguja vibradora amarilla (derecha fondo) para compactar la probeta y expulsar burbujas de aire.',
    technicalTip: 'Cada 1 % de aire atrapado reduce la resistencia a compresión en ~5 %. Retirar la aguja lentamente para no dejar oquedades.',
    normRef: 'CE Art. 52.5 · Compactación',
    camera: { pos: [4.2, 2.7, 3.2], target: [2.1, 1.1, 0.1] },
  },
  {
    step: 8,
    stationId: 'result',
    machineLabel: 'Desmoldeo, Slump Abrams y Probeta Lista',
    actionVerb: 'Levantar Cono y Desmoldar Probeta',
    instruction: 'Haz clic de nuevo en la mesa de ensayo para levantar el Cono de Abrams (medir asiento real) y abrir el molde partido.',
    technicalTip: 'Tras desmoldar a 24 h, las probetas curan en cámara húmeda (20 ± 2 °C, HR ≥ 95 %) hasta ensayo a rotura a 7 y 28 días.',
    normRef: 'UNE-EN 12390-2 · Curado 28d',
    camera: { pos: [3.9, 2.4, 3.4], target: [2.3, 1.15, 0.6] },
  },
];

export type ManufacturingStageId =
  | 'fab-dosificacion'
  | 'fab-amasado'
  | 'fab-transporte'
  | 'fab-vertido'
  | 'fab-vibrado'
  | 'fab-curado';

export type StructuralDetailId =
  | 'det-microestructura'
  | 'det-nudo-viga-pilar'
  | 'det-armaduras-solape'
  | 'det-forjado-reticular'
  | 'det-zapata-muro'
  | 'det-encepado-pilotes';

export type LabTestId = 'test-abrams' | 'test-compresion' | 'test-acero';

export interface TelemetryMetric {
  label: string;
  value: string;
  unit?: string;
  accent?: 'gold' | 'cyan' | 'emerald' | 'amber' | 'rose';
}

export interface ManufacturingStageSpec {
  id: ManufacturingStageId;
  step: number;
  code: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  normRef: string;
  eheEquiv: string;
  summary: string;
  technicalPoints: string[];
  criticalRule: string;
  metrics: TelemetryMetric[];
  camera: { pos: [number, number, number]; target: [number, number, number] };
}

export interface StructuralDetailSpec {
  id: StructuralDetailId;
  code: string;
  category: 'hormigon' | 'acero' | 'cimentacion';
  title: string;
  shortTitle: string;
  subtitle: string;
  normRef: string;
  summary: string;
  layers: { name: string; color: string; role: string }[];
  keySpecs: TelemetryMetric[];
  designFormula: string;
  executionTips: string[];
  camera: { pos: [number, number, number]; target: [number, number, number] };
}

export interface LabTestSpec {
  id: LabTestId;
  code: string;
  standard: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  objective: string;
  procedureSteps: string[];
  acceptanceRule: string;
  camera: { pos: [number, number, number]; target: [number, number, number] };
}

/* ─────────────────────────── 1. FABRICACIÓN 3D (6 ETAPAS) ─────────────────────────── */

export const MANUFACTURING_STAGES: ManufacturingStageSpec[] = [
  {
    id: 'fab-dosificacion',
    step: 1,
    code: 'FASE 01',
    title: 'Dosificación y Acopio en Central',
    shortTitle: 'Dosificación',
    subtitle: 'Pesaje gravimétrico de cemento, áridos calibrados, agua y aditivos',
    normRef: 'Código Estructural Art. 33 y Cap. 11 (Art. 51)',
    eheEquiv: 'EHE-08 Art. 68–71 · Tema 4 y 5',
    summary:
      'El hormigón estructural se formula por peso (nunca a volumen) ajustando la relación agua/cemento (a/c), la curva granulométrica de arena (0–4 mm) y grava (4–20/32 mm), la humedad real de los áridos y aditivos químicos reductores de agua.',
    technicalPoints: [
      'Cemento Portland (CEM I / CEM II) dosificado en báscula independiente: tolerancia ±1 % (CE Art. 51).',
      'Áridos acopiados por fracciones (0–4, 4–12, 12–20 mm) para evitar segregación y contaminación; tolerancia de pesaje ±2 %.',
      'Corrección obligatoria del agua de amasado descontando la humedad superficial de la arena (ej. 2–5 % en obra).',
      'Aditivos superplastificantes de base policarboxilato (ej. Sika ViscoCrete-3425, 0,4–1,5 % sobre peso de cemento) reducen agua hasta un 30 % manteniendo docilidad.',
    ],
    criticalRule: 'Contenido mínimo de cemento (260–350 kg/m³) y relación a/c máxima (0,45–0,65) impuestos por la clase de exposición ambiental X0–XM3.',
    metrics: [
      { label: 'Cemento típico', value: '325', unit: 'kg/m³', accent: 'gold' },
      { label: 'Relación a/c', value: '0,48', unit: 'masa', accent: 'cyan' },
      { label: 'Tolerancia báscula', value: '±1 / ±2', unit: '% cem/ár.', accent: 'emerald' },
      { label: 'Finos < 0,063 mm', value: '< 175', unit: 'kg/m³', accent: 'amber' },
    ],
    camera: { pos: [7.6, 5.2, 8.2], target: [0, 2.2, 0] },
  },
  {
    id: 'fab-amasado',
    step: 2,
    code: 'FASE 02',
    title: 'Amasado en Mezcladora Planetaria',
    shortTitle: 'Amasado',
    subtitle: 'Homogeneización físico-química de pasta cementicia y esqueleto granular',
    normRef: 'Código Estructural Art. 51.3 · UNE-EN 206',
    eheEquiv: 'EHE-08 Art. 71.3 · Tema 5',
    summary:
      'En la mezcladora de eje vertical con palas planetarias contrarrotantes se envuelve completamente cada grano de árido con pasta de cemento hidratada, logrando una masa homogénea sin grumos ni bolsas de agua.',
    technicalPoints: [
      'Orden óptimo de carga: primero 70 % del agua + árido grueso, después cemento + arena, y por último el 30 % restante de agua con el aditivo superplastificante.',
      'Tiempo mínimo de amasado: 60–90 segundos tras introducir todos los componentes (≥ 90 s si lleva adiciones o fibras).',
      'Comprobación de homogeneidad por ensayo comparativo de dos muestras de la misma amasada (diferencia de densidad, consistencia y resistencia dentro de tolerancias UNE).',
      'La energía de cizalladura rompe los flóculos de cemento y activa la dispersión electrostérica del aditivo policarboxilato.',
    ],
    criticalRule: 'Un sobre-amasado excesivo (> 5 min a alta velocidad) tritura finos, eleva la temperatura de la masa y provoca pérdida prematura de consistencia.',
    metrics: [
      { label: 'Tiempo amasado', value: '75–90', unit: 'seg', accent: 'gold' },
      { label: 'Vel. palas', value: '28', unit: 'rpm', accent: 'cyan' },
      { label: 'Temperatura masa', value: '18–24', unit: '°C', accent: 'emerald' },
      { label: 'Homogeneidad', value: '99,2', unit: '%', accent: 'amber' },
    ],
    camera: { pos: [5.4, 4.1, 5.8], target: [0, 1.5, 0] },
  },
  {
    id: 'fab-transporte',
    step: 3,
    code: 'FASE 03',
    title: 'Transporte en Camión Hormigonera',
    shortTitle: 'Transporte',
    subtitle: 'Agitación lenta en tránsito, trazabilidad por albarán y control térmico',
    normRef: 'Código Estructural Art. 51.4 y Anejo 4',
    eheEquiv: 'EHE-08 Art. 71.4 · Hoja de Suministro',
    summary:
      'El hormigón preparado viaja en cuba rotatoria con álabes helicoidales en régimen de agitación lenta (2–6 rpm) para evitar la segregación de la grava y el inicio del fraguado antes de su puesta en obra.',
    technicalPoints: [
      'Tiempo límite desde la adición del agua al cemento hasta el final de la descarga: máximo 90 minutos (salvo retardadores certificados).',
      'Temperatura del hormigón al suministro: entre 5 °C y 35 °C (40 °C en elementos no masivos con precauciones de curado).',
      'Albarán de suministro obligatorio (Anejo 4 CE): designación completa, cantidad m³, hora exacta de carga, tipo/dosificación de cemento, relación a/c y aditivos.',
      'Prohibición terminante de añadir agua en obra al camión: altera a/c, desploma la resistencia y multiplica la porosidad; solo se admite re-fluidificar con aditivo homologado.',
    ],
    criticalRule: 'Añadir solo +15 litros de agua por m³ en el camión aumenta la relación a/c en +0,05 y reduce la resistencia característica en ~4–5 MPa.',
    metrics: [
      { label: 'Tiempo máx.', value: '≤ 90', unit: 'min', accent: 'rose' },
      { label: 'Giro agitación', value: '2–6', unit: 'rpm', accent: 'cyan' },
      { label: 'Rango térmico', value: '5–35', unit: '°C', accent: 'emerald' },
      { label: 'Agua añadida obra', value: '0', unit: 'L (prohibido)', accent: 'amber' },
    ],
    camera: { pos: [7.4, 3.8, 7.0], target: [0, 1.4, 0] },
  },
  {
    id: 'fab-vertido',
    step: 4,
    code: 'FASE 04',
    title: 'Vertido y Puesta en Obra',
    shortTitle: 'Vertido',
    subtitle: 'Colocación por bomba o cubilote en tongadas horizontales sin segregación',
    normRef: 'Código Estructural Art. 52.2',
    eheEquiv: 'EHE-08 Art. 71.5 · L2 Encofrados',
    summary:
      'El vertido dentro de los encofrados limpios, estancos y humedecidos debe realizarse de forma continua, vertical y en capas horizontales (tongadas) para no desplazar las armaduras ni segregar el árido grueso.',
    technicalPoints: [
      'Altura máxima de caída libre: ≤ 1,50–2,00 m; en pilares altos o muros profundos se emplea manguera flexible (trompa) hasta el fondo.',
      'Espesor máximo de tongadas: 40–60 cm (menor que la longitud de la aguja vibrante) y hormigonado continuo antes de que frague la capa inferior.',
      'Separación libre entre barras ≥ max(20 mm; Ø; 1,25·D) y ventana central de vibrado ≥ 6 cm (1,5·Ø_vibrador) en nudos congestionados.',
      'Juntas de hormigonado previstas en zonas de mínimo esfuerzo cortante, rugosas, limpias de lechada y saturadas con superficie seca antes de reanudar.',
    ],
    criticalRule: 'Nunca desplazar el hormigón horizontalmente a lo largo del encofrado con el vibrador: separa la lechada del árido y deja coqueras.',
    metrics: [
      { label: 'Caída libre máx.', value: '≤ 2,0', unit: 'm', accent: 'rose' },
      { label: 'Espesor tongada', value: '40–50', unit: 'cm', accent: 'gold' },
      { label: 'Ventana vibrador', value: '≥ 60', unit: 'mm', accent: 'cyan' },
      { label: 'Tª ambiente mín.', value: '> 0 / 5', unit: '°C', accent: 'emerald' },
    ],
    camera: { pos: [6.2, 4.4, 6.4], target: [0, 1.9, 0] },
  },
  {
    id: 'fab-vibrado',
    step: 5,
    code: 'FASE 05',
    title: 'Compactación por Vibrado Interno',
    shortTitle: 'Vibrado',
    subtitle: 'Licuefacción tixotrópica y expulsión de aire ocluido mediante aguja de alta frecuencia',
    normRef: 'Código Estructural Art. 52.3',
    eheEquiv: 'EHE-08 Art. 71.5.2 · Tema 5',
    summary:
      'La aguja vibrante (9.000–12.000 ciclos/min) reduce momentáneamente el rozamiento interno entre áridos, licúa la masa fresca, envuelve completamente las corrugas del acero y expulsa las burbujas de aire atrapado.',
    technicalPoints: [
      'Inserción vertical y rápida penetrando ~10 cm en la tongada anterior para coser ambas capas y eliminar juntas frías.',
      'Tiempo óptimo por punto: 10–15 segundos hasta que cesa el burbujeo grueso y aparece una película brillante de lechada en superficie.',
      'Distancia entre inserciones ≈ 1,5 veces el radio de acción (35–50 cm) con solape sistemático en malla regular.',
      'Extracción lenta y vertical (≈ 5–8 cm/s) para que el hormigón cierre el hueco dejado por la aguja sin atrapar aire; evitar tocar el encofrado o las armaduras.',
    ],
    criticalRule: 'Un 1 % de aire ocluido no expulsado reduce la resistencia a compresión en un ~5 %; un 5 % de huecos puede mermarla casi un 30 %.',
    metrics: [
      { label: 'Frecuencia aguja', value: '12.000', unit: 'vpm', accent: 'cyan' },
      { label: 'Aire ocluido final', value: '< 2,0', unit: '%', accent: 'emerald' },
      { label: 'Tiempo/inserción', value: '10–15', unit: 'seg', accent: 'gold' },
      { label: 'Penetración capa inf.', value: '10', unit: 'cm', accent: 'amber' },
    ],
    camera: { pos: [5.4, 3.6, 5.6], target: [0, 1.5, 0] },
  },
  {
    id: 'fab-curado',
    step: 6,
    code: 'FASE 06',
    title: 'Hidratación C-S-H y Curado Técnico',
    shortTitle: 'Curado C-S-H',
    subtitle: 'Evolución microestructural, desarrollo de resistencia y control de retracción',
    normRef: 'Código Estructural Art. 52.5 y Anejo 19',
    eheEquiv: 'EHE-08 Art. 71.6 · Lec-03 y Lec-17',
    summary:
      'Los silicatos del clínker (C₃S y C₂S) reaccionan exotérmicamente con el agua formando gel de silicato cálcico hidratado (C-S-H), responsable de la resistencia mecánica, y portlandita Ca(OH)₂ que eleva el pH a ~13 protegiendo al acero.',
    technicalPoints: [
      'Mantener humedad y temperatura controlada desde el fin del acabado para impedir la evaporación prematura y fisuras por retracción plástica.',
      'Duración mínima de curado: 4–7 días en condiciones normales (más prolongado con cementos lentos, viento seco o ambiente agresivo).',
      'Evolución típica de resistencia CEM I/II 42,5 N: ~45 % a 3 días, ~72 % a 7 días y 100 % de referencia a 28 días (f_cm(t) = β_cc(t)·f_cm).',
      'Edad mínima de descimbrado y desencofrado (Lec-17): nunca < 3 días en elementos flectados y verificando la fracción de resistencia α frente a cargas de construcción.',
    ],
    criticalRule: 'Sin curado húmedo, la evaporación detiene la hidratación en la piel del hormigón (los 30–40 mm del recubrimiento), arruinando la durabilidad frente a carbonatación y cloruros.',
    metrics: [
      { label: 'Resistencia 7d / 28d', value: '72 / 100', unit: '% f_cm', accent: 'emerald' },
      { label: 'pH alcalino pasta', value: '12,8–13,2', unit: 'pasivación', accent: 'cyan' },
      { label: 'Curado mínimo', value: '4–7', unit: 'días', accent: 'gold' },
      { label: 'Gel resistente', value: 'C-S-H', unit: '50–60 % vol.', accent: 'amber' },
    ],
    camera: { pos: [5.8, 3.8, 6.2], target: [0, 1.5, 0] },
  },
];

/* ─────────────────────────── 2. DETALLES CONSTRUCTIVOS 3D (6 MODELOS) ─────────────────────────── */

export const STRUCTURAL_DETAILS: StructuralDetailSpec[] = [
  {
    id: 'det-microestructura',
    code: 'DET · 01',
    category: 'hormigon',
    title: 'Matriz Microestructural del Hormigón Armado',
    shortTitle: 'Microestructura',
    subtitle: 'Esqueleto granular, pasta C-S-H, zona ITZ y pasivación de la armadura',
    normRef: 'Código Estructural Cap. 8 y 9 · Lec-04 y Lec-07',
    summary:
      'El hormigón es un material compuesto multifásico: un ~70 % de volumen ocupado por áridos (grava + arena) unidos por un ~28 % de pasta cementicia hidratada (gel C-S-H + portlandita + poros capilares) y ~2 % de aire ocluido.',
    layers: [
      { name: 'Árido grueso (grava 4–20 mm)', color: '#6b7280', role: 'Aporta rigidez, estabilidad dimensional y reduce retracción (40–45 % vol.).' },
      { name: 'Mortero (arena + pasta C-S-H)', color: '#a8a29e', role: 'Rellena huecos intergranulares y transmite compresiones y cortante.' },
      { name: 'Zona de Transición Interfacial (ITZ)', color: '#38bdf8', role: 'Halo de 20–50 µm alrededor del árido; es el eslabón más poroso si a/c es alta.' },
      { name: 'Barra corrugada + halo pasivo pH 13', color: '#f59e0b', role: 'El acero absorbe tracciones; la alcalinidad Ca(OH)₂ forma película pasiva anticorrosión.' },
    ],
    keySpecs: [
      { label: 'Volumen áridos', value: '65–75', unit: '%', accent: 'gold' },
      { label: 'Densidad H.A.', value: '25', unit: 'kN/m³', accent: 'cyan' },
      { label: 'Módulo E_cm (HA-30)', value: '32.837', unit: 'MPa', accent: 'emerald' },
      { label: 'Retracción final ε_cs', value: '0,3–0,5', unit: '‰', accent: 'amber' },
    ],
    designFormula: 'f_cm = f_ck + 8 MPa  ·  f_ctm = 0,30 · f_ck^(2/3)  ·  E_cm = 22.000 · (f_cm / 10)^0,3',
    executionTips: [
      'Reducir a/c de 0,60 a 0,45 corta drásticamente la conectividad de poros capilares y multiplica la vida útil > 50–100 años.',
      'El recubrimiento nominal c_nom = c_min + Δc protege la barra frente a carbonatación (XC) y penetración de cloruros (XS/XD).',
    ],
    camera: { pos: [4.8, 3.6, 5.0], target: [0, 1.35, 0] },
  },
  {
    id: 'det-nudo-viga-pilar',
    code: 'DET · 02',
    category: 'hormigon',
    title: 'Nudo Extremo Viga–Pilar de Hormigón Armado',
    shortTitle: 'Nudo Viga–Pilar',
    subtitle: 'Anclaje con patilla vertical, estribos 4 ramas, confinamiento y ventana vibrador',
    normRef: 'Código Estructural Anejo 19 · Lec-10, Lec-12, Lec-15 y Ejerc-pórtico',
    summary:
      'Encuentro crítico donde concurren momentos negativos máximos, esfuerzo cortante elevado y congestión de ferralla. Basado en el dimensionamiento real del pórtico de Construcción III (viga 60×35 cm, pilar 50×35 cm).',
    layers: [
      { name: 'Armadura superior negativos + patilla', color: '#f43f5e', role: 'Absorbe tracción superior en apoyo; anclaje en prolongación vertical L₁ + πr/2 + L₂.' },
      { name: 'Armadura inferior pasante (compresión)', color: '#38bdf8', role: 'Al menos 1/2 de la armadura de vano llega al apoyo; anclaje mínimo l_red con patilla.' },
      { name: 'Estribos 4 ramas + confinamiento pilar', color: '#f59e0b', role: 'Absorben cortante V_Rd,s y confinan en los 50 cm de cabeza/base (≤ 9Ø_min; 18 cm).' },
      { name: 'Hormigón estructural HA-25 / HA-30', color: '#94a3b8', role: 'Bielas comprimidas V_Rd,max y recubrimiento mecánico c_mec (activa Rayos-X para ver ferralla).' },
    ],
    keySpecs: [
      { label: 'Radio doblado r', value: '2,5Ø / 4Ø', unit: '<20 / ≥20', accent: 'gold' },
      { label: 'Patilla recta mín.', value: '≥ 5Ø', unit: 'eje barra', accent: 'cyan' },
      { label: 'Ventana vibrado', value: '≥ 60', unit: 'mm', accent: 'emerald' },
      { label: 'Confinamiento pilar', value: '50', unit: 'cm cab/base', accent: 'rose' },
    ],
    designFormula: 'l_b,net = β · l_b · (U_s,nec / U_s,real) ≥ l_red  ·  V_Rd,s = (0,9·d / s_t) · A_st · f_yd',
    executionTips: [
      'En nudos extremos, el anclaje de negativos comienza a h/3 desde la cara exterior del pilar cuando existen tracciones en el soporte.',
      'Mantener siempre la ventana libre central ≥ 6 cm para introducir la aguja del vibrador sin atascar los áridos.',
    ],
    camera: { pos: [5.6, 3.8, 6.0], target: [0, 1.8, 0] },
  },
  {
    id: 'det-armaduras-solape',
    code: 'DET · 03',
    category: 'acero',
    title: 'Barras Corrugadas (S vs. SD) y Empalme por Solape',
    shortTitle: 'Corrugas y Solape',
    subtitle: 'Identificación de aceros B400S/B500S/B500SD, corrugas y confinamiento de solapes',
    normRef: 'Código Estructural Art. 34 y Anejo 19 · L4 Armaduras y Lec-15',
    summary:
      'Comparativa geométrica entre acero soldable estándar (S: 2 familias de corrugas distintas) y acero de ductilidad especial sísmica (SD: 2 familias iguales), junto a un empalme por solape correctamente zunchado.',
    layers: [
      { name: 'Barra B500S (2 familias distintas)', color: '#94a3b8', role: 'Acero soldable estándar f_yk = 500 MPa; dos geometrías alternas de corruga.' },
      { name: 'Barra B500SD (2 familias iguales)', color: '#f59e0b', role: 'Ductilidad especial sísmica (f_s/f_y ≥ 1,15; ε_max ≥ 7,5 %); corrugas simétricas.' },
      { name: 'Zona de solape l_sol = α · l_b · (Us,nec/Us,real)', color: '#38bdf8', role: 'Coeficiente α = 1,0 a 2,0 según separación (> o ≤ 10Ø) y % de barras solapadas.' },
      { name: 'Estribos de cosido en l_sol/3 + exterior ≤4Ø', color: '#f43f5e', role: 'U_st ≥ U_s,Ømax concentrados en los tercios extremos (+1 estribo exterior en compresión).' },
    ],
    keySpecs: [
      { label: 'Módulo acero E_s', value: '200.000', unit: 'MPa', accent: 'cyan' },
      { label: 'f_yd B500 (tracc.)', value: '434,8', unit: 'MPa', accent: 'gold' },
      { label: 'f_yc,d máx. compr.', value: '≤ 400', unit: 'MPa', accent: 'rose' },
      { label: 'Diámetros Ø', value: '6 a 40', unit: 'mm', accent: 'emerald' },
    ],
    designFormula: 'l_bI = max(m·Ø² ; f_yk/20·Ø)  ·  l_bII = 1,4·l_bI  ·  U_st ≥ U_s,Ømax',
    executionTips: [
      'Evitar soldar barras Ø6 salvo mallas electrosoldadas; la sección equivalente no puede bajar del 95,5 % de la nominal.',
      'En pilares, aprovechar el estrechamiento de estribos en los primeros 50 cm de base para verificar que entran ≥ 3 estribos cubriendo U_s,Ømax.',
    ],
    camera: { pos: [5.2, 3.2, 5.4], target: [0, 1.4, 0] },
  },
  {
    id: 'det-forjado-reticular',
    code: 'DET · 04',
    category: 'hormigon',
    title: 'Encofrado y Armado de Forjado Reticular',
    shortTitle: 'Forjado Reticular',
    subtitle: 'Cubetas recuperables, nervios in situ, mallazo, sopandas, horquillas y cimbra',
    normRef: 'Código Estructural Art. 50 · L2 Encofrados (Art. 68.3)',
    summary:
      'Sección constructiva completa basada en los esquemas de la Lección 2 de Encofrados: sistema bidireccional de nervios ortogonales aligerados con cubetas de polipropileno recuperables y apeo mediante puntales y sopandas.',
    layers: [
      { name: 'Capa de compresión (5 cm) + Mallazo', color: '#94a3b8', role: 'Distribuye cargas puntuales y controla retracción con armadura de reparto.' },
      { name: 'Nervios in situ (arm. M⁺ y M⁻)', color: '#f59e0b', role: 'Rejilla resistente bidireccional con separadores homologados para asegurar recubrimiento.' },
      { name: 'Cubetas recuperables de polipropileno', color: '#38bdf8', role: 'Molde aligerante reutilizable; se retira al desencofrar dejando casetones vistos.' },
      { name: 'Sopandas, horquillas deslizantes y puntales', color: '#f43f5e', role: 'Cimbra metálica regulable que permite retirar tableros manteniendo el reapuntalado.' },
    ],
    keySpecs: [
      { label: 'Canto habitual', value: '25–35', unit: 'cm', accent: 'gold' },
      { label: 'Intereje nervios', value: '80×80', unit: 'cm', accent: 'cyan' },
      { label: 'Contraflecha L > 6m', value: '≈ L/1000', unit: 'Art. 68.3', accent: 'emerald' },
      { label: 'Carga cimbra (2 pl.)', value: '2,4·g₁+S/2', unit: 'Lec-17', accent: 'amber' },
    ],
    designFormula: 'Edad descimbrado j ≥ 28·s² / (s − ln α)² ≥ 3 días  ·  f_act ≤ L/500 (tabiques frágiles)',
    executionTips: [
      'Cualidades exigidas al encofrado: rígido, resistente, estanco y limpio (con desencofrante sin manchar las armaduras).',
      'El proceso de cimbrado-descimbrado en plantas consecutivas puede someter a un forjado joven a más carga que su peso de servicio.',
    ],
    camera: { pos: [6.0, 4.2, 6.2], target: [0, 1.7, 0] },
  },
  {
    id: 'det-zapata-muro',
    code: 'DET · 05',
    category: 'cimentacion',
    title: 'Zapata Rígida (Bielas y Tirantes) y Muro de Sótano',
    shortTitle: 'Zapata y Muro',
    subtitle: 'Modelo de celosía interna en cimentación superficial y empujes de tierras',
    normRef: 'Código Estructural Anejo 19 · CTE DB-SE-C · Lec-18 y Lec-19',
    summary:
      'Síntesis de los ejercicios de Zapata Aislada (rígida v_max ≤ 2h vs. flexible) y Muro de Sótano: transmisión de cargas por bielas inclinadas de hormigón, tirante inferior T_d y diagrama trapecial de empujes K_a / K_0.',
    layers: [
      { name: 'Hormigón de limpieza (10 cm) + terreno', color: '#78716c', role: 'Regulariza la excavación y permite reducir c_nom inferior a 30 mm (70 mm contra terreno).' },
      { name: 'Parrilla inferior (tirante T_d) + esperas', color: '#38bdf8', role: 'Acero calculado con f_yd ≤ 400 MPa en zapatas rígidas; esperas ancladas ≥ 2/3·l_b.' },
      { name: 'Bielas comprimidas 3D (celosía virtual)', color: '#f43f5e', role: 'Flujo de compresión desde el pilar hacia las resultantes R₁d y R₂d (sin comprobar cortante en rígidas).' },
      { name: 'Muro de sótano + prisma de empuje K₀/Kₐ', color: '#f59e0b', role: 'Armado vertical (2‰) y horizontal (3,2‰ B500: 2/3 cara vista, 1/3 oculta) frente a empujes.' },
    ],
    keySpecs: [
      { label: 'Criterio rígida', value: 'v_max ≤ 2h', unit: 'bielas-tir.', accent: 'gold' },
      { label: 'c_nom contra terreno', value: '70', unit: 'mm', accent: 'rose' },
      { label: 'Empuje activo K_a', value: '0,31–0,33', unit: 'φ=30°', accent: 'cyan' },
      { label: 'Empuje reposo K_0', value: '0,50', unit: '1−sen φ', accent: 'emerald' },
    ],
    designFormula: 'T_d = (R_1d / 0,85·d) · x_1  ·  σ₁ ≤ 1,25·σ_adm  ·  γ_vuelco ≥ 1,80 · γ_desliz ≥ 1,50',
    executionTips: [
      'En zapatas de medianera, la viga centradora equilibra la excentricidad para uniformizar presiones en el terreno.',
      'En muros de sótano, considerar siempre Hipótesis 1 (fase obra, empuje activo + poco axil) e Hipótesis 2 (edificio terminado, reposo + carga total).',
    ],
    camera: { pos: [6.4, 4.0, 6.4], target: [0, 1.5, 0] },
  },
  {
    id: 'det-encepado-pilotes',
    code: 'DET · 06',
    category: 'cimentacion',
    title: 'Encepado Rígido sobre 4 Pilotes In Situ',
    shortTitle: 'Encepado y Pilotes',
    subtitle: 'Cimentación profunda con pilotes armados helicoidalmente y bielas espaciales',
    normRef: 'Código Estructural Anejo 19 · Construcción V (Lecciones 18 y 19)',
    summary:
      'Basado en las lecciones de Pilotes y Encepados de Construcción V (ETSIE UPV): cuatro pilotes empotrados en estrato resistente conectados por un encepado rígido con armadura principal en bandas entre cabezas y cercos perimetrales.',
    layers: [
      { name: '4 Pilotes de H.A. con armadura helicoidal', color: '#94a3b8', role: 'Transmiten cargas por punta y fuste atravesando estratos blandos; descabezado 10 cm en encepado.' },
      { name: 'Bandas principales inferiores (tirantes)', color: '#38bdf8', role: 'Armadura concentrada uniendo las cabezas de los pilotes para equilibrar los empujes horizontales.' },
      { name: 'Cercos perimetrales + parrilla superior', color: '#f59e0b', role: 'Controlan fisuración de piel, cortante secundario y retracción del macizo.' },
      { name: 'Bielas diagonales de compresión 3D', color: '#f43f5e', role: 'Descargan el axil del soporte central en ángulo θ (40°–68°) directamente sobre cada pilote.' },
    ],
    keySpecs: [
      { label: 'Separación pilotes', value: '2,5–3·D', unit: 'eje-eje', accent: 'gold' },
      { label: 'Empotramiento cabeza', value: '10', unit: 'cm en encep.', accent: 'cyan' },
      { label: 'Ángulo biela θ', value: '40°–68°', unit: 'rígido', accent: 'rose' },
      { label: 'Vigas centradoras', value: '2 dir.', unit: 'arriostrado', accent: 'emerald' },
    ],
    designFormula: 'T_d = (N_d / 4) · (a / (0,85 · d))  ·  Canto h ≥ max(40 cm ; 1,5·D_pilote)',
    executionTips: [
      'Arriostrar siempre encepados de 1 o 2 pilotes mediante vigas centradoras en dos direcciones ortogonales.',
      'Descabezar el hormigón contaminado superior del pilote (40–60 cm) dejando las esperas limpias ancladas en el encepado.',
    ],
    camera: { pos: [6.0, 4.1, 6.2], target: [0, 1.6, 0] },
  },
];

/* ─────────────────────────── 3. LABORATORIO DE ENSAYOS 3D (3 SIMULADORES) ─────────────────────────── */

export const LAB_TESTS: LabTestSpec[] = [
  {
    id: 'test-abrams',
    code: 'LAB · 01',
    standard: 'UNE-EN 12350-2 · Código Estructural Art. 33.5',
    title: 'Ensayo de Consistencia · Cono de Abrams',
    shortTitle: 'Cono de Abrams',
    subtitle: 'Determinación del asiento en hormigón fresco y efecto de a/c y superplastificante',
    objective:
      'Evaluar la docilidad y trabajabilidad del hormigón fresco midiendo el asiento vertical (en mm) tras retirar un molde troncocónico normalizado de 300 mm de altura.',
    procedureSteps: [
      'Humedecer molde (Ø100 sup., Ø200 inf., h=300 mm) y base rígida no absorbente.',
      'Llenar en 3 capas de 1/3 de volumen y compactar cada capa con 25 picadas de barra Ø16 mm.',
      'Enrasar el borde superior y elevar el molde verticalmente en 5–10 s sin giros laterales.',
      'Medir el asiento h entre la altura del molde (300 mm) y el punto más alto de la masa (redondeado a 10 mm; válido si asiento simétrico).',
    ],
    acceptanceRule:
      'Tolerancias CE: Seca S (0–20 mm) · Plástica P (30–50 mm) · Blanda B (60–90 mm) · Fluida F (100–150 mm) · Líquida L (160–200 mm). Límites de aplicación: árido ≤ 40 mm y asiento 10–200 mm.',
    camera: { pos: [4.2, 2.9, 4.6], target: [0, 1.1, 0] },
  },
  {
    id: 'test-compresion',
    code: 'LAB · 02',
    standard: 'UNE-EN 12390-3 · Código Estructural Art. 57',
    title: 'Prensa de Compresión y Ensayos de Información',
    shortTitle: 'Compresión + NDT',
    subtitle: 'Rotura de probeta cilíndrica Ø150×300 mm, curva σ–ε, esclerómetro y ultrasonidos',
    objective:
      'Determinar la resistencia a compresión f_c del hormigón endurecido a velocidad de carga constante (0,6 ± 0,2 MPa/s) y contrastar ensayos no destructivos de información en obra.',
    procedureSteps: [
      'Refrentar bases de probeta cilíndrica Ø150×300 mm (o rectificar) curada en cámara húmeda a 20±2 °C y HR ≥ 95 %.',
      'Centrar probeta entre platos de acero de la prensa hidráulica con rótula esférica superior.',
      'Aplicar carga axial continua a 0,6 MPa/s registrando deformación ε hasta rotura cónica a 45°.',
      'Validar amasada (2 probetas): recorrido relativo (x₂−x₁)/x_med ≤ 13 %; en caso de duda, aplicar testigos, esclerómetro Schmidt o ultrasonidos (Práctica 4).',
    ],
    acceptanceRule:
      'Código Estructural Art. 57: f_cm = f_ck + 8 MPa; con distintivo x_i ≥ f_ck; sin distintivo K_n · x_min ≥ f_ck (K_n = 0,89 para N=3). Deformación última ε_cu = 3,5 ‰.',
    camera: { pos: [5.6, 3.6, 6.2], target: [0, 1.85, 0] },
  },
  {
    id: 'test-acero',
    code: 'LAB · 03',
    standard: 'UNE-EN ISO 6892-1 · ISO 148-1 (Charpy)',
    title: 'Ensayos de Acero · Tracción y Péndulo de Charpy',
    shortTitle: 'Tracción y Charpy',
    subtitle: 'Curva tensión–deformación elasto-plástica, estricción, resiliencia y dureza',
    objective:
      'Caracterizar el límite elástico f_y, carga de rotura f_s y alargamiento bajo carga máxima ε_max en barras B400S/B500S/B500SD, y medir la tenacidad frente a impacto mediante el péndulo de Charpy.',
    procedureSteps: [
      'Tracción: sujetar barra corrugada en mordazas hidráulicas con extensómetro y traccionar hasta estricción y rotura dúctil.',
      'Verificar f_y ≥ f_yk (400 / 500 MPa), relación f_s/f_y (≥ 1,05 en S; ≥ 1,15 en SD) y alargamiento ε_max (≥ 5 % en S; ≥ 7,5 % en SD).',
      'Charpy: liberar péndulo de masa m desde altura H sobre probeta entallada en V (10×10×55 mm) apoyada en yunque.',
      'Calcular energía absorbida K_V = m·g·(H − h) en Julios y resiliencia ρ = K_V / S₀ (J/cm²) detectando transición dúctil-frágil.',
    ],
    acceptanceRule:
      'Código Estructural Art. 34: Acero SD obligatorio en zonas sísmicas por su mayor ductilidad. Dureza complementaria mediante ensayos Brinell (HB), Rockwell (HRC) o Vickers (HV).',
    camera: { pos: [4.8, 3.1, 5.2], target: [0, 1.55, 0] },
  },
];

/* ─────────────────────────── 4. PHYSICS HELPERS FOR LIVE SIMULATIONS ─────────────────────────── */

export interface AbramsParams {
  wcRatio: number;      // 0.40 .. 0.65
  maxAggMm: number;     // 12 | 16 | 20 | 32
  superplastPct: number; // 0 .. 1.5 (% Sika ViscoCrete-3425)
}

export interface AbramsResult {
  slumpMm: number;
  classCode: 'S' | 'P' | 'B' | 'F' | 'L';
  className: string;
  estFcm28: number;
  pumpable: boolean;
  recommendation: string;
}

export function computeAbramsPhysics(p: AbramsParams): AbramsResult {
  // Empirical response anchored to Tema 2/4 + Sika ViscoCrete-3425 datasheet
  const baseFromWc = (p.wcRatio - 0.36) * 430;
  const aggBonus = (p.maxAggMm - 16) * 1.1;
  const adBonus = p.superplastPct * 68;
  const rawSlump = Math.max(5, Math.min(200, Math.round((baseFromWc + aggBonus + adBonus) / 5) * 5));

  let classCode: AbramsResult['classCode'] = 'B';
  let className = 'Blanda';
  if (rawSlump <= 20) { classCode = 'S'; className = 'Seca'; }
  else if (rawSlump <= 50) { classCode = 'P'; className = 'Plástica'; }
  else if (rawSlump <= 90) { classCode = 'B'; className = 'Blanda'; }
  else if (rawSlump <= 150) { classCode = 'F'; className = 'Fluida'; }
  else { classCode = 'L'; className = 'Líquida'; }

  // Bolomey-like strength estimate: fcm28 ≈ K * (C/A - 0.5)
  const effectiveWc = Math.max(0.32, p.wcRatio);
  const estFcm28 = Math.round(Math.max(18, Math.min(72, 23.5 * (1 / effectiveWc - 0.52))));
  const pumpable = rawSlump >= 60 && rawSlump <= 160 && p.maxAggMm <= 25;

  const recommendation =
    classCode === 'S'
      ? 'Solo prefabricación o pavimentos con vibrado enérgico; no bombeable.'
      : classCode === 'P'
      ? 'Apta para cimentaciones en masa y elementos poco armados con buen vibrado.'
      : classCode === 'B'
      ? 'Consistencia estándar óptima para pilares, vigas y forjados de edificación.'
      : classCode === 'F'
      ? 'Excelente para bombeo, muros estrechos y zonas densamente armadas (usando superplastificante, nunca añadiendo agua).'
      : 'Riesgo de segregación si se logra con exceso de agua; solo válida con aditivo de última generación (HAC/Sika).';

  return { slumpMm: rawSlump, classCode, className, estFcm28, pumpable, recommendation };
}

export interface CompressionParams {
  gradeFck: 25 | 30 | 35 | 40 | 50;
  ageDays: 3 | 7 | 28 | 90;
  ndtMode: boolean; // Toggle Esclerómetro Schmidt + Ultrasonidos
}

export interface CompressionResult {
  fcm28: number;
  fcmAge: number;
  fcd: number;
  ecmMpa: number;
  peakLoadKn: number; // Cylinder Ø150 mm -> Area = 17671.5 mm²
  reboundIndex: number;
  ultrasonicKmS: number;
  curvePoints: { eps: number; sigma: number }[];
}

export function computeCompressionPhysics(p: CompressionParams): CompressionResult {
  const fcm28 = p.gradeFck + 8;
  const s = 0.25; // CEM 42.5 N
  const betaCc = Math.exp(s * (1 - Math.sqrt(28 / p.ageDays)));
  const fcmAge = Number((fcm28 * betaCc).toFixed(1));
  const fcd = Number((p.gradeFck / 1.5).toFixed(2));
  const ecmMpa = Math.round(22000 * Math.pow(fcmAge / 10, 0.3));
  const areaMm2 = Math.PI * 75 * 75;
  const peakLoadKn = Math.round((fcmAge * areaMm2) / 1000);
  const reboundIndex = Math.round(24 + fcmAge * 0.44);
  const ultrasonicKmS = Number((3.55 + (fcmAge / 60) * 1.05).toFixed(2));

  // Parabolic-ascending + slight softening stress-strain curve (0 .. 3.5 ‰)
  const curvePoints: { eps: number; sigma: number }[] = [];
  for (let i = 0; i <= 35; i++) {
    const eps = i * 0.1; // ‰
    let sigma = 0;
    if (eps <= 2.0) {
      sigma = fcmAge * (1 - Math.pow(1 - eps / 2.0, 2));
    } else {
      sigma = fcmAge * (1 - 0.06 * ((eps - 2.0) / 1.5));
    }
    curvePoints.push({ eps: Number(eps.toFixed(1)), sigma: Number(sigma.toFixed(1)) });
  }
  return { fcm28, fcmAge, fcd, ecmMpa, peakLoadKn, reboundIndex, ultrasonicKmS, curvePoints };
}

export interface SteelTestParams {
  subMode: 'traction' | 'charpy';
  grade: 'B400S' | 'B500S' | 'B500SD';
  tempC: number; // -20 .. +40 °C (affects Charpy ductile-brittle transition)
}

export interface SteelTestResult {
  fyk: number;
  fyd: number;
  fs: number;
  epsYPermil: number;
  epsMaxPct: number;
  charpyKvJ: number;
  resilienceJCm2: number;
  brittleWarning: boolean;
  curvePoints: { epsPct: number; sigma: number }[];
}

export function computeSteelPhysics(p: SteelTestParams): SteelTestResult {
  const fyk = p.grade === 'B400S' ? 400 : 500;
  const fyd = Number((fyk / 1.15).toFixed(1));
  const fs = p.grade === 'B400S' ? 460 : p.grade === 'B500S' ? 545 : 610;
  const epsYPermil = Number(((fyk / 200000) * 1000).toFixed(2));
  const epsMaxPct = p.grade === 'B500SD' ? 9.5 : p.grade === 'B400S' ? 7.2 : 6.0;

  // Ductile-to-brittle transition curve for Charpy (standard 10x10 mm specimen, 2 mm V-notch -> S0 = 0.8 cm²)
  const baseUpperShelf = p.grade === 'B500SD' ? 148 : p.grade === 'B400S' ? 115 : 96;
  const transitionMid = p.grade === 'B500SD' ? -12 : 2;
  const sigmoid = 1 / (1 + Math.exp(-(p.tempC - transitionMid) / 9));
  const charpyKvJ = Math.round(18 + (baseUpperShelf - 18) * sigmoid);
  const resilienceJCm2 = Number((charpyKvJ / 0.8).toFixed(1));
  const brittleWarning = charpyKvJ < 45;

  const curvePoints: { epsPct: number; sigma: number }[] = [
    { epsPct: 0, sigma: 0 },
    { epsPct: Number((epsYPermil / 10).toFixed(2)), sigma: fyk },
    { epsPct: 1.4, sigma: fyk + 4 },
    { epsPct: epsMaxPct * 0.55, sigma: Math.round(fyk + (fs - fyk) * 0.82) },
    { epsPct: epsMaxPct, sigma: fs },
    { epsPct: Number((epsMaxPct * 1.24).toFixed(1)), sigma: Math.round(fs * 0.86) },
  ];

  return { fyk, fyd, fs, epsYPermil, epsMaxPct, charpyKvJ, resilienceJCm2, brittleWarning, curvePoints };
}

/* ─────────────────────────── 5. COMPENDIO CIENTÍFICO (TODO EL TEMARIO) ─────────────────────────── */

export const CONCRETE_DESIGNATION_PARTS = {
  tipos: [
    { code: 'HM', name: 'Hormigón en Masa', desc: 'Sin armadura estructural (cimientos corridos, rellenos, presas de gravedad).' },
    { code: 'HA', name: 'Hormigón Armado', desc: 'Con armaduras pasivas B400/B500 para absorber tracciones, flexión y cortante.' },
    { code: 'HP', name: 'Hormigón Pretensado', desc: 'Con armaduras activas tesadas para precomprimir la sección y evitar fisuración.' },
    { code: 'HNE', name: 'Hormigón No Estructural', desc: 'Limpieza (HL-150), rellenos y bordillos (Anejo 10 CE; sin exigencia estructural).' },
    { code: 'HL', name: 'Hormigón Ligero', desc: 'Áridos ligeros (densidad 1.200–2.000 kg/m³; Anejo 8 CE) para reducir peso propio.' },
    { code: 'HAC', name: 'Autocompactante', desc: 'Fluye por peso propio sin vibrado mediante superplastificante y alto contenido en finos.' },
  ],
  resistencias: [
    { code: '20', desc: 'f_ck = 20 MPa (solo HM en masa; mínimo estructural en HA es 25 MPa).' },
    { code: '25', desc: 'f_ck = 25 MPa · Mínimo legal para hormigón armado en edificación (CE Art. 33.4).' },
    { code: '30', desc: 'f_ck = 30 MPa · Estándar en ambientes húmedos XC2/XC3/XC4, pilares y cimentaciones.' },
    { code: '35', desc: 'f_ck = 35 MPa · Ambientes marinos XS, cloruros XD y alta exigencia duradera.' },
    { code: '40', desc: 'f_ck = 40 MPa · Edificios en altura, prefabricados y elementos pretensados.' },
    { code: '50', desc: 'f_ck = 50 MPa · Límite superior de hormigón convencional (HAR si > 50 MPa).' },
  ],
  consistencias: [
    { code: 'S', desc: 'Seca (0–20 mm) · Prefabricados / vibrado enérgico.' },
    { code: 'P', desc: 'Plástica (30–50 mm) · Elementos poco armados.' },
    { code: 'B', desc: 'Blanda (60–90 mm) · Uso general en edificación (pilares, vigas, forjados).' },
    { code: 'F', desc: 'Fluida (100–150 mm) · Bombeo y zonas densamente armadas (con aditivo).' },
    { code: 'L', desc: 'Líquida (160–200 mm) · Solo mediante superplastificante homologado.' },
  ],
  tamanos: [
    { code: '12', desc: 'D = 12 mm · Secciones muy esbeltas o altísima congestión de ferralla.' },
    { code: '16', desc: 'D = 16 mm · Pilares y vigas con alta cuantía de armadura.' },
    { code: '20', desc: 'D = 20 mm · Tamaño máximo más frecuente en edificación.' },
    { code: '32', desc: 'D = 32 mm · Zapatas masivas, muros gruesos y obra civil.' },
  ],
  ambientes: [
    { code: 'X0', ehe: 'I (sin corrosión)', desc: 'Sin riesgo de corrosión ni ataque (hormigón en masa o interior muy seco).', acMax: '—', cemMin: '—', cMin: '10 mm' },
    { code: 'XC1', ehe: 'I', desc: 'Corrosión por carbonatación: seco o permanentemente húmedo.', acMax: '0,65', cemMin: '260 kg/m³', cMin: '15 mm' },
    { code: 'XC2', ehe: 'IIa (enterrado)', desc: 'Corrosión por carbonatación: húmedo, raramente seco (cimentaciones, muros).', acMax: '0,60', cemMin: '280 kg/m³', cMin: '25 mm' },
    { code: 'XC3', ehe: 'IIb', desc: 'Corrosión por carbonatación: humedad moderada (exteriores protegidos de lluvia).', acMax: '0,55', cemMin: '280 kg/m³', cMin: '25 mm' },
    { code: 'XC4', ehe: 'IIa (exterior)', desc: 'Corrosión por carbonatación: ciclos de humedad y secado (fachadas, terrazas).', acMax: '0,50', cemMin: '300 kg/m³', cMin: '30 mm' },
    { code: 'XS1', ehe: 'IIIa', desc: 'Cloruros marinos: expuesto al aire salino (< 5 km costa) sin contacto directo.', acMax: '0,50', cemMin: '300 kg/m³', cMin: '35 mm' },
    { code: 'XS3', ehe: 'IIIc', desc: 'Cloruros marinos: zona de carreras de marea y salpicaduras (máxima agresividad).', acMax: '0,45', cemMin: '340 kg/m³', cMin: '45 mm' },
    { code: 'XA2', ehe: 'Qb', desc: 'Ataque químico moderado (sulfatos en suelos/aguas subterráneas; usar cemento SR).', acMax: '0,50', cemMin: '320 kg/m³', cMin: '+5–10 mm' },
  ],
};

export const CONCRETE_SPECIAL_TYPES = [
  { name: 'Hormigón Autocompactante (HAC)', tag: 'Sin vibrado', props: 'Escurrimiento 550–850 mm · Gran volumen de finos + superplastificante policarboxilato. Ideal para encofrados complejos y alta densidad de acero.' },
  { name: 'Hormigón con Fibras (HRF)', tag: 'Anejo 7 CE', props: 'Fibras de acero, polipropileno o vidrio que cosen microfisuras, aumentan tenacidad, resistencia a impacto y comportamiento frente al fuego.' },
  { name: 'Hormigón de Alta Resistencia (HAR)', tag: 'f_ck > 50 MPa', props: 'Relación a/c < 0,35 con humo de sílice y superplastificante. Permite reducir secciones de pilares en rascacielos y multiplicar durabilidad.' },
  { name: 'Hormigón Ligero Estructural (HL)', tag: 'Anejo 8 CE', props: 'Áridos porosos (arcilla expandida, perlita) con densidad 1.200–2.000 kg/m³. Reduce cargas muertas en rehabilitaciones y puentes.' },
  { name: 'Hormigón Reciclado (HRec)', tag: 'Economía circular', props: 'Sustitución de hasta el 20 % (y más con estudio específico) de árido grueso natural por árido reciclado de hormigón demolido.' },
  { name: 'Hormigón Proyectado (Gunita)', tag: 'Anejo 9 CE', props: 'Impulsado neumáticamente a alta velocidad (vía seca o húmeda) con acelerantes de fraguado para taludes, túneles y refuerzos estructurales.' },
  { name: 'Prefabricados de Hormigón', tag: 'Tema 7 · Industrial', props: 'Viguetas, losas alveolares, paneles y vigas pretensadas en planta con curado al vapor, precisión milimétrica y control intensivo.' },
  { name: 'Hormigón Arquitectónico Visto', tag: 'Estética + Rigor', props: 'Cemento blanco o pigmentado, encofrados fenólicos/madera, control estricto de juntas, desencofrante neutro y curado homogéneo.' },
];

export const CONCRETE_HISTORY_TIMELINE = [
  { year: '1756', milestone: 'John Smeaton', detail: 'Descubre las cales hidráulicas con arcilla para reconstruir el Faro de Eddystone.' },
  { year: '1788', milestone: 'Rejón de Silva', detail: 'Primera definición impresa de «Hormigón» en el Diccionario de las Nobles Artes.' },
  { year: '1817', milestone: 'Louis Vicat', detail: 'Sienta las bases científicas del cemento hidráulico artificial por vía húmeda.' },
  { year: '1824', milestone: 'Joseph Aspdin', detail: 'Patenta el Cemento Portland en Inglaterra por su parecido con la piedra de Portland.' },
  { year: '1867–1892', milestone: 'Monier y Hennebique', detail: 'Patentes fundacionales del hormigón armado monolítico (viga, pilar y losa continua).' },
  { year: '1928', milestone: 'Eugène Freyssinet', detail: 'Inventa el hormigón pretensado con aceros de alto límite elástico.' },
  { year: '2021–2026', milestone: 'Código Estructural (RD 470/2021)', detail: 'Unifica Hormigón, Acero y Mixtas en España con índice de sostenibilidad ICES y Eurocódigos.' },
];

export const STEEL_US_TABLE = [
  { phi: 6, areaMm2: 28.3, b400: 9.8, b500t: 12.3, b500c: 11.3 },
  { phi: 8, areaMm2: 50.3, b400: 17.5, b500t: 21.9, b500c: 20.1 },
  { phi: 10, areaMm2: 78.5, b400: 27.3, b500t: 34.1, b500c: 31.4 },
  { phi: 12, areaMm2: 113.1, b400: 39.3, b500t: 49.2, b500c: 45.2 },
  { phi: 14, areaMm2: 153.9, b400: 53.5, b500t: 66.9, b500c: 61.6 },
  { phi: 16, areaMm2: 201.1, b400: 69.9, b500t: 87.4, b500c: 80.4 },
  { phi: 20, areaMm2: 314.2, b400: 109.3, b500t: 136.6, b500c: 125.7 },
  { phi: 25, areaMm2: 490.9, b400: 170.7, b500t: 213.4, b500c: 196.3 },
];

export const QUALITY_DOCUMENTS_MATRIX = [
  {
    field: '¿Qué es?',
    planCalidad: 'Documento de gestión de calidad de la empresa constructora (S.G.C. / ISO 9001) para una obra concreta.',
    planCC: 'Define las especificaciones, niveles de control, ensayos, criterios de aceptación y valoración económica.',
    progCC: 'Programación temporal de ensayos y controles adaptada al planning real de obra y subcontratistas.',
  },
  {
    field: '¿Quién lo redacta?',
    planCalidad: 'Responsable de Gestión de Calidad de la empresa constructora.',
    planCC: 'Arquitecto Redactor del Proyecto (en Proyecto de Ejecución).',
    progCC: 'Director de Ejecución de Obra (D.E.O. / Arquitecto Técnico).',
  },
  {
    field: '¿Cuándo?',
    planCalidad: 'Al firmar el contrato de obra, antes de arrancar la ejecución.',
    planCC: 'Durante la fase de redacción del Proyecto de Ejecución.',
    progCC: 'Antes del inicio de la obra, al conocer contratas y plan de obra.',
  },
  {
    field: 'Obligatoriedad',
    planCalidad: 'Voluntario (según S.G.C. de la empresa).',
    planCC: 'Obligatorio (CTE Anejo I — Anexo a la Memoria del Proyecto).',
    progCC: 'Obligatorio (Documento independiente del D.E.O.).',
  },
];

export const ELU_ELS_SUMMARY_CARDS = [
  {
    code: 'E.L.U. · FLEXIÓN',
    title: 'Dominios de Deformación y Solicitaciones Normales',
    formula: 'μ = M_d / (b·d²·f_cd)  ·  M’_d = M_d + N_d·(h/2 − c₁)',
    notes: 'Bloque rectangular y = 0,8x (f_ck ≤ 50 MPa). Límites: D2/D3 en x = 0,259d; D3/D4 en x_lim = 0,668d (B400) o 0,617d (B500). Redistribución r = 56 − 125(x/d) ≤ 30 %.',
  },
  {
    code: 'E.L.U. · CORTANTE',
    title: 'Compresión Oblicua y Tracción en el Alma (EC-2 / CE)',
    formula: 'V_Rd,max = 0,27·(1 − f_ck/250)·α_cw·b_w·d·f_cd  ·  V_Rd,s = (z/s_t)·A_st·f_yd',
    notes: 'Compresión oblicua en borde de apoyo (V_d1); tracción a distancia d (V_d2). Si V_d2 > V_Rd,c, los estribos absorben todo el cortante sin sumar contribución del hormigón.',
  },
  {
    code: 'E.L.U. · PANDEO',
    title: 'Esbeltez Mecánica y Método Aproximado',
    formula: 'λ_m = α·l / i_c  ·  e_tot = e_e + e_a ≥ e₂',
    notes: 'Longitud de pandeo mediante nomogramas de Jackson–Moreland (intraslacional vs. traslacional). Si λ_m > λ_inf, sumar excentricidad ficticia e_a de 2.º orden.',
  },
  {
    code: 'E.L.S. · DEFORMACIÓN',
    title: 'Inercia Equivalente de Branson y Flecha Diferida',
    formula: 'I_e = (M_f/M_a)³·I_h + [1 − (M_f/M_a)³]·I_f  ·  λ = ξ / (1 + 50·ρ’)',
    notes: 'Comprobar fase de construcción (cargas cimbrado). Límites CTE: Confort L/350, Apariencia L/300 (CE L/250), Integridad L/500 en tabiques frágiles.',
  },
  {
    code: 'CONTROL · LOTES',
    title: 'Criterios de Aceptación del Hormigón (CE Art. 57)',
    formula: 'Validez amasada ≤ 13 %  ·  x_i ≥ f_ck (distintivo)  ·  K_n·x_min ≥ f_ck',
    notes: 'Distinguir suministro con distintivo oficial, sin distintivo con dispersión certificada (x̄ − 1,66·σ* ≥ f_ck) y sin distintivo (N=3 → K_n = 0,89).',
  },
  {
    code: 'CIMENTACIÓN',
    title: 'Zapatas, Vigas Centradoras, Muros y Encepados',
    formula: 'Rígida: v_max ≤ 2h (bielas y tirantes)  ·  Flexible: v_max > 2h (S₁, S₂, 2d)',
    notes: 'Comprobación geotécnica en servicio (σ₁ ≤ 1,25·σ_adm; q_b ≤ σ_adm con área equivalente a*·b*) y estructural mayorada (1,35·G + 1,50·Q).',
  },
];
