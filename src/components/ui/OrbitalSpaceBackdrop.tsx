import React, { useEffect, useRef } from 'react';

/* ============================================================================
 * HARQ · ORBITAL DEEP-SPACE BACKDROP (ISS / NASA-GRADE CELESTIAL SPHERE)
 * Renders a physically inspired 3D celestial sphere behind the transparent
 * MapLibre 3D Earth globe: 2,400+ spectral stars (O/B/A/F/G/K/M), Milky Way
 * dust band & dark Great Rift, distant orbital Sun corona, and subtle
 * Earth-limb Rayleigh ambient glow — all synced live to globe camera rotation!
 * ============================================================================ */

export interface OrbitalCameraState {
  lng: number;
  lat: number;
  zoom: number;
  bearing: number;
  pitch: number;
}

interface OrbitalSpaceBackdropProps {
  cameraRef: React.MutableRefObject<OrbitalCameraState>;
  dark: boolean;
  historicalMode?: boolean;
  suspended?: boolean;
}

interface Star3D {
  x: number;
  y: number;
  z: number;
  size: number;
  alpha: number;
  color: string;
  twinklePhase: number;
  twinkleSpeed: number;
  bright: boolean;
}

interface DustPuff3D {
  x: number;
  y: number;
  z: number;
  radius: number;
  color: string;
  alpha: number;
  isDarkRift?: boolean;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Realistic Harvard spectral palette (no neon!)
const SPECTRAL_COLORS = [
  '#bcd2ff', // O/B blue-white
  '#dbe7ff', // B/A ice-white
  '#f5f7ff', // A/F pure white
  '#fff7e8', // F/G warm white
  '#ffebc7', // G solar yellow-white
  '#ffd6a3', // K pale amber
  '#ffb88a', // M soft orange-red
];

function pickSpectralColor(r: number): string {
  if (r < 0.14) return SPECTRAL_COLORS[0];
  if (r < 0.34) return SPECTRAL_COLORS[1];
  if (r < 0.62) return SPECTRAL_COLORS[2];
  if (r < 0.78) return SPECTRAL_COLORS[3];
  if (r < 0.90) return SPECTRAL_COLORS[4];
  if (r < 0.97) return SPECTRAL_COLORS[5];
  return SPECTRAL_COLORS[6];
}

// Tilt a celestial point into the galactic plane (~34° inclination)
function galacticToCelestial(lon: number, lat: number): [number, number, number] {
  const cl = Math.cos(lat);
  const gx = cl * Math.cos(lon);
  const gy = Math.sin(lat);
  const gz = cl * Math.sin(lon);
  const tilt = 0.58; // ~33 deg
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);
  const y = gy * ct - gz * st;
  const z = gy * st + gz * ct;
  return [gx, y, z];
}

function generateCelestialData(): { stars: Star3D[]; dust: DustPuff3D[] } {
  const rng = mulberry32(421969);
  const stars: Star3D[] = [];

  // 1. Background uniform isotropic stars (2,200 pinpoint stars across full 4π steradians)
  for (let i = 0; i < 2200; i++) {
    const u = rng() * 2 - 1;
    const theta = rng() * Math.PI * 2;
    const r = Math.sqrt(1 - u * u);
    const mag = Math.pow(rng(), 4.2); // realistic astronomical magnitude distribution
    const bright = mag > 0.78;
    stars.push({
      x: r * Math.cos(theta),
      y: u,
      z: r * Math.sin(theta),
      size: bright ? 1.05 + mag * 0.85 : 0.38 + mag * 0.82,
      alpha: bright ? 0.88 + mag * 0.12 : 0.24 + mag * 0.68,
      color: pickSpectralColor(rng()),
      twinklePhase: rng() * Math.PI * 2,
      twinkleSpeed: 0.55 + rng() * 1.8,
      bright,
    });
  }

  // 2. Concentrated Milky Way band micro-stars (~1,350 dense pinpoint stars along galactic equator)
  for (let i = 0; i < 1350; i++) {
    const lon = rng() * Math.PI * 2;
    // Gaussian-like spread around galactic plane
    const spread = (rng() + rng() + rng() - 1.5) * 0.21;
    const [x, y, z] = galacticToCelestial(lon, spread);
    const mag = Math.pow(rng(), 4.6);
    stars.push({
      x,
      y,
      z,
      size: 0.36 + mag * 0.92,
      alpha: 0.22 + mag * 0.72,
      color: pickSpectralColor(rng() * 0.85),
      twinklePhase: rng() * Math.PI * 2,
      twinkleSpeed: 0.4 + rng() * 1.3,
      bright: mag > 0.85,
    });
  }

  // 3. Soft photographic Milky Way luminous dust clouds & dark interstellar Great Rift
  const dust: DustPuff3D[] = [];
  for (let i = 0; i < 84; i++) {
    const lon = (i / 84) * Math.PI * 2 + (rng() - 0.5) * 0.07;
    const lat = (rng() - 0.5) * 0.15;
    const [x, y, z] = galacticToCelestial(lon, lat);
    // Galactic core brighter near lon ~ 0.65 rad
    const coreProx = Math.max(0, Math.cos(lon - 0.65));
    const warm = coreProx > 0.42 && rng() > 0.4;
    dust.push({
      x,
      y,
      z,
      radius: 0.12 + rng() * 0.15,
      color: warm ? '222, 198, 166' : '142, 180, 232',
      alpha: (0.024 + coreProx * 0.044) * (0.72 + rng() * 0.56),
    });
  }
  // Subtle dark dust absorption rifts bisecting the Milky Way plane
  for (let i = 0; i < 22; i++) {
    const lon = -0.3 + (i / 22) * 2.4;
    const lat = (rng() - 0.5) * 0.045;
    const [x, y, z] = galacticToCelestial(lon, lat);
    dust.push({
      x,
      y,
      z,
      radius: 0.065 + rng() * 0.06,
      color: '2, 4, 10',
      alpha: 0.26 + rng() * 0.14,
      isDarkRift: true,
    });
  }

  return { stars, dust };
}

const CELESTIAL_DATA = generateCelestialData();

export const OrbitalSpaceBackdrop: React.FC<OrbitalSpaceBackdropProps> = ({
  cameraRef,
  dark,
  historicalMode = false,
  suspended = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    // Smoothed orbital orientation for silky celestial rotation
    let curYaw = 0;
    let curPitch = 0;
    let curRoll = 0;
    let initialized = false;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // Distant orbital Sun direction on celestial sphere (visible upper-right orbital limb on initial view)
    const sunDir = { x: 0.31, y: 0.50, z: 0.81 };
    const sunLen = Math.hypot(sunDir.x, sunDir.y, sunDir.z);
    sunDir.x /= sunLen;
    sunDir.y /= sunLen;
    sunDir.z /= sunLen;

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (suspended || width < 2 || height < 2) return;

      const cam = cameraRef.current;
      // Rotate celestial sky opposite to Earth globe drag so stars feel anchored at infinity
      const targetYaw = -(cam.lng * Math.PI) / 180 * 0.65;
      const targetPitch = (cam.lat * Math.PI) / 180 * 0.45 + (cam.pitch * Math.PI) / 180 * 0.45;
      const targetRoll = -(cam.bearing * Math.PI) / 180 * 0.5;

      if (!initialized) {
        curYaw = targetYaw;
        curPitch = targetPitch;
        curRoll = targetRoll;
        initialized = true;
      } else {
        curYaw += (targetYaw - curYaw) * 0.14;
        curPitch += (targetPitch - curPitch) * 0.14;
        curRoll += (targetRoll - curRoll) * 0.14;
      }

      const cosY = Math.cos(curYaw);
      const sinY = Math.sin(curYaw);
      const cosP = Math.cos(curPitch);
      const sinP = Math.sin(curPitch);
      const cosR = Math.cos(curRoll);
      const sinR = Math.sin(curRoll);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const focal = Math.max(width, height) * 0.72;

      // 1. Deep realistic orbital space vacuum background (matching rich midnight slate-navy vignette)
      const bg = ctx.createRadialGradient(cx, cy * 0.92, Math.min(width, height) * 0.1, cx, cy, Math.max(width, height) * 0.88);
      if (historicalMode) {
        bg.addColorStop(0, dark ? '#10141e' : '#182233');
        bg.addColorStop(0.55, dark ? '#080c14' : '#0b1220');
        bg.addColorStop(1, '#03060c');
      } else if (dark) {
        bg.addColorStop(0, '#0f1c2e');
        bg.addColorStop(0.45, '#070e18');
        bg.addColorStop(1, '#03060c');
      } else {
        bg.addColorStop(0, '#142640');
        bg.addColorStop(0.52, '#0a1424');
        bg.addColorStop(1, '#040812');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Helper: rotate 3D celestial point into screen view space
      const project = (vx: number, vy: number, vz: number) => {
        // Yaw around Y
        const x1 = vx * cosY - vz * sinY;
        const z1 = vx * sinY + vz * cosY;
        // Pitch around X
        const y2 = vy * cosP - z1 * sinP;
        const z2 = vy * sinP + z1 * cosP;
        // Roll around Z
        const x3 = x1 * cosR - y2 * sinR;
        const y3 = x1 * sinR + y2 * cosR;
        return { x: x3, y: y3, z: z2 };
      };

      // 2. Milky Way photographic galactic dust band & Great Rift
      const spaceVisibility = Math.max(0.18, Math.min(1, (7.2 - cam.zoom) / 4.2));
      if (spaceVisibility > 0.05) {
        for (let i = 0; i < CELESTIAL_DATA.dust.length; i++) {
          const d = CELESTIAL_DATA.dust[i];
          const p = project(d.x, d.y, d.z);
          if (p.z <= 0.08) continue;
          const sx = cx + (p.x / p.z) * focal;
          const sy = cy - (p.y / p.z) * focal;
          const rad = (d.radius / p.z) * focal;
          if (sx + rad < 0 || sx - rad > width || sy + rad < 0 || sy - rad > height) continue;

          const a = d.alpha * spaceVisibility * Math.min(1, p.z * 1.4);
          const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, rad);
          grad.addColorStop(0, `rgba(${d.color}, ${a.toFixed(4)})`);
          grad.addColorStop(0.55, `rgba(${d.color}, ${(a * 0.42).toFixed(4)})`);
          grad.addColorStop(1, `rgba(${d.color}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(sx, sy, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. Multi-spectral 3D starfield (pinpoint realism + optical glow on mag-1 stars)
      const tSec = now * 0.001;
      for (let i = 0; i < CELESTIAL_DATA.stars.length; i++) {
        const st = CELESTIAL_DATA.stars[i];
        const p = project(st.x, st.y, st.z);
        if (p.z <= 0.12) continue;
        const sx = cx + (p.x / p.z) * focal;
        const sy = cy - (p.y / p.z) * focal;
        if (sx < -6 || sx > width + 6 || sy < -6 || sy > height + 6) continue;

        const twinkle = st.bright
          ? 0.84 + 0.16 * Math.sin(tSec * st.twinkleSpeed + st.twinklePhase)
          : 0.9 + 0.1 * Math.sin(tSec * st.twinkleSpeed + st.twinklePhase);
        const alpha = st.alpha * twinkle * spaceVisibility * Math.min(1, (p.z - 0.12) * 2.5);
        if (alpha < 0.03) continue;

        ctx.globalAlpha = alpha;
        ctx.fillStyle = st.color;

        if (st.bright) {
          // Razor-sharp Hubble/ISS pinpoint corona (tight exponential optical falloff, zero blurry blobs)
          const glowR = st.size * 2.4;
          const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, glowR);
          g.addColorStop(0, '#ffffff');
          g.addColorStop(0.22, `${st.color}88`);
          g.addColorStop(0.5, `${st.color}20`);
          g.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(sx, sy, glowR, 0, Math.PI * 2);
          ctx.fill();

          // Crisp pinpoint star core
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(0.65, st.size * 0.48), 0, Math.PI * 2);
          ctx.fill();

          // Ultra-fine tapered optical diffraction spikes on brightest navigation stars
          if (st.size > 1.58) {
            const arm = st.size * 4.4;
            ctx.globalAlpha = alpha * 0.42;
            ctx.strokeStyle = st.color;
            ctx.lineWidth = 0.55;
            ctx.beginPath();
            ctx.moveTo(sx - arm, sy);
            ctx.lineTo(sx + arm, sy);
            ctx.moveTo(sx, sy - arm);
            ctx.lineTo(sx, sy + arm);
            ctx.stroke();
          }
        } else {
          ctx.beginPath();
          ctx.arc(sx, sy, st.size * 0.58, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      // 4. Distant Orbital Sun Corona (hidden in serene atlas view to match luxury minimal deep space)
      const sp = project(sunDir.x, sunDir.y, sunDir.z);
      if (historicalMode && sp.z > 0.1 && spaceVisibility > 0.1) {
        const sx = cx + (sp.x / sp.z) * focal;
        const sy = cy - (sp.y / sp.z) * focal;
        const outerR = Math.min(width, height) * 0.34;
        const sunFade = Math.min(1, (sp.z - 0.1) * 2.2) * spaceVisibility;

        const corona = ctx.createRadialGradient(sx, sy, 0, sx, sy, outerR);
        corona.addColorStop(0, `rgba(255, 253, 246, ${(0.96 * sunFade).toFixed(3)})`);
        corona.addColorStop(0.018, `rgba(255, 242, 206, ${(0.68 * sunFade).toFixed(3)})`);
        corona.addColorStop(0.075, `rgba(255, 214, 152, ${(0.18 * sunFade).toFixed(3)})`);
        corona.addColorStop(0.22, `rgba(116, 174, 248, ${(0.085 * sunFade).toFixed(3)})`);
        corona.addColorStop(0.55, `rgba(52, 102, 188, ${(0.025 * sunFade).toFixed(3)})`);
        corona.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = corona;
        ctx.beginPath();
        ctx.arc(sx, sy, outerR, 0, Math.PI * 2);
        ctx.fill();

        // Crisp photographic solar disc pinpoint
        ctx.globalAlpha = 0.95 * sunFade;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(sx, sy, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        // Subtle horizontal optical anamorphic lens streak
        const streakW = outerR * 0.52;
        const streak = ctx.createLinearGradient(sx - streakW, sy, sx + streakW, sy);
        streak.addColorStop(0, 'rgba(180,215,255,0)');
        streak.addColorStop(0.42, `rgba(210,232,255,${(0.14 * sunFade).toFixed(3)})`);
        streak.addColorStop(0.5, `rgba(255,252,240,${(0.42 * sunFade).toFixed(3)})`);
        streak.addColorStop(0.58, `rgba(210,232,255,${(0.14 * sunFade).toFixed(3)})`);
        streak.addColorStop(1, 'rgba(180,215,255,0)');
        ctx.fillStyle = streak;
        ctx.fillRect(sx - streakW, sy - 0.8, streakW * 2, 1.6);
      }

      // 5. Subtle Earth Orbital Ionosphere / Rayleigh Back-Glow + Fine Luminous Orbital Rings
      if (cam.zoom < 4.6) {
        const limbFactor = Math.max(0, Math.min(1, (4.6 - cam.zoom) / 2.6));
        const globeCy = height * 0.49;
        const globeApproxR = Math.min(width, height) * (0.295 + Math.max(0, cam.zoom - 1.35) * 0.105);
        const rimGrad = ctx.createRadialGradient(
          cx,
          globeCy,
          globeApproxR * 0.72,
          cx,
          globeCy,
          globeApproxR * 1.56
        );
        if (historicalMode) {
          rimGrad.addColorStop(0, `rgba(218, 178, 108, ${(0.2 * limbFactor).toFixed(3)})`);
          rimGrad.addColorStop(0.5, `rgba(72, 128, 210, ${(0.12 * limbFactor).toFixed(3)})`);
          rimGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        } else {
          rimGrad.addColorStop(0, `rgba(116, 186, 255, ${(0.3 * limbFactor).toFixed(3)})`);
          rimGrad.addColorStop(0.42, `rgba(68, 132, 208, ${(0.16 * limbFactor).toFixed(3)})`);
          rimGrad.addColorStop(0.76, `rgba(24, 58, 112, ${(0.06 * limbFactor).toFixed(3)})`);
          rimGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        }
        ctx.fillStyle = rimGrad;
        ctx.fillRect(0, 0, width, height);

        // Luminous intersecting blue-ice & champagne-gold astrolabe orbital rings around Earth
        if (!historicalMode) {
          ctx.save();
          // Outer wide equatorial orbit ring (icy blue-white hairline)
          ctx.strokeStyle = `rgba(156, 206, 255, ${(0.28 * limbFactor).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(cx, globeCy, globeApproxR * 1.88, globeApproxR * 0.44, 0, 0, Math.PI * 2);
          ctx.stroke();

          // Cardinal degree ticks on outer equatorial orbit
          for (let i = 0; i < 36; i++) {
            const a = (i / 36) * Math.PI * 2;
            const inner = i % 9 === 0 ? 0.96 : 0.982;
            const outer = i % 9 === 0 ? 1.04 : 1.015;
            ctx.strokeStyle = `rgba(218, 232, 255, ${((i % 9 === 0 ? 0.34 : 0.14) * limbFactor).toFixed(3)})`;
            ctx.lineWidth = i % 9 === 0 ? 1.1 : 0.7;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(a) * globeApproxR * 1.88 * inner, globeCy + Math.sin(a) * globeApproxR * 0.44 * inner);
            ctx.lineTo(cx + Math.cos(a) * globeApproxR * 1.88 * outer, globeCy + Math.sin(a) * globeApproxR * 0.44 * outer);
            ctx.stroke();
          }

          // Tilted elliptical orbit A (champagne gold arc)
          ctx.strokeStyle = `rgba(232, 200, 134, ${(0.34 * limbFactor).toFixed(3)})`;
          ctx.lineWidth = 0.95;
          ctx.beginPath();
          ctx.ellipse(cx, globeCy, globeApproxR * 1.38, globeApproxR * 0.72, -0.34, 0, Math.PI * 2);
          ctx.stroke();

          // Tilted elliptical orbit B (cool blue-white cross arc)
          ctx.strokeStyle = `rgba(148, 202, 255, ${(0.26 * limbFactor).toFixed(3)})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.ellipse(cx, globeCy, globeApproxR * 1.34, globeApproxR * 0.64, 0.38, 0, Math.PI * 2);
          ctx.stroke();

          // Inner fine meridian circle framing the globe
          ctx.strokeStyle = `rgba(236, 208, 152, ${(0.22 * limbFactor).toFixed(3)})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.arc(cx, globeCy, globeApproxR * 1.07, 0, Math.PI * 2);
          ctx.stroke();

          // Faint luminous orbital satellite nodes along the ellipses
          const nodes = [
            { rx: 1.38, ry: 0.72, rot: -0.34, ang: 0.62 + tSec * 0.015, col: '245, 223, 176' },
            { rx: 1.38, ry: 0.72, rot: -0.34, ang: 3.45 + tSec * 0.015, col: '245, 223, 176' },
            { rx: 1.34, ry: 0.64, rot: 0.38, ang: 2.35 - tSec * 0.012, col: '186, 224, 255' },
            { rx: 1.88, ry: 0.44, rot: 0, ang: 0.14, col: '245, 223, 176' },
            { rx: 1.88, ry: 0.44, rot: 0, ang: 3.12, col: '186, 224, 255' },
          ];
          for (const nd of nodes) {
            const ex = Math.cos(nd.ang) * globeApproxR * nd.rx;
            const ey = Math.sin(nd.ang) * globeApproxR * nd.ry;
            const nx = cx + ex * Math.cos(nd.rot) - ey * Math.sin(nd.rot);
            const ny = globeCy + ex * Math.sin(nd.rot) + ey * Math.cos(nd.rot);
            const glow = ctx.createRadialGradient(nx, ny, 0, nx, ny, 8);
            glow.addColorStop(0, `rgba(${nd.col}, ${(0.95 * limbFactor).toFixed(3)})`);
            glow.addColorStop(0.35, `rgba(${nd.col}, ${(0.4 * limbFactor).toFixed(3)})`);
            glow.addColorStop(1, `rgba(${nd.col}, 0)`);
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(nx, ny, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fff9ec';
            ctx.beginPath();
            ctx.arc(nx, ny, 1.8, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [cameraRef, dark, historicalMode, suspended]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none select-none z-0"
    />
  );
};
