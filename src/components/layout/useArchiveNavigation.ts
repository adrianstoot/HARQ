import { useCallback, useEffect, useRef, useState } from 'react';
import type { AppScreen, Work3DId } from '@/types/harq';

export type Visit =
  | { page: 'start' | 'catalog' | 'concrete' | 'alarife' | 'downloads' | 'quizz' }
  | { page: 'ancient-globe'; rhodes?: 'city' | 'tour' }
  | { page: 'codex'; authorId?: string; chingPlateId?: string }
  | { page: 'record'; workId: string }
  | { page: 'work3d'; workId: Work3DId }
  | { page: 'cities'; workId?: string }
  | { page: 'globe'; mode?: 'atlas' | 'reference' | 'historical-explore' | 'historical-documentary' | 'world-snapshot'; workId?: string; epochId?: string; snapshotId?: string };
export type Frame = Visit & { key: number };
const first: Frame[] = new URLSearchParams(location.search).get('ciudad') === 'rodas'
  ? [{page:'ancient-globe', rhodes:'city', key:0}]
  : [{page:'start', key:0}];

// Store just route identifiers in history. Live frames retain their own selection,
// camera and scroll position while a record or study is on top.
export function useArchiveNavigation() {
  const [trail, show] = useState(first);
  const latest = useRef(trail);
  const serial = useRef(0);
  const session = useRef(Date.now());

  useEffect(() => {
    const readHistory = (event: PopStateEvent) => {
      const restored = event.state?.harqSession === session.current ? event.state.trail : first;
      latest.current = restored;
      show(restored);
    };
    window.addEventListener('popstate', readHistory);
    return () => window.removeEventListener('popstate', readHistory);
  }, []);

  const setTrail = useCallback((next: Frame[], replace = false) => {
    try {
      const entry = {harqSession:session.current, trail:next};
      if (replace) history.replaceState(entry, '');
      else history.pushState(entry, '');
    } catch { /* In a restricted embedded browser the in-app back button still works. */ }
    latest.current = next;
    show(next);
  }, []);

  const push = useCallback((visit: Visit) => {
    const key = ++serial.current;
    setTrail([...latest.current, {...visit, key}]);
  }, [setTrail]);
  const back = useCallback(() => {
    const prev = latest.current;
    if (prev.length < 2) return;
    if (history.state?.harqSession === session.current && history.state?.trail?.length === prev.length) history.back();
    else setTrail(prev.slice(0,-1), true);
  }, [setTrail]);

  const navigate = useCallback((page: AppScreen) => {
    if (page === 'work3d') return;
    const prev = latest.current;
    const root = prev[0];
    if (root.page === page) {
      if (prev.length > 1) setTrail([root]);
    } else setTrail([{page, key: ++serial.current}]);
  }, [setTrail]);

  const switchStudio = useCallback((workId: Work3DId) => {
    const prev = latest.current;
    setTrail([...prev.slice(0,-1), {page:'work3d', workId, key: ++serial.current}],true);
  }, [setTrail]);
  return {trail, push, back, navigate, switchStudio};
}
