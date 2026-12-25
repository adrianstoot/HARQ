/**
 * Deep linking helper compatible with HARQ's HashRouter (#/ruta?params).
 * Allows sharing exact monument views, active layers, section cuts and historical years.
 */

export interface ViewerLinkState {
  capa?: string;
  corte?: boolean;
  anio?: number;
  escala?: boolean;
}

export function readViewerParams(): ViewerLinkState {
  const hash = window.location.hash;
  const queryIndex = hash.indexOf('?');
  if (queryIndex === -1) return {};

  const params = new URLSearchParams(hash.slice(queryIndex + 1));
  const rawAnio = params.get('anio');
  const parsedAnio = rawAnio !== null ? Number(rawAnio) : undefined;
  return {
    capa: params.get('capa') || undefined,
    corte: params.get('corte') === 'true' ? true : params.get('corte') === 'false' ? false : undefined,
    anio: parsedAnio !== undefined && Number.isFinite(parsedAnio) ? parsedAnio : undefined,
    escala: params.get('escala') === 'true' ? true : params.get('escala') === 'false' ? false : undefined,
  };
}

export function updateViewerParams(next: ViewerLinkState): void {
  const hash = window.location.hash || '#/bienvenida';
  const [routePath, existingQuery = ''] = hash.split('?');
  const params = new URLSearchParams(existingQuery);

  if (next.capa !== undefined) {
    if (next.capa) params.set('capa', next.capa);
    else params.delete('capa');
  }
  if (next.corte !== undefined) {
    if (next.corte) params.set('corte', 'true');
    else params.delete('corte');
  }
  if (next.anio !== undefined) {
    if (Number.isFinite(next.anio)) params.set('anio', String(Math.round(next.anio)));
    else params.delete('anio');
  }
  if (next.escala !== undefined) {
    if (next.escala) params.set('escala', 'true');
    else params.delete('escala');
  }

  const queryString = params.toString();
  const nextHash = queryString ? `${routePath}?${queryString}` : routePath;
  if (nextHash !== hash) {
    window.history.replaceState(null, '', nextHash);
  }
}
