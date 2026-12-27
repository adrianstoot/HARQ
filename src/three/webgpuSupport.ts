/**
 * Honest WebGPU capability probe with automatic WebGL2 fallback.
 * Cached once per session so no repeated adapter negotiation occurs.
 */
export type RenderBackend = 'webgpu' | 'webgl2' | 'webgl';

export interface BackendCapabilities {
  preferred: RenderBackend;
  webgpuSupported: boolean;
  webgl2Supported: boolean;
  adapterLabel: string;
}

let cachedPromise: Promise<BackendCapabilities> | null = null;

function detectWebGL2(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl2 = canvas.getContext('webgl2', { powerPreference: 'high-performance' });
    if (gl2) {
      gl2.getExtension('WEBGL_lose_context')?.loseContext();
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function probeRenderBackend(): Promise<BackendCapabilities> {
  if (cachedPromise) return cachedPromise;
  cachedPromise = (async () => {
    const webgl2Supported = detectWebGL2();
    let webgpuSupported = false;
    let adapterLabel = webgl2Supported ? 'WebGL2' : 'WebGL1';

    try {
      const nav = navigator as Navigator & {
        gpu?: {
          requestAdapter: (opts?: { powerPreference?: string }) => Promise<{
            info?: { vendor?: string; architecture?: string; description?: string };
            requestAdapterInfo?: () => Promise<{ vendor?: string; architecture?: string; description?: string }>;
          } | null>;
        };
      };
      if (nav.gpu && typeof nav.gpu.requestAdapter === 'function') {
        const adapter = (await nav.gpu.requestAdapter({ powerPreference: 'high-performance' })) as {
          info?: { vendor?: string; architecture?: string; description?: string };
        } | null;
        if (adapter) {
          webgpuSupported = true;
          const info = adapter.info;
          adapterLabel = info?.description || info?.vendor || info?.architecture || 'WebGPU';
        }
      }
    } catch {
      webgpuSupported = false;
    }

    const preferred: RenderBackend = webgpuSupported ? 'webgpu' : webgl2Supported ? 'webgl2' : 'webgl';
    return { preferred, webgpuSupported, webgl2Supported, adapterLabel };
  })();
  return cachedPromise;
}

export function formatBackendBadge(cap: BackendCapabilities | null, activeBackend: RenderBackend): string {
  if (activeBackend === 'webgpu') return 'WebGPU';
  if (cap?.webgpuSupported) return 'WebGL2 · WebGPU disp.';
  return cap?.webgl2Supported === false ? 'WebGL1' : 'WebGL2';
}
