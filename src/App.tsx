import { VANISHED_WONDER_IDS } from '@/data/ancientFootprints';
import React, { Suspense, lazy, useEffect, useState } from 'react';
import { AppSettings, Work3DId, ArchiveWork } from '@/types/harq';
import { WORKS, MAPPED_WORKS } from '@/data/catalog';
import { getLanguagePack, isRtlLanguage, L, loadLanguagePack, t } from '@/data/translations';
import { disposeDomLanguage, syncDomLanguage } from '@/utils/i18nRuntime';
import { ambientAudio } from '@/utils/ambientAudio';
import { TitleBar } from '@/components/layout/TitleBar';
import { SettingsModal } from '@/components/layout/SettingsModal';
import { StartScreen } from '@/components/screens/StartScreen';
import type { GlobeLaunchIntent } from '@/components/screens/GlobeScreen';
import { ATELIER_MODEL_IDS } from '@/three/atelier/atelierIds';
import { isVoltaBcnWorkId, type VoltaBcnWorkId } from '@/three/voltaBcn/registry';
import { useArchiveNavigation, markWelcomeSeen, type Frame } from '@/components/layout/useArchiveNavigation';
import { GlobeEscapeMenu } from '@/components/ui/GlobeEscapeMenu';
import { SkyDropTransition } from '@/components/ui/SkyDropTransition';
import { CommandPalette, recordRecentWork } from '@/components/ui/CommandPalette';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { useMedia } from '@/components/ui/archiveUI';
import { FEATURE_FLAGS } from '@/config/featureFlags';

// Lazy-load secondary modules & WorkRecord so initial shell stays lean and fast
const WorkRecord = lazy(() => import('@/components/screens/WorkRecord').then((m) => ({ default: m.WorkRecord })));
const InstrumentLab = lazy(() => import('./components/spatial/InstrumentLab'));
const PortalScreen = lazy(() => import('@/components/screens/PortalScreen').then((m) => ({ default: m.PortalScreen })));
const HarteScreen = lazy(() => import('@/components/screens/HarteScreen').then((m) => ({ default: m.HarteScreen })));
const ConcreteSteelScreen = lazy(() => import('@/components/screens/ConcreteSteelScreen').then((m) => ({ default: m.ConcreteSteelScreen })));
const AlarifeScreen = lazy(() => import('@/components/screens/AlarifeScreen').then((m) => ({ default: m.AlarifeScreen })));
const QuizzScreen = lazy(() => import('@/components/screens/QuizzScreen').then((m) => ({ default: m.QuizzScreen })));
const NotFoundScreen = lazy(() => import('@/components/screens/NotFoundScreen').then((m) => ({ default: m.NotFoundScreen })));

// Fase 5 performance: defer all heavy 3D studios, Rhodes ancient globe & GLB/OBJ/STL/USDZ exporters
// so nothing 3D blocks the main globe on load.
const GlobeScreen = lazy(() => import('@/components/screens/GlobeScreen').then((m) => ({ default: m.GlobeScreen })));
const CatalogScreen = lazy(() => import('@/components/screens/CatalogScreen').then((m) => ({ default: m.CatalogScreen })));
const CitiesScreen = lazy(() => import('@/components/screens/CitiesScreen').then((m) => ({ default: m.CitiesScreen })));
const CodexScreen = lazy(() => import('@/components/screens/CodexScreen').then((m) => ({ default: m.CodexScreen })));
const AthenaNike3DScreen = lazy(() => import('@/components/screens/AthenaNike3DScreen').then((m) => ({ default: m.AthenaNike3DScreen })));
const NeueWache3DScreen = lazy(() => import('@/components/screens/NeueWache3DScreen').then((m) => ({ default: m.NeueWache3DScreen })));
const CasaSchroder3DScreen = lazy(() => import('@/components/screens/CasaSchroder3DScreen').then((m) => ({ default: m.CasaSchroder3DScreen })));
const Sezession3DScreen = lazy(() => import('@/components/screens/Sezession3DScreen').then((m) => ({ default: m.Sezession3DScreen })));
const Bauakademie3DScreen = lazy(() => import('@/components/screens/Bauakademie3DScreen').then((m) => ({ default: m.Bauakademie3DScreen })));
const AltesMuseum3DScreen = lazy(() => import('@/components/screens/AltesMuseum3DScreen').then((m) => ({ default: m.AltesMuseum3DScreen })));
const GlassPavilion3DScreen = lazy(() => import('@/components/screens/GlassPavilion3DScreen').then((m) => ({ default: m.GlassPavilion3DScreen })));
const SantaConstanza3DScreen = lazy(() => import('@/components/screens/SantaConstanza3DScreen').then((m) => ({ default: m.SantaConstanza3DScreen })));
const Propileos3DScreen = lazy(() => import('@/components/screens/Propileos3DScreen').then((m) => ({ default: m.Propileos3DScreen })));
const HospitalInocentes3DScreen = lazy(() => import('@/components/screens/HospitalInocentes3DScreen').then((m) => ({ default: m.HospitalInocentes3DScreen })));
const RedHouse3DScreen = lazy(() => import('@/components/screens/RedHouse3DScreen').then((m) => ({ default: m.RedHouse3DScreen })));
const CasaSteiner3DScreen = lazy(() => import('@/components/screens/CasaSteiner3DScreen').then((m) => ({ default: m.CasaSteiner3DScreen })));
const SainteChapelle3DScreen = lazy(() => import('@/components/screens/SainteChapelle3DScreen').then((m) => ({ default: m.SainteChapelle3DScreen })));
const AncientWondersGlobe = lazy(() => import('@/components/screens/AncientWondersGlobe').then((m) => ({ default: m.AncientWondersGlobe })));
const DownloadsScreen = lazy(() => import('@/components/screens/DownloadsScreen').then((m) => ({ default: m.DownloadsScreen })));
const Work3DScreen = lazy(() => import('@/components/screens/Work3DScreen').then((m) => ({ default: m.Work3DScreen })));
const Colosseum3DScreen = lazy(() => import('@/components/screens/Colosseum3DScreen').then((m) => ({ default: m.Colosseum3DScreen })));
const Domus3DScreen = lazy(() => import('@/components/screens/Domus3DScreen').then((m) => ({ default: m.Domus3DScreen })));
const Theatre3DScreen = lazy(() => import('@/components/screens/Theatre3DScreen').then((m) => ({ default: m.Theatre3DScreen })));
const Parthenon3DScreen = lazy(() => import('@/components/screens/Parthenon3DScreen').then((m) => ({ default: m.Parthenon3DScreen })));
const Thermae3DScreen = lazy(() => import('@/components/screens/Thermae3DScreen').then((m) => ({ default: m.Thermae3DScreen })));
const Hagia3DScreen = lazy(() => import('@/components/screens/Hagia3DScreen').then((m) => ({ default: m.Hagia3DScreen })));
const VillaSavoye3DScreen = lazy(() => import('@/components/screens/VillaSavoye3DScreen').then((m) => ({ default: m.VillaSavoye3DScreen })));
const Tugendhat3DScreen = lazy(() => import('@/components/screens/ModernVisitScreen').then((m) => ({ default: m.Tugendhat3DScreen })));
const Berlin3DScreen = lazy(() => import('@/components/screens/ModernVisitScreen').then((m) => ({ default: m.Berlin3DScreen })));
const CrownHall3DScreen = lazy(() => import('@/components/screens/CrownHall3DScreen').then((m) => ({ default: m.CrownHall3DScreen })));
const SwissPavilion3DScreen = lazy(() => import('@/components/screens/SwissPavilion3DScreen').then((m) => ({ default: m.SwissPavilion3DScreen })));
const LeninTribune3DScreen = lazy(() => import('@/components/screens/LeninTribune3DScreen').then((m) => ({ default: m.LeninTribune3DScreen })));
const Wolkenbugel3DScreen = lazy(() => import('@/components/screens/Wolkenbugel3DScreen').then((m) => ({ default: m.Wolkenbugel3DScreen })));
const Pravda3DScreen = lazy(() => import('@/components/screens/Pravda3DScreen').then((m) => ({ default: m.Pravda3DScreen })));
const SovietPavilion19253DScreen = lazy(() => import('@/components/screens/SovietPavilion19253DScreen').then((m) => ({ default: m.SovietPavilion19253DScreen })));
const EspritNouveau3DScreen = lazy(() => import('@/components/screens/EspritNouveau3DScreen').then((m) => ({ default: m.EspritNouveau3DScreen })));
const RepublicPavilion3DScreen = lazy(() => import('@/components/screens/RepublicPavilion3DScreen').then((m) => ({ default: m.RepublicPavilion3DScreen })));
const GoetschWinckler3DScreen = lazy(() => import('@/components/screens/GoetschWinckler3DScreen').then((m) => ({ default: m.GoetschWinckler3DScreen })));
const WeissenhofMies3DScreen = lazy(() => import('@/components/screens/WeissenhofMies3DScreen').then((m) => ({ default: m.WeissenhofMies3DScreen })));
const Seagram3DScreen = lazy(() => import('@/components/screens/Seagram3DScreen').then((m) => ({ default: m.Seagram3DScreen })));
const LakeShoreDrive3DScreen = lazy(() => import('@/components/screens/LakeShoreDrive3DScreen').then((m) => ({ default: m.LakeShoreDrive3DScreen })));
const LafayettePark3DScreen = lazy(() => import('@/components/screens/LafayettePark3DScreen').then((m) => ({ default: m.LafayettePark3DScreen })));
const SanCataldo3DScreen = lazy(() => import('@/components/screens/SanCataldo3DScreen').then((m) => ({ default: m.SanCataldo3DScreen })));
const PavillonSuisse3DScreen = lazy(() => import('@/components/screens/PavillonSuisse3DScreen').then((m) => ({ default: m.PavillonSuisse3DScreen })));
const VannaVenturi3DScreen = lazy(() => import('@/components/screens/VannaVenturi3DScreen').then((m) => ({ default: m.VannaVenturi3DScreen })));
const VillaKarma3DScreen = lazy(() => import('@/components/screens/VillaKarma3DScreen').then((m) => ({ default: m.VillaKarma3DScreen })));
const VillaMuller3DScreen = lazy(() => import('@/components/screens/VillaMuller3DScreen').then((m) => ({ default: m.VillaMuller3DScreen })));
const Looshaus3DScreen = lazy(() => import('@/components/screens/Looshaus3DScreen').then((m) => ({ default: m.Looshaus3DScreen })));
const Monadnock3DScreen = lazy(() => import('@/components/screens/Monadnock3DScreen').then((m) => ({ default: m.Monadnock3DScreen })));
const PiscinasLeca3DScreen = lazy(() => import('@/components/screens/PiscinasLeca3DScreen').then((m) => ({ default: m.PiscinasLeca3DScreen })));
const CasaMusica3DScreen = lazy(() => import('@/components/screens/CasaMusica3DScreen').then((m) => ({ default: m.CasaMusica3DScreen })));
const Kimbell3DScreen = lazy(() => import('@/components/screens/Kimbell3DScreen').then((m) => ({ default: m.Kimbell3DScreen })));
const MuseoMerida3DScreen = lazy(() => import('@/components/screens/MuseoMerida3DScreen').then((m) => ({ default: m.MuseoMerida3DScreen })));
const UniteMarsella3DScreen = lazy(() => import('@/components/screens/UniteMarsella3DScreen').then((m) => ({ default: m.UniteMarsella3DScreen })));
const BauhausDessau3DScreen = lazy(() => import('@/components/screens/BauhausDessau3DScreen').then((m) => ({ default: m.BauhausDessau3DScreen })));
const FabricaAeg3DScreen = lazy(() => import('@/components/screens/FabricaAeg3DScreen').then((m) => ({ default: m.FabricaAeg3DScreen })));
const FabricaVanNelle3DScreen = lazy(() => import('@/components/screens/FabricaVanNelle3DScreen').then((m) => ({ default: m.FabricaVanNelle3DScreen })));
const Tourette3DScreen = lazy(() => import('@/components/screens/ModernVisitScreen').then((m) => ({ default: m.Tourette3DScreen })));
const Farnsworth3DScreen = lazy(() => import('@/components/screens/ModernVisitScreen').then((m) => ({ default: m.Farnsworth3DScreen })));
const Barcelona3DScreen = lazy(() => import('@/components/screens/ModernVisitScreen').then((m) => ({ default: m.Barcelona3DScreen })));
const Fallingwater3DScreen = lazy(() => import('@/components/screens/ModernVisitScreen').then((m) => ({ default: m.Fallingwater3DScreen })));
const LeCorbusier3DScreen = lazy(() => import('@/components/screens/LeCorbusier3DScreen').then((m) => ({ default: m.LeCorbusier3DScreen })));
const RonchampVisit3DScreen = lazy(() => import('@/components/screens/RonchampVisit3DScreen').then((m) => ({ default: m.RonchampVisit3DScreen })));
const PresaVisit3DScreen = lazy(() => import('@/components/screens/PresaVisit3DScreen').then((m) => ({ default: m.PresaVisit3DScreen })));
const VoltaBcn3DScreen = lazy(() => import('@/components/screens/VoltaBcn3DScreen').then((m) => ({ default: m.VoltaBcn3DScreen })));
const GeoTrueSizeScreen = lazy(() => import('@/components/screens/GeoTrueSizeScreen').then((m) => ({ default: m.GeoTrueSizeScreen })));
const DailyChallengeScreen = lazy(() => import('@/components/screens/DailyChallengeScreen').then((m) => ({ default: m.DailyChallengeScreen })));
const LivingTimelineScreen = lazy(() => import('@/components/screens/LivingTimelineScreen').then((m) => ({ default: m.LivingTimelineScreen })));
const WorldsScreen = lazy(() => import('@/components/screens/WorldsScreen').then((m) => ({ default: m.WorldsScreen })));
const CampaignScreen = lazy(() => import('@/components/screens/CampaignScreen').then((m) => ({ default: m.CampaignScreen })));
const CivilizationsScreen = lazy(() => import('@/components/screens/CivilizationsScreen').then((m) => ({ default: m.CivilizationsScreen })));
const ConceptsScreen = lazy(() => import('@/components/screens/ConceptsScreen').then((m) => ({ default: m.ConceptsScreen })));
const Atelier3DScreen = lazy(() => import('@/components/screens/Atelier3DScreen').then((m) => ({ default: m.Atelier3DScreen })));

function DeferredFallback({ lang }: { lang: AppSettings['lang'] }) {
  return (
    <div
      className="flex-1 flex items-center justify-center bg-[#070a10] text-[#e4c587] text-xs font-mono tracking-[0.2em] uppercase"
      role="status"
      aria-live="polite"
      data-harq-deferred-loader
    >
      {L(lang, {
        es: 'Cargando vista…',
        en: 'Loading view…',
        fr: 'Chargement de la vue…',
        pt: 'A carregar vista…',
        de: 'Ansicht wird geladen…',
        ar: 'جارٍ تحميل العرض…',
        zh: '正在加载视图…',
      })}
    </div>
  );
}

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
  'atenea-nike': AthenaNike3DScreen,
  'neue-wache': NeueWache3DScreen,
  'casa-schroder': CasaSchroder3DScreen,
  'sezession-viena': Sezession3DScreen,
  'bauakademie': Bauakademie3DScreen,
  'altes-museum': AltesMuseum3DScreen,
  'pabellon-vidrio-colonia': GlassPavilion3DScreen,
  'santa-constanza': SantaConstanza3DScreen,
  'propileos': Propileos3DScreen,
  'hospital-inocentes': HospitalInocentes3DScreen,
  'red-house': RedHouse3DScreen,
  'casa-steiner': CasaSteiner3DScreen,
  'sainte-chapelle': SainteChapelle3DScreen,
  panteon: Work3DScreen, coliseo: Colosseum3DScreen, domus: Domus3DScreen, teatro: Theatre3DScreen,
  'villa-savoye': VillaSavoye3DScreen,
  'pabellon-barcelona': Barcelona3DScreen,
  'villa-tugendhat': Tugendhat3DScreen,
  'neue-nationalgalerie': Berlin3DScreen,
  'crown-hall-iit': CrownHall3DScreen,
  'pabellon-suizo-hannover': SwissPavilion3DScreen,
  'tribuna-lenin': LeninTribune3DScreen,
  estribanubes: Wolkenbugel3DScreen,
  'sede-pravda': Pravda3DScreen,
  'pabellon-sovietico-1925': SovietPavilion19253DScreen,
  'esprit-nouveau': EspritNouveau3DScreen,
  'pabellon-republica': RepublicPavilion3DScreen,
  'casa-winkler-goetsch': GoetschWinckler3DScreen,
  'weissenhof-mies': WeissenhofMies3DScreen,
  'seagram-building': Seagram3DScreen,
  'lake-shore-drive': LakeShoreDrive3DScreen,
  'lafayette-park': LafayettePark3DScreen,
  'san-cataldo': SanCataldo3DScreen,
  'pabellon-suizo': PavillonSuisse3DScreen,
  'vanna-venturi': VannaVenturi3DScreen,
  'villa-karma': VillaKarma3DScreen,
  'casa-muller': VillaMuller3DScreen,
  looshaus: Looshaus3DScreen,
  'monadnock-building': Monadnock3DScreen,
  'piscinas-leca': PiscinasLeca3DScreen,
  'casa-da-musica': CasaMusica3DScreen,
  'museo-kimbell': Kimbell3DScreen,
  'museo-merida': MuseoMerida3DScreen,
  'unite-marsella': UniteMarsella3DScreen,
  'bauhaus-dessau': BauhausDessau3DScreen,
  'fabrica-aeg': FabricaAeg3DScreen,
  'fabrica-van-nelle': FabricaVanNelle3DScreen,
  'la-tourette': Tourette3DScreen,
  'casa-farnsworth': Farnsworth3DScreen,
  'casa-cascada': Fallingwater3DScreen,
  'cabanon-roquebrune-cap-martin': LeCorbusier3DScreen,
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
  const { trail, push, back, navigate, switchStudio, switchStudy } = useArchiveNavigation();
  const top = trail[trail.length - 1];
  const screen = top.page === 'record' ? 'catalog' : top.page;
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [escapeMenuOpen, setEscapeMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [presentationMode, setPresentationMode] = useState(false);
  const [skyDrop, setSkyDrop] = useState<{ title: string; coords?: string; key: number } | null>(null);
  const [entering, setEntering] = useState(false);
  const [langPackVer, setLangPackVer] = useState(0);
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
    const timer = window.setTimeout(finishEntry, reduced ? 0 : 1150);
    const skip = (event: KeyboardEvent) => { if (event.key === 'Escape') finishEntry(); };
    window.addEventListener('keydown', skip);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', skip);
    };
  }, [entering, finishEntry, reduced]);

  // Sync HTML dark class, language & RTL dir attributes, document title & persist preferences
  useEffect(() => {
    const root = document.documentElement;
    root.lang = settings.lang;
    root.dir = isRtlLanguage(settings.lang) ? 'rtl' : 'ltr';
    root.dataset.v7Theme = settings.theme;
    root.dataset.v7Motion = reduced ? 'still' : 'full';
    document.title = L(settings.lang, {
      es: 'HARQ — Atlas 3D de Arquitectura, Historia y Construcción',
      en: 'HARQ — 3D Atlas of Architecture, History & Construction',
      fr: 'HARQ — Atlas 3D d’Architecture, d’Histoire et de Construction',
      pt: 'HARQ — Atlas 3D de Arquitetura, História e Construção',
      de: 'HARQ — 3D-Atlas für Architektur, Geschichte und Baukunst',
      ar: 'HARQ — أطلس ثلاثي الأبعاد للعمارة والتاريخ والبناء',
      zh: 'HARQ — 三维建筑、历史与建造图谱',
    });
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
  }, [settings, reduced]);

  // Lazy-load complete offline translation pack for non-Spanish languages & keep full DOM synced
  useEffect(() => {
    if (settings.lang === 'es') {
      syncDomLanguage('es');
      return;
    }
    let cancelled = false;
    loadLanguagePack(settings.lang).then(() => {
      if (cancelled) return;
      setLangPackVer((v) => v + 1);
      syncDomLanguage(settings.lang);
    });
    return () => {
      cancelled = true;
    };
  }, [settings.lang]);

  useEffect(() => {
    syncDomLanguage(settings.lang);
  }, [settings.lang, langPackVer, top.key]);

  useEffect(() => () => disposeDomLanguage(), []);

  // Sync Ambient Sound Engine & route music vs procedural simulation ambience!
  useEffect(() => {
    if (settings.soundEnabled) {
      ambientAudio.start(settings.soundVolume);
    } else {
      ambientAudio.stop();
    }
  }, [settings.soundEnabled, settings.soundVolume]);

  // Sync era-based subtle procedural ambience when sound is enabled
  useEffect(() => {
    if (screen === 'concrete') return;
    if (top.page === 'quizz') {
      ambientAudio.setScene('silent');
      return;
    }
    if (top.page === 'ancient-globe') {
      ambientAudio.setScene('era-antiquity');
      return;
    }
    if (top.page === 'record') {
      const w = works.get(top.workId);
      if (w?.eraId === 'maravillas' || w?.eraId === 'antiguedad-oriental') ambientAudio.setScene('era-antiquity');
      else if (w?.eraId === 'grecia' || w?.eraId === 'roma') ambientAudio.setScene('era-classical');
      else if (w?.eraId === 'edad-media' || w?.eraId === 'renacimiento' || w?.eraId === 'barroco') ambientAudio.setScene('era-medieval');
      else if (w?.eraId === 'industrial-vanguardias' || w?.eraId === 'movimiento-moderno') ambientAudio.setScene('era-modern');
      else ambientAudio.setScene('era-contemporary');
      return;
    }
    ambientAudio.setScene('menu');
  }, [screen, top]);

  // A single delegated listener keeps reflections off the React render path.
  useEffect(() => {
    if (reduced || !window.matchMedia('(hover: hover)').matches) return;
    let frame=0, target:HTMLElement|null=null, x=0, y=0;
    function reflect(){
      frame=0;
      if(!target?.isConnected)return;
      const r=target.getBoundingClientRect();
      target.style.setProperty('--v7-x', (x-r.left)+'px');
      target.style.setProperty('--v7-y', (y-r.top)+'px');
    }
    function track(event:PointerEvent){
      if(!(event.target instanceof Element))return;
      target=event.target.closest<HTMLElement>('.hq-pet-palette,.v7-metal,.v7-knob,.hi-enter-pill,.hq-dl-audit-card');
      if(!target)return;
      x=event.clientX;y=event.clientY;
      if(!frame)frame=requestAnimationFrame(reflect);
    }
    window.addEventListener('pointermove',track,{passive:true});
    return ()=>{window.removeEventListener('pointermove',track);cancelAnimationFrame(frame)};
  },[reduced]);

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
    if (patch.lang && patch.lang !== 'es' && !getLanguagePack(patch.lang)) {
      const targetLang = patch.lang;
      Promise.race([
        loadLanguagePack(targetLang),
        new Promise<void>((res) => window.setTimeout(res, 2500)),
      ]).then(() => {
        setSettings((prev) => ({ ...prev, ...patch }));
      });
      return;
    }
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const openRecord = React.useCallback((work: ArchiveWork) => push({page:'record',workId:work.id}), [push]);
  const openAuthor = (authorId: string) => push({page:'codex',authorId});
  const openWork3D = (id: string) => {
    const w = works.get(id);
    if (w && !reduced) {
      setSkyDrop({
        title: t(w.title, settings.lang),
        coords: w.coordinates ?? undefined,
        key: Date.now(),
      });
    }
    if (id === 'coloso-rodas') {
      push({page:'ancient-globe', rhodes:'tour'});
      return;
    }
    if (id === 'ronchamp' || id === 'presa-hoover' || isVoltaBcnWorkId(id) || Object.hasOwnProperty.call(studioScreens,id) || ATELIER_MODEL_IDS.has(id)) {
      push({page:'work3d', workId:id as Work3DId});
    }
  };

  // Record recent viewed monuments & close floating modals when route changes
  useEffect(() => {
    if (top.page === 'record' && top.workId) recordRecentWork(top.workId);
    if (top.page === 'constructor') {
      window.history.replaceState(null, '', '#/globo');
    }
    setSettingsOpen(false);
    setEscapeMenuOpen(false);
  }, [top]);

  useEffect(() => {
    document.body.classList.toggle('hq-presentation-mode', presentationMode);
    return () => { document.body.classList.remove('hq-presentation-mode'); };
  }, [presentationMode]);

  // Global Ctrl+K Command Palette & F Presentation Mode shortcut
  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }
      if (e.key === 'Escape' && presentationMode) {
        e.preventDefault();
        setPresentationMode(false);
        return;
      }
      if (e.key.toLowerCase() === 'f' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const tg = e.target as HTMLElement | null;
        if (tg?.closest('input,textarea,select,[contenteditable="true"]')) return;
        if (paletteOpen || settingsOpen || escapeMenuOpen) return;
        if (top.page === 'globe' || top.page === 'catalog' || top.page === 'record' || top.page === 'work3d') {
          setPresentationMode((v) => !v);
        }
      }
    };
    const onCmdEvent = () => setPaletteOpen(true);
    window.addEventListener('keydown', onGlobalKey);
    window.addEventListener('harq:open-command-palette', onCmdEvent);
    return () => {
      window.removeEventListener('keydown', onGlobalKey);
      window.removeEventListener('harq:open-command-palette', onCmdEvent);
    };
  }, [presentationMode, paletteOpen, settingsOpen, escapeMenuOpen, top.page]);

  const navigateWithTransition = React.useCallback((next: Parameters<typeof navigate>[0]) => {
    const doc = document as Document & { startViewTransition?: (cb: () => void) => void };
    if (!reduced && typeof doc.startViewTransition === 'function') {
      doc.startViewTransition(() => navigate(next));
    } else {
      navigate(next);
    }
  }, [navigate, reduced]);

  // Escape handling: close record/codex drawers first, or toggle the Globe Escape menu
  useEffect(() => {
    if (settingsOpen || entering) return;
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('dialog[open], .hq-lang-list, [data-harq-escape-menu], [data-harq-monument-sheet]')) return;
      if ((e.target as HTMLElement)?.closest?.('input,textarea,select')) return;
      if (trail.length >= 2 && (top.page === 'record' || top.page === 'codex')) {
        back();
      } else if (top.page === 'globe') {
        e.preventDefault();
        setEscapeMenuOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [trail, top, settingsOpen, entering, back]);

  function renderPage(frame: Frame, suspended: boolean) {
    const fromQuiz = trail[trail.findIndex((entry) => entry.key === frame.key) - 1]?.page === 'quizz';
    const returnToOrigin = fromQuiz ? back : () => navigate('globe');
    switch (frame.page) {
      case 'atelier':
        return (
          <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
            <InstrumentLab suspended={suspended} site={frame.site} onSelect={switchStudy} es={settings.lang==='es'} light={settings.theme==='light'} reduced={reduced}
              onVisit={id=>push({page:'globe',visitId:id})} />
          </Suspense>
        );
      case 'catalog':
        return (
          <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
            <CatalogScreen settings={settings} reduced={reduced} suspended={suspended}
              onOpenRecord={openRecord} onOpenWork3D={openWork3D}
              onNavigate={navigate}
              onLaunchRomanTimeTravel={({documentary,epochId}) => push({
                page:'globe', mode:documentary?'historical-documentary':'historical-explore', epochId,
              })} />
          </Suspense>
        );
      case 'globe': {
        const intent: GlobeLaunchIntent | null = frame.visitId ? {mode:"atlas",visitId:frame.visitId,nonce:frame.key} : frame.mode ? {
          mode:frame.mode, epochId:frame.epochId, snapshotId:frame.snapshotId as GlobeLaunchIntent['snapshotId'], work:sites.get(frame.workId ?? ''), nonce:frame.key
        } : null;
        return (
          <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
            <GlobeScreen settings={settings} launchIntent={intent} suspended={suspended}
              onOpenRecord={openRecord} onOpenWork3D={openWork3D} onCoordsChange={setGlobeCoords}
              onBack={() => navigate('start')} onNavigateSection={(s) => navigate(s)} />
          </Suspense>
        );
      }
      case 'ancient-globe':
        return (
          <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
            <AncientWondersGlobe settings={settings} suspended={suspended} rhodes={frame.rhodes} visitId={frame.visitId}
              onExit={() => navigate('globe')} onOpenRecord={openRecord} />
          </Suspense>
        );
      case 'cities':
        return (
          <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
            <CitiesScreen onStudy={site=>push({page:'atelier',site})} onMap={(id,past)=> id==='rodas' ? push({page:'ancient-globe',rhodes:'city'}) :
              push({page:past?'ancient-globe':'globe',visitId:id})} onRhodes={()=>push({page:'ancient-globe',rhodes:'tour'})} settings={settings} initialWork={sites.get(frame.workId ?? '')}
              reduced={reduced} onOpenRecord={openRecord} suspended={suspended}/>
          </Suspense>
        );
      case 'record': {
        const recordWork = works.get(frame.workId);
        if (!recordWork) {
          return (
            <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
              <NotFoundScreen
                path={`obra/${frame.workId}`}
                settings={settings}
                onGlobe={() => navigate('globe')}
                onCatalog={() => navigate('catalog')}
              />
            </Suspense>
          );
        }
        return (
          <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
            <WorkRecord settings={settings} work={recordWork} reduced={reduced}
              onAuthor={openAuthor} onStudio={openWork3D}
              onCity={() => push({page:'cities',workId:frame.workId})}
              onGlobe={mode => mode === 'atlas' && (VANISHED_WONDER_IDS.has(frame.workId) || frame.workId==='piramide-guiza')
                ? push({page:'ancient-globe',visitId:frame.workId})
                : push({page:'globe',workId:frame.workId,mode})}
              onOpenChingPlate={plateId => push({page:'codex', chingPlateId: plateId})}
              onOpenHarte={() => push({page:'harte'})} />
          </Suspense>
        );
      }
      case 'harte':
        return (
          <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
            <HarteScreen settings={settings}
              onOpenWork={workId => push({page:'record', workId})}
              onOpenAuthor={openAuthor} />
          </Suspense>
        );
      case 'geo':
        if (!FEATURE_FLAGS.geoAtlas) {
          return (
            <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
              <GlobeScreen settings={settings} launchIntent={null} suspended={suspended}
                onOpenRecord={openRecord} onOpenWork3D={openWork3D} onCoordsChange={setGlobeCoords}
                onBack={() => navigate('start')} onNavigateSection={(s) => navigate(s)} />
            </Suspense>
          );
        }
        return (
          <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
            <GeoTrueSizeScreen settings={settings} suspended={suspended} onBack={returnToOrigin} />
          </Suspense>
        );
      case 'daily':
        if (!FEATURE_FLAGS.dailyChallengeAndDuel) {
          return (
            <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
              <QuizzScreen
                settings={settings} suspended={suspended || paletteOpen} onOpenRecord={openRecord}
                onOpen3D={openWork3D}
                onExplore={(page) => page === 'worlds' ? push({ page, worldId: 'nuevo-mundo' }) : push({ page })}
              />
            </Suspense>
          );
        }
        return (
          <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
            <DailyChallengeScreen settings={settings} suspended={suspended} onBack={returnToOrigin} onOpenRecord={openRecord} />
          </Suspense>
        );
      case 'timeline':
        return (
          <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
            <LivingTimelineScreen settings={settings} suspended={suspended} onBack={returnToOrigin} onOpenRecord={openRecord} />
          </Suspense>
        );
      case 'worlds':
        if (!FEATURE_FLAGS.conquistadores && frame.worldId === 'nuevo-mundo') {
          return (
            <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
              <AncientWondersGlobe settings={settings} suspended={suspended} onExit={() => navigate('globe')} onOpenRecord={openRecord} />
            </Suspense>
          );
        }
        return (
          <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
            <WorldsScreen
              settings={settings}
              initialWorldId={frame.worldId as import('@/data/harqWorlds').HarqWorldSlug | undefined}
              onBack={returnToOrigin}
              onOpenRecord={openRecord}
            />
          </Suspense>
        );
      case 'campaign':
        if (!FEATURE_FLAGS.dailyChallengeAndDuel) {
          return (
            <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
              <QuizzScreen
                settings={settings} suspended={suspended || paletteOpen} onOpenRecord={openRecord}
                onOpen3D={openWork3D}
                onExplore={(page) => page === 'worlds' ? push({ page, worldId: 'nuevo-mundo' }) : push({ page })}
              />
            </Suspense>
          );
        }
        return (
          <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
            <CampaignScreen
              settings={settings}
              onBack={returnToOrigin}
              onOpenRecord={openRecord}
            />
          </Suspense>
        );
      case 'civilizations':
        return (
          <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
            <CivilizationsScreen
              settings={settings}
              onBack={returnToOrigin}
              onOpenRecord={openRecord}
              onOpenAuthor={openAuthor}
            />
          </Suspense>
        );
      case 'concepts':
        return (
          <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
            <ConceptsScreen settings={settings} onBack={returnToOrigin} />
          </Suspense>
        );
      case 'constructor':
        return (
          <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
            <GlobeScreen settings={settings} launchIntent={null} suspended={suspended}
              onOpenRecord={openRecord} onOpenWork3D={openWork3D} onCoordsChange={setGlobeCoords}
              onBack={() => navigate('start')} onNavigateSection={(s) => navigate(s)} />
          </Suspense>
        );
      case 'community':
        return (
          <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
            <PortalScreen mode="community" settings={settings} onSwitchMode={(m) => navigate(m)} />
          </Suspense>
        );
      case 'admin':
        return (
          <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
            <PortalScreen mode="admin" settings={settings} onSwitchMode={(m) => navigate(m)} />
          </Suspense>
        );
      case 'codex':
        return (
          <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
            <CodexScreen settings={settings} reduced={reduced} suspended={suspended}
              initialAuthorId={frame.authorId} initialChingPlateId={frame.chingPlateId} onAuthor={openAuthor}
              onOpenWork={workId => push({page:'record',workId})} onOpenWork3D={openWork3D}
              onOpenGlobeCut={(snapshotId, workId) => push({page:'globe', mode:'world-snapshot', snapshotId, workId})} />
          </Suspense>
        );
      case 'concrete':
        return (
          <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
            <ConcreteSteelScreen settings={settings} suspended={suspended} />
          </Suspense>
        );
      case 'alarife':
        if (!FEATURE_FLAGS.builderAlarife) {
          return (
            <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
              <GlobeScreen settings={settings} launchIntent={null} suspended={suspended}
                onOpenRecord={openRecord} onOpenWork3D={openWork3D} onCoordsChange={setGlobeCoords}
                onBack={() => navigate('start')} onNavigateSection={(s) => navigate(s)} />
            </Suspense>
          );
        }
        return (
          <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
            <AlarifeScreen settings={settings} suspended={suspended} />
          </Suspense>
        );
      case 'downloads':
        return (
          <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
            <DownloadsScreen settings={settings} reduced={reduced} suspended={suspended}
              onOpenWork3D={openWork3D} onOpenRecord={openRecord} />
          </Suspense>
        );
      case 'quizz':
        return (
          <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
            <QuizzScreen
              settings={settings} suspended={suspended || paletteOpen} onOpenRecord={openRecord}
              onOpen3D={openWork3D}
              onExplore={(page) => page === 'worlds' ? push({ page, worldId: 'nuevo-mundo' }) : push({ page })}
            />
          </Suspense>
        );
      case 'notfound':
        return (
          <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
            <NotFoundScreen
              path={frame.path}
              settings={settings}
              onGlobe={() => navigate('globe')}
              onCatalog={() => navigate('catalog')}
            />
          </Suspense>
        );
      case 'work3d': {
        if (frame.workId === 'presa-hoover') {
          return (
            <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
              <PresaVisit3DScreen
                settings={settings}
                onBackToRecord={() => {
                  if (trail.some((f) => f.page === 'record' && f.workId === 'presa-hoover')) back();
                  else push({ page: 'record', workId: 'presa-hoover' });
                }}
              />
            </Suspense>
          );
        }
        if (frame.workId === 'ronchamp') {
          return (
            <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
              <RonchampVisit3DScreen
                settings={settings}
                onBackToRecord={() => {
                  if (trail.some((f) => f.page === 'record' && f.workId === 'ronchamp')) back();
                  else push({ page: 'record', workId: 'ronchamp' });
                }}
              />
            </Suspense>
          );
        }
        if (isVoltaBcnWorkId(frame.workId)) {
          return (
            <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
              <VoltaBcn3DScreen
                workId={frame.workId as VoltaBcnWorkId}
                settings={settings}
                onBackToCatalog={() => navigate('catalog')}
                onSwitchWork={switchStudio}
              />
            </Suspense>
          );
        }
        const Studio = studioScreens[frame.workId as keyof typeof studioScreens];
        const studioProps = {settings, onBackToCatalog:() => navigate('catalog'), onSwitchWork:switchStudio};
        return (
          <Suspense fallback={<DeferredFallback lang={settings.lang} />}>
            {Studio ? <Studio {...studioProps}/> : <Atelier3DScreen workId={frame.workId} {...studioProps}/>}
          </Suspense>
        );
      }
      default: return null;
    }
  }

  return (
    <div
      data-v7-theme={settings.theme} data-v7-screen={top.page} data-still={reduced} data-entering={entering} data-i18n-ver={langPackVer}
      className={`hq-shell w-screen h-screen overflow-hidden flex flex-col transition-colors duration-300 ${
        settings.theme === 'dark' ? 'bg-[#070709] text-[#F5F5F7]' : 'bg-[#F6F6F8] text-[#09090B]'
      }`}
    >
      {!entering && top.page !== 'start' && (
        <TitleBar
          screen={screen === 'notfound' ? 'globe' : screen}
          onNavigate={navigateWithTransition}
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
          mode={top.page === 'start' && top.welcome ? 'welcome' : 'home'}
          onStart={() => {
            markWelcomeSeen();
            ambientAudio.playSfx('boot');
            setEntering(!reduced);
            navigate('globe');
          }}
          onNavigate={(page) => {
            markWelcomeSeen();
            navigate(page);
          }}
          onOpenWork={(work) => {
            markWelcomeSeen();
            openRecord(work);
          }}
          onToggleSound={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
          entering={entering}
          reduced={reduced}
          suspended={settingsOpen}
          onSkip={() => {
            markWelcomeSeen();
            finishEntry();
            navigate('globe');
          }}
        />
      )}

      {screen !== 'start' && <div className="hq-pages">
        {trail.map(frame => <PageLayer active={frame === top} key={frame.key}>
          <ErrorBoundary key={frame.key} scope={frame.page} lang={settings.lang} onHome={() => navigate('globe')}>
            {renderPage(frame, settingsOpen || escapeMenuOpen || frame !== top)}
          </ErrorBoundary>
        </PageLayer>)}
      </div>}

      <GlobeEscapeMenu
        open={escapeMenuOpen}
        settings={settings}
        onClose={() => setEscapeMenuOpen(false)}
        onNavigate={(page) => {
          markWelcomeSeen();
          navigate(page);
        }}
        onToggleSound={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onUpdate={updateSettings}
      />

      <CommandPalette
        open={paletteOpen}
        lang={settings.lang}
        activeWork={top.page === 'record' ? works.get(top.workId) ?? null : null}
        onClose={() => setPaletteOpen(false)}
        onNavigate={navigateWithTransition}
        onOpenRecord={(w) => {
          recordRecentWork(w.id);
          openRecord(w);
        }}
        onTogglePresentation={() => setPresentationMode((v) => !v)}
      />

      {presentationMode && (
        <button
          type="button"
          className="hq-cinema-badge"
          onClick={() => setPresentationMode(false)}
        >
          {L(settings.lang, {
            es: 'MODO PRESENTACIÓN · PULSA F O ESC PARA SALIR',
            en: 'PRESENTATION MODE · PRESS F OR ESC TO EXIT',
            fr: 'MODE PRÉSENTATION · APPUYEZ SUR F OU ÉCHAP POUR QUITTER',
            pt: 'MODO APRESENTAÇÃO · PRIMA F OU ESC PARA SAIR',
            de: 'PRÄSENTATIONSMODUS · F ODER ESC ZUM BEENDEN',
            ar: 'وضع العرض · اضغط F أو ESC للخروج',
            zh: '演示模式 · 按 F 或 ESC 退出',
          })}
        </button>
      )}

      {skyDrop && (
        <SkyDropTransition
          key={skyDrop.key}
          title={skyDrop.title}
          coords={skyDrop.coords}
          onDone={() => setSkyDrop(null)}
        />
      )}
    </div>
  );
};

export default App;
