import React, { useEffect, useRef, useState } from 'react';
import { Send, Sparkles, X } from 'lucide-react';
import type { AppScreen, ArchiveWork, Language } from '@/types/harq';
import { WORKS } from '@/data/catalog';
import { WORLD_DESERTS, WORLD_RIVERS } from '@/data/worldGeography';
import { WORLD_COUNTRY_PEAKS } from '@/three/worldPeaksLayer';
import { L, t } from '@/data/translations';
import { ambientAudio } from '@/utils/ambientAudio';
import { FEATURE_FLAGS } from '@/config/featureFlags';

interface MelisMsg {
  role: 'melis' | 'user';
  text: string;
}

interface MelisAssistantProps {
  lang: Language;
  rightOffsetPx?: number;
  onNavigate?: (screen: AppScreen) => void;
  onOpenWork?: (work: ArchiveWork) => void;
  onGeoAction?: (action: 'open' | 'rivers' | 'deserts' | 'ranges' | 'peaks' | 'maritime' | 'geology' | 'truesize' | 'hide-works') => void;
  onFlyTo?: (lng: number, lat: number, zoom?: number) => void;
}

function norm(s: string) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

const MELIS_WELCOME = FEATURE_FLAGS.geoAtlas
  ? {
      es: 'Salve. Soy Melis, avatar de Vitruvio. Puedo guiarte por HARQ, activar ríos, desiertos, geología o True Size, abrir el Quiz, o llevarte a cualquier obra (p. ej. «llévame al Panteón» o «activa ríos»).',
      en: 'Salve. I am Melis, avatar of Vitruvius. I can guide you across HARQ, toggle rivers, deserts, geology or True Size, open the Quiz, or jump to any monument.',
      fr: 'Salve. Je suis Melis, avatar de Vitruve. Je peux vous guider dans HARQ, activer les fleuves, déserts, la géologie ou True Size, ouvrir le Quiz ou vous conduire vers n’importe quel monument.',
      pt: 'Salve. Sou Melis, avatar de Vitrúvio. Posso guiar-te no HARQ, ativar rios, desertos, geologia ou True Size, abrir o Quiz ou levar-te a qualquer obra.',
      de: 'Salve. Ich bin Melis, Avatar des Vitruv. Ich führe dich durch HARQ, aktiviere Flüsse, Wüsten, Geologie oder True Size, öffne das Quiz oder springe zu jedem Bauwerk.',
      ar: 'مرحباً. أنا ميليس، مجسّد فيتروفيوس. يمكنني إرشادك داخل HARQ وتفعيل الأنهار والصحاري والجيولوجيا أو True Size، وفتح الاختبار أو الانتقال إلى أي معلم.',
      zh: '你好，我是维特鲁威化身 Melis。我可以引导你探索 HARQ、开启河流/沙漠/地质或 True Size 图层、打开问答挑战，或直达任意建筑作品。',
    }
  : {
      es: 'Salve. Soy Melis, avatar de Vitruvio. Puedo guiarte por las 491 obras de arquitectura, abrir el Mundo Antiguo, ciudades históricas, arquitectos, el Quiz UNI (143 obras) o llevarte a cualquier monumento (p. ej. «Panteón», «Ronchamp» o «PDF»).',
      en: 'Salve. I am Melis, avatar of Vitruvius. I can guide you across 491 architectural works, open the Ancient World, historic cities, architects, the UNI 143 Quiz, or jump to any landmark.',
      fr: 'Salve. Je suis Melis, avatar de Vitruve. Je peux vous guider parmi 491 œuvres architecturales, ouvrir le Monde Antique, les villes historiques, les architectes ou le Quiz UNI.',
      pt: 'Salve. Sou Melis, avatar de Vitrúvio. Posso guiar-te pelas 491 obras de arquitetura, abrir o Mundo Antigo, cidades históricas, arquitetos ou o Quiz UNI.',
      de: 'Salve. Ich bin Melis, Avatar des Vitruv. Ich führe dich durch 491 Bauwerke, die Antike Welt, historische Städte, Architekten und das UNI-Quiz.',
      ar: 'مرحباً. أنا ميليس، مجسّد فيتروفيوس. يمكنني إرشادك عبر 491 عملاً معمارياً وفتح العالم القديم والمدن التاريخية والمعماريين واختبار UNI.',
      zh: '你好，我是维特鲁威化身 Melis。我可以引导你探索 491 座建筑作品、古代世界、历史名城、建筑师档案和 UNI 问答。',
    };

export const MelisAssistant: React.FC<MelisAssistantProps> = ({
  lang,
  rightOffsetPx = 16,
  onNavigate,
  onOpenWork,
  onGeoAction,
  onFlyTo,
}) => {
  const es = lang === 'es';
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [msgs, setMsgs] = useState<MelisMsg[]>([
    {
      role: 'melis',
      text: L(lang, MELIS_WELCOME),
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMsgs((prev) =>
      prev.length === 1 && prev[0].role === 'melis'
        ? [{ role: 'melis', text: L(lang, MELIS_WELCOME) }]
        : prev,
    );
  }, [lang]);

  const reply = (text: string) => {
    setMsgs((prev) => [...prev, { role: 'melis', text }]);
    window.setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 30);
  };

  const handleAsk = (raw: string) => {
    const qText = raw.trim();
    if (!qText) return;
    ambientAudio.playSubtleClick();
    setMsgs((prev) => [...prev, { role: 'user', text: qText }]);
    setInput('');
    const q = norm(qText);

    // Direct navigation & Geo actions (all 7 languages)
    if (/(mundo antiguo|ancient world|monde antique|antike welt|rodas|rhodes|العالم القديم|古代世界)/.test(q)) {
      onNavigate?.('ancient-globe');
      reply(es ? 'Abriendo el Globo del Mundo Antiguo.' : 'Opening the Ancient World Globe.');
      return;
    }
    if (FEATURE_FLAGS.conquistadores && /(nuevo mundo|new world|nouveau monde|neue welt|conquistador|العالم الجديد|新世界)/.test(q)) {
      window.location.hash = '#/mundos/nuevo-mundo';
      reply(es ? 'Abriendo Nuevo Mundo · Conquistadores y rutas.' : 'Opening New World · Voyages & routes.');
      return;
    }
    if (FEATURE_FLAGS.geoAtlas && /(true size|mercator|tamano real)/.test(q)) {
      onGeoAction?.('truesize');
      reply(es ? 'Abriendo True Size (comparador esférico Mercator) dentro del Globo.' : 'Opening True Size inside the Globe.');
      return;
    }
    if (FEATURE_FLAGS.geoAtlas && /(rio|river|fleuve|fluss|flusse|nilo|tiber|turia|danubio|eufrates|نهر|أنهار|河)/.test(q)) {
      onGeoAction?.('rivers');
      const r = WORLD_RIVERS.find((x) => q.includes(norm(x.name.es)) || q.includes(norm(x.name.en)));
      if (r) {
        const mid = r.coords[Math.floor(r.coords.length / 2)];
        onFlyTo?.(mid[0], mid[1], 4.2);
        reply(`${t(r.name, lang)} (${r.lengthKm.toLocaleString()} km): ${t(r.archNote, lang)}`);
      } else {
        reply(es ? 'Capa de ríos animados activada en el Atlas Geográfico.' : 'Animated rivers layer enabled in the Geography Atlas.');
      }
      return;
    }
    if (FEATURE_FLAGS.geoAtlas && /(desierto|desert|wuste|sahara|gobi|atacama|arabia|صحراء|صحاري|沙漠)/.test(q)) {
      onGeoAction?.('deserts');
      const d = WORLD_DESERTS.find((x) => q.includes(norm(x.name.es)) || q.includes(norm(x.name.en)) || q.includes(x.id));
      if (d) {
        onFlyTo?.(d.center[0], d.center[1], 3.2);
        reply(`${t(d.name, lang)} (${d.areaKm2.toLocaleString()} km²): ${t(d.archNote, lang)}`);
      } else {
        reply(es ? 'Capa de desiertos activada (semitransparente bajo los imperios).' : 'Deserts layer enabled beneath empires.');
      }
      return;
    }
    if (FEATURE_FLAGS.geoAtlas && /(geolog|estrat|roca|stone|جيولوج|地质)/.test(q)) {
      onGeoAction?.('geology');
      reply(es ? 'Activada la capa de geología y columna estratigráfica en el panel Geo.' : 'Geology layer and stratigraphic column opened.');
      return;
    }
    if (FEATURE_FLAGS.geoAtlas && /(cumbre|pico|montan|berg|everest|toubkal|mulhacen|teide|جبل|قمم|山)/.test(q)) {
      onGeoAction?.('peaks');
      const pk = WORLD_COUNTRY_PEAKS.find((p) => q.includes(norm(p.peak)));
      if (pk) {
        onFlyTo?.(pk.lng, pk.lat, 5.2);
        reply(`▲ ${pk.peak} (${pk.country}) — ${pk.elevM.toLocaleString()} m.`);
      } else {
        reply(es ? 'Mostrando cordilleras y cumbres más altas en metros.' : 'Showing mountain ranges and highest summits.');
      }
      return;
    }
    if (FEATURE_FLAGS.geoAtlas && /(oculta.*obra|solo geo|hide works)/.test(q)) {
      onGeoAction?.('hide-works');
      reply(es ? 'Alternada la visibilidad de obras para despejar la lectura geográfica.' : 'Toggled works visibility for a clearer geography view.');
      return;
    }
    if (/(quiz|examen|test|اختبار|问答)/.test(q)) {
      onNavigate?.('quizz');
      reply(es ? 'Abriendo el Quiz de las 143 obras obligatorias.' : 'Opening the 143 mandatory-works Quiz.');
      return;
    }
    if (/(pdf|export|dossier|lamina)/.test(q)) {
      reply(es
        ? 'Abre cualquier ficha de obra y pulsa «Lámina PDF» para elegir entre 1 folio A4 vertical (Portfolio) o 5 folios A4 vertical (Dossier Técnico extendido).'
        : 'Open any work record and click "PDF Plate" to export either a 1-sheet A4 portrait portfolio or a 5-sheet technical dossier.');
      return;
    }
    if (/(ciudad|ciudades|city|cities|ville|stadt|مدن|مدينة|城市)/.test(q)) {
      onNavigate?.('cities');
      reply(es ? 'Abriendo el Atlas de Ciudades Históricas.' : 'Opening the Historic Cities Atlas.');
      return;
    }
    if (/(arquitect|architect|architekt|codex|codice|mies|معماري|建筑师)/.test(q)) {
      onNavigate?.('codex');
      reply(es ? 'Abriendo el archivo de Arquitectos y Códice.' : 'Opening Architects & Codex.');
      return;
    }
    if (/(harte|pintura|peinture|escultura|sculpture|رسم|نحت|绘画|雕塑)/.test(q)) {
      onNavigate?.('harte');
      reply(es ? 'Abriendo HARTE.' : 'Opening HARTE.');
      return;
    }
    if (FEATURE_FLAGS.geoAtlas && /(geo|mapa|capa|clima|barco|maritim)/.test(q)) {
      onGeoAction?.('open');
      reply(es ? 'Panel Atlas Geográfico abierto a la derecha del Globo.' : 'Geography Atlas panel opened on the Globe.');
      return;
    }

    // Search real WORKS catalog across Spanish, English & current selected language
    const hit = WORKS.find((w) => {
      const ti = norm(t(w.title, 'es'));
      const te = norm(t(w.title, 'en'));
      const tl = norm(t(w.title, lang));
      return (
        q.includes(ti) ||
        q.includes(te) ||
        (tl.length >= 2 && q.includes(tl)) ||
        (q.length >= 3 && (ti.includes(q) || te.includes(q) || tl.includes(q)))
      );
    });
    if (hit) {
      if (hit.lat !== null && hit.lng !== null) onFlyTo?.(hit.lng, hit.lat, 5.5);
      onOpenWork?.(hit);
      reply(
        es
          ? `Encontré ${t(hit.title, 'es')} (${t(hit.city, 'es')}, ${t(hit.dateLabel, 'es')}). Abriendo su ficha.`
          : `${t(hit.title, lang)} (${t(hit.city, lang)}, ${t(hit.dateLabel, lang)})`,
      );
      return;
    }

    reply(
      FEATURE_FLAGS.geoAtlas
        ? es
          ? 'No hallé una orden exacta. Prueba: «activa ríos», «desiertos», «geología», «True Size», «Toubkal», «llévame al Panteón», «Quiz» o «cómo exporto PDF».'
          : 'Try: "rivers", "deserts", "geology", "True Size", "Toubkal", "Pantheon", "Quiz", or "PDF".'
        : es
          ? 'No hallé una orden exacta. Prueba: «Mundo Antiguo», «Panteón», «Ronchamp», «Ciudades», «Arquitectos», «Quiz» o «PDF».'
          : 'Try: "Ancient World", "Pantheon", "Ronchamp", "Cities", "Architects", "Quiz", or "PDF".',
    );
  };

  return (
    <div style={{ position: 'fixed', right: rightOffsetPx, bottom: 16, zIndex: 70, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, transition: 'right 0.25s ease' }}>
      {open && (
        <section
          data-melis-panel
          aria-label="Melis · Avatar de Vitruvio"
          style={{
            width: 'min(336px, calc(100vw - 24px))',
            height: 360,
            display: 'flex',
            flexDirection: 'column',
            borderRadius: 20,
            background: 'linear-gradient(160deg, rgba(14, 18, 26, 0.94), rgba(8, 10, 14, 0.97))',
            border: '1px solid rgba(228, 197, 135, 0.45)',
            backdropFilter: 'blur(22px)',
            boxShadow: '0 22px 58px rgba(0,0,0,0.62)',
            color: '#f2ede2',
            overflow: 'hidden',
          }}
        >
          <div style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(228,197,135,0.22)' }}>
            <div>
              <div style={{ fontFamily: 'var(--at-mono)', fontSize: 9, letterSpacing: '0.18em', color: '#e4c587' }}>VITRUVIAN GUIDE</div>
              <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 18, fontWeight: 600, lineHeight: 1.05 }}>Melis</div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={es ? 'Cerrar Melis' : 'Close Melis'}
              style={{ width: 28, height: 28, borderRadius: 9999, border: '1px solid rgba(255,255,255,0.16)', background: 'transparent', color: '#e2e8f0', display: 'grid', placeItems: 'center', cursor: 'pointer' }}
            >
              <X size={13} />
            </button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {msgs.map((m, i) => (
              <div
                key={i}
                style={{
                  alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '88%',
                  padding: '8px 11px',
                  borderRadius: m.role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                  background: m.role === 'user' ? 'rgba(228,197,135,0.2)' : 'rgba(255,255,255,0.06)',
                  border: `1px solid ${m.role === 'user' ? 'rgba(228,197,135,0.45)' : 'rgba(255,255,255,0.1)'}`,
                  fontSize: 12,
                  lineHeight: 1.45,
                }}
              >
                {m.text}
              </div>
            ))}
            <div ref={endRef} />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, padding: '0 10px 6px' }}>
            {(FEATURE_FLAGS.geoAtlas
              ? (es ? ['Activa ríos', 'Desiertos', 'Geología', 'True Size'] : ['Rivers', 'Deserts', 'Geology', 'True Size'])
              : (es ? ['Mundo Antiguo', 'Panteón', 'Ciudades', 'Quiz'] : ['Ancient World', 'Pantheon', 'Cities', 'Quiz'])
            ).map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => handleAsk(chip)}
                style={{ padding: '3px 8px', borderRadius: 9999, border: '1px solid rgba(125,211,252,0.32)', background: 'rgba(56,189,248,0.08)', color: '#bae6fd', fontSize: 10, cursor: 'pointer' }}
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); handleAsk(input); }}
            style={{ display: 'flex', gap: 6, padding: '8px 10px', borderTop: '1px solid rgba(255,255,255,0.1)' }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={es ? 'Pregunta o ordena a Melis…' : 'Ask Melis…'}
              aria-label={es ? 'Mensaje para Melis' : 'Message Melis'}
              style={{ flex: 1, background: 'rgba(6,10,16,0.9)', border: '1px solid rgba(255,255,255,0.16)', borderRadius: 9999, padding: '6px 12px', color: '#fff', fontSize: 12, outline: 'none' }}
            />
            <button
              type="submit"
              aria-label={es ? 'Enviar mensaje' : 'Send message'}
              style={{ width: 32, height: 32, borderRadius: 9999, border: '1px solid rgba(228,197,135,0.7)', background: 'rgba(228,197,135,0.2)', color: '#fff4d4', display: 'grid', placeItems: 'center', cursor: 'pointer' }}
            >
              <Send size={13} />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        data-melis-toggle
        aria-expanded={open}
        aria-label="Melis · Vitruvian Assistant"
        onClick={() => { ambientAudio.playSubtleClick(); setOpen((v) => !v); }}
        style={{
          height: 36,
          padding: '0 12px 0 8px',
          borderRadius: 9999,
          border: '1px solid rgba(228, 197, 135, 0.72)',
          background: 'linear-gradient(135deg, rgba(22, 26, 36, 0.92), rgba(10, 12, 18, 0.96))',
          color: '#fff4d6',
          boxShadow: '0 12px 32px rgba(0,0,0,0.52), 0 0 22px rgba(228,197,135,0.22)',
          backdropFilter: 'blur(18px)',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 7,
          cursor: 'pointer',
          fontFamily: 'var(--at-mono)',
          fontSize: 11,
          letterSpacing: '0.1em',
        }}
      >
        <span style={{ width: 24, height: 24, borderRadius: 9999, display: 'grid', placeItems: 'center', background: 'rgba(228,197,135,0.2)', border: '1px solid rgba(228,197,135,0.6)', color: '#f5d996' }}>
          <Sparkles size={12} />
        </span>
        <span>MELIS</span>
      </button>
    </div>
  );
};
