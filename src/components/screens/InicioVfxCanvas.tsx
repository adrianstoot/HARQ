import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export interface InicioSlideConfig {
  id: string;
  workId: string;
  era: { es: string; en: string };
  title: { es: string; en: string };
  place: { es: string; en: string };
  image: string;
  coolTint: [number, number, number];
  warmTint: [number, number, number];
  gradeStrength: number;
  brightness: number;
  focus: [number, number];
}

interface InicioVfxCanvasProps {
  slides: InicioSlideConfig[];
  activeIndex: number;
  transitionMs: number;
  entering: boolean;
  reduced: boolean;
  suspended: boolean;
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision mediump float;

  uniform sampler2D uTexA;
  uniform sampler2D uTexB;
  uniform float uAspectTexA;
  uniform float uAspectTexB;
  uniform float uAspectScreen;
  uniform vec2 uFocusA;
  uniform vec2 uFocusB;
  uniform vec3 uCoolA;
  uniform vec3 uWarmA;
  uniform float uGradeA;
  uniform float uBrightA;
  uniform vec3 uCoolB;
  uniform vec3 uWarmB;
  uniform float uGradeB;
  uniform float uBrightB;
  uniform float uProgress;
  uniform float uTime;
  uniform float uZoom;
  uniform vec2 uMouse;
  uniform float uEnter;

  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i + vec2(0.0, 0.0)), hash21(i + vec2(1.0, 0.0)), u.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * noise2(p);
      p *= 2.04;
      a *= 0.5;
    }
    return v;
  }

  vec2 coverUv(vec2 uv, float texAspect, float screenAspect, vec2 focus, float zoom, vec2 drift) {
    vec2 centered = (uv - 0.5) / zoom + 0.5 + drift;
    vec2 outUv = centered;
    if (screenAspect > texAspect) {
      float scale = texAspect / screenAspect;
      outUv.y = (centered.y - 0.5) * scale + 0.5 + (focus.y - 0.5) * (1.0 - scale);
    } else {
      float scale = screenAspect / texAspect;
      outUv.x = (centered.x - 0.5) * scale + 0.5 + (focus.x - 0.5) * (1.0 - scale);
    }
    return clamp(outUv, vec2(0.002), vec2(0.998));
  }

  vec3 gradePlate(vec3 col, vec2 uv, vec3 coolTint, vec3 warmTint, float strength, float bright) {
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    // Soft twilight split-toning: cool slate sky upper-left, warm amber dusk right horizon
    float skyBias = smoothstep(0.28, 0.96, uv.y) * (1.0 - 0.55 * uv.x);
    float duskBias = smoothstep(0.18, 1.0, uv.x) * smoothstep(0.10, 0.72, uv.y) * (1.0 - smoothstep(0.75, 1.0, uv.y));
    float waterSheen = (1.0 - smoothstep(0.0, 0.42, uv.y)) * 0.25;

    vec3 graded = mix(col, vec3(luma), 0.12 * strength);
    graded = mix(graded, graded * (coolTint * 2.15 + 0.42), clamp(skyBias * strength * 0.65, 0.0, 0.55));
    graded += warmTint * (duskBias * strength * 0.30);
    graded += warmTint * waterSheen * strength * 0.14;

    // Gentle highlight roll-off so sunlit stucco stays rich twilight cream (never blown white)
    float hiRoll = smoothstep(0.60, 1.0, luma);
    graded = mix(graded, graded * (0.76 + warmTint * 0.16), hiRoll * 0.72);
    graded = pow(max(graded, vec3(0.0)), vec3(1.06)) * bright;
    return graded;
  }

  void main() {
    float t = uProgress;
    // Ease cubic for liquid dissolve
    float ease = t * t * (3.0 - 2.0 * t);

    // Subtle parallax drift + camera zoom + cinematic enter push-in
    vec2 driftA = uMouse * 0.014;
    vec2 driftB = uMouse * 0.014;
    float enterZoom = 1.0 + uEnter * uEnter * 0.14;
    float zoomA = (uZoom + ease * 0.045) * enterZoom;
    float zoomB = (1.01 + (1.0 - ease) * 0.035 + (uZoom - 1.0) * 0.35) * enterZoom;

    // Organic optical ripple during transition only
    float env = sin(ease * 3.14159265);
    float n = fbm(vUv * 3.4 + vec2(uTime * 0.05, -uTime * 0.03));
    vec2 warp = (vec2(n, fbm(vUv * 3.4 + 4.1)) - 0.5) * 0.022 * env;

    vec2 uvA = coverUv(vUv + warp * ease, uAspectTexA, uAspectScreen, uFocusA, zoomA, driftA);
    vec2 uvB = coverUv(vUv - warp * (1.0 - ease), uAspectTexB, uAspectScreen, uFocusB, zoomB, driftB);

    vec3 rawA = texture2D(uTexA, uvA).rgb;
    vec3 rawB = texture2D(uTexB, uvB).rgb;

    vec3 colA = gradePlate(rawA, vUv, uCoolA, uWarmA, uGradeA, uBrightA);
    vec3 colB = gradePlate(rawB, vUv, uCoolB, uWarmB, uGradeB, uBrightB);

    // Luminance + horizontal golden sweep dissolve mask
    float field = mix(n, 1.0 - vUv.x * 0.55 - 0.15 * abs(vUv.y - 0.5), 0.35);
    float mask = smoothstep(field - 0.24, field + 0.24, ease * 1.48 - 0.24);
    vec3 color = mix(colA, colB, mask);

    // Subtle warm golden light-seam travelling across the dissolve front
    float seam = exp(-pow((field - (ease * 1.48 - 0.24)) * 7.5, 2.0)) * env;
    color += vec3(0.95, 0.78, 0.48) * seam * 0.18;

    // Subtle center radial warmth behind the HARQ title
    float dCenter = length((vUv - vec2(0.5, 0.52)) * vec2(0.92, 1.42));
    float centerGlow = exp(-dCenter * dCenter * 3.2);
    color += vec3(0.92, 0.75, 0.46) * centerGlow * 0.085;

    // Refined editorial twilight vignette (keeps architecture bright & crisp)
    float vig = 1.0 - smoothstep(0.45, 1.25, length((vUv - vec2(0.5, 0.5)) * vec2(1.22, 1.08)));
    color *= mix(0.62, 1.02, vig);

    // Soft top & bottom scrim for ultra-legible minimal corner marks
    float topScrim = smoothstep(0.84, 1.0, vUv.y);
    float botScrim = smoothstep(0.24, 0.0, vUv.y);
    color *= (1.0 - topScrim * 0.28);
    color *= (1.0 - botScrim * 0.38);

    // Cinematic warm golden haze bloom as user clicks ENTER
    color += vec3(0.92, 0.76, 0.48) * (uEnter * 0.22);

    // Ultra-subtle film grain to eliminate gradient banding
    float grain = (hash21(vUv * 820.0 + fract(uTime * 1.7)) - 0.5) * 0.016;
    color += grain;

    gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
  }
`;

export const InicioVfxCanvas: React.FC<InicioVfxCanvasProps> = ({
  slides,
  activeIndex,
  transitionMs,
  entering,
  reduced,
  suspended,
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const [webglReady, setWebglReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  const activeIdxRef = useRef(activeIndex);
  const enteringRef = useRef(entering);
  const suspendedRef = useRef(suspended);
  const transitionMsRef = useRef(transitionMs);
  const triggerSlideRef = useRef<((idx: number) => void) | null>(null);

  useEffect(() => {
    enteringRef.current = entering;
  }, [entering]);

  useEffect(() => {
    suspendedRef.current = suspended;
  }, [suspended]);

  useEffect(() => {
    transitionMsRef.current = transitionMs;
  }, [transitionMs]);

  useEffect(() => {
    if (activeIdxRef.current !== activeIndex) {
      activeIdxRef.current = activeIndex;
      triggerSlideRef.current?.(activeIndex);
    }
  }, [activeIndex]);

  useEffect(() => {
    if (reduced || !hostRef.current) {
      setWebglFailed(true);
      return;
    }

    const host = hostRef.current;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
        depth: false,
        stencil: false,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(host.clientWidth || window.innerWidth, host.clientHeight || window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const loader = new THREE.TextureLoader();
    const textures = new Map<number, { tex: THREE.Texture; aspect: number }>();

    const makeFallbackTex = () => {
      const data = new Uint8Array([16, 18, 24, 255]);
      const tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
      tex.needsUpdate = true;
      return tex;
    };
    const fallbackTex = makeFallbackTex();

    const s0 = slides[activeIdxRef.current] ?? slides[0];
    const uniforms = {
      uTexA: { value: fallbackTex as THREE.Texture },
      uTexB: { value: fallbackTex as THREE.Texture },
      uAspectTexA: { value: 16 / 9 },
      uAspectTexB: { value: 16 / 9 },
      uAspectScreen: { value: (host.clientWidth || 16) / (host.clientHeight || 9) },
      uFocusA: { value: new THREE.Vector2(s0.focus[0], s0.focus[1]) },
      uFocusB: { value: new THREE.Vector2(s0.focus[0], s0.focus[1]) },
      uCoolA: { value: new THREE.Vector3(...s0.coolTint) },
      uWarmA: { value: new THREE.Vector3(...s0.warmTint) },
      uGradeA: { value: s0.gradeStrength },
      uBrightA: { value: s0.brightness },
      uCoolB: { value: new THREE.Vector3(...s0.coolTint) },
      uWarmB: { value: new THREE.Vector3(...s0.warmTint) },
      uGradeB: { value: s0.gradeStrength },
      uBrightB: { value: s0.brightness },
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uZoom: { value: 1.02 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uEnter: { value: 0 },
    };

    const quadGeo = new THREE.PlaneGeometry(2, 2);
    const quadMat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      depthWrite: false,
      depthTest: false,
    });
    scene.add(new THREE.Mesh(quadGeo, quadMat));

    // Delicate floating golden dusk motes
    const moteCount = 42;
    const motePos = new Float32Array(moteCount * 3);
    const moteSeed = new Float32Array(moteCount * 2);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 2.0;
      motePos[i * 3 + 1] = (Math.random() - 0.5) * 2.0;
      motePos[i * 3 + 2] = 0;
      moteSeed[i * 2] = Math.random() * Math.PI * 2;
      moteSeed[i * 2 + 1] = 0.015 + Math.random() * 0.032;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uFade: { value: 1 },
        uPixelRatio: { value: dpr },
      },
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform float uPixelRatio;
        varying float vAlpha;
        void main() {
          vec3 p = position;
          float phase = p.x * 11.7 + p.y * 7.3;
          p.y = mod(p.y + 1.0 + uTime * (0.012 + fract(phase) * 0.018), 2.0) - 1.0;
          p.x += sin(uTime * 0.25 + phase) * 0.03;
          vAlpha = (0.14 + 0.16 * sin(uTime * 0.9 + phase)) * smoothstep(1.0, 0.4, abs(p.y));
          gl_Position = vec4(p.xy, 0.0, 1.0);
          gl_PointSize = (2.2 + fract(phase * 3.1) * 3.0) * uPixelRatio;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uFade;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float glow = smoothstep(0.5, 0.04, d);
          gl_FragColor = vec4(0.96, 0.80, 0.50, glow * vAlpha * uFade);
        }
      `,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    let disposed = false;
    let currentIdx = activeIdxRef.current;
    let pendingIdx: number | null = null;
    let transitioning = false;
    let transStart = 0;
    let slideShownAt = performance.now();
    let enterProgress = 0;

    const applySlideToA = (idx: number) => {
      const s = slides[idx];
      const entry = textures.get(idx);
      if (!s || !entry) return;
      uniforms.uTexA.value = entry.tex;
      uniforms.uAspectTexA.value = entry.aspect;
      uniforms.uFocusA.value.set(s.focus[0], s.focus[1]);
      uniforms.uCoolA.value.set(...s.coolTint);
      uniforms.uWarmA.value.set(...s.warmTint);
      uniforms.uGradeA.value = s.gradeStrength;
      uniforms.uBrightA.value = s.brightness;
    };

    const applySlideToB = (idx: number) => {
      const s = slides[idx];
      const entry = textures.get(idx);
      if (!s || !entry) return;
      uniforms.uTexB.value = entry.tex;
      uniforms.uAspectTexB.value = entry.aspect;
      uniforms.uFocusB.value.set(s.focus[0], s.focus[1]);
      uniforms.uCoolB.value.set(...s.coolTint);
      uniforms.uWarmB.value.set(...s.warmTint);
      uniforms.uGradeB.value = s.gradeStrength;
      uniforms.uBrightB.value = s.brightness;
    };

    const loadTexture = (idx: number, onDone?: () => void) => {
      if (textures.has(idx) || disposed) {
        onDone?.();
        return;
      }
      const s = slides[idx];
      if (!s) return;
      loader.load(
        s.image,
        (tex) => {
          if (disposed) {
            tex.dispose();
            return;
          }
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.wrapS = THREE.ClampToEdgeWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          tex.colorSpace = THREE.SRGBColorSpace;
          const img = tex.image as HTMLImageElement;
          const aspect = img?.naturalWidth && img?.naturalHeight ? img.naturalWidth / img.naturalHeight : 16 / 9;
          textures.set(idx, { tex, aspect });
          onDone?.();
        },
        undefined,
        () => {
          // ignore single failed texture
        },
      );
    };

    const startTransition = (targetIdx: number) => {
      if (targetIdx === currentIdx && !transitioning) return;
      if (!textures.has(targetIdx)) {
        pendingIdx = targetIdx;
        loadTexture(targetIdx, () => {
          if (pendingIdx === targetIdx) {
            pendingIdx = null;
            startTransition(targetIdx);
          }
        });
        return;
      }
      if (transitioning) {
        // Complete previous quickly into A
        applySlideToA(pendingIdx ?? currentIdx);
      }
      pendingIdx = targetIdx;
      applySlideToB(targetIdx);
      uniforms.uProgress.value = 0;
      transitioning = true;
      transStart = performance.now();
    };
    triggerSlideRef.current = startTransition;

    // Load initial slide first for instant paint, then prefetch remaining slides lazily
    loadTexture(currentIdx, () => {
      applySlideToA(currentIdx);
      applySlideToB(currentIdx);
      setWebglReady(true);
      // Warm remaining slides in background
      slides.forEach((_, idx) => {
        if (idx !== currentIdx) {
          window.setTimeout(() => loadTexture(idx), 300 + idx * 240);
        }
      });
    });

    const mouseTarget = new THREE.Vector2(0, 0);
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mouseTarget.x = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * -1.0;
      mouseTarget.y = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 1.0;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      renderer.setSize(w, h);
      uniforms.uAspectScreen.value = w / Math.max(1, h);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    let last = performance.now();
    const render = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!suspendedRef.current) {
        uniforms.uTime.value += dt;
        moteMat.uniforms.uTime.value += dt;
        uniforms.uMouse.value.lerp(mouseTarget, 0.045);

        const ageSec = (now - slideShownAt) / 1000;
        uniforms.uZoom.value = 1.015 + Math.min(0.055, ageSec * 0.0055);

        if (transitioning) {
          const p = Math.min(1, (now - transStart) / Math.max(300, transitionMsRef.current));
          uniforms.uProgress.value = p;
          if (p >= 1) {
            transitioning = false;
            currentIdx = pendingIdx ?? currentIdx;
            pendingIdx = null;
            applySlideToA(currentIdx);
            uniforms.uProgress.value = 0;
            slideShownAt = now;
          }
        }

        if (enteringRef.current) {
          enterProgress = Math.min(1, enterProgress + dt * 1.15);
        } else if (enterProgress > 0) {
          enterProgress = Math.max(0, enterProgress - dt * 2.0);
        }
        uniforms.uEnter.value = enterProgress;
        moteMat.uniforms.uFade.value = 1.0 - enterProgress;

        renderer.render(scene, camera);
      }

      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      triggerSlideRef.current = null;
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      textures.forEach(({ tex }) => tex.dispose());
      fallbackTex.dispose();
      quadGeo.dispose();
      quadMat.dispose();
      moteGeo.dispose();
      moteMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [slides, reduced]);

  const fallbackSlide = slides[activeIndex] ?? slides[0];

  return (
    <div className="hi-vfx-wrap" aria-hidden="true">
      {/* Instant paint base image underneath WebGL (and full fallback when reduced-motion / no WebGL) */}
      <img
        className={`hi-vfx-fallback ${webglReady && !webglFailed ? 'is-hidden' : ''}`}
        src={fallbackSlide.image}
        alt=""
        draggable={false}
      />
      <div
        ref={hostRef}
        className={`hi-vfx-canvas ${webglReady && !webglFailed ? 'is-ready' : ''}`}
      />
      {/* Gentle warm-cool CSS twilight grading for fallback image mode */}
      {(!webglReady || webglFailed) && <div className="hi-vfx-fallback-grade" />}
    </div>
  );
};
