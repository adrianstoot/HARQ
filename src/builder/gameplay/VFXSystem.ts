import * as THREE from 'three';

/**
 * GPU Points VFX System:
 * - Sunlit floating dust motes inside rotunda & plaza
 * - Lime dust bursts on brick bed / fistuca tamp / mallet impact
 * - Chisel bronze/iron sparks
 * - Continuous rising Roman lime-kiln smoke plumes
 * - Volumetric sunlit god-ray shaft pouring down through the 8.9 m Pantheon oculus
 */

interface BurstParticle {
  alive: boolean;
  age: number;
  maxAge: number;
  vx: number;
  vy: number;
  vz: number;
}

const MAX_BURST = 320;
const MAX_SMOKE = 110;
const MAX_MOTES = 380;

export class VFXSystem {
  readonly group = new THREE.Group();

  private burstGeo: THREE.BufferGeometry;
  private burstPos: Float32Array;
  private burstCol: Float32Array;
  private burstData: BurstParticle[] = [];
  private burstCursor = 0;

  private smokeGeo: THREE.BufferGeometry;
  private smokePos: Float32Array;
  private smokeAge: Float32Array;
  private smokeOrigin: Array<[number, number, number]> = [];

  private motesGeo: THREE.BufferGeometry;
  private motesPos: Float32Array;
  private motesPhase: Float32Array;

  private godRayMesh: THREE.Mesh;
  private godRayMat: THREE.ShaderMaterial;
  private rainLines: THREE.LineSegments;
  private rainPos: Float32Array;
  private motesMat!: THREE.PointsMaterial;
  private rainIntensity = 0;

  constructor(kilnPositions: Array<[number, number, number]>) {
    // ── 1. Impact / mortar / spark burst pool ──
    this.burstPos = new Float32Array(MAX_BURST * 3);
    this.burstCol = new Float32Array(MAX_BURST * 3);
    for (let i = 0; i < MAX_BURST; i++) {
      this.burstPos[i * 3 + 1] = -999;
      this.burstData.push({ alive: false, age: 0, maxAge: 1, vx: 0, vy: 0, vz: 0 });
    }
    this.burstGeo = new THREE.BufferGeometry();
    this.burstGeo.setAttribute('position', new THREE.BufferAttribute(this.burstPos, 3));
    this.burstGeo.setAttribute('color', new THREE.BufferAttribute(this.burstCol, 3));
    const burstMat = new THREE.PointsMaterial({
      size: 0.22,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
    this.group.add(new THREE.Points(this.burstGeo, burstMat));

    // ── 2. Lime-kiln smoke plumes ──
    this.smokePos = new Float32Array(MAX_SMOKE * 3);
    this.smokeAge = new Float32Array(MAX_SMOKE);
    const smokeCol = new Float32Array(MAX_SMOKE * 3);
    for (let i = 0; i < MAX_SMOKE; i++) {
      const origin = kilnPositions[i % Math.max(1, kilnPositions.length)] ?? [-44, 4.2, 46];
      this.smokeOrigin.push(origin);
      this.smokeAge[i] = Math.random();
      this.smokePos[i * 3] = origin[0];
      this.smokePos[i * 3 + 1] = origin[1] + this.smokeAge[i] * 26;
      this.smokePos[i * 3 + 2] = origin[2];
      const tone = 0.72 + Math.random() * 0.16;
      smokeCol[i * 3] = tone;
      smokeCol[i * 3 + 1] = tone * 0.96;
      smokeCol[i * 3 + 2] = tone * 0.9;
    }
    this.smokeGeo = new THREE.BufferGeometry();
    this.smokeGeo.setAttribute('position', new THREE.BufferAttribute(this.smokePos, 3));
    this.smokeGeo.setAttribute('color', new THREE.BufferAttribute(smokeCol, 3));
    const smokeSprite = this.makeSoftDiscTexture();
    const smokeMat = new THREE.PointsMaterial({
      size: 4.8,
      map: smokeSprite,
      vertexColors: true,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    this.group.add(new THREE.Points(this.smokeGeo, smokeMat));

    // ── 3. Floating golden dust motes in plaza & rotunda ──
    this.motesPos = new Float32Array(MAX_MOTES * 3);
    this.motesPhase = new Float32Array(MAX_MOTES);
    for (let i = 0; i < MAX_MOTES; i++) {
      const inside = i < MAX_MOTES * 0.45;
      const r = inside ? Math.sqrt(Math.random()) * 19.5 : 22 + Math.random() * 58;
      const a = Math.random() * Math.PI * 2;
      this.motesPos[i * 3] = Math.cos(a) * r;
      this.motesPos[i * 3 + 1] = inside ? 1.5 + Math.random() * 34 : 0.8 + Math.random() * 14;
      this.motesPos[i * 3 + 2] = inside ? Math.sin(a) * r : 18 + Math.sin(a) * r * 0.7;
      this.motesPhase[i] = Math.random() * Math.PI * 2;
    }
    this.motesGeo = new THREE.BufferGeometry();
    this.motesGeo.setAttribute('position', new THREE.BufferAttribute(this.motesPos, 3));
    this.motesMat = new THREE.PointsMaterial({
      color: 0xffebc2,
      size: 0.14,
      map: smokeSprite,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.group.add(new THREE.Points(this.motesGeo, this.motesMat));

    // ── 3b. Seasonal GPU rain particle pool (winter / storm weather) ──
    const RAIN_COUNT = 520;
    this.rainPos = new Float32Array(RAIN_COUNT * 6);
    for (let i = 0; i < RAIN_COUNT; i++) {
      const rx = (Math.random() - 0.5) * 90;
      const ry = Math.random() * 44;
      const rz = (Math.random() - 0.5) * 90;
      this.rainPos[i * 6] = rx;
      this.rainPos[i * 6 + 1] = ry;
      this.rainPos[i * 6 + 2] = rz;
      this.rainPos[i * 6 + 3] = rx - 0.14;
      this.rainPos[i * 6 + 4] = ry - 1.5;
      this.rainPos[i * 6 + 5] = rz;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(this.rainPos, 3));
    const rainMat = new THREE.LineBasicMaterial({
      color: 0xc2d8f0,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });
    this.rainLines = new THREE.LineSegments(rainGeo, rainMat);
    this.rainLines.visible = false;
    this.group.add(this.rainLines);

    // ── 4. Volumetric Oculus God-Ray Shaft (8.9 m oculus at y = 43.3 m) ──
    const rayGeo = new THREE.CylinderGeometry(4.35, 11.4, 46, 28, 1, true);
    rayGeo.translate(0, -23, 0);
    this.godRayMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColor: { value: new THREE.Color(0xffe1a8) },
        uIntensity: { value: 0.14 },
        uTime: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vView;
        void main() {
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vView = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform float uIntensity;
        uniform float uTime;
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vView;
        void main() {
          float rim = abs(dot(vNormal, vView));
          float fadeY = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.85, vUv.y);
          float shimmer = 0.86 + 0.14 * sin(vUv.y * 12.0 - uTime * 0.7 + vUv.x * 6.28);
          float alpha = pow(rim, 1.35) * fadeY * uIntensity * shimmer;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
    });
    this.godRayMesh = new THREE.Mesh(rayGeo, this.godRayMat);
    this.godRayMesh.position.set(0, 43.3, 0);
    this.godRayMesh.rotation.set(0.18, 0, -0.26);
    this.group.add(this.godRayMesh);
  }

  private makeSoftDiscTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d')!;
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255,255,255,0.95)');
    grad.addColorStop(0.45, 'rgba(255,248,236,0.42)');
    grad.addColorStop(1, 'rgba(255,248,236,0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }

  emitBurst(origin: THREE.Vector3, kind: 'dust' | 'mortar' | 'spark', count = 24) {
    const color =
      kind === 'spark'
        ? [1.0, 0.76, 0.34]
        : kind === 'mortar'
          ? [0.76, 0.72, 0.65]
          : [0.92, 0.85, 0.72];

    for (let i = 0; i < count; i++) {
      const idx = this.burstCursor++ % MAX_BURST;
      const p = this.burstData[idx];
      p.alive = true;
      p.age = 0;
      p.maxAge = kind === 'spark' ? 0.35 + Math.random() * 0.35 : 0.75 + Math.random() * 0.85;
      const ang = Math.random() * Math.PI * 2;
      const spd = (kind === 'spark' ? 2.4 : 0.8) + Math.random() * (kind === 'spark' ? 2.6 : 1.5);
      p.vx = Math.cos(ang) * spd;
      p.vy = (kind === 'spark' ? 1.6 : 0.5) + Math.random() * 1.9;
      p.vz = Math.sin(ang) * spd;
      this.burstPos[idx * 3] = origin.x + (Math.random() - 0.5) * 0.25;
      this.burstPos[idx * 3 + 1] = origin.y + Math.random() * 0.14;
      this.burstPos[idx * 3 + 2] = origin.z + (Math.random() - 0.5) * 0.25;
      this.burstCol[idx * 3] = color[0];
      this.burstCol[idx * 3 + 1] = color[1];
      this.burstCol[idx * 3 + 2] = color[2];
    }
  }

  setGodRayOrientation(sunDir: THREE.Vector3, active: boolean) {
    this.godRayMesh.visible = active;
    if (!active) return;
    const target = new THREE.Vector3(-sunDir.x, -Math.max(0.28, sunDir.y), -sunDir.z).normalize();
    const down = new THREE.Vector3(0, -1, 0);
    this.godRayMesh.quaternion.setFromUnitVectors(down, target);
    this.godRayMat.uniforms.uIntensity.value = sunDir.y > 0.22 ? 0.15 : 0.21;
  }

  setWeatherState(rainIntensity: number, dustMultiplier: number, cameraPos: THREE.Vector3) {
    this.rainIntensity = rainIntensity;
    this.rainLines.visible = rainIntensity > 0.05;
    if (this.rainLines.visible) {
      this.rainLines.position.set(cameraPos.x, 0, cameraPos.z);
    }
    this.motesMat.opacity = Math.min(0.68, 0.36 * dustMultiplier);
  }

  update(dt: number, elapsed: number) {
    // Bursts
    for (let i = 0; i < MAX_BURST; i++) {
      const p = this.burstData[i];
      if (!p.alive) continue;
      p.age += dt;
      if (p.age >= p.maxAge) {
        p.alive = false;
        this.burstPos[i * 3 + 1] = -999;
        continue;
      }
      p.vy -= 4.2 * dt;
      this.burstPos[i * 3] += p.vx * dt;
      this.burstPos[i * 3 + 1] += p.vy * dt;
      this.burstPos[i * 3 + 2] += p.vz * dt;
    }
    this.burstGeo.attributes.position.needsUpdate = true;
    this.burstGeo.attributes.color.needsUpdate = true;

    // Lime-kiln smoke rising & drifting NE in Roman breeze
    for (let i = 0; i < MAX_SMOKE; i++) {
      this.smokeAge[i] += dt * (0.095 + (i % 7) * 0.008);
      if (this.smokeAge[i] > 1) this.smokeAge[i] -= 1;
      const t = this.smokeAge[i];
      const o = this.smokeOrigin[i];
      this.smokePos[i * 3] = o[0] + t * 9.5 + Math.sin(elapsed * 0.6 + i) * (0.6 + t * 2.2);
      this.smokePos[i * 3 + 1] = o[1] + t * 28.0;
      this.smokePos[i * 3 + 2] = o[2] + t * 4.2 + Math.cos(elapsed * 0.5 + i * 0.7) * (0.4 + t * 1.8);
    }
    this.smokeGeo.attributes.position.needsUpdate = true;

    // Golden dust motes drifting softly
    for (let i = 0; i < MAX_MOTES; i++) {
      const ph = this.motesPhase[i];
      this.motesPos[i * 3] += Math.sin(elapsed * 0.25 + ph) * 0.08 * dt;
      this.motesPos[i * 3 + 1] += Math.cos(elapsed * 0.18 + ph * 1.3) * 0.06 * dt;
    }
    this.motesGeo.attributes.position.needsUpdate = true;
    this.godRayMat.uniforms.uTime.value = elapsed;

    // Rain falling loop (zero allocations)
    if (this.rainLines.visible) {
      const fall = 26 * dt * Math.max(0.6, this.rainIntensity);
      for (let i = 0; i < this.rainPos.length; i += 6) {
        let y = this.rainPos[i + 1] - fall;
        if (y < 0) y = 42 + (i % 7) * 0.4;
        this.rainPos[i + 1] = y;
        this.rainPos[i + 4] = y - 1.5;
      }
      this.rainLines.geometry.attributes.position.needsUpdate = true;
    }
  }

  dispose() {
    this.group.traverse((obj) => {
      if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
      const mat = (obj as THREE.Mesh).material;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else mat?.dispose();
    });
  }
}
