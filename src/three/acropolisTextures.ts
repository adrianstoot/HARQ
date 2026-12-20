import * as THREE from 'three';

export interface AcropolisPBRSet {
  map: THREE.Texture;
  normalMap: THREE.Texture;
  roughnessMap: THREE.Texture;
}

export interface AcropolisTextureLibrary {
  cliffRock: AcropolisPBRSet;
  grassRock: AcropolisPBRSet;
  sparseGrass: AcropolisPBRSet;
  plateauGround: AcropolisPBRSet;
  ashlarWall: AcropolisPBRSet;
  bark: AcropolisPBRSet;
  oliveCard: THREE.CanvasTexture;
  cypressCard: THREE.CanvasTexture;
  ready: Promise<void>;
  dispose: () => void;
}

function seededRand(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Alpha-cutout Mediterranean silvery-green olive branch spray */
function createOliveFoliageCard(seed = 447): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d')!;
  const rnd = seededRand(seed);
  g.clearRect(0, 0, S, S);

  const twig = (x: number, y: number, ang: number, len: number, w: number, depth: number) => {
    const x2 = x + Math.cos(ang) * len;
    const y2 = y + Math.sin(ang) * len;
    g.strokeStyle = depth > 0 ? '#51493d' : '#63594a';
    g.lineWidth = w;
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
    if (depth > 0) {
      twig(x2, y2, ang - 0.42 - rnd() * 0.25, len * 0.66, w * 0.62, depth - 1);
      twig(x2, y2, ang + 0.42 + rnd() * 0.25, len * 0.66, w * 0.62, depth - 1);
      if (rnd() > 0.3) twig(x2, y2, ang + (rnd() - 0.5) * 0.3, len * 0.72, w * 0.6, depth - 1);
    }
    const count = depth === 0 ? 18 : 8;
    for (let i = 0; i < count; i++) {
      const t = 0.2 + rnd() * 0.9;
      const lx = x + (x2 - x) * t + (rnd() - 0.5) * 48;
      const ly = y + (y2 - y) * t + (rnd() - 0.5) * 44;
      const la = rnd() * Math.PI * 2;
      const rx = 14 + rnd() * 12;
      const ry = 3.6 + rnd() * 2.2; // characteristic narrow lance-shaped olive leaf!
      const h = 76 + rnd() * 22;
      const s = 14 + rnd() * 14;
      const l = rnd() > 0.45 ? 36 + rnd() * 18 : 22 + rnd() * 12; // silvery undersides & dark greens
      g.save();
      g.translate(lx, ly);
      g.rotate(la);
      g.fillStyle = `hsl(${h.toFixed(0)}, ${s.toFixed(0)}%, ${l.toFixed(0)}%)`;
      g.beginPath();
      g.moveTo(-rx, 0);
      g.quadraticCurveTo(0, -ry * 1.4, rx, 0);
      g.quadraticCurveTo(0, ry * 1.4, -rx, 0);
      g.closePath();
      g.fill();
      g.restore();
    }
  };
  twig(S * 0.5, S * 0.92, -Math.PI * 0.5, 118, 7.5, 2);
  twig(S * 0.5, S * 0.85, -Math.PI * 0.74, 92, 5.5, 2);
  twig(S * 0.5, S * 0.85, -Math.PI * 0.26, 92, 5.5, 2);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Alpha-cutout slender Attic cypress frond spray */
function createCypressCard(seed = 432): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d')!;
  const rnd = seededRand(seed);
  g.clearRect(0, 0, S, S);

  for (let i = 0; i < 420; i++) {
    const f = Math.pow(rnd(), 0.72); // denser near base tapering upward
    const y = S * (0.94 - f * 0.88);
    const halfW = (1 - Math.pow(f - 0.12, 2)) * 84 * (0.65 + rnd() * 0.45);
    const x = S * 0.5 + (rnd() - 0.5) * 2 * Math.max(8, halfW);
    const h = 92 + rnd() * 20;
    const s = 26 + rnd() * 16;
    const l = 13 + rnd() * 15;
    g.save();
    g.translate(x, y);
    g.rotate((x < S * 0.5 ? -0.35 : 0.35) + (rnd() - 0.5) * 0.45);
    g.fillStyle = `hsl(${h.toFixed(0)}, ${s.toFixed(0)}%, ${l.toFixed(0)}%)`;
    g.beginPath();
    g.ellipse(0, 0, 12 + rnd() * 10, 4 + rnd() * 4, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createAcropolisTextureLibrary(onLoad?: () => void): AcropolisTextureLibrary {
  const loader = new THREE.TextureLoader();
  const pending: Promise<void>[] = [];

  const loadTex = (path: string, rx: number, ry: number, isColor: boolean): THREE.Texture => {
    const tex = loader.load(path, () => onLoad?.());
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    tex.anisotropy = 8;
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    pending.push(new Promise((res) => {
      const check = () => (tex.image ? res() : setTimeout(check, 60));
      setTimeout(check, 30);
      setTimeout(res, 6000);
    }));
    return tex;
  };

  const loadPH = (base: string, name: string, rx: number, ry: number): AcropolisPBRSet => ({
    map: loadTex(`${base}/${name}_Diffuse.jpg`, rx, ry, true),
    normalMap: loadTex(`${base}/${name}_nor_gl.jpg`, rx, ry, false),
    roughnessMap: loadTex(`${base}/${name}_Rough.jpg`, rx, ry, false),
  });

  const cliffRock = loadPH('assets/acropolis', 'rock_boulder_dry', 10, 10);
  const grassRock = loadPH('assets/acropolis', 'aerial_grass_rock', 16, 16);
  const sparseGrass = loadPH('assets/acropolis', 'sparse_grass', 18, 18);
  const plateauGround = loadPH('assets/acropolis', 'dry_ground_rocks', 14, 14);
  const ashlarWall = loadPH('assets/acropolis', 'stone_wall', 6, 2);
  const bark = loadPH('assets/savoye', 'bark_brown_02', 1.2, 2.5);
  const oliveCard = createOliveFoliageCard(447);
  const cypressCard = createCypressCard(432);

  return {
    cliffRock,
    grassRock,
    sparseGrass,
    plateauGround,
    ashlarWall,
    bark,
    oliveCard,
    cypressCard,
    ready: Promise.all(pending).then(() => undefined),
    dispose: () => {
      [cliffRock, grassRock, sparseGrass, plateauGround, ashlarWall, bark].forEach((s) => {
        s.map.dispose();
        s.normalMap.dispose();
        s.roughnessMap.dispose();
      });
      oliveCard.dispose();
      cypressCard.dispose();
    },
  };
}
