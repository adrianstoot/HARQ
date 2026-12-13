import * as THREE from 'three';
import type { PantheonMat } from './pantheonDetails';

// Silhouettes hand digitised in the image plane, at 768 units across.
// Cross sections are [elevation in photo, left, right, axial radius, depth].
// The last two dimensions are estimates. Parts overlap in depth and do
// not rotate to face the camera. See public/assets/pantheon/CREDITS.md.
type Section = [number, number, number, number, number];
type Model = { height: number; top: number; base: number; x: number; width: number; parts: Section[][] };

const models: Record<string, Model> = {
  madonna: {
    height: 1156, top: 35, base: 587, x: 375, width: .90,
    parts: [
      // Lorenzetto's mantle and the rock under the lifted foot.
      [[35,346,361,6,9],[39,336,370,15,10],[47,328,379,23,11],[60,321,384,29,12],
       [73,317,381,29,12],[82,315,382,30,11],[98,308,373,26,8],[111,301,357,24,2],
       [119,290,357,28,2],[133,282,360,38,0],[150,279,375,43,0],[179,274,400,54,1],
       [205,271,399,58,0],[223,271,399,56,-1],[249,275,408,53,0],[267,274,422,56,1],
       [290,268,436,61,1],[311,266,451,62,1],[327,269,455,65,3],[340,276,461,65,5],
       [358,279,465,63,5],[380,274,469,57,4],[412,269,475,55,0],[455,264,488,55,-1],
       [466,269,480,55,-2],[490,264,482,55,-3],[508,271,478,54,-3],
       [531,273,481,54,-3],[537,286,482,55,-3],[553,286,485,54,-1],[563,289,480,55,-1],
       [575,301,473,53,-1],[587,302,471,53,-1]],
      [[549,479,489,9,23],[557,462,511,28,23],[567,442,509,32,18],[575,424,516,34,11],[587,419,512,41,9]],
      // The child's torso, head, legs, the supporting and reaching arms.
      [[89,417,424,5,50],[92,412,434,12,50],[101,407,440,17,51],[111,404,442,19,51],
       [120,405,440,18,50],[126,409,438,17,48],[134,405,442,16,50],[154,406,447,17,53],
       [171,412,448,19,56],[186,410,454,20,57],[199,402,461,21,56],[213,402,452,20,57],
       [233,405,438,16,54],[259,412,435,10,57],[271,415,433,8,56],[277,417,431,5,56]],
      [[187,448,455,5,68],[192,438,461,12,68],[203,432,458,13,70],[230,434,451,10,72],
       [246,432,444,8,74],[253,434,447,8,74],[261,434,452,8,73],[265,440,450,6,73]],
      [[125,427,435,5,71],[132,411,443,10,71],[140,389,439,12,70],[150,407,434,9,70]],
      [[130,350,354,5,31],[136,354,419,8,33],[141,361,422,8,34],[145,376,416,7,34],[149,385,407,5,34]],
      [[126,428,434,5,78],[136,415,445,12,79],[148,409,438,14,80],
       [157,359,429,14,79],[166,337,420,18,77],[176,346,408,18,75],[188,373,394,9,70]],
    ],
  },
  anne: {
    height: 1152, top: 407, base: 981, x: 357, width: .97,
    parts: [
      [[407,388,393,5,11],[419,374,412,18,11],[440,362,422,28,14],[464,353,422,30,14],
       [485,337,427,33,10],[498,319,438,42,6],[513,325,443,48,2],[534,310,447,53,0],
       [569,280,463,57,0],[591,258,473,57,0],[609,247,478,57,0],[625,239,461,56,0],
       [648,233,464,61,0],[662,254,464,58,0],[685,273,454,56,0],[717,309,457,53,0],
       [797,307,458,53,0],[855,310,450,56,0],[936,315,435,55,0],[966,314,454,60,0],[981,306,474,60,0]],
      [[625,292,303,7,71],[633,282,312,17,71],[651,277,315,20,72],[666,283,310,17,72],
       [675,280,319,18,70],[696,262,340,24,70],[726,246,354,30,71],[745,241,361,29,71],
       [760,237,353,26,71],[779,236,351,26,70],[809,242,338,28,69],[857,254,339,28,66],
       [880,260,337,26,65],[919,257,334,27,64],[967,257,335,29,63],[981,250,341,32,63]],
    ],
  },
  agnes: {
    height: 1450, top: 171, base: 1411, x: 407, width: .90,
    parts: [
      [[171,341,370,20,20],[178,326,393,45,21],[196,298,413,68,22],[217,284,445,72,24],
       [239,280,458,80,24],[266,288,463,80,24],[291,305,440,72,24],[320,323,422,62,23],
       [343,348,435,54,17],[364,349,480,65,11],[393,282,568,84,6],[425,244,611,111,3],
       [463,219,631,119,1],[508,190,645,122,1],[551,171,623,125,1],[602,158,615,121,1],
       [657,185,616,119,1],[684,195,653,107,0],[730,212,676,119,2],[764,199,678,123,4],
       [804,213,679,119,4],[841,226,678,118,5],[893,236,666,118,4],[989,236,620,113,3],
       [1051,239,623,105,1],[1090,237,600,108,0],[1114,235,560,106,0],[1129,232,595,106,0],
       [1154,236,558,105,0],[1200,241,549,110,1],[1258,243,527,112,0],[1299,233,503,114,1],
       [1333,229,500,118,1],[1360,207,501,115,3],[1385,178,502,119,6],[1402,154,504,121,9],[1411,152,508,125,10]],
      // Lamb and palm attribute.
      [[1188,585,611,11,54],[1199,571,627,30,55],[1220,563,648,42,56],[1243,557,641,44,55],
       [1261,570,638,40,52],[1295,545,640,45,50],[1332,516,643,51,50],[1370,510,640,50,53],
       [1400,516,648,43,53],[1411,530,652,42,52]],
      [[415,746,758,4,125],[427,721,756,8,126],[461,681,743,11,127],[504,640,715,14,129],
       [540,613,693,17,131],[604,591,668,17,130],[672,583,614,17,128],[700,579,601,12,125],
       [781,563,578,11,125],[852,538,549,7,125]],
    ],
  },
};

export function portraitSculpture(name: string, map: THREE.Texture, mat: PantheonMat) {
  const model = models[name];
  const geometry = new THREE.BufferGeometry();
  const positions: number[] = [], uv: number[] = [], colors: number[] = [], indices: number[] = [];
  const step = 1.77 / (model.base - model.top);
  const relief = (x: number, y: number, dx: number, dy: number, x0: number, y0: number) =>
    Math.exp(-(((x-x0)/dx)**2 + ((y-y0)/dy)**2));
  for (const [part, rings] of model.parts.entries()) {
    const n = part === 0 ? 136 : 52;
    const rows = Math.max(12, Math.ceil(278 * step * (rings[rings.length-1][0] - rings[0][0]) / 1.77));
    let segment = 0;
    for (let j = 0; j <= rows; j++) {
      const y = THREE.MathUtils.lerp(rings[0][0], rings[rings.length-1][0], j / rows);
      while (segment < rings.length-2 && rings[segment+1][0] < y) segment++;
      const l = rings[segment], r = rings[segment+1];
      const at = (i: number) => THREE.MathUtils.lerp(l[i],r[i],(y-l[0])/(r[0]-l[0]));
      const left = at(1), right = at(2), radius = at(3), center = at(4);
      for (let i = 0; i < n; i++) {
        const a = i * Math.PI * 2 / n;
        const x = THREE.MathUtils.lerp(left, right, .5 + .5*Math.sin(a));
        const f = Math.cos(a);
        const t = (y-model.top)/(model.base-model.top);
        let z = center + radius*f;
        if (part === 0 && f > 0) {
          if (name === 'madonna') {
            z += f*(39*relief(x,y,45,64,425,323) + 18*relief(x,y,32,36,320,158)
              + 13*relief(x,y,13,15,377,78) - 13*relief(x,y,22,32,386,224));
          } else if (name === 'anne') {
            z += f*(21*relief(x,y,45,33,382,565) + 22*relief(x,y,27,116,426,814)
              + 11*relief(x,y,13,13,387,444));
          } else {
            z += f*(59*relief(x,y,72,157,301,971) + 33*relief(x,y,99,66,325,572));
          }
        }
        z += radius*.041*Math.sin(16*a + 3*t + .64*Math.cos(21*a-9*t)) * THREE.MathUtils.smoothstep(t, .11, .33);
        const depth = z*step;
        // Correct for the elevated niche when reprojecting from below.
        const dx = (x-model.x) * model.width;
        positions.push(dx*step*(1+.11*(.5-t)), (model.base-y)*step - depth * (.12+.36*(1-t)), depth);
        uv.push(x/768, 1-y/model.height);
        const loss = (.4 + .6*THREE.MathUtils.smoothstep(f,-.09,.5)) * (name==='madonna' ? 1.21 - .43*t : 1);
        colors.push(loss*.7, loss*.55, loss*.395);
        if (j === rows) continue;
        const k = positions.length/3-1, next = i===n-1 ? k-n+1 : k+1;
        indices.push(k,k+n,next, next,k+n,next+n);
      }
    }
  }
  geometry.setIndex(indices);
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.computeVertexNormals();
  const marble = mat('aediculae',null,{map,roughness:.7,side:THREE.DoubleSide});
  marble.vertexColors = true;
  // Preserve medium-scale folds in the silhouette and finer carving in
  // the normal perturbation. Balance the original stone's uneven lighting.
  marble.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `
      #include <common>
      uniform sampler2D profileMap;
    `).replace('#include <begin_vertex>', `
      #include <begin_vertex>
      #ifdef USE_MAP
        float fine = textureLod(profileMap, uv, 1.8).g;
        float broad = textureLod(profileMap, uv, 4.8).g;
        transformed += normal * clamp((fine-broad)*.021, -.007, .007);
      #endif
    `);
    shader.uniforms.profileMap = { value: map };
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
      #ifdef USE_MAP
        vec3 samplePhoto = texture2D(map,vMapUv).rgb;
        float value = dot(samplePhoto,vec3(.27,.58,.15));
        float local = textureLod(map,vMapUv,5.).g;
        float textureValue = pow(clamp(value/(.112+.83*local),0.,1.24),.92);
        diffuseColor.rgb *= mix(vec3(value),samplePhoto,.33)*.27 + textureValue*vec3(.76,.78,.79) + .021;
      #endif
    `);
  };
  return new THREE.Mesh(geometry,marble);
}
