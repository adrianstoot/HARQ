import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FolderOpen } from 'lucide-react';
import type { Language } from '@/types/harq';

const Viewer = lazy(() => import('./V5ModelViewer').then(m => ({ default: m.V5ModelViewer })));

// A transient viewer input, deliberately separate from the atlas registry.
export type LocalGLB = {
  qid: 'local';
  name: string;
  bytes: number;
  buffer: ArrayBuffer;
  credit: string;
  modelPath: '';
  heading: 0;
  harqWorkId: null;
  harqHas3D: false;
};

async function readModel(file: File, es: boolean): Promise<LocalGLB> {
  const invalid = new Error(es ? 'Elige un archivo GLB 2.0 válido con geometría.' : 'Select a valid GLB 2.0 file with geometry.');
  const buffer = await file.arrayBuffer();
  const view = new DataView(buffer);
  const u32 = (at: number) => view.getUint32(at, true);
  if (file.size < 20 || u32(0) !== 0x46546c67 || u32(4) !== 2 || u32(8) !== file.size ||
    u32(16) !== 0x4e4f534a || u32(12) > file.size - 20) throw invalid;
  let doc;
  try {
    doc = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, u32(12))));
  } catch {
    throw invalid;
  }
  if (doc?.asset?.version !== '2.0' || !Array.isArray(doc.meshes) || !doc.meshes.length ||
    !Array.isArray(doc.buffers) || !Array.isArray(doc.images ?? [])) throw invalid;
  for (const resource of [...doc.buffers, ...(doc.images ?? [])]) {
    if (!resource || typeof resource !== 'object') throw invalid;
    if (resource.uri != null && !/^data:(image\/(png|jpeg|webp|avif)|application\/(octet-stream|gltf-buffer));base64,/i.test(resource.uri)) {
      throw new Error(es ? 'El GLB debe incluir sus texturas y mallas. No se cargan archivos externos.' :
        'Embed all textures and meshes in the GLB. External files are blocked.');
    }
  }
  return {
    qid: 'local', name: file.name, bytes: file.size, buffer, modelPath: '', heading: 0,
    credit: typeof doc.asset.copyright === 'string' ? doc.asset.copyright : '',
    harqWorkId: null, harqHas3D: false,
  };
}

export function LocalModel({ lang }: { lang: Language }) {
  const es = lang === 'es';
  const [model, setModel] = useState<LocalGLB>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  function close() {
    setModel(undefined);
    trigger.current?.focus();
  }
  useEffect(() => {
    if (!model) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        close();
      }
    };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, [model]);

  return <div className="space-y-1.5 rounded-xl border border-[#e4c587]/30 bg-black/20 p-2">
    <button type="button" ref={trigger} disabled={busy} onClick={() => input.current?.click()}
      className="flex items-center justify-center gap-2 w-full py-2 rounded-lg bg-[#e4c587]/15 text-[#f6e4bc] hover:bg-[#e4c587]/25">
      <FolderOpen size={15}/>{busy ? '…' : es ? 'Abrir GLB local' : 'Open local GLB'}
    </button>
    <input ref={input} hidden type="file" accept=".glb,model/gltf-binary" data-local-glb
      onChange={async e => {
        const file = e.currentTarget.files?.[0];
        e.currentTarget.value = '';
        if (!file) return;
        setBusy(true);
        setError('');
        try {
          setModel(await readModel(file, es));
        } catch (reason) {
          setError(reason instanceof Error ? reason.message : es ? 'No se pudo leer el GLB.' : 'Unable to read GLB.');
        } finally {
          setBusy(false);
        }
      }}/>
    <p className="text-[11px] leading-snug text-white/70">{es
      ? 'Abre un modelo con texturas integradas. El archivo y sus créditos se descartan al cerrar el visor.'
      : 'Open a model with embedded textures. Closing the viewer discards the file and credits.'}</p>
    {error && <p role="alert" className="text-[11px] text-rose-200">{error}</p>}
    {model && createPortal(<Suspense fallback={<button className="atlas-wait" onClick={close}>3D … ×</button>}>
      <Viewer landmark={model} lang={lang} onClose={close}/>
    </Suspense>, document.body)}
  </div>;
}
