import React, { useEffect, useState } from 'react';
import { AppScreen, AppSettings, Work3DId, WorkItem } from '@/types/harq';
import { WORKS } from '@/data/catalog';
import { ambientAudio } from '@/utils/ambientAudio';
import { TitleBar } from '@/components/layout/TitleBar';
import { SettingsModal } from '@/components/layout/SettingsModal';
import { StartScreen } from '@/components/screens/StartScreen';
import { GlobeLaunchIntent, GlobeScreen } from '@/components/screens/GlobeScreen';
import { CatalogScreen } from '@/components/screens/CatalogScreen';
import { CitiesScreen } from '@/components/screens/CitiesScreen';
import { Work3DScreen } from '@/components/screens/Work3DScreen';
import { Colosseum3DScreen } from '@/components/screens/Colosseum3DScreen';
import { Domus3DScreen } from '@/components/screens/Domus3DScreen';
import { Theatre3DScreen } from '@/components/screens/Theatre3DScreen';
import { Parthenon3DScreen } from '@/components/screens/Parthenon3DScreen';
import { Thermae3DScreen } from '@/components/screens/Thermae3DScreen';
import { Hagia3DScreen } from '@/components/screens/Hagia3DScreen';
import { Atelier3DScreen } from '@/components/screens/Atelier3DScreen';
import { CodexScreen } from '@/components/screens/CodexScreen';
import { models as atelierModels } from '@/three/atelier/AtelierScene';
import { useMedia } from '@/components/ui/archiveUI';

const DEFAULT_SETTINGS: AppSettings = {
  lang: 'es',
  theme: 'dark',
  soundEnabled: false,
  soundVolume: 0.65,
  graphicsQuality: 'ultra',
  showCadGrid: true,
  showDimensions: true,
};

export const App: React.FC = () => {
  const [screen, setScreen] = useState<AppScreen>('start');
  const [activeWork3D, setActiveWork3D] = useState<Work3DId>('santa-sofia');
  const [activeCodexAuthorId, setActiveCodexAuthorId] = useState<string | null>(null);
  const [globeLaunchIntent, setGlobeLaunchIntent] = useState<GlobeLaunchIntent | null>(null);
  const [catalogWork, setCatalogWork] = useState<WorkItem>();
  const [cityWork, setCityWork] = useState<WorkItem>();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [entering, setEntering] = useState(false);
  const systemReduced = useMedia('(prefers-reduced-motion: reduce)');
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const raw = localStorage.getItem('harq_settings_v1');
      if (raw) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(raw), soundEnabled: false };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_SETTINGS;
  });

  const reduced = systemReduced || !!settings.reduceMotion;
  const finishEntry = React.useCallback(() => setEntering(false), []);
  useEffect(() => {
    if (!entering) return;
    const timer = window.setTimeout(finishEntry, reduced ? 0 : 2650);
    const skip = (event: KeyboardEvent) => { if (event.key === 'Escape') finishEntry(); };
    window.addEventListener('keydown', skip);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', skip);
    };
  }, [entering, finishEntry, reduced]);

  // Sync HTML dark class, language attribute & persist preferences
  useEffect(() => {
    const root = document.documentElement;
    root.lang = settings.lang;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('harq_settings_v1', JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  // Sync Ambient Sound Engine
  useEffect(() => {
    if (settings.soundEnabled) {
      ambientAudio.start(settings.soundVolume);
    } else {
      ambientAudio.stop();
    }
  }, [settings.soundEnabled, settings.soundVolume]);

  const updateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const openCodex = (architectId?: string) => {
    if (architectId) {
      setActiveCodexAuthorId(architectId);
    }
    setScreen('codex');
  };

  const navigate = (next: AppScreen) => {
    if (screen === next) return;
    setGlobeLaunchIntent(null);
    setCatalogWork(undefined);
    setCityWork(undefined);
    setScreen(next);
  };

  const openCity = (work: WorkItem) => {
    setCityWork(work);
    setScreen('cities');
  };

  const openWork3D = (workId: string) => {
    if (
      workId === 'partenon' ||
      workId === 'panteon' ||
      workId === 'coliseo' ||
      workId === 'domus' ||
      workId === 'teatro' ||
      workId === 'termas' ||
      workId === 'santa-sofia' ||
      Object.prototype.hasOwnProperty.call(atelierModels, workId)
    ) {
      setActiveWork3D(workId as Work3DId);
      setScreen('work3d');
    }
  };

  const launchRomanTimeTravel = (opts: { documentary: boolean; epochId?: string }) => {
    setGlobeLaunchIntent({
      mode: opts.documentary ? 'historical-documentary' : 'historical-explore',
      epochId: opts.epochId,
      nonce: Date.now(),
    });
    setScreen('globe');
  };

  return (
    <div
      data-still={reduced} data-entering={entering}
      className={`hq-shell w-screen h-screen overflow-hidden flex flex-col transition-colors duration-300 ${
        settings.theme === 'dark' ? 'bg-[#070709] text-[#F5F5F7]' : 'bg-[#F6F6F8] text-[#09090B]'
      }`}
    >
      <TitleBar
        screen={screen}
        onNavigate={navigate}
        settings={settings}
        onSetLang={(lang) => updateSettings({ lang })}
        onToggleTheme={() => updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })}
        onToggleSound={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {(screen === 'start' || entering) && (
        <StartScreen
          settings={settings}
          onStart={() => { setEntering(!reduced); navigate('globe'); }}
          entering={entering}
          reduced={reduced}
          suspended={settingsOpen}
          onSkip={finishEntry}
        />
      )}

      {screen === 'globe' && (
        <GlobeScreen
          settings={settings}
          launchIntent={globeLaunchIntent}
          onCity={openCity}
          onOpenWork3D={openWork3D}
          onOpenCodex={openCodex}
        />
      )}

      {screen === 'catalog' && (
        <CatalogScreen
          settings={settings}
          reduced={reduced}
          suspended={settingsOpen}
          initialWork={catalogWork}
          onCity={openCity}
          onOpenWork3D={openWork3D}
          onOpenCodex={openCodex}
          onNavigate={navigate}
          onLaunchRomanTimeTravel={launchRomanTimeTravel}
        />
      )}

      {screen === 'cities' && (
        <CitiesScreen
          settings={settings}
          initialWork={cityWork}
          onOpenCodex={openCodex}
          onOpenWork3D={openWork3D}
          onGlobe={work => {
            setGlobeLaunchIntent({ mode: 'atlas', work, nonce: Date.now() });
            setScreen('globe');
          }}
        />
      )}

      {screen === 'work3d' && activeWork3D === 'santa-sofia' && (
        <Hagia3DScreen
          settings={settings}
          onBackToCatalog={() => setScreen('catalog')}
          onSwitchWork={(id) => setActiveWork3D(id)}
        />
      )}

      {screen === 'work3d' && activeWork3D === 'termas' && (
        <Thermae3DScreen
          settings={settings}
          onBackToCatalog={() => setScreen('catalog')}
          onSwitchWork={(id) => setActiveWork3D(id)}
        />
      )}

      {screen === 'work3d' && activeWork3D === 'partenon' && (
        <Parthenon3DScreen
          settings={settings}
          onBackToCatalog={() => setScreen('catalog')}
          onSwitchWork={(id) => setActiveWork3D(id)}
        />
      )}

      {screen === 'work3d' && activeWork3D === 'panteon' && (
        <Work3DScreen
          settings={settings}
          onBackToCatalog={() => setScreen('catalog')}
          onSwitchWork={(id) => setActiveWork3D(id)}
        />
      )}

      {screen === 'work3d' && activeWork3D === 'coliseo' && (
        <Colosseum3DScreen
          settings={settings}
          onBackToCatalog={() => setScreen('catalog')}
          onSwitchWork={(id) => setActiveWork3D(id)}
        />
      )}

      {screen === 'work3d' && activeWork3D === 'domus' && (
        <Domus3DScreen
          settings={settings}
          onBackToCatalog={() => setScreen('catalog')}
          onSwitchWork={(id) => setActiveWork3D(id)}
        />
      )}

      {screen === 'work3d' && activeWork3D === 'teatro' && (
        <Theatre3DScreen
          settings={settings}
          onBackToCatalog={() => setScreen('catalog')}
          onSwitchWork={(id) => setActiveWork3D(id)}
        />
      )}

      {screen === 'work3d' && Object.prototype.hasOwnProperty.call(atelierModels, activeWork3D) && (
        <Atelier3DScreen
          workId={activeWork3D}
          settings={settings}
          onBackToCatalog={() => setScreen('catalog')}
          onSwitchWork={(id) => setActiveWork3D(id)}
        />
      )}

      {screen === 'codex' && (
        <CodexScreen
          settings={settings}
          onOpenWork={id => {
            setCatalogWork(WORKS.find(w => w.id === id));
            setScreen('catalog');
          }}
          onOpenWork3D={openWork3D}
          initialAuthorId={activeCodexAuthorId}
        />
      )}

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onUpdate={updateSettings}
      />
    </div>
  );
};

export default App;
