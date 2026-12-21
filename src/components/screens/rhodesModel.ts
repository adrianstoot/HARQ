import { MercatorCoordinate, type Map, type CustomLayerInterface } from 'maplibre-gl';
import { Camera, Matrix4, Mesh, PlaneGeometry, Scene, Vector3, Vector4, WebGLRenderer } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { rhodesMaterials } from './rhodesMaterials';
import { locateRhodes, type LocalPoint } from '@/geo/rhodes';

// MapLibre transitions to Mercator well before city zoom. Project two local
// basis vectors as well as the origin so grid convergence matches the POIs.
function modelMatrix() {
  const at = (x: number, z: number) => MercatorCoordinate.fromLngLat(locateRhodes({x, z})!);
  const origin = at(0, 0);
  const axis = (p: MercatorCoordinate) => new Vector3(p.x - origin.x, p.y - origin.y, 0);
  const up = new Vector3(0, 0, origin.meterInMercatorCoordinateUnits());
  return new Matrix4().makeBasis(axis(at(1, 0)), up, axis(at(0, 1)))
    .setPosition(origin.x, origin.y, 0);
}

export function rhodesModel(map: Map, pins: ReadonlyMap<HTMLElement, LocalPoint>, onError: () => void): CustomLayerInterface {
  const scene = new Scene();
  const camera = new Camera();
  const matrix = modelMatrix();
  const controller = new AbortController();
  let ready = false;
  let bake = false;
  let materials: ReturnType<typeof rhodesMaterials>;
  let water: Mesh;
  let fineDetail: Scene | import('three').Group | undefined;
  let renderer: WebGLRenderer;
  const projected = new Vector3();
  const ground = new Vector3();
  const eye = new Vector4();
  const dispose = (root: Scene | import('three').Group) => root.traverse(obj => {
    if (!(obj instanceof Mesh)) return;
    obj.geometry.dispose();
    for (const mat of [obj.material].flat()) mat.dispose();
  });

  return {
    id: 'awg-rhodes-model', type: 'custom', renderingMode: '3d',
    onAdd(_, gl) {
      renderer = new WebGLRenderer({ canvas: map.getCanvas(), context: gl });
      renderer.autoClear = false;
      const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
      const small = map.getCanvas().clientWidth < 720;
      materials = rhodesMaterials(small ? 1536 : 3072, () => map.triggerRepaint());
      water = new Mesh(new PlaneGeometry(4320,4320).rotateX(-Math.PI/2),materials.sea);
      water.position.z = -80;
      water.renderOrder = -1;
      scene.add(water);
      const {signal} = controller;
      async function load(part: string) {
        const res = await fetch(import.meta.env.BASE_URL + 'assets/rodas/' + part + '.glb', {signal});
        if (!res.ok) throw new Error(res.statusText);
        const data = await res.arrayBuffer();
        if (signal.aborted) return;
        const model = await loader.parseAsync(data, '');
        if (signal.aborted) return dispose(model.scene);
        model.scene.traverse(obj => {
          if (!(obj instanceof Mesh)) return;
          for (const mat of [obj.material].flat()) mat.dispose();
          obj.material = materials.town;
        });
        if (part === 'detalles') fineDetail = model.scene;
        scene.add(model.scene);
      }
      // Bring the streets into view first. Optional details never block entry.
      Promise.all([load('ciudad'),load('isla')]).then(async () => {
        if (signal.aborted) return;
        ready = true;
        map.triggerRepaint();
        const coast = fetch(import.meta.env.BASE_URL + 'assets/rodas/bahia.bin', {signal})
          .then(res => res.arrayBuffer()).then(materials.coastline);
        await Promise.allSettled([coast, ...['litoral','arboleda','naves','detalles'].map(load)]);
        if (signal.aborted) return;
        bake = true;
        map.triggerRepaint();
      }).catch(() => { if (!signal.aborted) onError(); });
    },
    render(_gl, options) {
      const zoom = map.getZoom();
      if (!ready || zoom <= 12.35) return;
      materials.visibility.value = Math.min(1, (zoom - 12.35) / .95);
      camera.projectionMatrix.fromArray(options.defaultProjectionData.mainMatrix).multiply(matrix);
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      eye.set(0,0,1,0).applyMatrix4(camera.projectionMatrixInverse);
      if (eye.w) materials.eye.value.set(eye.x, eye.y, eye.z).divideScalar(eye.w);
      // MapLibre DOM markers sit on the ground plane. Lift each one by
      // its actual height on the stepped terraces using the same camera.
      const {clientWidth, clientHeight} = map.getCanvas();
      for (const [el, p] of pins) {
        ground.set(p.x, 0, p.z).applyMatrix4(camera.projectionMatrix);
        projected.set(p.x, p.y ?? 0, p.z).applyMatrix4(camera.projectionMatrix);
        const dx = (projected.x - ground.x) * clientWidth / 2;
        const dy = (ground.y - projected.y) * clientHeight / 2;
        el.style.translate = dx.toFixed(1) + 'px ' + dy.toFixed(1) + 'px';
      }
      renderer.resetState();
      if (bake) {
        water.visible = false;
        materials.cast(renderer, scene);
        water.visible = true;
        bake = false;
      }
      // At island scale the small columns and mouldings occupy less than
      // one pixel, but keep their cast shadows when orbiting.
      if (fineDetail) fineDetail.visible = zoom >= 15.15;
      renderer.render(scene, camera);
    },
    onRemove() {
      controller.abort();
      scene.traverse(obj => { if (obj instanceof Mesh) obj.geometry.dispose(); });
      materials.dispose();
      renderer.dispose();
    },
  };
}
