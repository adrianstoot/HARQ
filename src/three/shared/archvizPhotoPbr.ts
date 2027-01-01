import * as THREE from 'three';
import { applySavoyeWeathering } from '@/three/villaSavoyeTextures';
import type { StudioSky } from '@/three/StudioSky';

export interface PhotoPbrSet {
  map: THREE.Texture;
  normalMap?: THREE.Texture;
  roughnessMap?: THREE.Texture;
}

export interface WeatheringSpec {
  scale?: number;
  amount?: number;
  streakAmount?: number;
  baseDirtHeight?: number;
  baseDirtStrength?: number;
  cacheId?: string;
  skyBounce?: number;
}

/**
 * Real Photographic CC0 PBR Material Library for HARQ ArchViz Pro 3D Studios.
 * Loads verified local Poly Haven CC0 photographic textures (`assets/pbr_cc0/`,
 * `assets/savoye/`, `assets/berlin/`, `assets/v6/kamakura/surfaces/`, `assets/pantheon/`)
 * and injects Pantheon/Villa Savoye triplanar weathering + 12-direction StudioSky occlusion.
 *
 * ZERO procedural canvas fillRect fakes for stone, wood, brick, terrazzo, asphalt, concrete, or grass.
 */
export class ArchvizPhotoPbrLibrary {
  private loader = new THREE.TextureLoader();
  private ownedTextures: THREE.Texture[] = [];
  private ownedMaterials: THREE.Material[] = [];
  private pending: Promise<void>[] = [];
  readonly weatherNoise: THREE.Texture;
  readonly weatherCoarse: THREE.Texture;

  constructor(
    private skyAtlas: StudioSky,
    private onTextureLoaded?: () => void,
  ) {
    this.weatherNoise = this.loadTex('assets/pantheon/plaster_grey_04.jpg', 1, 1, false);
    this.weatherCoarse = this.loadTex('assets/pantheon/grey_plaster_02.jpg', 1, 1, false);
  }

  get ready(): Promise<void> {
    return Promise.all(this.pending).then(() => undefined);
  }

  private resolveUrl(rel: string): string {
    const base = import.meta.env.BASE_URL || '/';
    return `${base.replace(/\/?$/, '/')}${rel.replace(/^\/+/, '')}`;
  }

  loadTex(relPath: string, rx = 1, ry = 1, isColor = true): THREE.Texture {
    let finish!: () => void;
    this.pending.push(new Promise<void>((resolve) => { finish = resolve; }));
    const tex = this.loader.load(
      this.resolveUrl(relPath),
      () => {
        finish();
        this.onTextureLoaded?.();
      },
      undefined,
      () => finish(),
    );
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    tex.anisotropy = 8;
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    this.ownedTextures.push(tex);
    return tex;
  }

  /** Loads a complete CC0 Poly Haven set (`Diffuse` + `nor_gl` + `Rough`) from `assets/pbr_cc0/`. */
  loadCc0Set(id: string, rx = 1, ry = 1): PhotoPbrSet {
    return {
      map: this.loadTex(`assets/pbr_cc0/${id}_Diffuse.webp`, rx, ry, true),
      normalMap: this.loadTex(`assets/pbr_cc0/${id}_nor_gl.webp`, rx, ry, false),
      roughnessMap: this.loadTex(`assets/pbr_cc0/${id}_Rough.webp`, rx, ry, false),
    };
  }

  /** Loads a complete Poly Haven set from `assets/savoye/`. */
  loadSavoyeSet(id: string, rx = 1, ry = 1): PhotoPbrSet {
    return {
      map: this.loadTex(`assets/savoye/${id}_Diffuse.jpg`, rx, ry, true),
      normalMap: this.loadTex(`assets/savoye/${id}_nor_gl.jpg`, rx, ry, false),
      roughnessMap: this.loadTex(`assets/savoye/${id}_Rough.jpg`, rx, ry, false),
    };
  }

  /** Creates a photographic PBR MeshStandardMaterial with optional triplanar weathering & StudioSky occlusion. */
  createPhotoMaterial(
    set: PhotoPbrSet,
    params: THREE.MeshStandardMaterialParameters = {},
    weather?: WeatheringSpec,
  ): THREE.MeshStandardMaterial {
    const mat = new THREE.MeshStandardMaterial({
      map: set.map,
      normalMap: set.normalMap,
      normalScale: params.normalScale ?? new THREE.Vector2(0.78, 0.78),
      roughnessMap: set.roughnessMap,
      roughness: params.roughness ?? 0.86,
      metalness: params.metalness ?? 0.0,
      clipShadows: true,
      ...params,
    });
    if (weather) {
      applySavoyeWeathering(mat, this.weatherNoise, this.weatherCoarse, this.skyAtlas, weather);
    }
    this.ownedMaterials.push(mat);
    return mat;
  }

  /**
   * Pure architectural pigment fused with real photographic normal + roughness PBR maps
   * and world-space triplanar patina + 12-direction StudioSky occlusion.
   * Ideal for painted structural steel, Purist white stucco, or honed plaster (zero UV stretching!).
   */
  createPigmentMaterial(
    hex: THREE.ColorRepresentation,
    normalPath: string,
    roughPath: string,
    rx = 2,
    ry = 2,
    params: THREE.MeshStandardMaterialParameters = {},
    weather?: WeatheringSpec,
  ): THREE.MeshStandardMaterial {
    const normalMap = this.loadTex(normalPath, rx, ry, false);
    const roughnessMap = this.loadTex(roughPath, rx, ry, false);
    const mat = new THREE.MeshStandardMaterial({
      color: hex,
      normalMap,
      normalScale: params.normalScale ?? new THREE.Vector2(0.28, 0.28),
      roughnessMap,
      roughness: params.roughness ?? 0.55,
      metalness: params.metalness ?? 0.0,
      clipShadows: true,
      ...params,
    });
    if (weather) {
      applySavoyeWeathering(mat, this.weatherNoise, this.weatherCoarse, this.skyAtlas, weather);
    }
    this.ownedMaterials.push(mat);
    return mat;
  }

  /** Painted architectural structural steel (Mies matte charcoal-graphite with real rolled-metal micro-normal/roughness!). */
  createPaintedSteel(
    hex: THREE.ColorRepresentation = '#1c2026',
    opts: { roughness?: number; metalness?: number; rx?: number; ry?: number; cacheId?: string } = {},
  ): THREE.MeshStandardMaterial {
    return this.createPigmentMaterial(
      hex,
      'assets/v6/kamakura/surfaces/metal-n.webp',
      'assets/v6/kamakura/surfaces/metal-r.webp',
      opts.rx ?? 3,
      opts.ry ?? 3,
      {
        roughness: opts.roughness ?? 0.44,
        metalness: opts.metalness ?? 0.62,
        normalScale: new THREE.Vector2(0.32, 0.32),
        envMapIntensity: 1.25,
      },
      {
        scale: 0.45,
        amount: 0.14,
        streakAmount: 0.08,
        baseDirtHeight: 0.55,
        baseDirtStrength: 0.20,
        skyBounce: 0.9,
        cacheId: opts.cacheId ?? 'harq-steel',
      },
    );
  }

  /** Physically accurate 3/8" clear architectural plate glass reflecting the real sky HDRI cleanly. */
  createClearPlateGlass(opts: { opacity?: number; color?: THREE.ColorRepresentation } = {}): THREE.MeshPhysicalMaterial {
    const mat = new THREE.MeshPhysicalMaterial({
      color: opts.color ?? '#8fb1c4',
      transparent: true,
      opacity: opts.opacity ?? 0.30,
      roughness: 0.02,
      metalness: 0.16,
      ior: 1.52,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      envMapIntensity: 2.65,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.ownedMaterials.push(mat);
    return mat;
  }

  /**
   * Authentic Crown Hall sandblasted glass: smooth mirror-reflective outer face (`clearcoat: 1.0`)
   * paired with satin acid-etched inner diffusion — catches real sky & foliage reflections instead of flat matte white!
   */
  createSandblastedGlass(opts: { opacity?: number; color?: THREE.ColorRepresentation } = {}): THREE.MeshPhysicalMaterial {
    const mat = new THREE.MeshPhysicalMaterial({
      color: opts.color ?? '#8ea0a3',
      transparent: true,
      opacity: opts.opacity ?? 0.56,
      roughness: 0.24,
      metalness: 0.12,
      ior: 1.52,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 2.25,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.ownedMaterials.push(mat);
    return mat;
  }

  /** Deep sky-reflecting tinted architectural glass for neighboring urban/campus curtain walls. */
  createReflectiveWindowGlass(color: THREE.ColorRepresentation = '#1c2b38'): THREE.MeshPhysicalMaterial {
    const mat = new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.05,
      metalness: 0.34,
      ior: 1.52,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 2.25,
    });
    this.ownedMaterials.push(mat);
    return mat;
  }

  /** Honed Venetian Terrazzo — authentic light warm-grey Crown Hall terrazzo with luminance-lifted real photographic aggregate! */
  createVenetianTerrazzo(rx = 16, ry = 9): THREE.MeshStandardMaterial {
    const set = this.loadCc0Set('terrazzo_tiles', rx, ry);
    const mat = this.createPhotoMaterial(
      set,
      {
        color: '#dfd9cc',
        roughness: 0.62,
        metalness: 0.02,
        normalScale: new THREE.Vector2(0.24, 0.24),
        envMapIntensity: 0.36,
      },
      {
        scale: 0.22,
        amount: 0.06,
        streakAmount: 0.0,
        baseDirtStrength: 0.0,
        skyBounce: 0.85,
        cacheId: 'harq-terrazzo-light',
      },
    );
    // Neutralize terracotta cast from Poly Haven terrazzo_tiles_Diffuse while preserving crisp 2K stone-chip speckle!
    const prevCompile = mat.onBeforeCompile;
    mat.onBeforeCompile = (shader, renderer) => {
      prevCompile(shader, renderer);
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        `#ifdef USE_MAP
          vec4 tzSample = texture2D( map, vMapUv );
          float tzLum = dot( tzSample.rgb, vec3( 0.299, 0.587, 0.114 ) );
          vec3 tzLight = mix( vec3( 0.72, 0.70, 0.66 ), vec3( 0.98, 0.96, 0.92 ), clamp( ( tzLum - 0.12 ) * 1.45, 0.0, 1.0 ) );
          diffuseColor.rgb *= mix( tzLight, tzSample.rgb * 1.35, 0.16 );
        #endif`,
      );
    };
    return mat;
  }

  /** Honed Roman Travertine (warm ivory-beige veined stone for steps, plinths & terraces). */
  createRomanTravertine(rx = 3, ry = 2): THREE.MeshStandardMaterial {
    const set = this.loadCc0Set('marble_01', rx, ry);
    return this.createPhotoMaterial(
      set,
      {
        color: '#e1d4bc',
        roughness: 0.56,
        metalness: 0.02,
        normalScale: new THREE.Vector2(0.45, 0.45),
        envMapIntensity: 0.9,
      },
      {
        scale: 0.38,
        amount: 0.16,
        streakAmount: 0.08,
        baseDirtHeight: 0.35,
        baseDirtStrength: 0.22,
        skyBounce: 0.95,
        cacheId: 'harq-travertine',
      },
    );
  }

  /** Unseasoned Fresh-Sawn Swiss Larch / Douglas Fir Timber (Poly Haven `fine_grained_wood` CC0 luminance-lifted to authentic pale golden larch!). */
  createLarchTimber(rx = 4, ry = 1, tint: THREE.ColorRepresentation = '#edd09c'): THREE.MeshStandardMaterial {
    const set = this.loadCc0Set('larch_timber', rx, ry);
    const mat = this.createPhotoMaterial(
      set,
      {
        color: tint,
        roughness: 0.74,
        metalness: 0.0,
        normalScale: new THREE.Vector2(0.50, 0.50),
        envMapIntensity: 0.85,
      },
      {
        scale: 0.24,
        amount: 0.08,
        streakAmount: 0.04,
        baseDirtHeight: 0.35,
        baseDirtStrength: 0.14,
        skyBounce: 0.96,
        cacheId: 'harq-larch-timber-v2',
      },
    );
    // Lift dark walnut diffuse of fine_grained_wood into authentic fresh-sawn pale golden Swiss larch while preserving 100% real wood fibers!
    const prevCompile = mat.onBeforeCompile;
    mat.onBeforeCompile = (shader, renderer) => {
      prevCompile(shader, renderer);
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        `#ifdef USE_MAP
          vec4 lrSample = texture2D( map, vMapUv );
          vec3 lrBright = pow( clamp( lrSample.rgb, 0.001, 1.0 ), vec3( 0.44 ) ) * 1.24;
          diffuseColor.rgb *= clamp( lrBright, 0.28, 1.08 );
        #endif`,
      );
    };
    return mat;
  }

  /** Quarter-sawn White Oak architectural paneling (2K photographic wood grain, warm honey-blond architectural finish). */
  createWhiteOak(rx = 2, ry = 1, tint: THREE.ColorRepresentation = '#f0d8b0'): THREE.MeshStandardMaterial {
    const set = this.loadCc0Set('oak_veneer_01', rx, ry);
    const mat = this.createPhotoMaterial(
      set,
      {
        color: tint,
        roughness: 0.44,
        metalness: 0.02,
        normalScale: new THREE.Vector2(0.45, 0.45),
        envMapIntensity: 0.9,
      },
      {
        scale: 0.35,
        amount: 0.06,
        streakAmount: 0.0,
        baseDirtStrength: 0.0,
        skyBounce: 0.72,
        cacheId: 'harq-white-oak-honey',
      },
    );
    const prevCompile = mat.onBeforeCompile;
    mat.onBeforeCompile = (shader, renderer) => {
      prevCompile(shader, renderer);
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        `#ifdef USE_MAP
          vec4 oakSample = texture2D( map, vMapUv );
          vec3 oakLift = pow( clamp( oakSample.rgb, 0.001, 1.0 ), vec3( 0.74 ) ) * 1.18;
          diffuseColor.rgb *= clamp( oakLift, 0.0, 1.0 );
        #endif`,
      );
    };
    return mat;
  }

  /** Chicago Mies Campus Buff Brick (real photographic yellow-buff brick + weathering). */
  createBuffBrick(rx = 8, ry = 3): THREE.MeshStandardMaterial {
    const set = this.loadCc0Set('yellow_bricks', rx, ry);
    return this.createPhotoMaterial(
      set,
      {
        color: '#d8c5a3',
        roughness: 0.90,
        normalScale: new THREE.Vector2(0.95, 0.95),
      },
      {
        scale: 0.26,
        amount: 0.22,
        streakAmount: 0.12,
        baseDirtHeight: 0.9,
        baseDirtStrength: 0.28,
        skyBounce: 0.95,
        cacheId: 'harq-buff-brick',
      },
    );
  }

  /** Fired Architectural Red-Brown Brick (real photographic masonry + weathering). */
  createRedBrick(rx = 6, ry = 3): THREE.MeshStandardMaterial {
    const set = this.loadCc0Set('red_brick_03', rx, ry);
    return this.createPhotoMaterial(
      set,
      {
        color: '#c98874',
        roughness: 0.90,
        normalScale: new THREE.Vector2(0.95, 0.95),
      },
      {
        scale: 0.28,
        amount: 0.22,
        streakAmount: 0.12,
        baseDirtHeight: 0.85,
        baseDirtStrength: 0.26,
        skyBounce: 0.95,
        cacheId: 'harq-red-brick',
      },
    );
  }

  /** Architectural Concrete (board/poured concrete with photographic pores + rain patina). */
  createConcrete(rx = 5, ry = 2, tint: THREE.ColorRepresentation = '#c8c4bc'): THREE.MeshStandardMaterial {
    const set = this.loadSavoyeSet('concrete_wall_006', rx, ry);
    return this.createPhotoMaterial(
      set,
      {
        color: tint,
        roughness: 0.88,
        normalScale: new THREE.Vector2(0.55, 0.55),
      },
      {
        scale: 0.30,
        amount: 0.20,
        streakAmount: 0.12,
        baseDirtHeight: 0.65,
        baseDirtStrength: 0.28,
        skyBounce: 0.95,
        cacheId: 'harq-concrete',
      },
    );
  }

  /** Urban Concrete Sidewalk / Plaza Deck with subtle photographic stone aggregate. */
  createSidewalkConcrete(rx = 12, ry = 12, tint: THREE.ColorRepresentation = '#cbc7be'): THREE.MeshStandardMaterial {
    const set = this.loadCc0Set('concrete_floor_02', rx, ry);
    return this.createPhotoMaterial(
      set,
      {
        color: tint,
        roughness: 0.88,
        normalScale: new THREE.Vector2(0.55, 0.55),
      },
      {
        scale: 0.18,
        amount: 0.16,
        streakAmount: 0.0,
        baseDirtStrength: 0.0,
        skyBounce: 0.95,
        cacheId: 'harq-sidewalk',
      },
    );
  }

  /** Granite Street Curbs & Plinth Ashlar (`assets/berlin/granite_2k`). */
  createGranite(rx = 4, ry = 1, tint: THREE.ColorRepresentation = '#b6b3ac'): THREE.MeshStandardMaterial {
    const set: PhotoPbrSet = {
      map: this.loadTex('assets/berlin/granite_2k_Diffuse.jpg', rx, ry, true),
      normalMap: this.loadTex('assets/berlin/granite_2k_nor_gl.jpg', rx, ry, false),
      roughnessMap: this.loadTex('assets/berlin/granite_2k_Rough.jpg', rx, ry, false),
    };
    return this.createPhotoMaterial(
      set,
      {
        color: tint,
        roughness: 0.80,
        normalScale: new THREE.Vector2(0.65, 0.65),
      },
      {
        scale: 0.35,
        amount: 0.15,
        streakAmount: 0.06,
        baseDirtHeight: 0.22,
        baseDirtStrength: 0.25,
        skyBounce: 0.92,
        cacheId: 'harq-granite',
      },
    );
  }

  /** Real Photographic Asphalt Street (`asphalt_02`) with tire-track macro roughness variation. */
  createAsphalt(rx = 3, ry = 16, tint: THREE.ColorRepresentation = '#6e7278'): THREE.MeshStandardMaterial {
    const set = this.loadCc0Set('asphalt_02', rx, ry);
    return this.createPhotoMaterial(
      set,
      {
        color: tint,
        roughness: 0.86,
        normalScale: new THREE.Vector2(0.72, 0.72),
      },
      {
        scale: 0.14,
        amount: 0.18,
        streakAmount: 0.0,
        baseDirtStrength: 0.0,
        skyBounce: 0.92,
        cacheId: 'harq-asphalt',
      },
    );
  }

  /** Photographic Crushed-Limestone Gravel Ballast Roof Membrane (desaturated cool slate gravel, zero brown soil cast!). */
  createRoofBallast(rx = 12, ry = 7): THREE.MeshStandardMaterial {
    const set = this.loadSavoyeSet('gravel_road', rx, ry);
    const mat = this.createPhotoMaterial(
      set,
      {
        color: '#80848a',
        roughness: 0.94,
        normalScale: new THREE.Vector2(0.85, 0.85),
      },
      {
        scale: 0.20,
        amount: 0.16,
        streakAmount: 0.0,
        baseDirtStrength: 0.0,
        skyBounce: 0.90,
        cacheId: 'harq-ballast-slate',
      },
    );
    const prevCompile = mat.onBeforeCompile;
    mat.onBeforeCompile = (shader, renderer) => {
      prevCompile(shader, renderer);
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        `#ifdef USE_MAP
          vec4 grSample = texture2D( map, vMapUv );
          float grLum = dot( grSample.rgb, vec3( 0.299, 0.587, 0.114 ) );
          diffuseColor.rgb *= clamp( 0.48 + grLum * 1.15, 0.42, 1.05 );
        #endif`,
      );
    };
    return mat;
  }

  /** Photographic Campus Meadow Turf (`leafy_grass`) with natural muted olive-green color. */
  createCampusLawn(rx = 22, ry = 22, alphaMap?: THREE.Texture): THREE.MeshStandardMaterial {
    const set = this.loadSavoyeSet('leafy_grass', rx, ry);
    return this.createPhotoMaterial(
      set,
      {
        color: '#7a946a',
        roughness: 0.96,
        normalScale: new THREE.Vector2(1.05, 1.05),
        alphaMap,
        transparent: !!alphaMap,
        side: THREE.DoubleSide,
      },
      {
        scale: 0.09,
        amount: 0.20,
        streakAmount: 0.0,
        baseDirtStrength: 0.0,
        skyBounce: 0.95,
        cacheId: 'harq-lawn',
      },
    );
  }

  /**
   * 2K Photographic Manicured Clean-Cut Architectural Lawn PBR (AmbientCG Grass005 CC0):
   * Velvety freshly mown short green campus grass (`Diffuse + nor_gl + Rough + AO`)
   * enhanced with subtle world-space lawnmower striping & organic sunlit tone breakup (zero tiling!).
   */
  createCleanCutGrass(rx = 38, ry = 34, alphaMap?: THREE.Texture): THREE.MeshStandardMaterial {
    const set = this.loadCc0Set('clean_cut_grass', rx, ry);
    const aoMap = this.loadTex('assets/pbr_cc0/clean_cut_grass_ao.webp', rx, ry, false);
    const mat = this.createPhotoMaterial(
      set,
      {
        color: '#7c9a5e',
        aoMap,
        aoMapIntensity: 0.72,
        roughness: 0.95,
        metalness: 0.0,
        normalScale: new THREE.Vector2(1.65, 1.65),
        alphaMap,
        transparent: !!alphaMap,
        side: THREE.DoubleSide,
      },
      {
        scale: 0.075,
        amount: 0.22,
        streakAmount: 0.0,
        baseDirtStrength: 0.0,
        skyBounce: 0.96,
        cacheId: 'harq-clean-cut-grass-v3',
      },
    );
    // Natural sunlit Chicago campus turf: subtle mower direction + organic sun-dappled olive/emerald patch breakup (zero astroturf!)
    const prevCompile = mat.onBeforeCompile;
    mat.onBeforeCompile = (shader, renderer) => {
      prevCompile(shader, renderer);
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         float mowBand = sin( savWorldP.x * 1.85 ) * 0.5 + 0.5;
         float mowStripe = mix( 0.965, 1.035, smoothstep( 0.25, 0.75, mowBand ) );
         vec3 patchSample = texture2D( savCoarse, savWorldP.xz * 0.036 ).rgb;
         float macroSun = 0.84 + 0.30 * patchSample.g;
         vec3 naturalTint = mix( vec3( 0.90, 0.94, 0.82 ), vec3( 1.06, 1.02, 0.86 ), patchSample.r );
         diffuseColor.rgb *= mowStripe * macroSun * naturalTint;`,
      );
    };
    return mat;
  }

  /** Photographic Tree Bark (`bark_brown_02`). */
  createTreeBark(rx = 1.4, ry = 3.2): THREE.MeshStandardMaterial {
    const set = this.loadSavoyeSet('bark_brown_02', rx, ry);
    return this.createPhotoMaterial(set, {
      color: '#7b6c5c',
      roughness: 0.95,
      normalScale: new THREE.Vector2(0.95, 0.95),
    });
  }

  /** Crisp luminous architectural acoustic ceiling plaster with micro-grain. */
  createAcousticCeiling(rx = 12, ry = 8): THREE.MeshStandardMaterial {
    return this.createPigmentMaterial(
      '#f1ede4',
      'assets/savoye/white_plaster_02_nor_gl.jpg',
      'assets/savoye/white_plaster_02_Rough.jpg',
      rx,
      ry,
      { roughness: 0.90, normalScale: new THREE.Vector2(0.20, 0.20) },
      { scale: 0.25, amount: 0.05, streakAmount: 0, baseDirtStrength: 0, skyBounce: 0.55, cacheId: 'harq-ceiling' },
    );
  }

  /** Registers an external material created by a scene so dispose() cleans everything reliably. */
  trackMaterial<T extends THREE.Material>(m: T): T {
    this.ownedMaterials.push(m);
    return m;
  }

  /** Registers an external texture created by a scene so dispose() cleans everything reliably. */
  trackTexture<T extends THREE.Texture>(t: T): T {
    this.ownedTextures.push(t);
    return t;
  }

  dispose() {
    this.ownedMaterials.forEach((m) => m.dispose());
    this.ownedTextures.forEach((t) => t.dispose());
    this.ownedMaterials = [];
    this.ownedTextures = [];
  }
}
