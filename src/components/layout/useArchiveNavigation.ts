import { useCallback, useEffect, useRef, useState } from 'react';
import type { AppScreen, Work3DId } from '@/types/harq';

export const WELCOME_SEEN_KEY = 'harq_welcome_seen_v1';

export type Visit =
  | { page: 'start'; welcome?: boolean }
  | { page: 'atelier'; site?:string }
  | { page: 'catalog' | 'concrete' | 'alarife' | 'downloads' | 'quizz' | 'harte' | 'geo' | 'daily' | 'timeline' | 'campaign' | 'civilizations' | 'concepts' | 'constructor' | 'community' | 'admin' }
  | { page: 'worlds'; worldId?: string }
  | { page: 'ancient-globe'; visitId?:string; rhodes?: 'city' | 'tour' }
  | { page: 'codex'; authorId?: string; chingPlateId?: string }
  | { page: 'record'; workId: string }
  | { page: 'work3d'; workId: Work3DId }
  | { page: 'cities'; workId?: string }
  | { page: 'notfound'; path: string }
  | { page: 'globe'; visitId?:string; mode?: 'atlas' | 'reference' | 'historical-explore' | 'historical-documentary' | 'world-snapshot'; workId?: string; epochId?: string; snapshotId?: string };

export type Frame = Visit & { key: number };

export function hasSeenWelcome(): boolean {
  try {
    return localStorage.getItem(WELCOME_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

export function markWelcomeSeen(): void {
  try {
    localStorage.setItem(WELCOME_SEEN_KEY, '1');
  } catch {
    // ignore storage restrictions
  }
}

export function visitToHash(visit: Visit): string {
  switch (visit.page) {
    case 'start':
      return visit.welcome ? '#/bienvenida' : '#/inicio';
    case 'globe':
      if (visit.visitId) return '#/globo/visita/' + encodeURIComponent(visit.visitId);
      if (visit.mode === 'world-snapshot' && visit.snapshotId) return `#/globo/epoca/${encodeURIComponent(visit.snapshotId)}`;
      if (visit.mode === 'historical-documentary' || visit.mode === 'historical-explore') {
        return `#/globo/historia${visit.epochId ? `/${encodeURIComponent(visit.epochId)}` : ''}`;
      }
      return visit.workId ? `#/globo/obra/${encodeURIComponent(visit.workId)}` : '#/globo';
    case 'ancient-globe':
      if (visit.visitId) return '#/mundo-antiguo/visita/' + encodeURIComponent(visit.visitId);
      if (visit.rhodes === 'tour') return '#/mundo-antiguo/rodas/tour';
      if (visit.rhodes === 'city') return '#/mundo-antiguo/rodas';
      return '#/mundo-antiguo';
    case 'atelier': return visit.site ? '#/atelier/'+encodeURIComponent(visit.site) : '#/atelier';
    case 'catalog':
      return '#/obras';
    case 'record':
      return `#/obra/${encodeURIComponent(visit.workId)}`;
    case 'cities':
      return visit.workId ? `#/ciudades/${encodeURIComponent(visit.workId)}` : '#/ciudades';
    case 'codex':
      return visit.authorId ? `#/codex/${encodeURIComponent(visit.authorId)}` : '#/codex';
    case 'harte':
      return '#/harte';
    case 'geo':
      return '#/geo';
    case 'daily':
      return '#/reto-diario';
    case 'timeline':
      return '#/linea-de-tiempo';
    case 'worlds':
      return visit.worldId ? `#/mundos/${encodeURIComponent(visit.worldId)}` : '#/mundos';
    case 'campaign':
      return '#/campana';
    case 'civilizations':
      return '#/civilizaciones';
    case 'concepts':
      return '#/conceptos';
    case 'constructor':
      return '#/constructor';
    case 'community':
      return '#/comunidad';
    case 'admin':
      return '#/admin';
    case 'downloads':
      return '#/descargas';
    case 'quizz':
      return '#/quizz';
    case 'concrete':
      return '#/hormigon';
    case 'alarife':
      return '#/alarife';
    case 'notfound':
      return `#/${visit.path}`;
    case 'work3d':
      return visit.workId === 'ronchamp' || visit.workId === 'presa-hoover'
        ? `#/obra/${visit.workId}/visita-3d`
        : `#/3d/${encodeURIComponent(visit.workId)}`;
  }
}

export function parseHashToVisit(rawHash: string): Visit | null {
  const rawClean = rawHash.replace(/^#\/?/, '').trim();
  if (!rawClean) return null;
  const clean = rawClean.split('?')[0];
  if (!clean) return null;
  const parts = clean.split('/').map((p) => {
    try { return decodeURIComponent(p); } catch { return p; }
  });
  const [head, arg1, arg2] = parts;
  switch (head) {
    case 'bienvenida':
      return { page: 'start', welcome: true };
    case 'inicio':
      return { page: 'start', welcome: false };
    case 'globo':
      if (arg1 === 'visita' && arg2) return { page: 'globe', visitId: arg2 };
      if (arg1 === 'obra' && arg2) return { page: 'globe', mode: 'atlas', workId: arg2 };
      if (arg1 === 'epoca' && arg2) return { page: 'globe', mode: 'world-snapshot', snapshotId: arg2 };
      if (arg1 === 'historia') return { page: 'globe', mode: 'historical-explore', epochId: arg2 };
      return { page: 'globe' };
    case 'mundo-antiguo':
      if (arg1 === 'visita' && arg2) return { page: 'ancient-globe', visitId: arg2 };
      if (arg1 === 'rodas' && arg2 === 'tour') return { page: 'ancient-globe', rhodes: 'tour' };
      if (arg1 === 'rodas') return { page: 'ancient-globe', rhodes: 'city' };
      return { page: 'ancient-globe' };
    case 'atelier': return { page:'atelier', site:arg1 };
    case 'obras':
      return { page: 'catalog' };
    case 'obra':
      if ((arg1 === 'ronchamp' || arg1 === 'presa-hoover') && arg2 === 'visita-3d') {
        return { page: 'work3d', workId: arg1 };
      }
      if (arg1 === 'panteon' && arg2 === 'constructor') {
        return { page: 'constructor' };
      }
      return arg1 ? { page: 'record', workId: arg1 } : { page: 'catalog' };
    case 'ciudades':
      return arg1 ? { page: 'cities', workId: arg1 } : { page: 'cities' };
    case 'codex':
      return arg1 ? { page: 'codex', authorId: arg1 } : { page: 'codex' };
    case 'harte':
      return { page: 'harte' };
    case 'geo':
      return { page: 'globe', mode: 'atlas' };
    case 'daily':
    case 'reto-diario':
      return { page: 'daily' };
    case 'timeline':
    case 'linea-de-tiempo':
      return { page: 'timeline' };
    case 'worlds':
    case 'mundos':
      return arg1 ? { page: 'worlds', worldId: arg1 } : { page: 'worlds' };
    case 'campaign':
    case 'campana':
      return { page: 'campaign' };
    case 'civilizations':
    case 'civilizaciones':
      return { page: 'civilizations' };
    case 'concepts':
    case 'conceptos':
      return { page: 'concepts' };
    case 'constructor':
      return { page: 'constructor' };
    case 'comunidad':
      return { page: 'community' };
    case 'admin':
      return { page: 'admin' };
    case 'descargas':
      return { page: 'downloads' };
    case 'quiz':
    case 'quizz':
      return { page: 'quizz' };
    case 'hormigon':
      return { page: 'concrete' };
    case 'alarife':
      return { page: 'alarife' };
    case '3d':
      return arg1 ? { page: 'work3d', workId: arg1 as Work3DId } : { page: 'globe' };
    default:
      return { page: 'notfound', path: clean };
  }
}

function getInitialTrail(): Frame[] {
  if (new URLSearchParams(location.search).get('ciudad') === 'rodas') {
    return [{ page: 'ancient-globe', rhodes: 'city', key: 0 }];
  }
  const fromHash = parseHashToVisit(location.hash);
  if (fromHash) {
    if (fromHash.page === 'record') {
      return [{ page: 'globe', key: 0 }, { ...fromHash, key: 1 }];
    }
    if (fromHash.page === 'work3d' && fromHash.workId === 'ronchamp') {
      return [{ page: 'globe', key: 0 }, { page: 'record', workId: 'ronchamp', key: 1 }, { ...fromHash, key: 2 }];
    }
    return [{ ...fromHash, key: 0 }];
  }
  if (hasSeenWelcome()) {
    return [{ page: 'globe', key: 0 }];
  }
  return [{ page: 'start', welcome: true, key: 0 }];
}

// Store route identifiers in history + readable hash URLs for direct links.
// Live frames retain their own selection, camera and scroll position while a record or study is on top.
export function useArchiveNavigation() {
  const [trail, show] = useState<Frame[]>(getInitialTrail);
  const latest = useRef(trail);
  const serial = useRef(trail.length);
  const session = useRef(Date.now());
  const writingHash = useRef(false);

  const syncHash = useCallback((frame: Frame, replace: boolean) => {
    const targetHash = visitToHash(frame);
    const currentBase = location.hash.split('?')[0];
    // An initial deep link also needs its frame key in history, so Back resumes the live city search.
    if (currentBase === targetHash && history.state?.harqSession === session.current) return;
    writingHash.current = true;
    try {
      const entry = { harqSession: session.current, trail: latest.current };
      if (replace) history.replaceState(entry, '', targetHash);
      else history.pushState(entry, '', targetHash);
    } catch {
      try { location.hash = targetHash; } catch { /* restricted browser */ }
    } finally {
      window.setTimeout(() => { writingHash.current = false; }, 0);
    }
  }, []);

  useEffect(() => {
    const top = latest.current[latest.current.length - 1];
    syncHash(top, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const readHistory = (event: PopStateEvent) => {
      if (event.state?.harqSession === session.current && Array.isArray(event.state.trail)) {
        latest.current = event.state.trail;
        show(event.state.trail);
        return;
      }
      const parsed = parseHashToVisit(location.hash);
      if (parsed) {
        const next: Frame[] = parsed.page === 'record'
          ? [{ page: 'globe', key: ++serial.current }, { ...parsed, key: ++serial.current }]
          : [{ ...parsed, key: ++serial.current }];
        latest.current = next;
        show(next);
      }
    };
    const readHash = () => {
      if (writingHash.current) return;
      const parsed = parseHashToVisit(location.hash);
      if (!parsed) return;
      const curTop = latest.current[latest.current.length - 1];
      if (visitToHash(curTop) === visitToHash(parsed)) return;
      const next: Frame[] = parsed.page === 'record'
        ? [{ page: 'globe', key: ++serial.current }, { ...parsed, key: ++serial.current }]
        : [{ ...parsed, key: ++serial.current }];
      latest.current = next;
      show(next);
    };
    window.addEventListener('popstate', readHistory);
    window.addEventListener('hashchange', readHash);
    return () => {
      window.removeEventListener('popstate', readHistory);
      window.removeEventListener('hashchange', readHash);
    };
  }, []);

  const setTrail = useCallback((next: Frame[], replace = false) => {
    latest.current = next;
    const top = next[next.length - 1];
    const targetHash = visitToHash(top);
    writingHash.current = true;
    try {
      const entry = { harqSession: session.current, trail: next };
      if (replace) history.replaceState(entry, '', targetHash);
      else history.pushState(entry, '', targetHash);
    } catch {
      try { location.hash = targetHash; } catch { /* ignore */ }
    } finally {
      window.setTimeout(() => { writingHash.current = false; }, 0);
    }
    show(next);
  }, []);

  const push = useCallback((visit: Visit) => {
    const key = ++serial.current;
    setTrail([...latest.current, { ...visit, key }]);
  }, [setTrail]);

  const back = useCallback(() => {
    const prev = latest.current;
    if (prev.length < 2) return;
    if (history.state?.harqSession === session.current && history.state?.trail?.length === prev.length) {
      history.back();
    } else {
      setTrail(prev.slice(0, -1), true);
    }
  }, [setTrail]);

  const navigate = useCallback((page: AppScreen) => {
    if (page === 'work3d') return;
    const prev = latest.current;
    const root = prev[0];
    const nextRoot: Frame = page === 'start'
      ? { page: 'start', welcome: false, key: ++serial.current }
      : { page, key: ++serial.current };
    if (root.page === page && (root.page !== 'start' || !root.welcome)) {
      if (prev.length > 1) setTrail([root]);
    } else {
      setTrail([nextRoot]);
    }
  }, [setTrail]);

  const switchStudio = useCallback((workId: Work3DId) => {
    const prev = latest.current;
    setTrail([...prev.slice(0, -1), { page: 'work3d', workId, key: ++serial.current }], true);
  }, [setTrail]);

  const switchStudy = useCallback((site: string) => {
    const prev = latest.current;
    const frame = prev[prev.length-1];
    if (frame.page === 'atelier' && frame.site !== site) {
      setTrail([...prev.slice(0,-1), { ...frame, site }], true);
    }
  }, [setTrail]);

  return { trail, push, back, navigate, switchStudio, switchStudy };
}
