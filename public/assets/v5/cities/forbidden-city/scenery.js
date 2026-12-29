// 4K-class Physical PBR Material & Scene Builder for the Forbidden City (HARQ).
// Upgrades Keye's MIT geometry (site.js) from flat Lambert shading to multi-material triplanar MeshPhysicalMaterial PBR:
//   - Imperial yellow glazed ceramic roof tiles (琉璃瓦) with clearcoat + ribbed barrel-tile normal relief
//   - Cinnabar vermilion palace plaster walls & lacquered timber columns (朱红墙 / 红漆柱)
//   - Hexi Caihua azurite/malachite/gold-leaf painted bracket eaves (和玺彩画)
//   - Fangshan Hanbaiyu veined white marble terraces, bridges & balustrades (汉白玉)
//   - Suzhou Jinzhuan imperial courtyard bricks & Dragon Road granite flagstones (金砖 / 御道)
//   - Weathered gilded bronze vessels, porous Taihu rocks, wind-swaying Ming pines/cypresses & animated Fresnel water

const HANZI_LABELS = {
  'Meridian Gate': '午門',
  'Gate of Supreme Harmony': '太和門',
  'Hall of Supreme Harmony': '太和殿',
  'Hall of Central Harmony': '中和殿',
  'Hall of Preserving Harmony': '保和殿',
  'Gate of Heavenly Purity': '乾清門',
  'Palace of Heavenly Purity': '乾清宮',
  'Hall of Union': '交泰殿',
  'Palace of Earthly Tranquility': '坤寧宮',
  'Gate of Earthly Tranquility': '坤寧門',
  'Imperial Garden': '御花園',
  'Hall of Literary Glory': '文華殿',
  'Hall of Martial Valor': '武英殿',
};

const WORLD_POS_VERT = `
  vec4 fcPos = vec4(transformed, 1.0);
  vec3 fcNrm = objectNormal;
  #ifdef USE_INSTANCING
    fcPos = instanceMatrix * fcPos;
    fcNrm = mat3(instanceMatrix) * fcNrm;
  #endif
  vCourtPos = (modelMatrix * fcPos).xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * fcNrm);
`;

const PERTURB_NORMAL_FN = `
  vec3 fcPerturbNormal(vec3 surfPos, vec3 surfNorm, float h, float scale) {
    vec3 dPosX = dFdx(surfPos);
    vec3 dPosY = dFdy(surfPos);
    float dHx = dFdx(h);
    float dHy = dFdy(h);
    vec3 r1 = cross(dPosY, surfNorm);
    vec3 r2 = cross(surfNorm, dPosX);
    float det = dot(dPosX, r1);
    if (abs(det) < 1e-8) return surfNorm;
    vec3 grad = sign(det) * (dHx * r1 + dHy * r2);
    return normalize(abs(det) * surfNorm - scale * grad);
  }
`;

// Multi-material triplanar PBR classifier & 4K surface-detail generator for palace architecture
const PALACE_COLOR_CHUNK = `
  vec3 wn = normalize(vWorldNormal);
  vec3 aw = abs(wn);
  vec3 triW = pow(aw, vec3(5.0));
  triW /= max(triW.x + triW.y + triW.z, 1e-4);

  vec3 cLin = diffuseColor.rgb;
  float maxC = max(cLin.r, max(cLin.g, cLin.b));
  float minC = min(cLin.r, min(cLin.g, cLin.b));
  float sat = (maxC - minC) / max(maxC, 0.001);
  float lum = dot(cLin, vec3(0.2126, 0.7152, 0.0722));
  float camDist = length(cameraPosition - vCourtPos);
  float detailFade = 1.0 - smoothstep(28.0, 145.0, camDist);

  // Macro & micro weathering from smooth tileable noise
  vec2 wUv = vCourtPos.xz * 0.032 + vec2(vCourtPos.y * 0.025, -vCourtPos.y * 0.019);
  vec3 nMacro = texture2D(uNoiseMap, wUv).rgb;
  vec3 nMicro = texture2D(uNoiseMap, (vCourtPos.xz + vec2(vCourtPos.y * 0.7, vCourtPos.y * 1.1)) * 0.34).rgb;

  // Classify authentic Ming-Qing Forbidden City materials from GLB linear vertex colors + normal orientation
  // 1. Imperial Yellow Glazed Ceramic Roof Tiles (琉璃瓦)
  float rgRatio = cLin.g / max(cLin.r, 0.001);
  float wRoof = smoothstep(0.32, 0.56, cLin.r)
              * smoothstep(0.30, 0.44, rgRatio)
              * (1.0 - smoothstep(0.22, 0.36, cLin.b))
              * smoothstep(0.08, 0.28, abs(wn.y) + step(4.2, vCourtPos.y) * 0.25);

  // 2. Cinnabar Vermilion Palace Walls & Lacquered Timber Columns (朱红墙 / 红漆柱)
  float wCrimson = smoothstep(0.11, 0.28, cLin.r)
                 * smoothstep(0.08, 0.22, cLin.r - cLin.g)
                 * (1.0 - smoothstep(0.14, 0.26, cLin.b))
                 * (1.0 - wRoof);

  // 3. Hexi Caihua Painted Bracket Eaves (和玺彩画 azurite blue / malachite green — strictly above y > 2.2m so bridge granite never triggers!)
  float wCaihua = smoothstep(0.025, 0.075, max(cLin.b, cLin.g) - cLin.r)
                * smoothstep(2.1, 3.0, vCourtPos.y)
                * (1.0 - wRoof) * (1.0 - wCrimson);

  // 4. Fangshan Hanbaiyu White Marble & Grey Stone Plinths (汉白玉 / 青石)
  float wMarble = (1.0 - smoothstep(0.16, 0.34, sat)) * smoothstep(0.12, 0.30, lum)
                * (1.0 - wRoof) * (1.0 - wCrimson) * (1.0 - wCaihua);

  // Triplanar sample: Glazed Ceramic Roof Tiles (aligned down slope direction!)
  vec2 roofUv = (aw.x > aw.z)
    ? vec2(vCourtPos.z * 0.30, vCourtPos.y * 0.48 + vCourtPos.x * 0.26)
    : vec2(vCourtPos.x * 0.30, vCourtPos.y * 0.48 + vCourtPos.z * 0.26);
  vec3 roofSample = texture2D(uRoofMap, roofUv).rgb;

  // Triplanar sample: Cinnabar Lime Plaster & Timber Lacquer
  vec2 wallUv = (aw.x > aw.z)
    ? vec2(vCourtPos.z * 0.14, vCourtPos.y * 0.14)
    : vec2(vCourtPos.x * 0.14, vCourtPos.y * 0.14);
  vec3 plasterSample = texture2D(uPlasterMap, wallUv).rgb;

  // Triplanar sample: Hanbaiyu White Imperial Marble & Ashlar Courses
  vec2 marbUvX = vCourtPos.zy * 0.24;
  vec2 marbUvY = vCourtPos.xz * 0.24;
  vec2 marbUvZ = vCourtPos.xy * 0.24;
  vec3 marbleSample = texture2D(uMarbleMap, marbUvX).rgb * triW.x
                    + texture2D(uMarbleMap, marbUvY).rgb * triW.y
                    + texture2D(uMarbleMap, marbUvZ).rgb * triW.z;

  // Triplanar sample: Hexi Caihua Gold-Leaf Painted Eaves
  vec2 caiUv = (aw.x > aw.z)
    ? vec2(vCourtPos.z * 0.42, vCourtPos.y * 0.48)
    : vec2(vCourtPos.x * 0.42, vCourtPos.y * 0.48);
  vec3 caiSample = texture2D(uCaihuaMap, caiUv).rgb;

  // Ground-contact dampness & courtyard dust patina (y near 0.0m or Supreme Harmony terrace y=4.2m)
  float baseHeight = (abs(vCourtPos.x) < 37.0 && vCourtPos.z < -118.0 && vCourtPos.z > -276.0 && vCourtPos.y >= 4.0)
    ? (vCourtPos.y - 4.2) : vCourtPos.y;
  float plinthWeather = 1.0 - smoothstep(0.0, 1.35, max(baseHeight, 0.0));

  // Defaults for dark lacquered woodwork / shadows / bronze accents
  float fcBumpHeight = nMicro.r * 0.55 + nMacro.g * 0.45;
  float fcBumpScale = 0.032 * detailFade;
  float fcRoughness = 0.58 + (nMicro.r - 0.5) * 0.14;
  float fcMetalness = 0.04;
  float fcClearcoat = 0.05;
  float fcClearcoatRough = 0.35;

  // Photorealistic albedo calibration (kills cartoon flat colors -> rich photographic Ming palette!)
  vec3 outCol = cLin * (0.86 + nMicro.r * 0.12 + nMacro.g * 0.10);

  // Apply Glazed Imperial Yellow Roof Tiles (琉璃瓦)
  if (wRoof > 0.02) {
    // Authentic imperial ochre-amber glaze (desaturate synthetic neon orange slightly, deepen warm gold)
    vec3 roofCol = cLin * vec3(0.95, 0.90, 0.72) * (0.66 + 0.44 * roofSample.b);
    roofCol *= 0.88 + 0.22 * nMacro.g;
    // Slight ridge highlight & concave soot patina
    outCol = mix(outCol, roofCol, wRoof);
    fcBumpHeight = mix(fcBumpHeight, roofSample.r, wRoof);
    fcBumpScale = mix(fcBumpScale, 0.115 * (0.35 + 0.65 * detailFade), wRoof);
    fcRoughness = mix(fcRoughness, clamp(roofSample.g * 0.92 + (nMacro.b - 0.5) * 0.10, 0.11, 0.56), wRoof);
    fcMetalness = mix(fcMetalness, 0.07, wRoof);
    fcClearcoat = mix(fcClearcoat, 0.90 * smoothstep(0.28, 0.75, roofSample.r), wRoof);
    fcClearcoatRough = mix(fcClearcoatRough, 0.11 + (1.0 - roofSample.r) * 0.14, wRoof);
  }

  // Apply Cinnabar Vermilion Palace Walls & Lacquered Columns (朱红墙 / 红漆柱)
  if (wCrimson > 0.02) {
    // Deep photographic imperial cinnabar (kills raw neon orange-red)
    vec3 crimCol = cLin * vec3(0.76, 0.68, 0.72) * (0.76 + 0.30 * plasterSample.b);
    // Subtle lower-wall courtyard dust / damp darkening
    crimCol = mix(crimCol, crimCol * vec3(0.74, 0.72, 0.70), plinthWeather * 0.36);
    outCol = mix(outCol, crimCol, wCrimson);
    fcBumpHeight = mix(fcBumpHeight, plasterSample.r, wCrimson);
    fcBumpScale = mix(fcBumpScale, 0.055 * detailFade, wCrimson);
    // Upper columns & timber beams have lacquered sheen; lower broad masonry walls are satin-matte lime stucco
    float isColumnOrBeam = smoothstep(2.2, 6.0, baseHeight) * (1.0 - abs(wn.y));
    float crimRough = mix(plasterSample.g, 0.34 + plasterSample.g * 0.18, isColumnOrBeam * 0.65);
    fcRoughness = mix(fcRoughness, crimRough, wCrimson);
    fcClearcoat = mix(fcClearcoat, mix(0.06, 0.42, isColumnOrBeam), wCrimson);
    fcClearcoatRough = mix(fcClearcoatRough, 0.24, wCrimson);
  }

  // Apply Hexi Caihua Painted Bracket Eaves (和玺彩画) with gold-leaf filigree sheen
  if (wCaihua > 0.02) {
    float goldMask = smoothstep(0.52, 0.88, caiSample.g);
    vec3 caiBase = cLin * (0.72 + 0.46 * caiSample.b);
    vec3 caiGold = vec3(0.72, 0.50, 0.14);
    vec3 caiCol = mix(caiBase, caiGold, goldMask * 0.58);
    outCol = mix(outCol, caiCol, wCaihua);
    fcBumpHeight = mix(fcBumpHeight, caiSample.r, wCaihua);
    fcBumpScale = mix(fcBumpScale, 0.085 * detailFade, wCaihua);
    fcRoughness = mix(fcRoughness, mix(0.54, 0.24, goldMask), wCaihua);
    fcMetalness = mix(fcMetalness, mix(0.06, 0.62, goldMask), wCaihua);
    fcClearcoat = mix(fcClearcoat, 0.24, wCaihua);
  }

  // Apply Fangshan Hanbaiyu White Marble & Carved Stone (汉白玉)
  if (wMarble > 0.02) {
    vec3 marbCol = cLin * vec3(1.03, 1.00, 0.94) * (0.72 + 0.34 * marbleSample.b);
    marbCol *= 0.91 + 0.14 * nMacro.g;
    marbCol = mix(marbCol, marbCol * vec3(0.80, 0.78, 0.74), plinthWeather * 0.28);
    outCol = mix(outCol, marbCol, wMarble);
    fcBumpHeight = mix(fcBumpHeight, marbleSample.r, wMarble);
    fcBumpScale = mix(fcBumpScale, 0.072 * detailFade, wMarble);
    fcRoughness = mix(fcRoughness, marbleSample.g, wMarble);
    fcClearcoat = mix(fcClearcoat, 0.22 * smoothstep(0.5, 0.9, marbleSample.r), wMarble);
    fcClearcoatRough = mix(fcClearcoatRough, 0.32, wMarble);
  }

  // Subtle cavity ambient occlusion in upward-facing overhangs & under-eaves
  float eaveShadow = mix(0.76, 1.0, smoothstep(-0.75, 0.35, wn.y));
  diffuseColor.rgb = outCol * eaveShadow;
`;

// Dedicated 4K PBR Suzhou Jinzhuan Brick Courtyard + Imperial Dragon Road Granite + Imperial Garden Pebble Mosaic
const PAVING_COLOR_CHUNK = `
  vec2 p = vCourtPos.xz;
  float lateral = abs(p.x);
  bool road = lateral < 3.85;
  vec2 tile = road ? vec2(1.9, 1.1) : vec2(1.38, 0.70);
  vec2 grid = (p + vec2(road ? 0.0 : 0.4, 0.0)) / tile;
  grid.x += mod(floor(grid.y), 2.0) * 0.5;
  vec2 v = fract(grid);
  vec2 farEdge = min(v, 1.0 - v) * tile;
  float gap = min(farEdge.x, farEdge.y);

  vec3 nMacro = texture2D(uNoiseMap, p * 0.008).rgb;
  vec3 nMid = texture2D(uNoiseMap, p * 0.055).rgb;
  vec3 nMicro = texture2D(uNoiseMap, p * 0.42).rgb;
  vec3 marbTex = texture2D(uMarbleMap, p * 0.28).rgb;

  float wear = 0.008 + 0.006 * nMid.b;
  float edge = 1.0 - smoothstep(wear, wear + max(0.007, min(0.065, fwidth(gap))), gap);
  float id = texture2D(uNoiseMap, (floor(grid) + 0.5) / 256.0).r;
  float nearDetail = 1.0 - smoothstep(10.0, 56.0, length(cameraPosition - vCourtPos));

  // Photographic Suzhou kiln-fired charcoal-grey Jinzhuan bricks & warm Hanbaiyu Imperial Road slabs
  vec3 base = road ? vec3(0.37, 0.362, 0.345) : vec3(0.182, 0.190, 0.200);
  if (lateral > 3.78 && lateral < 4.16) base = vec3(0.39, 0.382, 0.365);
  if (abs(lateral - 4.14) < 0.025 || abs(lateral - 3.82) < 0.025) base *= 0.42;

  float dampPatch = smoothstep(0.45, 0.78, nMacro.r * 0.65 + nMacro.g * 0.35);
  base *= 0.78 + id * 0.22 + nMacro.g * 0.08 + nMid.b * 0.07 + (nMicro.r - 0.5) * 0.08;
  if (road) base *= 0.88 + 0.18 * marbTex.b;
  base *= 1.0 - edge * 0.62 * nearDetail;
  base *= 1.0 - 0.12 * dampPatch;
  // Crisp sunlit chamfer along brick & granite slab edges
  base += 0.022 * nearDetail * (1.0 - smoothstep(0.01, 0.028, abs(gap - 0.030)));

  float fcBumpHeight = (1.0 - edge * 0.82) * (0.74 + 0.16 * nMicro.r + 0.10 * marbTex.r);
  float fcBumpScale = 0.078 * nearDetail;
  // Balanced Beijing architectural stone sheen (eliminates blown-out white specular blotches from aerial altitude!)
  float fcRoughness = mix(0.80, 0.52, dampPatch * 0.72) + edge * 0.16 + (nMicro.r - 0.5) * 0.12;
  float fcMetalness = 0.02;
  float fcClearcoat = dampPatch * (1.0 - edge) * 0.14;
  float fcClearcoatRough = 0.36 + (1.0 - dampPatch) * 0.24;

  // Imperial Garden mosaic pebble walks (花石子路) & velvety courtyard moss (north > 430 -> z < -430)
  if (p.y < -430.0) {
    vec2 pathCoord = vec2(lateral, abs(p.y + 456.0));
    float walk = min(pathCoord.x, pathCoord.y);
    vec2 g = p * 8.2;
    g.x += 0.5 * mod(floor(g.y), 2.0);
    vec2 stone = 2.0 * fract(g) - 1.0;
    float pebble = 1.0 - smoothstep(0.66, 0.96, length(stone));
    float tint = texture2D(uNoiseMap, (floor(g) + 0.5) / 256.0).g;
    vec3 gravel = vec3(0.21, 0.205, 0.195) * (0.78 + 0.36 * tint + 0.34 * pebble * nearDetail);
    float border = 1.0 - smoothstep(0.028, 0.055, abs(walk - 2.14));
    vec2 pos = vec2(walk, mod((pathCoord.x > pathCoord.y ? p.x : p.y) + 2.0, 4.0) - 2.0);
    float angle = atan(pos.y, pos.x + 0.00001);
    float floral = abs(length(pos) - 1.04 - 0.19 * cos(angle * 8.0));
    float line = 1.0 - smoothstep(0.034, 0.067, floral);
    gravel += vec3(0.26, 0.19, 0.08) * (border + line * 0.78);
    vec3 moss = vec3(0.075, 0.132, 0.095) * (0.68 + nMacro.g * 0.45 + nMicro.r * 0.18);
    float isMoss = smoothstep(2.32, 2.45, walk);
    base = mix(gravel, moss, isMoss);
    fcBumpHeight = mix(pebble * 0.85, nMicro.r * 0.6, isMoss);
    fcBumpScale = mix(0.09, 0.05, isMoss) * nearDetail;
    fcRoughness = mix(0.46 + (1.0 - pebble) * 0.35, 0.92, isMoss);
    fcClearcoat = mix(0.18 * pebble, 0.0, isMoss);
  }
  diffuseColor.rgb = base;
`;

function createPbrMaterial(type, maps, sharedUniforms) {
  if (type === 'foliage') {
    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: maps.foliage,
      alphaTest: 0.40,
      side: THREE.DoubleSide,
      roughness: 0.82,
      metalness: 0.0,
      envMapIntensity: 0.65,
    });
    mat.customProgramCacheKey = () => 'fc_foliage_wind_pbr';
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = sharedUniforms.uTime;
      shader.uniforms.uNoiseMap = { value: maps.noise };
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;\nvarying vec3 vCourtPos;\nvarying vec3 vWorldNormal;')
        .replace('#include <begin_vertex>', `
          #include <begin_vertex>
          float swayAmp = smoothstep(1.2, 8.5, position.y) * 0.14;
          vec4 instOrigin = vec4(0.0, 0.0, 0.0, 1.0);
          #ifdef USE_INSTANCING
            instOrigin = instanceMatrix * instOrigin;
          #endif
          float phase = instOrigin.x * 0.17 + instOrigin.z * 0.13 + position.y * 0.45;
          transformed.x += sin(uTime * 1.15 + phase) * swayAmp;
          transformed.z += cos(uTime * 0.92 + phase * 1.2) * swayAmp * 0.7;
        `)
        .replace('#include <project_vertex>', '#include <project_vertex>\n' + WORLD_POS_VERT);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D uNoiseMap;\nvarying vec3 vCourtPos;\nvarying vec3 vWorldNormal;')
        .replace('#include <color_fragment>', `
          #include <color_fragment>
          vec3 fn = texture2D(uNoiseMap, vCourtPos.xz * 0.18 + vec2(vCourtPos.y * 0.15)).rgb;
          // Deepen flat neon green into authentic dark Ming pine/cypress foliage with sunlit golden-olive tips
          float sunTop = smoothstep(-0.2, 0.9, vWorldNormal.y);
          diffuseColor.rgb *= mix(vec3(0.76, 0.88, 0.74), vec3(1.12, 1.18, 0.88), sunTop * 0.65);
          diffuseColor.rgb *= 0.84 + 0.28 * fn.g;
        `);
    };
    return mat;
  }

  if (type === 'bronze') {
    const mat = new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      roughness: 0.34,
      metalness: 0.84,
      clearcoat: 0.25,
      clearcoatRoughness: 0.28,
      envMapIntensity: 1.35,
    });
    mat.customProgramCacheKey = () => 'fc_bronze_pbr';
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uNoiseMap = { value: maps.noise };
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vCourtPos;\nvarying vec3 vWorldNormal;')
        .replace('#include <project_vertex>', '#include <project_vertex>\n' + WORLD_POS_VERT);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D uNoiseMap;\nvarying vec3 vCourtPos;\nvarying vec3 vWorldNormal;\n' + PERTURB_NORMAL_FN)
        .replace('#include <color_fragment>', `
          #include <color_fragment>
          vec3 bn = texture2D(uNoiseMap, vCourtPos.xz * 0.9 + vec2(vCourtPos.y * 0.8)).rgb;
          float patina = smoothstep(0.42, 0.76, bn.g) * (1.0 - smoothstep(0.15, 0.7, abs(vWorldNormal.y)));
          // Gilded imperial bronze with aged dark-bronze & subtle verdigris patina in recesses
          vec3 gilt = mix(diffuseColor.rgb * vec3(1.22, 1.04, 0.74), vec3(0.14, 0.21, 0.16), patina * 0.30);
          diffuseColor.rgb = gilt * (0.86 + 0.24 * bn.r);
          float fcBumpHeight = bn.r * 0.7 + bn.g * 0.3;
          float fcRoughness = clamp(0.26 + patina * 0.34 + (bn.r - 0.5) * 0.12, 0.18, 0.72);
        `)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = fcRoughness;')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = fcPerturbNormal(-vViewPosition, normal, fcBumpHeight, 0.042);');
    };
    return mat;
  }

  if (type === 'taihu') {
    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      roughness: 0.86,
      metalness: 0.02,
      envMapIntensity: 0.7,
    });
    mat.customProgramCacheKey = () => 'fc_taihu_pbr';
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uNoiseMap = { value: maps.noise };
      shader.uniforms.uMarbleMap = { value: maps.marble };
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vCourtPos;\nvarying vec3 vWorldNormal;')
        .replace('#include <project_vertex>', '#include <project_vertex>\n' + WORLD_POS_VERT);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D uNoiseMap;\nuniform sampler2D uMarbleMap;\nvarying vec3 vCourtPos;\nvarying vec3 vWorldNormal;\n' + PERTURB_NORMAL_FN)
        .replace('#include <color_fragment>', `
          #include <color_fragment>
          vec3 tn = texture2D(uNoiseMap, vCourtPos.xz * 0.75 + vec2(vCourtPos.y * 0.62)).rgb;
          vec3 tm = texture2D(uMarbleMap, vCourtPos.xy * 0.55).rgb;
          float moss = smoothstep(0.45, 0.85, vWorldNormal.y) * smoothstep(0.40, 0.72, tn.g);
          vec3 rock = diffuseColor.rgb * (0.78 + 0.36 * tm.b);
          diffuseColor.rgb = mix(rock, vec3(0.11, 0.17, 0.10), moss * 0.45);
          float fcBumpHeight = tn.r * 0.6 + tm.r * 0.4;
        `)
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = fcPerturbNormal(-vViewPosition, normal, fcBumpHeight, 0.12);');
    };
    return mat;
  }

  if (type === 'marble') {
    const mat = new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      roughness: 0.46,
      metalness: 0.02,
      clearcoat: 0.18,
      clearcoatRoughness: 0.34,
      envMapIntensity: 1.05,
    });
    mat.customProgramCacheKey = () => 'fc_marble_pure_pbr';
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uNoiseMap = { value: maps.noise };
      shader.uniforms.uMarbleMap = { value: maps.marble };
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vCourtPos;\nvarying vec3 vWorldNormal;')
        .replace('#include <project_vertex>', '#include <project_vertex>\n' + WORLD_POS_VERT);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D uNoiseMap;\nuniform sampler2D uMarbleMap;\nvarying vec3 vCourtPos;\nvarying vec3 vWorldNormal;\n' + PERTURB_NORMAL_FN)
        .replace('#include <color_fragment>', `
          #include <color_fragment>
          vec3 wn = normalize(vWorldNormal);
          vec3 triW = pow(abs(wn), vec3(5.0));
          triW /= max(triW.x + triW.y + triW.z, 1e-4);
          vec3 ms = texture2D(uMarbleMap, vCourtPos.zy * 0.28).rgb * triW.x
                  + texture2D(uMarbleMap, vCourtPos.xz * 0.28).rgb * triW.y
                  + texture2D(uMarbleMap, vCourtPos.xy * 0.28).rgb * triW.z;
          vec3 nm = texture2D(uNoiseMap, vCourtPos.xz * 0.04 + vec2(vCourtPos.y * 0.05)).rgb;
          // Pure veined Fangshan Hanbaiyu white marble & carved grey granite base with subtle waterline dampness
          float waterDamp = 1.0 - smoothstep(-0.55, 0.35, vCourtPos.y);
          vec3 mCol = diffuseColor.rgb * vec3(1.03, 1.00, 0.94) * (0.76 + 0.30 * ms.b) * (0.92 + 0.14 * nm.g);
          mCol = mix(mCol, mCol * vec3(0.70, 0.72, 0.68), waterDamp * 0.38);
          diffuseColor.rgb = mCol;
          float fcBumpHeight = ms.r;
          float fcRoughness = clamp(mix(ms.g, 0.28, waterDamp * 0.5), 0.22, 0.84);
        `)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = fcRoughness;')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = fcPerturbNormal(-vViewPosition, normal, fcBumpHeight, 0.068);');
    };
    return mat;
  }

  if (type === 'lamp') {
    const mat = new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      roughness: 0.42,
      metalness: 0.0,
      clearcoat: 0.15,
      emissive: new THREE.Color(0xff5e14),
      emissiveIntensity: 0.55,
    });
    return mat;
  }

  const isPaving = type === 'paving';
  const mat = new THREE.MeshPhysicalMaterial({
    vertexColors: !isPaving,
    side: THREE.DoubleSide,
    roughness: 0.55,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.16,
    envMapIntensity: isPaving ? 1.05 : 1.18,
  });
  mat.customProgramCacheKey = () => 'fc_phys_' + type;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uNoiseMap = { value: maps.noise };
    shader.uniforms.uRoofMap = { value: maps.roof };
    shader.uniforms.uMarbleMap = { value: maps.marble };
    shader.uniforms.uPlasterMap = { value: maps.plaster };
    shader.uniforms.uCaihuaMap = { value: maps.caihua };
    shader.uniforms.uTime = sharedUniforms.uTime;

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vCourtPos;\nvarying vec3 vWorldNormal;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n' + WORLD_POS_VERT);

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vCourtPos;
        varying vec3 vWorldNormal;
        uniform sampler2D uNoiseMap;
        uniform sampler2D uRoofMap;
        uniform sampler2D uMarbleMap;
        uniform sampler2D uPlasterMap;
        uniform sampler2D uCaihuaMap;
        uniform float uTime;
        ${PERTURB_NORMAL_FN}`,
      )
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (isPaving ? PAVING_COLOR_CHUNK : PALACE_COLOR_CHUNK))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(fcRoughness, 0.08, 0.96);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = clamp(fcMetalness, 0.0, 0.94);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = fcPerturbNormal(-vViewPosition, normal, fcBumpHeight, fcBumpScale);')
      .replace(
        '#include <lights_physical_fragment>',
        `#include <lights_physical_fragment>
        #ifdef USE_CLEARCOAT
          material.clearcoat = clamp(fcClearcoat, 0.0, 1.0);
          material.clearcoatRoughness = clamp(fcClearcoatRough + geometryRoughness, 0.06, 1.0);
        #endif`,
      );
  };
  return mat;
}

function plaque({ text, x, n, y, w, h, turn = 0 }) {
  const board = document.createElement('canvas');
  board.width = 1024;
  board.height = 300;
  const g = board.getContext('2d');

  // Deep imperial lapis-indigo lacquer board with subtle sheen gradient
  const bg = g.createLinearGradient(0, 0, 0, 300);
  bg.addColorStop(0, '#102234');
  bg.addColorStop(0.5, '#0c1a28');
  bg.addColorStop(1, '#14263a');
  g.fillStyle = bg;
  g.fillRect(0, 0, 1024, 300);

  // Double gilded bronze imperial frame with corner dragon-scroll accents
  const goldGrad = g.createLinearGradient(0, 0, 1024, 300);
  goldGrad.addColorStop(0, '#b9893c');
  goldGrad.addColorStop(0.45, '#f6d88b');
  goldGrad.addColorStop(1, '#a97b32');
  g.strokeStyle = goldGrad;
  g.lineWidth = 10;
  g.strokeRect(8, 8, 1008, 284);
  g.lineWidth = 3;
  g.strokeRect(22, 22, 980, 256);

  const hanzi = HANZI_LABELS[text];
  g.textAlign = 'center';
  g.fillStyle = goldGrad;
  if (hanzi) {
    g.font = 'bold 94px "Noto Serif SC", "Songti SC", "SimSun", Georgia, serif';
    g.fillText(hanzi, 512, 134, 920);
    g.font = '600 44px Georgia, "Times New Roman", serif';
    g.fillStyle = '#f2dca4';
    g.fillText(text, 512, 224, 920);
  } else {
    g.font = 'bold 68px Georgia, serif';
    const lines = text.length > 16 ? text.split(/(?<= of) /) : [text];
    lines.forEach((line, i) => g.fillText(line, 512, lines.length === 1 ? 172 : 126 + 86 * i, 920));
  }

  const map = new THREE.CanvasTexture(board);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const mat = new THREE.MeshPhysicalMaterial({
    map,
    roughness: 0.28,
    metalness: 0.35,
    clearcoat: 0.72,
    clearcoatRoughness: 0.16,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.position.set(x, y, -n);
  mesh.rotation.y = turn;
  return mesh;
}

async function unpack(data) {
  const decoded = atob(data);
  const bytes = new Uint8Array(decoded.length);
  for (let i = 0; i < bytes.length; i++) bytes[i] = decoded.charCodeAt(i);
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  const model = await new THREE.GLTFLoader().parseAsync(await new Response(stream).arrayBuffer(), '');
  return model.scene;
}

async function buildCourt(scene, renderer) {
  const geometries = new Map();
  for (const root of await Promise.all(models.map(unpack))) {
    root.traverse((node) => {
      if (node.isMesh) geometries.set(node.name, node.geometry);
    });
  }
  models.length = 0;

  const pbrMaps = window.HARQ_FC_PBR.createAll(renderer);
  const sharedUniforms = { uTime: { value: 0 } };

  const palaceMat = createPbrMaterial('palace', pbrMaps, sharedUniforms);
  const marbleMat = createPbrMaterial('marble', pbrMaps, sharedUniforms);
  const pavingMat = createPbrMaterial('paving', pbrMaps, sharedUniforms);
  const foliageMat = createPbrMaterial('foliage', pbrMaps, sharedUniforms);
  const bronzeMat = createPbrMaterial('bronze', pbrMaps, sharedUniforms);
  const taihuMat = createPbrMaterial('taihu', pbrMaps, sharedUniforms);
  const lampMat = createPbrMaterial('lamp', pbrMaps, sharedUniforms);
  const waterMat = window.HARQ_FC_ENV.createImperialWaterMaterial(pbrMaps.noise);

  const materials = {
    paving: pavingMat,
    lamp: lampMat,
    pine: foliageMat,
    cypress: foliageMat,
    canal: waterMat,
    bridge: marbleMat,
    baluster: marbleMat,
    quay: marbleMat,
    stairs: marbleMat,
    slopeRail: marbleMat,
    revetment: marbleMat,
    platform: marbleMat,
    stoneLion: bronzeMat,
    lionCub: bronzeMat,
    lionOrb: bronzeMat,
    basin: bronzeMat,
    incense: bronzeMat,
    drum: bronzeMat,
    coffer: bronzeMat,
    taihuRock: taihuMat,
  };

  const batches = new Map();
  const transform = new THREE.Object3D();
  for (const [id, x, y, north, turn, sx, sy, sz] of site.parts) {
    const key = [id, Math.round(x / 40), Math.floor(north / 40)].join('/');
    if (!batches.has(key)) batches.set(key, { id, instances: [] });
    transform.position.set(x, y, -north);
    transform.rotation.y = turn;
    transform.scale.set(sx, sy, sz);
    transform.updateMatrix();
    batches.get(key).instances.push(transform.matrix.clone());
  }

  const majorLandmarks = new Set([
    'wumen', 'taihemen', 'taihe', 'zhonghe', 'baohe', 'qianqingmen',
    'qianqing', 'jiaotai', 'kunning', 'cornerTower', 'pavilion', 'platform', 'paving', 'canal',
  ]);

  const groups = [];
  for (const { id, instances } of batches.values()) {
    const full = geometries.get(id);
    if (!full) continue;
    const low = geometries.get(id + '_low') || full;
    const mesh = new THREE.InstancedMesh(full, materials[id] || palaceMat, instances.length);
    instances.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
    mesh.computeBoundingSphere();
    mesh.receiveShadow = id !== 'canal';
    mesh.castShadow = !['paving', 'lamp', 'platform', 'canal', 'quay'].includes(id);
    scene.add(mesh);
    groups.push({
      mesh,
      full,
      low,
      detail: majorLandmarks.has(id) ? 160 : instances.length > 1 ? 46 : 95,
      maxVis: majorLandmarks.has(id) ? 750 : 380,
    });
  }

  for (const label of site.labels) scene.add(plaque(label));

  // Pass high-detail palace, paving & botanical pine/cypress geometries & PBR shaders to build a seamless Beijing skyline
  const beijingEnv = window.HARQ_FC_ENV.buildEnvironment(scene, pbrMaps, waterMat, {
    geometries,
    palaceMat,
    pavingMat,
    foliageMat,
  });

  return {
    waterMat,
    lampMat,
    sharedUniforms,
    update(position, elapsedSec) {
      sharedUniforms.uTime.value = elapsedSec;
      waterMat.uniforms.uTime.value = elapsedSec;
      beijingEnv.update(elapsedSec);
      for (const { mesh, full, low, detail, maxVis } of groups) {
        const distance = mesh.boundingSphere.distanceToPoint(position);
        mesh.visible = distance < maxVis;
        if (mesh.visible) {
          mesh.geometry = distance < detail ? full : low;
        }
      }
    },
  };
}
