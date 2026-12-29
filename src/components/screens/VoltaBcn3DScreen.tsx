import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Moon } from 'lucide-react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { WORKS } from '@/data/catalog';
import { t } from '@/data/translations';
import { ambientAudio } from '@/utils/ambientAudio';
import { Studio3DShell, type StudioTimelineItem } from '@/components/ui/Studio3DShell';
import {
  VoltaBcnStudioScene,
  type VoltaBcnLayerId,
  type VoltaBcnLoadState,
  type VoltaBcnSceneStats,
} from '@/three/voltaBcn/VoltaBcnStudioScene';
import {
  VOLTA_BCN_ATTRIBUTION,
  VOLTA_BCN_REGISTRY,
  VOLTA_BCN_WORK_IDS,
  isVoltaBcnWorkId,
  type VoltaBcnCameraPreset,
  type VoltaBcnWorkId,
} from '@/three/voltaBcn/registry';

export { VOLTA_BCN_WORK_IDS, isVoltaBcnWorkId, type VoltaBcnWorkId };

export interface VoltaBcn3DScreenProps {
  workId: VoltaBcnWorkId;
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork: (id: Work3DId) => void;
}

const DEFAULT_LAYERS: Record<VoltaBcnLayerId, boolean> = {
  monument: true,
  plinth: true,
  grid: false,
  shadows: true,
};

const LAYER_ORDER: VoltaBcnLayerId[] = ['monument', 'plinth', 'grid', 'shadows'];

const LAYER_LABELS: Record<VoltaBcnLayerId, { es: string; en: string }> = {
  monument: { es: 'Monumento principal', en: 'Main monument' },
  plinth: { es: 'Basamento y terraza', en: 'Architectural plinth' },
  grid: { es: 'Retícula métrica', en: 'Metric reference grid' },
  shadows: { es: 'Sombras solares', en: 'Solar cast shadows' },
};

export const VoltaBcn3DScreen: React.FC<VoltaBcn3DScreenProps> = ({
  workId,
  settings,
  onSwitchWork,
}) => {
  const { lang, theme } = settings;
  const dark = theme === 'dark';
  const es = lang === 'es';

  const spec = VOLTA_BCN_REGISTRY[workId] ?? VOLTA_BCN_REGISTRY['casa-batllo'];
  const work = useMemo(() => WORKS.find((w) => w.id === workId) ?? spec.fallbackWork, [workId, spec]);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<VoltaBcnStudioScene | null>(null);

  const [loadState, setLoadState] = useState<VoltaBcnLoadState>('loading');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [stats, setStats] = useState<VoltaBcnSceneStats | null>(null);

  const [activePreset, setActivePreset] = useState<VoltaBcnCameraPreset>('orbit');
  const [layers, setLayers] = useState<Record<VoltaBcnLayerId, boolean>>(DEFAULT_LAYERS);
  const [maquetteMode, setMaquetteMode] = useState(false);
  const [cutEnabled, setCutEnabled] = useState(false);
  const [cutLevel, setCutLevel] = useState(0.58);
  const [sunHour, setSunHour] = useState(spec.defaultSunHour);
  const [nightLights, setNightLights] = useState(false);
  const [walking, setWalking] = useState(false);

  useEffect(() => {
    if (!mountRef.current) return;
    setLoadState('loading');
    setLoadError(null);
    setStats(null);
    setActivePreset('orbit');
    setLayers({ ...DEFAULT_LAYERS });
    setMaquetteMode(false);
    setCutEnabled(false);
    setCutLevel(0.58);
    setSunHour(spec.defaultSunHour);
    setNightLights(false);
    setWalking(false);

    const instance = new VoltaBcnStudioScene(mountRef.current, spec.workId, {
      theme: settings.theme,
      quality: settings.graphicsQuality,
      onLoadStateChange: (state, detail) => {
        setLoadState(state);
        setLoadError(detail ?? null);
      },
      onStatsReady: (s) => setStats(s),
    });
    sceneRef.current = instance;

    return () => {
      instance.dispose();
      sceneRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spec.workId]);

  useEffect(() => {
    sceneRef.current?.setTheme(settings.theme);
  }, [settings.theme]);

  const handlePreset = (presetId: string) => {
    const preset = presetId as VoltaBcnCameraPreset;
    setWalking(false);
    setActivePreset(preset);
    if (preset === 'section') {
      setCutEnabled(true);
      setCutLevel(0.52);
    } else if (cutEnabled && activePreset === 'section') {
      setCutEnabled(false);
      sceneRef.current?.setSection(false, cutLevel, 'y');
    }
    sceneRef.current?.setCameraPreset(preset, true);
    ambientAudio.playSubtleClick();
  };

  const toggleLayer = (id: VoltaBcnLayerId) => {
    setLayers((prev) => {
      const next = !prev[id];
      sceneRef.current?.setLayerVisible(id, next);
      return { ...prev, [id]: next };
    });
    ambientAudio.playSubtleClick();
  };

  const handleResetLayers = () => {
    setLayers({ ...DEFAULT_LAYERS });
    LAYER_ORDER.forEach((k) => sceneRef.current?.setLayerVisible(k, DEFAULT_LAYERS[k]));
    setNightLights(false);
    sceneRef.current?.setNightLights(false);
    setSunHour(spec.defaultSunHour);
    sceneRef.current?.setSunHour(spec.defaultSunHour);
    ambientAudio.playSubtleClick();
  };

  const historyItems: StudioTimelineItem[] = useMemo(
    () => [
      ...spec.timeline.map((item) => ({
        year: item.year,
        title: t(item.title, lang),
        detail: t(item.detail, lang),
        actionLabel: item.preset ? (es ? 'Enfocar vista' : 'Focus view') : undefined,
        onAction: item.preset ? () => handlePreset(item.preset!) : undefined,
      })),
      {
        year: 'MIT · CC BY',
        title: es ? 'Fuente y calibración 3D' : '3D Source & Calibration',
        detail: `${es ? VOLTA_BCN_ATTRIBUTION.codeEs : VOLTA_BCN_ATTRIBUTION.codeEn} ${es ? VOLTA_BCN_ATTRIBUTION.lidarEs : VOLTA_BCN_ATTRIBUTION.lidarEn}`,
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [spec, lang, es],
  );

  const constructionContent = useMemo(
    () => (
      <>
        {stats && (
          <div className="mb-3 rounded border border-current/10 px-2.5 py-2 font-mono text-[10.5px] leading-relaxed opacity-85">
            <div>
              {es ? 'Volumen real (Box3):' : 'Measured volume (Box3):'} {stats.widthM} × {stats.depthM} × {stats.heightM} m
            </div>
            <div>
              {es ? 'Malla:' : 'Mesh:'} {stats.triangles.toLocaleString(es ? 'es-ES' : 'en-US')} {es ? 'triángulos' : 'triangles'} ·{' '}
              {stats.meshes} {es ? 'bloques' : 'meshes'}
            </div>
          </div>
        )}
        {spec.constructionNotes.map((note, idx) => (
          <React.Fragment key={idx}>
            <h3>{t(note.heading, lang)}</h3>
            <p>{t(note.body, lang)}</p>
          </React.Fragment>
        ))}
        <h3>{es ? 'Materiales' : 'Materials'}</h3>
        <p>{t(work.materials, lang)}</p>
        <h3>{es ? 'Dimensiones' : 'Dimensions'}</h3>
        <p>{t(work.dimensions, lang)}</p>
        <h3>{es ? 'Créditos y licencias' : 'Credits & Licenses'}</h3>
        <p>
          {es ? VOLTA_BCN_ATTRIBUTION.codeEs : VOLTA_BCN_ATTRIBUTION.codeEn}{' '}
          {es ? VOLTA_BCN_ATTRIBUTION.lidarEs : VOLTA_BCN_ATTRIBUTION.lidarEn}
        </p>
      </>
    ),
    [stats, spec, work, lang, es],
  );

  return (
    <Studio3DShell
      work={work}
      lang={lang}
      dark={dark}
      cameraPresets={[
        { id: 'orbit', label: es ? 'Perspectiva' : 'Orbit' },
        { id: 'facade', label: es ? 'Fachada' : 'Facade' },
        { id: 'aerial', label: es ? 'Aérea' : 'Aerial' },
        { id: 'detail', label: es ? 'Detalle' : 'Detail' },
        { id: 'plan2d', label: es ? 'Planta' : 'Plan 2D' },
        { id: 'section', label: es ? 'Sección' : 'Section' },
      ]}
      activePreset={activePreset}
      onSelectPreset={handlePreset}
      layers={LAYER_ORDER.map((k) => ({
        id: k,
        label: es ? LAYER_LABELS[k].es : LAYER_LABELS[k].en,
        visible: layers[k],
        onToggle: () => toggleLayer(k),
      }))}
      onResetLayers={handleResetLayers}
      extraLayerControls={
        <div className="space-y-2 pt-2 border-t border-current/10">
          <button
            type="button"
            className="w-full flex items-center justify-between px-2.5 py-1.5 rounded text-[11px] border border-current/15"
            data-active={nightLights}
            onClick={() => {
              const next = !nightLights;
              setNightLights(next);
              sceneRef.current?.setNightLights(next);
              ambientAudio.playSubtleClick();
            }}
          >
            <span className="flex items-center gap-1.5">
              <Moon size={13} />
              {es ? 'Iluminación nocturna' : 'Night floodlights'}
            </span>
            <span className="font-mono text-[10px] opacity-75">{nightLights ? 'ON' : 'OFF'}</span>
          </button>
          <p className="text-[10px] leading-snug opacity-65 m-0">
            {es ? 'Fuente: Volta (MIT) · ICGC LiDAR (CC BY 4.0)' : 'Source: Volta (MIT) · ICGC LiDAR (CC BY 4.0)'}
          </p>
        </div>
      }
      walking={walking}
      onToggleWalk={() => {
        const next = !walking;
        setWalking(next);
        sceneRef.current?.setWalking(next);
        ambientAudio.playSubtleClick();
      }}
      cutEnabled={cutEnabled}
      onToggleCut={() => {
        const next = !cutEnabled;
        setCutEnabled(next);
        sceneRef.current?.setSection(next, cutLevel, activePreset === 'section' ? 'z' : 'y');
        ambientAudio.playSubtleClick();
      }}
      cutLevel={cutLevel}
      onCutLevelChange={(v) => {
        setCutLevel(v);
        if (cutEnabled) {
          sceneRef.current?.setSection(true, v, activePreset === 'section' ? 'z' : 'y');
        }
      }}
      maquetteMode={maquetteMode}
      onToggleMaquette={() => {
        const next = !maquetteMode;
        setMaquetteMode(next);
        sceneRef.current?.setRenderMode(next ? 'maqueta' : 'material');
        ambientAudio.playSubtleClick();
      }}
      sunHour={sunHour}
      onSunHourChange={(h) => {
        setSunHour(h);
        sceneRef.current?.setSunHour(h);
      }}
      constructionContent={constructionContent}
      historyItems={historyItems}
      getExportRoot={() => sceneRef.current?.getExportRoot() ?? null}
      onOpenWork3D={(id) => onSwitchWork(id as Work3DId)}
    >
      <div className="relative w-full h-full">
        <div ref={mountRef} className="w-full h-full" />
        {loadState === 'loading' && (
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
            style={{ background: dark ? 'rgba(9,10,14,0.45)' : 'rgba(244,242,237,0.45)' }}
          >
            <div className="rounded-md px-3.5 py-2 font-mono text-[11px] tracking-wider uppercase border border-current/15 backdrop-blur-md">
              {es ? 'Construyendo modelo 3D…' : 'Building 3D monument…'}
            </div>
          </div>
        )}
        {loadState === 'error' && (
          <div className="absolute inset-0 flex items-center justify-center p-6">
            <div className="max-w-md rounded-md px-4 py-3 font-mono text-[11px] border border-red-400/40 bg-black/75 text-red-200">
              {es ? 'No se pudo cargar el modelo 3D:' : 'Failed to load 3D monument:'} {loadError}
            </div>
          </div>
        )}
      </div>
    </Studio3DShell>
  );
};

export default VoltaBcn3DScreen;
