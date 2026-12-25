export type PortalRole = 'propietario' | 'editor' | 'autor' | 'visitante';
export type PackageTier = 'verificada_harq' | 'comunidad_en_revision';
export type PackageStatus = 'pendiente' | 'cambios_pedidos' | 'aprobada' | 'rechazada' | 'retirada';
export type AllowedLicense = 'CC0' | 'CC BY 4.0' | 'CC BY-SA 4.0' | 'ODbL 1.0' | 'Propio autorizado';
export type CertaintyTag = 'verificada' | 'probable' | 'hipotetica';

export interface CityPackage {
  id: string;
  ciudad: string;
  pais: string;
  anioRepresentado: string;
  lat: number | null;
  lng: number | null;
  descripcion: string;
  autorNombre: string;
  autorId: string;
  fuentes: string[];
  certeza: CertaintyTag;
  licencia: AllowedLicense;
  creditos: string;
  assetsLocales: string;
  tier: PackageTier;
  status: PackageStatus;
  notaRevision?: string;
  creadoEn: string;
  actualizadoEn: string;
}

export interface PortalMember {
  id: string;
  nombre: string;
  rol: PortalRole;
  bloqueado?: boolean;
}

export interface LicenseClaim {
  id: string;
  paqueteId: string;
  reclamante: string;
  motivo: string;
  estado: 'abierta' | 'resuelta';
  creadaEn: string;
}

export interface AuditEntry {
  id: string;
  fecha: string;
  actor: string;
  rol: PortalRole;
  accion: string;
  objetivo: string;
  detalle: string;
}

export interface PortalState {
  activeActorId: string;
  packages: CityPackage[];
  members: PortalMember[];
  claims: LicenseClaim[];
  auditLog: AuditEntry[];
}

export const PORTAL_STORAGE_KEY = 'harq_portal_v1';

export const ALLOWED_LICENSES: AllowedLicense[] = [
  'CC0',
  'CC BY 4.0',
  'CC BY-SA 4.0',
  'ODbL 1.0',
  'Propio autorizado',
];

export const VERIFIED_HARQ_CITIES: CityPackage[] = [
  {
    id: 'harq-rabat',
    ciudad: 'Rabat',
    pais: 'Marruecos',
    anioRepresentado: 's. VII a. C. – 2026',
    lat: 33.998,
    lng: -6.842,
    descripcion: '18 monumentos únicos verificados tras fusionar duplicados de puertas almohades, con evolución desde Sala Colonia hasta el Valle del Bouregreg.',
    autorNombre: 'Equipo HARQ (verificado)',
    autorId: 'jalal',
    fuentes: ['https://whc.unesco.org/fr/list/1401/'],
    certeza: 'verificada',
    licencia: 'Propio autorizado',
    creditos: 'Archivo HARQ · UNESCO WHC 1401',
    assetsLocales: 'public/assets/rabat/',
    tier: 'verificada_harq',
    status: 'aprobada',
    creadoEn: '2026-12-24T00:00:00Z',
    actualizadoEn: '2026-12-24T00:00:00Z',
  },
  {
    id: 'harq-valencia',
    ciudad: 'Valencia',
    pais: 'España',
    anioRepresentado: '138 a. C. – 2026',
    lat: 39.4744,
    lng: -0.3783,
    descripcion: '16 obras verificadas por capas (romana, árabe, gótica, barroca, modernista y CAC), 34 fotos CC locales y citas oficiales de restauración.',
    autorNombre: 'Equipo HARQ (verificado)',
    autorId: 'jalal',
    fuentes: ['https://whc.unesco.org/en/list/782/', 'https://informesdelaconstruccion.revistas.csic.es/index.php/informesdelaconstruccion/article/view/691'],
    certeza: 'verificada',
    licencia: 'CC BY-SA 4.0',
    creditos: 'CSIC Informes · Wikimedia Commons verificadas (34 JPG en local)',
    assetsLocales: 'public/assets/valencia-v4/',
    tier: 'verificada_harq',
    status: 'aprobada',
    creadoEn: '2026-12-24T00:00:00Z',
    actualizadoEn: '2026-12-24T00:00:00Z',
  },
  {
    id: 'harq-roma-180',
    ciudad: 'Roma (corte c. 180 d. C.)',
    pais: 'Italia',
    anioRepresentado: 'c. 180 d. C.',
    lat: 41.8986,
    lng: 12.4769,
    descripcion: '11 obras de Roma en catálogo (Ciudad del Vaticano aparte: 3). Capa de referencia Cinco Buenos Emperadores estrictamente previa a Murallas Aurelianas y obras post-180.',
    autorNombre: 'Equipo HARQ (verificado)',
    autorId: 'jalal',
    fuentes: ['https://colosseo.it/en/'],
    certeza: 'verificada',
    licencia: 'Propio autorizado',
    creditos: 'Archivo HARQ · Parco archeologico del Colosseo',
    assetsLocales: 'public/assets/photographs/',
    tier: 'verificada_harq',
    status: 'aprobada',
    creadoEn: '2026-12-24T00:00:00Z',
    actualizadoEn: '2026-12-24T00:00:00Z',
  },
  {
    id: 'harq-volubilis',
    ciudad: 'Volubilis (corte 217–218 d. C.)',
    pais: 'Marruecos',
    anioRepresentado: '217–218 d. C.',
    lat: 34.07408,
    lng: -5.55537,
    descripcion: 'Ciudad arqueológica mauritana y romana anclada en el Arco de Caracalla (34.07408, -5.55537), descartando el punto UNESCO desplazado al oeste.',
    autorNombre: 'Equipo HARQ (verificado)',
    autorId: 'jalal',
    fuentes: ['https://whc.unesco.org/en/list/836/'],
    certeza: 'verificada',
    licencia: 'Propio autorizado',
    creditos: 'Archivo HARQ · UNESCO WHC 836',
    assetsLocales: 'public/assets/photographs/',
    tier: 'verificada_harq',
    status: 'aprobada',
    creadoEn: '2026-12-24T00:00:00Z',
    actualizadoEn: '2026-12-24T00:00:00Z',
  },
];

export const DEFAULT_PORTAL_STATE: PortalState = {
  activeActorId: 'jalal',
  packages: [],
  members: [
    { id: 'jalal', nombre: 'Jalal (Propietario)', rol: 'propietario', bloqueado: true },
    { id: 'editor-invitado', nombre: 'Editor invitado', rol: 'editor' },
    { id: 'autor-comunidad', nombre: 'Autor colaborador', rol: 'autor' },
    { id: 'visitante', nombre: 'Visitante', rol: 'visitante' },
  ],
  claims: [],
  auditLog: [
    {
      id: 'init-1',
      fecha: '2026-12-25T00:00:00Z',
      actor: 'Jalal (Propietario)',
      rol: 'propietario',
      accion: 'INICIALIZAR_PORTAL',
      objetivo: 'harq_portal_v1',
      detalle: 'Portal comunitario y Back Office local preparados. Nada se publica sin aprobación de Jalal.',
    },
  ],
};

export const ROLE_PERMISSIONS: Record<
  PortalRole,
  {
    canSubmit: boolean;
    canEditOwn: boolean;
    canReview: boolean;
    canPublishOrWithdraw: boolean;
    canManageRoles: boolean;
    canAccessBackOffice: boolean;
  }
> = {
  propietario: {
    canSubmit: true,
    canEditOwn: true,
    canReview: true,
    canPublishOrWithdraw: true,
    canManageRoles: true,
    canAccessBackOffice: true,
  },
  editor: {
    canSubmit: true,
    canEditOwn: true,
    canReview: true,
    canPublishOrWithdraw: false,
    canManageRoles: false,
    canAccessBackOffice: true,
  },
  autor: {
    canSubmit: true,
    canEditOwn: true,
    canReview: false,
    canPublishOrWithdraw: false,
    canManageRoles: false,
    canAccessBackOffice: false,
  },
  visitante: {
    canSubmit: false,
    canEditOwn: false,
    canReview: false,
    canPublishOrWithdraw: false,
    canManageRoles: false,
    canAccessBackOffice: false,
  },
};

export function loadPortalState(): PortalState {
  try {
    const raw = localStorage.getItem(PORTAL_STORAGE_KEY);
    if (!raw) return DEFAULT_PORTAL_STATE;
    const parsed = JSON.parse(raw) as Partial<PortalState>;
    if (!parsed || !Array.isArray(parsed.packages) || !Array.isArray(parsed.members)) {
      return DEFAULT_PORTAL_STATE;
    }
    return {
      activeActorId: typeof parsed.activeActorId === 'string' ? parsed.activeActorId : 'jalal',
      packages: parsed.packages,
      members: parsed.members.map((m) => (m.id === 'jalal' ? { ...m, rol: 'propietario', bloqueado: true } : m)),
      claims: Array.isArray(parsed.claims) ? parsed.claims : [],
      auditLog: Array.isArray(parsed.auditLog) ? parsed.auditLog : [],
    };
  } catch {
    return DEFAULT_PORTAL_STATE;
  }
}

export function savePortalState(state: PortalState): void {
  try {
    localStorage.setItem(PORTAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota
  }
}

export interface PackageDraftInput {
  ciudad: string;
  pais: string;
  anioRepresentado: string;
  lat: string;
  lng: string;
  descripcion: string;
  autorNombre: string;
  fuenteUrl: string;
  certeza: CertaintyTag;
  licencia: string;
  creditos: string;
  assetsLocales: string;
  confirmaLicencia: boolean;
}

const EXEC_CODE_PATTERN = /<script|<iframe|javascript:|vbscript:|onerror\s*=|onload\s*=|\beval\s*\(|\bfunction\s*\(/i;
const WIKI_PATTERN = /wikipedia\.org/i;
const EXTERNAL_3D_PATTERN = /sketchfab|skfb\.ly|3dwarehouse|cgtrader|turbosquid|open3dmodel|miniskyline/i;

export function validatePackageInput(input: PackageDraftInput): string[] {
  const errors: string[] = [];
  const allText = [
    input.ciudad,
    input.pais,
    input.anioRepresentado,
    input.descripcion,
    input.autorNombre,
    input.fuenteUrl,
    input.creditos,
    input.assetsLocales,
  ].join(' ');

  if (EXEC_CODE_PATTERN.test(allText)) {
    errors.push('Seguridad: prohibido código ejecutable, HTML, scripts o iframes dentro de un paquete de datos.');
  }
  if (EXTERNAL_3D_PATTERN.test(allText)) {
    errors.push('Política HARQ: prohibidos enlaces o visores externos tipo Sketchfab/3D Warehouse. Solo activos locales con licencia.');
  }
  if (input.ciudad.trim().length < 2) errors.push('Falta el nombre de la ciudad.');
  if (input.pais.trim().length < 2) errors.push('Falta el país.');
  if (input.anioRepresentado.trim().length < 2) errors.push('Indica el año o periodo representado.');
  if (input.descripcion.trim().length < 40) errors.push('La ficha científica debe tener al menos 40 caracteres.');
  if (input.autorNombre.trim().length < 2) errors.push('Falta la autoría del paquete.');

  if (!ALLOWED_LICENSES.includes(input.licencia as AllowedLicense)) {
    errors.push('Licencia inválida o vacía. Sin registro de licencia completo no entra.');
  }
  if (input.creditos.trim().length < 3) {
    errors.push('Faltan créditos de imagen/fuente/modelo.');
  }
  if (!input.confirmaLicencia) {
    errors.push('Debes confirmar la declaración de licencia y derechos antes de enviar.');
  }

  if (!/^https?:\/\/\S+$/i.test(input.fuenteUrl.trim())) {
    errors.push('Incluye al menos una URL de fuente documental válida (https://…).');
  } else if (WIKI_PATTERN.test(input.fuenteUrl)) {
    errors.push('Regla HARQ: Wikipedia no se admite como fuente documental.');
  }

  if (input.lat.trim() !== '' || input.lng.trim() !== '') {
    const la = Number(input.lat);
    const ln = Number(input.lng);
    if (!Number.isFinite(la) || la < -90 || la > 90 || !Number.isFinite(ln) || ln < -180 || ln > 180) {
      errors.push('Coordenadas inválidas (lat -90..90, lng -180..180) o déjalas vacías (null).');
    }
  }

  return errors;
}

export function validateRawJsonPackage(rawText: string): { draft?: Partial<PackageDraftInput>; error?: string } {
  if (EXEC_CODE_PATTERN.test(rawText)) {
    return { error: 'Archivo rechazado: contiene código ejecutable o etiquetas prohibidas.' };
  }
  if (EXTERNAL_3D_PATTERN.test(rawText)) {
    return { error: 'Archivo rechazado: contiene enlaces externos de modelos 3D (Sketchfab/Warehouse).' };
  }
  try {
    const obj = JSON.parse(rawText) as Record<string, unknown>;
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
      return { error: 'El paquete debe ser un objeto JSON plano (solo datos).' };
    }
    return {
      draft: {
        ciudad: String(obj.ciudad ?? ''),
        pais: String(obj.pais ?? ''),
        anioRepresentado: String(obj.anioRepresentado ?? ''),
        lat: obj.lat === null || obj.lat === undefined ? '' : String(obj.lat),
        lng: obj.lng === null || obj.lng === undefined ? '' : String(obj.lng),
        descripcion: String(obj.descripcion ?? ''),
        autorNombre: String(obj.autorNombre ?? ''),
        fuenteUrl: Array.isArray(obj.fuentes) ? String(obj.fuentes[0] ?? '') : String(obj.fuenteUrl ?? ''),
        certeza: (['verificada', 'probable', 'hipotetica'].includes(String(obj.certeza)) ? String(obj.certeza) : 'probable') as CertaintyTag,
        licencia: String(obj.licencia ?? ''),
        creditos: String(obj.creditos ?? ''),
        assetsLocales: String(obj.assetsLocales ?? ''),
      },
    };
  } catch {
    return { error: 'JSON inválido. Solo se aceptan paquetes .json de datos.' };
  }
}
