import { useEffect, type RefObject } from 'react';
import { animate, createSpring, stagger } from 'animejs';

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export interface SpringEntranceOptions {
  /** Initial Y offset in px (compositor translateY) */
  y?: number;
  /** Initial scale (never 0 per Emil Kowalski rules — defaults to 0.965) */
  scale?: number;
  /** Delay in ms */
  delay?: number;
  /** Spring stiffness */
  stiffness?: number;
  /** Spring damping */
  damping?: number;
}

/**
 * Spring-physics entrance transition powered by animejs v5.
 * Strictly animates GPU-composited properties (opacity, transform) and respects
 * `prefers-reduced-motion`.
 */
export function useHarqSpringEntrance(
  ref: RefObject<HTMLElement | null>,
  deps: ReadonlyArray<unknown> = [],
  opts: SpringEntranceOptions = {},
): void {
  const { y = 12, scale = 0.97, delay = 0, stiffness = 280, damping = 26 } = opts;

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const anim = animate(el, {
      opacity: [0, 1],
      translateY: [y, 0],
      scale: [scale, 1],
      delay,
      ease: createSpring({ stiffness, damping, mass: 1 }),
    });

    return () => {
      anim.pause();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/**
 * Staggered spring reveal for grids, lists, and layered panels.
 * Runs quickly (< ~450ms total) so high-frequency navigation never feels sluggish.
 */
export function useHarqStaggerReveal(
  containerRef: RefObject<HTMLElement | null>,
  selector: string,
  deps: ReadonlyArray<unknown> = [],
): void {
  useEffect(() => {
    const root = containerRef.current;
    if (!root || prefersReducedMotion()) return;

    const targets = Array.from(root.querySelectorAll<HTMLElement>(selector)).slice(0, 18);
    if (!targets.length) return;

    const anim = animate(targets, {
      opacity: [0, 1],
      translateY: [10, 0],
      scale: [0.975, 1],
      delay: stagger(28, { start: 20 }),
      ease: createSpring({ stiffness: 300, damping: 28, mass: 0.9 }),
    });

    return () => {
      anim.pause();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
