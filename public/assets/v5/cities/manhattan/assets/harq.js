// HARQ bundles the street scene without the optional Christmas models.
// The district and collision systems still consume the layer's collections.
export function cityOnly() {
  const empty = () => [];
  const noop = () => {};
  return {
    scenery: [], drifts: [], props: new Map(),
    obstacles: empty, showpieceNear: () => false, update: noop,
    snow: { near: {}, mid: {}, far: {} }, setSnow: noop,
    gifts: { targets: [], running: false, begin: noop, update: empty },
    tour: { update: empty }, sleigh: {}, treeLights: { userData: { focus: noop } }
  };
}

// Standalone GLBs use the same decoder, queue and promise cache as model packs.
// Start the actors during city construction, before their sequential setup.
export function warmModels(manifest, load) {
  for (const base of ['./models/cars/', './models/people/']) {
    manifest(base).then(entries => {
      for (const item of Object.values(entries)) {
        load(base + (item.file || item.base)).catch(() => {});
      }
    }).catch(() => {}); // The normal loader handles missing optional models.
  }
}

export const embeddedRide = window.self !== window.top &&
  new URLSearchParams(location.search).get('start') === 'ride';
export function isSoftware(renderer) {
  const gl = renderer.getContext();
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  return !!info && /swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
}
