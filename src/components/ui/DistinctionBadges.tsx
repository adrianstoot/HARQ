import React from 'react';
import { ConservationState, Language, ArchiveWork } from '@/types/harq';
import { L, t } from '@/data/translations';

/** Minimalist geometric UNESCO temple emblem SVG */
export const UnescoIcon: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={className} aria-hidden>
    <path d="M3 8.5L12 4l9 4.5H3Z" strokeLinejoin="round" />
    <path d="M5.5 11v6.5M9.8 11v6.5M14.2 11v6.5M18.5 11v6.5" strokeLinecap="round" />
    <path d="M3 19.5h18" strokeLinecap="round" />
  </svg>
);

/** Refined 4-point Champagne Gold architectural star for Modern Wonders */
export const ModernWonderIcon: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
    <path d="M12 2.2l2.6 6.8 7.2 3-7.2 3-2.6 6.8-2.6-6.8-7.2-3 7.2-3L12 2.2z" />
  </svg>
);

/** Hollow orbital diamond inside dashed ring for Ancient / Lost Wonders */
export const AncientWonderIcon: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden>
    <circle cx="12" cy="12" r="9.5" strokeDasharray="2.8 2.4" />
    <path d="M12 6.5L17.5 12 12 17.5 6.5 12 12 6.5z" strokeLinejoin="round" />
  </svg>
);

/** Refined octagonal medallion for Pritzker Architecture Prize Laureates */
export const PritzkerIcon: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={className} aria-hidden>
    <polygon points="8.2,2.8 15.8,2.8 21.2,8.2 21.2,15.8 15.8,21.2 8.2,21.2 2.8,15.8 2.8,8.2" strokeLinejoin="round" />
    <circle cx="12" cy="12" r="4.2" />
  </svg>
);

/** Minimal architectural grid icon for DOCOMOMO Register */
export const DocomomoIcon: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={className} aria-hidden>
    <rect x="3.5" y="3.5" width="17" height="17" rx="2" />
    <path d="M9.5 3.5v17M3.5 12h17" />
  </svg>
);

export function conservationLabel(state: ConservationState, lang: Language): string {
  const map: Record<ConservationState, Record<Language, string>> = {
    standing: { es: 'Conservada', en: 'Standing', fr: 'Conservée', pt: 'Conservada', de: 'Erhalten', ar: 'قائم ومحفوظ', zh: '保存完好' },
    ruin: { es: 'Vestigio arqueológico', en: 'Archaeological site', fr: 'Site archéologique', pt: 'Sítio arqueológico', de: 'Archäologische Stätte', ar: 'موقع أثري', zh: '考古遗址' },
    lost: { es: 'Obra desaparecida', en: 'Lost monument', fr: 'Monument disparu', pt: 'Monumento desaparecido', de: 'Verschwundenes Bauwerk', ar: 'معلم مفقود تاريخيًا', zh: '历史遗迹（已毁）' },
    reconstructed: { es: 'Reconstruida', en: 'Reconstructed', fr: 'Reconstruite', pt: 'Reconstruída', de: 'Rekonstruiert', ar: 'مُعاد بناؤه', zh: '原址重建' },
  };
  return map[state][lang];
}

/**
 * Compact overlay badges for portfolio cards (at most 2 refined badges to keep photography clean).
 */
export const CardDistinctionBadges: React.FC<{ work: ArchiveWork; lang: Language }> = ({ work, lang }) => {
  const pills: React.ReactNode[] = [];

  if (work.wonderKind === 'modern' || work.wonderKind === 'both') {
    pills.push(
      <span
        key="wonder-modern"
        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-semibold tracking-wide backdrop-blur-md border"
        style={{
          background: 'rgba(18, 15, 8, 0.82)',
          borderColor: 'rgba(212, 175, 55, 0.62)',
          color: '#E8CC6E',
        }}
      >
        <ModernWonderIcon className="w-2.5 h-2.5" />
        <span>
          {work.wonderKind === 'both'
            ? L(lang, { es: 'Maravilla · Antigua + Honoraria', en: 'Wonder · Ancient + Honorary', fr: 'Merveille · Antique + Honoraire', pt: 'Maravilha · Antiga + Honorária', de: 'Weltwunder · Antik + Ehren', ar: 'أعجوبة · قديمة وشرفية', zh: '古代与荣誉奇迹' })
            : L(lang, { es: 'Maravilla Moderna', en: 'Modern Wonder', fr: 'Merveille Moderne', pt: 'Maravilha Moderna', de: 'Neues Weltwunder', ar: 'أعجوبة عالمية حديثة', zh: '新世界七大奇迹' })}
        </span>
      </span>,
    );
  } else if (work.wonderKind === 'ancient') {
    pills.push(
      <span
        key="wonder-ancient"
        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-semibold tracking-wide backdrop-blur-md border border-dashed"
        style={{
          background: 'rgba(16, 14, 24, 0.84)',
          borderColor: 'rgba(196, 181, 253, 0.65)',
          color: '#DDD6FE',
        }}
      >
        <AncientWonderIcon className="w-2.5 h-2.5" />
        <span>{L(lang, { es: 'Maravilla Antigua', en: 'Ancient Wonder', fr: 'Merveille Antique', pt: 'Maravilha Antiga', de: 'Antikes Weltwunder', ar: 'أعجوبة قديمة', zh: '古代世界奇迹' })}</span>
      </span>,
    );
  }

  if (work.unescoYear && pills.length < 2) {
    pills.push(
      <span
        key="unesco"
        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-mono font-medium bg-black/75 border border-white/25 text-zinc-100 backdrop-blur-md"
      >
        <UnescoIcon className="w-2.5 h-2.5 text-zinc-200" />
        <span>UNESCO {work.unescoYear}</span>
      </span>,
    );
  } else if (work.pritzkerYear && pills.length < 2) {
    pills.push(
      <span
        key="pritzker"
        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-mono font-medium bg-black/75 border border-white/25 text-zinc-100 backdrop-blur-md"
      >
        <PritzkerIcon className="w-2.5 h-2.5 text-zinc-200" />
        <span>Pritzker {work.pritzkerYear}</span>
      </span>,
    );
  }

  if (pills.length === 0) return null;
  return <div className="flex flex-wrap items-center gap-1.5">{pills}</div>;
};

/**
 * Full "Global Distinctions & Recognition" editorial block for Monograph Drawers.
 */
export const DistinctionPanel: React.FC<{ work: ArchiveWork; lang: Language; dark: boolean }> = ({
  work,
  lang,
  dark,
}) => {
  const hasAny =
    Boolean(work.wonderKind) ||
    Boolean(work.unescoYear) ||
    Boolean(work.pritzkerYear) ||
    Boolean(work.docomomo) ||
    Boolean(work.majorAward) ||
    (work.conservationState && work.conservationState !== 'standing');

  if (!hasAny) return null;

  return (
    <div
      className={`rounded-2xl border p-4 space-y-2.5 ${
        dark ? 'bg-white/[0.025] border-white/10' : 'bg-black/[0.02] border-black/10'
      }`}
    >
      <div className="text-[10px] font-mono uppercase tracking-[0.14em] opacity-55">
        {L(lang, {
          es: 'Distinciones y Reconocimiento Mundial',
          en: 'Global Distinctions & Recognition',
          fr: 'Distinctions et Reconnaissance Internationale',
          pt: 'Distinções e Reconhecimento Mundial',
          de: 'Internationale Auszeichnungen & Welterbe',
          ar: 'الأوسمة والتصنيفات العالمية',
          zh: '国际建筑荣誉与世界遗产认证',
        })}
      </div>

      <div className="flex flex-wrap gap-2">
        {(work.wonderKind === 'modern' || work.wonderKind === 'both') && (
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[11px] font-medium"
            style={{
              background: dark ? 'rgba(212, 175, 55, 0.12)' : 'rgba(180, 142, 32, 0.10)',
              borderColor: dark ? 'rgba(212, 175, 55, 0.45)' : 'rgba(161, 122, 20, 0.4)',
              color: dark ? '#E8CC6E' : '#85600B',
            }}
          >
            <ModernWonderIcon className="w-3.5 h-3.5 shrink-0" />
            <span>
              {work.wonderKind === 'both'
                ? lang === 'es'
                  ? 'Maravilla del Mundo Antiguo y Honoraria Moderna'
                  : 'Ancient World Wonder & Honorary Modern Wonder'
                : lang === 'es'
                  ? 'Maravilla del Mundo Moderno'
                  : 'New Wonder of the World'}
            </span>
          </div>
        )}

        {work.wonderKind === 'ancient' && (
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-dashed text-[11px] font-medium"
            style={{
              background: dark ? 'rgba(196, 181, 253, 0.10)' : 'rgba(109, 40, 217, 0.07)',
              borderColor: dark ? 'rgba(196, 181, 253, 0.50)' : 'rgba(109, 40, 217, 0.38)',
              color: dark ? '#DDD6FE' : '#5B21B6',
            }}
          >
            <AncientWonderIcon className="w-3.5 h-3.5 shrink-0" />
            <span>
              {lang === 'es' ? 'Maravilla del Mundo Antiguo' : 'Seven Wonders of the Ancient World'}
            </span>
          </div>
        )}

        {work.unescoYear && (
          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[11px] font-medium ${
              dark
                ? 'bg-white/[0.06] border-white/18 text-zinc-100'
                : 'bg-black/[0.05] border-black/18 text-zinc-900'
            }`}
          >
            <UnescoIcon className="w-3.5 h-3.5 shrink-0 opacity-85" />
            <span>
              {L(lang, {
                es: `Patrimonio Mundial UNESCO (${work.unescoYear})`,
                en: `UNESCO World Heritage (${work.unescoYear})`,
                fr: `Patrimoine Mondial UNESCO (${work.unescoYear})`,
                pt: `Património Mundial UNESCO (${work.unescoYear})`,
                de: `UNESCO-Welterbe (${work.unescoYear})`,
                ar: `التراث العالمي لليونسكو (${work.unescoYear})`,
                zh: `联合国教科文组织世界遗产 (${work.unescoYear})`,
              })}
            </span>
          </div>
        )}

        {work.pritzkerYear && (
          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[11px] font-medium ${
              dark
                ? 'bg-white/[0.06] border-white/18 text-zinc-100'
                : 'bg-black/[0.05] border-black/18 text-zinc-900'
            }`}
          >
            <PritzkerIcon className="w-3.5 h-3.5 shrink-0 opacity-85" />
            <span>
              {L(lang, {
                es: `Premio Pritzker (${work.pritzkerYear})`,
                en: `Pritzker Prize Laureate (${work.pritzkerYear})`,
                fr: `Prix Pritzker (${work.pritzkerYear})`,
                pt: `Prémio Pritzker (${work.pritzkerYear})`,
                de: `Pritzker-Architekturpreis (${work.pritzkerYear})`,
                ar: `جائزة بريتزكر للعمارة (${work.pritzkerYear})`,
                zh: `普利兹克建筑奖 (${work.pritzkerYear})`,
              })}
            </span>
          </div>
        )}

        {work.docomomo && (
          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[11px] font-medium ${
              dark
                ? 'bg-white/[0.04] border-white/14 text-zinc-200'
                : 'bg-black/[0.03] border-black/14 text-zinc-800'
            }`}
          >
            <DocomomoIcon className="w-3.5 h-3.5 shrink-0 opacity-75" />
            <span>DOCOMOMO International</span>
          </div>
        )}

        {work.majorAward && (
          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[11px] font-medium ${
              dark
                ? 'bg-white/[0.04] border-white/14 text-zinc-200'
                : 'bg-black/[0.03] border-black/14 text-zinc-800'
            }`}
          >
            <span>{t(work.majorAward, lang)}</span>
          </div>
        )}

        {work.conservationState && work.conservationState !== 'standing' && (
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-dashed text-[11px] font-mono ${
              dark
                ? 'bg-white/[0.02] border-white/20 text-zinc-300'
                : 'bg-black/[0.02] border-black/20 text-zinc-700'
            }`}
          >
            <span>{conservationLabel(work.conservationState, lang)}</span>
          </div>
        )}
      </div>
    </div>
  );
};
