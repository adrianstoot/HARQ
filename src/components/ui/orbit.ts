export const cycle = (index: number, count: number) => ((index % count) + count) % count;

// Keep the sign at a half-turn (two-item collections). Otherwise take the
// shortest path, including when moving from the last item to the first.
export function orbitDistance(delta: number, count: number) {
  if (count < 2) return 0;
  const d = delta % count;
  return Math.abs(d) > count / 2 ? d - Math.sign(d) * count : d;
}

// Analytic critically damped spring, in cards and seconds. No accumulated
// timestep error after a slow frame or when the tab has been in the background.
export function orbitSpring(x: number, v: number, seconds: number) {
  const omega = 15;
  const b = v + omega * x;
  const decay = Math.exp(-omega * seconds);
  return { x: (x + b * seconds) * decay, v: (v - omega * b * seconds) * decay };
}

// A shallower arc keeps faces visible. The outer portraits fade into the backdrop.
export function portraitPose(offset: number, compact: boolean) {
  const d = Math.min(5,Math.abs(offset));
  const positions = compact ? [0,45,65,84,95,108] : [0,21,35.6,45,53,60];
  const index = Math.min(4,Math.floor(d));
  return {
    x: Math.sign(offset)*(positions[index] + (positions[index+1]-positions[index])*(d-index)),
    y: -8 - Math.min(3,d)*2.1,
    yaw: -Math.sign(offset)*Math.min(d*19,48),
    scale: Math.pow(.79,d),
    opacity: Math.max(0,1 - d*.24),
  };
}

// The angle between exhibits closes up at the back. Reserve a legible front arc,
// even for a filtered collection with just two or three items.
export function orbitWindow(index: number, count: number) {
  const size = Math.min(count, 11);
  return Array.from({ length: size }, (_, i) => {
    const offset = i - Math.floor((size - 1) / 2);
    return { offset, index: cycle(index + offset, count) };
  });
}

// x, y (percent of the stage), scale, yaw, opacity. Interpolate the same poses
// for a free drag and a snap to avoid jumping on release.
const wide = [
  [0, 4, 1, 0, 1], [33.8, 1, .71, 46, 1], [37.5, -12, .55, 62, .9],
  [27, -21, .449, 34, .82], [10, -26, .412, 10, .74],
  [0, -27, .39, 0, 0],
];
const narrow = [
  [0, 3, 1, 0, 1], [49, 1, .79, 50, 1], [39, -14, .52, 48, .85],
  [25, -24, .38, 35, .76], [9, -28, .32, 12, .68],
  [0, -28, .29, 0, 0],
];

export function orbitPose(offset: number, count: number, compact: boolean) {
  const positions = compact ? narrow : wide;
  const n = Math.abs(offset);
  let u = n;
  if (count === 1) return { x: 0, y: 0, scale: 1, yaw: 0, opacity: 1 };
  // Two plates exchange places via the rear of the turntable.
  if (count === 2 && n > .5) u = .5 + (n - .5) * 9;
  // Spread small collections across the arc without overlapping the opposite card.
  if (count > 3 && count < 9 && n > 1) {
    u = 1 + (n - 1) * (count % 2 ? 3 / ((count-3)/2) : 4 / (count/2-1));
  }
  u = Math.min(u, 5);
  const a = Math.min(Math.floor(u), 4);
  const [x,y,scale,yaw,opacity] = positions[a].map((v,i) =>
    v + (positions[a+1][i]-v)*(u-a));
  const opposite = count < 9 && count % 2 === 0;
  return { x: x*Math.sign(offset), y, scale, yaw: -yaw*Math.sign(offset), opacity: opposite ? Math.max(.74,opacity) : opacity };
}

// Shared by the initial render and the animation loop. A wrapping portrait
// passes behind the central plate instead of flying across the foreground.
export function orbitStyle(offset: number, count: number, compact: boolean, authors: boolean) {
  const d = orbitDistance(offset, count);
  const pose = authors && count !== 2 ? portraitPose(d, compact) : orbitPose(d, count, compact);
  const seam = count / 2 - Math.abs(d);
  if (count > 2 && (authors || count % 2 !== 0) && seam < .5) {
    pose.opacity *= Math.max(0, seam * 2);
  }
  return {
    zIndex: Math.round(30 - Math.abs(d) * 4),
    opacity: pose.opacity,
    pointerEvents: pose.opacity ? 'auto' as const : 'none' as const,
    transform: `translate(-50%, -50%) translate3d(${pose.x}cqw,${pose.y}cqh,0) perspective(calc(var(--frame)*2.1)) rotateY(${pose.yaw}deg) scale(${pose.scale})`,
  };
}
