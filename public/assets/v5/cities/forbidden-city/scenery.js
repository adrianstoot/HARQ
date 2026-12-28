// Foliage and paving adapted from Keye's Forbidden City (MIT).
function needles() {
    let s = document.createElement("canvas");
    s.width = s.height = 512;
    let e = s.getContext("2d"), t = 76233, n = () => (t = Math.imul(1664525, t) + 1013904223 >>> 0) / 4294967296, i = (l) => "rgb(" + l + "," + l + "," + l + ")";
    e.fillStyle = "white";
    for (let l of [0, 488]) for (let c of [0, 488]) e.fillRect(l, c, 24, 24);
    e.translate(256, 256), e.lineCap = "round";
    function r(l, c, h, u, d, f) {
      let m = Math.cos(h), _ = Math.sin(h), p = (n() - 0.5) * u * 0.33, g = l + u * m, M = c + u * _;
      if (e.beginPath(), e.moveTo(l, c), e.quadraticCurveTo(l + u * 0.58 * m - _ * p, c + u * 0.58 * _ + m * p, g, M), e.strokeStyle = i(135 + Math.floor(n() * 114)), e.lineWidth = d, e.stroke(), f) for (let T = 0; T < 13; T++) {
        let S = 0.18 + T * 0.063, E = T % 2 ? 1 : -1, w = 2 * p * S * (1 - S);
        r(l + m * u * S - _ * w, c + _ * u * S + m * w, h + E * (0.46 + n() * 0.86), u * (0.18 + n() * 0.24) * (1 - S * 0.56), d * 0.51, f - 1);
      }
    }
    let a = e.createRadialGradient(0, 0, 20, 0, 0, 139);
    a.addColorStop(0, "#b4b4b4"), a.addColorStop(0.62, "#dededec0"), a.addColorStop(1, "#eee0"), e.fillStyle = a, e.fillRect(-140, -140, 280, 280);
    for (let l = 0; l < 45; l++) {
      let c = 2.39996 * l;
      r(0, 0, c, 110 + n() * 86, 7 + n() * 4, 2);
    }
    let o = new THREE.CanvasTexture(s);
    return o.magFilter = THREE.LinearFilter, o.minFilter = THREE.LinearMipmapLinearFilter, o;
  }
  function createNoise() {
    let e = new Uint8Array(262144), t = 8439;
    for (let i = 0; i < e.length; i += 4) t = Math.imul(t, 1664525) + 1013904223 >>> 0, e[i] = t >>> 24, e[i + 1] = t >>> 16 & 255, e[i + 2] = t >>> 8 & 255, e[i + 3] = 255;
    let n = new THREE.DataTexture(e, 256, 256);
    return n.wrapS = n.wrapT = THREE.RepeatWrapping, n.magFilter = THREE.LinearFilter, n.minFilter = THREE.LinearMipmapLinearFilter, n.generateMipmaps = true, n.needsUpdate = true, n;
  }
  const worldPosition = `
vec4 courtPos = vec4(transformed,1.);
#ifdef USE_INSTANCING
  courtPos=instanceMatrix*courtPos;
#endif
vCourtPos=(modelMatrix*courtPos).xyz;`, grain = `
vec2 grainUv = vCourtPos.xz + vec2(vCourtPos.y*.35,vCourtPos.y*.69);
float fleck=texture2D(stoneNoise,grainUv*.37).r;
float cloud=texture2D(stoneNoise,grainUv*.006).g;
float dust=texture2D(stoneNoise,grainUv*.047).b;
diffuseColor.rgb *= .87 + fleck*.12 + cloud*.1 + dust*.05;`, paving = `
vec2 p=vCourtPos.xz;
float lateral=abs(p.x);
bool road=lateral<3.85;
vec2 tile=road?vec2(1.9,1.1):vec2(1.45,.74);
vec2 grid=(p+vec2(road?0.:.4,0.))/tile;
grid.x+=mod(floor(grid.y),2.)*.5;
vec2 v=fract(grid);
vec2 farEdge=min(v,1.-v)*tile;
float gap=min(farEdge.x,farEdge.y);
float wear=.008+.006*dust;
float edge=1.-smoothstep(wear,wear+max(.007,min(.07,fwidth(gap))),gap);
float id=texture2D(stoneNoise,(floor(grid)+.5)/256.).r;
vec3 base=road?vec3(.324,.338,.352):vec3(.148,.171,.198);
if(lateral>3.78 && lateral<4.15) base=vec3(.34,.365,.38);
if(abs(lateral-4.14)<.022 || abs(lateral-3.82)<.023) base*=.43;
float nearDetail=1.-smoothstep(9.,38.,length(cameraPosition-vCourtPos));
float puddle=smoothstep(.35,.68,texture2D(stoneNoise,p*.0017).r*.75+cloud*.25);
base*=.73+id*.28+cloud*.09+dust*.09+fleck*.09;
base*=1.-edge*.61*nearDetail;
base*=1.-.18*puddle;
base+=.032*nearDetail*(1.-smoothstep(.01,.029,abs(gap-.031)));
// In the garden, weathered pebble walks pass through a darker moss ground.
if(p.y < -430.) {
  vec2 pathCoord=vec2(lateral,abs(p.y+456.));
  float walk=min(pathCoord.x,pathCoord.y);
  vec2 g=p*8.2;
  g.x+=.5*mod(floor(g.y),2.);
  vec2 stone=2.*fract(g)-1.;
  float pebble=1.-smoothstep(.70,.96,length(stone));
  float tint=texture2D(stoneNoise,(floor(g)+.5)/256.).g;
  vec3 gravel=vec3(.20,.203,.201)*(.81+.34*tint+.36*pebble*nearDetail);
  float border=1.-smoothstep(.028,.055,abs(walk-2.14));
  vec2 pos=vec2(walk,mod((pathCoord.x>pathCoord.y?p.x:p.y)+2.,4.)-2.);
  float angle=atan(pos.y,pos.x+.00001);
  float floral=abs(length(pos)-1.04-.19*cos(angle*8.));
  float line=1.-smoothstep(.034,.067,floral);
  gravel+=vec3(.25,.18,.074)*(border+line*.76);
  vec3 moss=vec3(.085,.143,.117)*(.68+cloud*.45+fleck*.15+dust*.14);
  base=mix(gravel,moss,smoothstep(2.32,2.45,walk));
}
diffuseColor.rgb=base*.93;`;

function pigment(type, noise) {
  const floor = type === 'paving';
  const surface = new THREE.MeshLambertMaterial({
    vertexColors: !floor, side: THREE.DoubleSide,
    emissive: type === 'lamp' ? 0x952100 : 0
  });
  if (type === 'foliage') {
    surface.map = needles();
    surface.alphaTest = 0.43;
  }
  surface.customProgramCacheKey = () => type;
  surface.onBeforeCompile = shader => {
    shader.uniforms.stoneNoise = {value: noise};
    shader.vertexShader = 'varying vec3 vCourtPos;\n' + shader.vertexShader
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n' + worldPosition);
    shader.fragmentShader = 'varying vec3 vCourtPos; uniform sampler2D stoneNoise;\n' + shader.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + grain + (floor ? paving : ''));
  };
  return surface;
}

function plaque({text, x, n, y, w, h, turn = 0}) {
  const board = document.createElement('canvas');
  board.width = 768;
  board.height = 216;
  const g = board.getContext('2d');
  g.fillStyle = '#132637';
  g.fillRect(0, 0, 768, 216);
  g.strokeStyle = '#cca356';
  g.lineWidth = 6;
  g.strokeRect(5, 5, 758, 206);
  g.lineWidth = 2;
  g.strokeRect(15, 15, 738, 186);
  g.font = 'bold 68px Georgia, serif';
  g.textAlign = 'center';
  g.fillStyle = '#ffdb91';
  const lines = text.length > 16 ? text.split(/(?<= of) /) : [text];
  lines.forEach((line, i) => g.fillText(line, 384, lines.length === 1 ? 129 : 90 + 75*i, 688));
  const map = new THREE.CanvasTexture(board);
  map.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({map}));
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

async function buildCourt(scene) {
  const geometries = new Map();
  for (const root of await Promise.all(models.map(unpack))) {
    root.traverse(node => { if (node.isMesh) geometries.set(node.name, node.geometry); });
  }
  models.length = 0;
  const noise = createNoise();
  const stone = pigment('stone', noise);
  const foliage = pigment('foliage', noise);
  const materials = {
    paving: pigment('paving', noise), lamp: pigment('lamp', noise),
    pine: foliage, cypress: foliage,
    canal: new THREE.MeshLambertMaterial({color: 0x568b91})
  };
  const batches = new Map();
  const transform = new THREE.Object3D();
  // Group repeated parts into short sections for independent frustum culling.
  for (const [id, x, y, north, turn, sx, sy, sz] of site.parts) {
    const key = [id, Math.round(x / 32), Math.floor(north / 32)].join('/');
    if (!batches.has(key)) batches.set(key, {id, instances: []});
    transform.position.set(x, y, -north);
    transform.rotation.y = turn;
    transform.scale.set(sx, sy, sz);
    transform.updateMatrix();
    batches.get(key).instances.push(transform.matrix.clone());
  }
  const groups = [];
  for (const {id, instances} of batches.values()) {
    const full = geometries.get(id);
    const low = geometries.get(id + '_low') || full;
    const mesh = new THREE.InstancedMesh(full, materials[id] || stone, instances.length);
    instances.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
    mesh.computeBoundingSphere();
    mesh.receiveShadow = true;
    mesh.castShadow = !['paving','lamp','platform','canal','quay'].includes(id);
    scene.add(mesh);
    groups.push({mesh, full, low, detail: instances.length > 1 ? 22 : 52});
  }
  for (const label of site.labels) scene.add(plaque(label));
  return position => {
    for (const {mesh, full, low, detail} of groups) {
      const distance = mesh.boundingSphere.distanceToPoint(position);
      mesh.visible = distance < 145;
      mesh.geometry = distance < detail ? full : low;
    }
  };
}
