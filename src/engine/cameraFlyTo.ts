import * as THREE from 'three';

/**
 * Zero-dependency organic camera fly-to transition with easeOutExpo curve.
 * Returns a cancel function to avoid competing animations during user input.
 */
export function flyCameraTo(
  camera: THREE.Camera,
  controls: { target: THREE.Vector3; update: () => void },
  targetPos: THREE.Vector3,
  targetLookAt: THREE.Vector3,
  durationMs = 1100,
): () => void {
  const startPos = camera.position.clone();
  const startTarget = controls.target.clone();
  const startTime = performance.now();
  let cancelled = false;
  let rafId = 0;

  const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

  const tick = (now: number) => {
    if (cancelled) return;
    const elapsed = now - startTime;
    const raw = Math.min(elapsed / Math.max(1, durationMs), 1);
    const k = easeOutExpo(raw);

    camera.position.lerpVectors(startPos, targetPos, k);
    controls.target.lerpVectors(startTarget, targetLookAt, k);
    controls.update();

    if (raw < 1) {
      rafId = requestAnimationFrame(tick);
    }
  };

  rafId = requestAnimationFrame(tick);
  return () => {
    cancelled = true;
    if (rafId) cancelAnimationFrame(rafId);
  };
}
