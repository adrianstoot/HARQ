import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  Check,
  Compass,
  Layers,
  LayoutGrid,
  Maximize2,
  Minus,
  Moon,
  Settings,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { AppScreen, AppSettings, Language } from '@/types/harq';
import { ERAS } from '@/data/catalog';
import { L, t, UI_TEXT } from '@/data/translations';
import { LANGUAGE_OPTIONS, LanguageFlag } from '@/components/ui/Flags';
import { recordText } from '@/components/ui/recordText';
import { archiveUI } from '@/components/ui/archiveUI';
import { ArchitoolEmblem } from '@/components/ui/ArchitoolEmblem';
import { AntiqueGlobeIcon } from '@/components/ui/AntiqueGlobeIcon';

interface TitleBarProps {
  screen: AppScreen;
  onNavigate: (s: AppScreen) => void;
  onBack?: () => void;
  settings: AppSettings;
  onSetLang: (lang: Language) => void;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onOpenSettings: () => void;
  coordsLabel?: string;
}

type DropdownId = 'none' | 'globe' | 'arch';
const erasCount = ERAS.filter((e) => e.id !== 'maravillas').length;

export const TitleBar: React.FC<TitleBarProps> = ({
  screen,
  onNavigate,
  onBack,
  settings: { lang, theme, soundEnabled },
  onSetLang,
  onToggleTheme,
  onToggleSound,
  onOpenSettings,
  coordsLabel = '41.359°N · 12.477°E',
}) => {
  const desktop = window.harqDesktop?.isDesktop;
  const ui = archiveUI(lang);
  const [langOpen, setLangOpen] = useState(false);
  const [hoverMenu, setHoverMenu] = useState<DropdownId>('none');
  const leaveTimer = useRef<number | null>(null);
  const menu = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  const openMenu = (id: DropdownId) => {
    if (leaveTimer.current !== null) {
      window.clearTimeout(leaveTimer.current);
      leaveTimer.current = null;
    }
    setHoverMenu(id);
  };
  const scheduleClose = () => {
    if (leaveTimer.current !== null) window.clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => setHoverMenu('none'), 160);
  };

  useEffect(() => {
    if (!langOpen) return;
    const dismiss = (e: Event) => {
      if (!menu.current?.contains(e.target as Node)) setLangOpen(false);
    };
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLangOpen(false);
        toggle.current?.focus();
      }
    };
    window.addEventListener('pointerdown', dismiss);
    window.addEventListener('focusin', dismiss);
    window.addEventListener('keydown', close);
    return () => {
      window.removeEventListener('pointerdown', dismiss);
      window.removeEventListener('focusin', dismiss);
      window.removeEventListener('keydown', close);
    };
  }, [langOpen]);

  const globeChildActive = ['globe', 'catalog', 'cities', 'codex', 'quizz'].includes(screen);
  const archChildActive = ['alarife', 'concrete'].includes(screen);

  const go = (s: AppScreen) => {
    setHoverMenu('none');
    onNavigate(s);
  };

  const emblemVariant = screen === 'globe' || screen === 'ancient-globe' || theme === 'dark' ? 'gold' : 'dark';

  return (
    <header
      className="app-drag hq-header at-header"
      data-home={screen === 'start'}
      data-screen={screen}
      data-native={!!desktop}
    >
      {onBack ? (
        <button className="hq-pop app-no-drag" data-harq-return onClick={onBack} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
          <ArrowLeft size={15} />
          {recordText(lang)('back')}
        </button>
      ) : (
        <div className="at-brand-stack app-no-drag">
          <button
            className="hq-brand at-brand"
            onClick={() => go('start')}
            title="ARCHITOOL · Architecture & Engineering OS"
          >
            <ArchitoolEmblem size={26} variant={emblemVariant} className="at-brand-emblem" />
            <span className="at-brand-wordmark">ARCHITOOL</span>
          </button>
          {screen === 'globe' && (
            <button
              type="button"
              data-harq-nav="ancient-globe"
              className="at-ancient-subbtn"
              onClick={() => go('ancient-globe')}
              title={L(lang, {
                es: 'Explorar las 7 Maravillas del Mundo Antiguo en el globo histórico',
                en: 'Explore the 7 Wonders of the Ancient World on the historical globe',
                fr: 'Explorer les 7 Merveilles du Monde Antique',
                pt: 'Explorar as 7 Maravilhas do Mundo Antigo',
                de: 'Die 7 Weltwunder der Antike erkunden',
                ar: 'استكشاف عجائب الدنيا السبع القديمة',
                zh: '探索世界七大古代奇迹',
              })}
            >
              <AntiqueGlobeIcon size={18} />
              <span>
                {L(lang, {
                  es: 'Mundo Antiguo',
                  en: 'Ancient World',
                  fr: 'Monde Antique',
                  pt: 'Mundo Antigo',
                  de: 'Antike Welt',
                  ar: 'العالم القديم',
                  zh: '古代世界',
                })}
              </span>
            </button>
          )}
        </div>
      )}

      {/* Center floating frosted glass navigation capsule */}
      <nav className="app-no-drag at-nav-pill" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <button data-harq-nav="start" aria-current={screen === 'start' ? 'page' : undefined} onClick={() => go('start')}>
          <span>{t(UI_TEXT.navStart, lang)}</span>
        </button>

        {/* Globo 360° with hover submenu (Obras · Ciudades · Códex · Quizz) */}
        <div className="hq-nav-drop" onMouseEnter={() => openMenu('globe')} onMouseLeave={scheduleClose}>
          <button
            data-harq-nav="globe"
            aria-current={globeChildActive ? 'page' : undefined}
            aria-expanded={hoverMenu === 'globe'}
            onClick={() => go('globe')}
          >
            <span>{t(UI_TEXT.navGlobe, lang)}</span>
          </button>
          {hoverMenu === 'globe' && (
            <div className="hq-nav-menu hq-popover" role="menu">
              <button
                data-harq-nav="catalog"
                aria-current={screen === 'catalog' ? 'page' : undefined}
                onClick={() => go('catalog')}
              >
                <LayoutGrid size={14} />
                <span>{t(UI_TEXT.navWorks, lang)}</span>
                <em>01</em>
              </button>
              <button
                data-harq-nav="cities"
                aria-current={screen === 'cities' ? 'page' : undefined}
                onClick={() => go('cities')}
              >
                <Building2 size={14} />
                <span>{t(UI_TEXT.navCities, lang)}</span>
                <em>02</em>
              </button>
              <button
                data-harq-nav="codex"
                aria-current={screen === 'codex' ? 'page' : undefined}
                onClick={() => go('codex')}
              >
                <BookOpen size={14} />
                <span>{t(UI_TEXT.navCodex, lang)}</span>
                <em>03</em>
              </button>
              <button
                data-harq-nav="quizz"
                aria-current={screen === 'quizz' ? 'page' : undefined}
                onClick={() => go('quizz')}
              >
                <Trophy size={14} />
                <span>{t(UI_TEXT.navQuizz, lang)}</span>
                <em>04</em>
              </button>
            </div>
          )}
        </div>

        {/* Arquitectura with hover submenu (Alarife · Hormigón y Acero) */}
        <div className="hq-nav-drop" onMouseEnter={() => openMenu('arch')} onMouseLeave={scheduleClose}>
          <button
            aria-current={archChildActive ? 'page' : undefined}
            aria-expanded={hoverMenu === 'arch'}
            onClick={() => go('alarife')}
          >
            <span>
              {L(lang, {
                es: 'Arquitectura',
                en: 'Architecture',
                fr: 'Architecture',
                pt: 'Arquitetura',
                de: 'Architektur',
                ar: 'العمارة',
                zh: '建筑工程',
              })}
            </span>
          </button>
          {hoverMenu === 'arch' && (
            <div className="hq-nav-menu hq-popover" role="menu">
              <button
                data-harq-nav="alarife"
                aria-current={screen === 'alarife' ? 'page' : undefined}
                onClick={() => go('alarife')}
              >
                <Compass size={14} />
                <span>{t(UI_TEXT.navAlarife, lang)}</span>
                <em>BIM/GIS</em>
              </button>
              <button
                data-harq-nav="concrete"
                aria-current={screen === 'concrete' ? 'page' : undefined}
                onClick={() => go('concrete')}
              >
                <Layers size={14} />
                <span>{t(UI_TEXT.navConcrete, lang)}</span>
                <em>LAB 3D</em>
              </button>
            </div>
          )}
        </div>

        <button
          data-harq-nav="downloads"
          aria-current={screen === 'downloads' ? 'page' : undefined}
          onClick={() => go('downloads')}
        >
          <span>{t(UI_TEXT.navDownloads, lang)}</span>
        </button>

        {screen === 'work3d' && (
          <button data-harq-nav="work3d" aria-current="page" onClick={() => go('work3d')}>
            <span>{t(UI_TEXT.navStudio3D, lang)}</span>
          </button>
        )}
      </nav>

      {/* Right floating frosted glass utility capsule */}
      <div className="hq-tools at-tools-pill app-no-drag">
        <button
          onClick={onToggleSound}
          aria-pressed={soundEnabled}
          title={t(soundEnabled ? UI_TEXT.soundOn : UI_TEXT.soundOff, lang)}
        >
          {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
        </button>
        {screen !== 'start' && (
          <button
            className="hq-theme"
            onClick={onToggleTheme}
            title={t(theme === 'dark' ? UI_TEXT.lightMode : UI_TEXT.darkMode, lang)}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>
        )}
        <div ref={menu} className="hq-lang">
          <button
            ref={toggle}
            aria-expanded={langOpen}
            onClick={() => setLangOpen((v) => !v)}
            title={t(UI_TEXT.languageLabel, lang)}
          >
            <span>{lang.toUpperCase()}</span>
          </button>
          {langOpen && (
            <div className="hq-lang-list hq-popover">
              {LANGUAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  aria-pressed={lang === opt.code}
                  onClick={() => {
                    onSetLang(opt.code);
                    setLangOpen(false);
                    toggle.current?.focus();
                  }}
                >
                  <LanguageFlag lang={opt.code} />
                  <span lang={opt.code}>{opt.nativeName}</span>
                  {lang === opt.code && <Check size={14} />}
                </button>
              ))}
            </div>
          )}
        </div>
        <button className="hq-cog" title={t(UI_TEXT.settingsButton, lang)} onClick={onOpenSettings}>
          <Settings size={15} />
        </button>
        {desktop && (
          <div className="hq-window">
            <button onClick={() => window.harqDesktop?.minimize()} aria-label="Minimize">
              <Minus size={14} />
            </button>
            <button onClick={() => window.harqDesktop?.maximize()} aria-label="Maximize">
              <Maximize2 size={13} />
            </button>
            <button onClick={() => window.harqDesktop?.close()} aria-label="Close">
              <X size={14} />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
