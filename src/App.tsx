import React, { useEffect, useState } from 'react';
import { AppSettings, Work3DId, ArchiveWork } from '@/types/harq';
import { WORKS, MAPPED_WORKS } from '@/data/catalog';
import { ambientAudio } from '@/utils/ambientAudio';
import { TitleBar } from '@/components/layout/TitleBar';
import { SettingsModal } from '@/components/layout/SettingsModal';
import { StartScreen } from '@/components/screens/StartScreen';
import { GlobeLaunchIntent, GlobeScreen } from '@/components/screens/GlobeScreen';
import { AncientWondersGlobe } from '@/components/screens/AncientWondersGlobe';
import { CatalogScreen } from '@/components/screens/CatalogScreen';
import { CitiesScreen } from '@/components/screens/CitiesScreen';
import { Work3DScreen } from '@/components/screens/Work3DScreen';
import { Colosseum3DScreen } from '@/components/screens/Colosseum3DScreen';
import { Domus3DScreen } from '@/components/screens/Domus3DScreen';
import { Theatre3DScreen } from '@/components/screens/Theatre3DScreen';
import { Parthenon3DScreen } from '@/components/screens/Parthenon3DScreen';
import { Thermae3DScreen } from '@/components/screens/Thermae3DScreen';
import { Hagia3DScreen } from '@/components/screens/Hagia3DScreen';
import { VillaSavoye3DScreen } from '@/components/screens/VillaSavoye3DScreen';
import { Atelier3DScreen } from '@/components/screens/Atelier3DScreen';
import { CodexScreen } from '@/components/screens/CodexScreen';
import { ConcreteSteelScreen } from '@/components/screens/ConcreteSteelScreen';
import { AlarifeScreen } from '@/components/screens/AlarifeScreen';
import { DownloadsScreen } from '@/components/screens/DownloadsScreen';
import { QuizzScreen } from '@/components/screens/QuizzScreen';
import { models as atelierModels } from '@/three/atelier/AtelierScene';
import { useArchiveNavigation, type Frame } from '@/components/layout/useArchiveNavigation';
import { WorkRecord } from '@/components/screens/WorkRecord';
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

const works = new Map(WORKS.map(work => [work.id, work]));
const sites = new Map(MAPPED_WORKS.map(work => [work.id, work]));
const studioScreens = {
  'santa-sofia': Hagia3DScreen, termas: Thermae3DScreen, partenon: Parthenon3DScreen,
  panteon: Work3DScreen, coliseo: Colosseum3DScreen, domus: Domus3DScreen, teatro: Theatre3DScreen,
  'villa-savoye': VillaSavoye3DScreen,
};

function PageLayer({active,children}: {active:boolean;children:React.ReactNode}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const focus = React.useRef<HTMLElement | null>(null);
  React.useLayoutEffect(() => {
    const node = ref.current!;
    if (!active && node.contains(document.activeElement)) focus.current = document.activeElement as HTMLElement;
    node.inert = !active;
    if (active && focus.current?.isConnected) focus.current.focus({preventScroll:true});
  },[active]);
  return <div ref={ref} className="hq-page" data-active={active}>{children}</div>;
}

export const App: React.FC = () => {
  const { trail, push, back, navigate, switchStudio } = useArchiveNavigation();
  const top = trail[trail.length - 1];
  const screen = top.page === 'record' ? 'catalog' : top.page;
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [entering, setEntering] = useState(false);
  const [globeCoords, setGlobeCoords] = useState('41.359°N · 12.477°E');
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

  // Sync Ambient Sound Engine & route music vs procedural simulation ambience!
  useEffect(() => {
    if (settings.soundEnabled) {
      ambientAudio.start(settings.soundVolume);
    } else {
      ambientAudio.stop();
    }
  }, [settings.soundEnabled, settings.soundVolume]);

  useEffect(() => {
    if (screen !== 'concrete') {
      ambientAudio.setScene('menu');
    }
  }, [screen]);

  // Global crisp futuristic button click SFX
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('button:not(:disabled), [role="tab"]')) {
        ambientAudio.playSfx('click');
      }
    };
    window.addEventListener('pointerdown', onPointerDown, true);
    return () => window.removeEventListener('pointerdown', onPointerDown, true);
  }, []);

  const updateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const openRecord = React.useCallback((work: ArchiveWork) => push({page:'record',workId:work.id}), [push]);
  const openAuthor = (authorId: string) => push({page:'codex',authorId});
  const openWork3D = (id: string) => {
    if (id === 'coloso-rodas') {
      push({page:'ancient-globe', rhodes:'tour'});
      return;
    }
    if (Object.hasOwnProperty.call(studioScreens,id) || Object.hasOwnProperty.call(atelierModels,id)) {
      push({page:'work3d', workId:id as Work3DId});
    }
  };

  useEffect(() => {
    if (trail.length < 2 || settingsOpen || entering) return;
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('dialog[open], .hq-lang-list')) return;
      if ((e.target as HTMLElement)?.closest?.('input,textarea,select')) return;
      if (top.page === 'record' || top.page === 'codex') back();
    };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [trail, top, settingsOpen, entering, back]);

  function renderPage(frame: Frame, suspended: boolean) {
    switch (frame.page) {
      case 'catalog':
        return <CatalogScreen settings={settings} reduced={reduced} suspended={suspended}
          onOpenRecord={openRecord} onOpenWork3D={openWork3D}
          onNavigate={navigate}
          onLaunchRomanTimeTravel={({documentary,epochId}) => push({
            page:'globe', mode:documentary?'historical-documentary':'historical-explore', epochId,
          })} />;
      case 'globe': {
        const intent: GlobeLaunchIntent | null = frame.mode ? {
          mode:frame.mode, epochId:frame.epochId, snapshotId:frame.snapshotId as GlobeLaunchIntent['snapshotId'], work:sites.get(frame.workId ?? ''), nonce:frame.key
        } : null;
        return <GlobeScreen settings={settings} launchIntent={intent} suspended={suspended}
          onOpenRecord={openRecord} onOpenWork3D={openWork3D} onCoordsChange={setGlobeCoords} />;
      }
      case 'ancient-globe':
        return <AncientWondersGlobe settings={settings} suspended={suspended} rhodes={frame.rhodes}
          onExit={() => navigate('globe')} onOpenRecord={openRecord} />;
      case 'cities':
        return <CitiesScreen settings={settings} initialWork={sites.get(frame.workId ?? '')}
          reduced={reduced} onOpenRecord={openRecord} suspended={suspended}/>;
      case 'record':
        return <WorkRecord settings={settings} work={works.get(frame.workId)!} reduced={reduced}
          onAuthor={openAuthor} onStudio={openWork3D}
          onCity={() => push({page:'cities',workId:frame.workId})}
          onGlobe={mode => push({page:'globe',workId:frame.workId,mode})}
          onOpenChingPlate={plateId => push({page:'codex', chingPlateId: plateId})} />;
      case 'codex':
        return <CodexScreen settings={settings} reduced={reduced} suspended={suspended}
          initialAuthorId={frame.authorId} initialChingPlateId={frame.chingPlateId} onAuthor={openAuthor}
          onOpenWork={workId => push({page:'record',workId})} onOpenWork3D={openWork3D}
          onOpenGlobeCut={(snapshotId, workId) => push({page:'globe', mode:'world-snapshot', snapshotId, workId})} />;
      case 'concrete':
        return <ConcreteSteelScreen settings={settings} suspended={suspended} />;
      case 'alarife':
        return <AlarifeScreen settings={settings} suspended={suspended} />;
      case 'downloads':
        return <DownloadsScreen settings={settings} reduced={reduced} suspended={suspended}
          onOpenWork3D={openWork3D} onOpenRecord={openRecord} />;
      case 'quizz':
        return <QuizzScreen settings={settings} suspended={suspended} onOpenRecord={openRecord} />;
      case 'work3d': {
        const Studio = studioScreens[frame.workId as keyof typeof studioScreens];
        const studioProps = {settings, onBackToCatalog:() => navigate('catalog'), onSwitchWork:switchStudio};
        return Studio ? <Studio {...studioProps}/> : <Atelier3DScreen workId={frame.workId} {...studioProps}/>;
      }
      default: return null;
    }
  }

  return (
    <div
      data-still={reduced} data-entering={entering}
      className={`hq-shell w-screen h-screen overflow-hidden flex flex-col transition-colors duration-300 ${
        settings.theme === 'dark' ? 'bg-[#070709] text-[#F5F5F7]' : 'bg-[#F6F6F8] text-[#09090B]'
      }`}
    >
      {screen !== 'start' && !entering && (
        <TitleBar
          screen={screen}
          onNavigate={navigate}
          onBack={trail.length > 1 ? back : undefined}
          settings={settings}
          onSetLang={(lang) => updateSettings({ lang })}
          onToggleTheme={() => updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })}
          onToggleSound={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
          onOpenSettings={() => setSettingsOpen(true)}
          coordsLabel={globeCoords}
        />
      )}

      {(screen === 'start' || entering) && (
        <StartScreen
          settings={settings}
          onStart={() => {
            ambientAudio.playSfx('boot');
            setEntering(!reduced);
            navigate('globe');
          }}
          onToggleSound={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
          entering={entering}
          reduced={reduced}
          suspended={settingsOpen}
          onSkip={finishEntry}
        />
      )}

      {screen !== 'start' && <div className="hq-pages">
        {trail.map(frame => <PageLayer active={frame === top} key={frame.key}>
          {renderPage(frame,settingsOpen || frame !== top)}
        </PageLayer>)}
      </div>}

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
