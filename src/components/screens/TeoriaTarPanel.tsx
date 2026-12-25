import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, BookOpen, Tag } from 'lucide-react';
import { WORKS } from '@/data/catalog';
import { TAR_AUTORES, TAR_BLOQUES, TAR_CONCEPTOS } from '@/data/teoriaTar';
import { t } from '@/data/translations';
import type { Language } from '@/types/harq';

interface TeoriaTarPanelProps {
  lang: Language;
  onClose: () => void;
  onOpenAuthor: (codexId: string) => void;
  onOpenWork: (workId: string) => void;
}

export const TeoriaTarPanel: React.FC<TeoriaTarPanelProps> = ({ lang, onClose, onOpenAuthor, onOpenWork }) => {
  const es = lang === 'es';
  const [blockFilter, setBlockFilter] = useState<string>('ALL');
  const [conceptFilter, setConceptFilter] = useState<string>('ALL');
  const [facetFilter, setFacetFilter] = useState<'ALL' | 'teoria' | 'restauracion'>('ALL');

  const workById = useMemo(() => new Map(WORKS.map((w) => [w.id, w])), []);
  const conceptById = useMemo(() => new Map(TAR_CONCEPTOS.map((c) => [c.id, c])), []);

  const autores = useMemo(
    () =>
      TAR_AUTORES.filter((a) => {
        if (blockFilter !== 'ALL' && a.bloqueId !== blockFilter) return false;
        if (conceptFilter !== 'ALL' && !a.conceptos.includes(conceptFilter)) return false;
        if (facetFilter !== 'ALL' && !a.facetas.includes(facetFilter)) return false;
        return true;
      }),
    [blockFilter, conceptFilter, facetFilter],
  );

  return (
    <main
      data-harq-teoria-tar
      style={{
        flex: 1,
        minHeight: 0,
        overflowY: 'auto',
        padding: '82px clamp(20px, 3vw, 44px) 48px',
        background: 'radial-gradient(circle at 80% 0%, rgba(228,197,135,0.08), transparent 45%), #090c12',
        color: '#f4efe3',
      }}
    >
      <header style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, marginBottom: 18 }}>
        <div>
          <span style={{ fontSize: 10, letterSpacing: '0.2em', color: '#e4c587', textTransform: 'uppercase' }}>
            <BookOpen size={11} style={{ display: 'inline', marginRight: 5 }} />
            HARQ · {es ? 'CÓDICE · TEORÍA Y RESTAURACIÓN' : 'CODEX · THEORY & RESTORATION'}
          </span>
          <h1 className="hq-display" style={{ margin: '4px 0', fontSize: 'clamp(28px,3.6vw,42px)' }}>
            {es ? 'Teoría y Pensamiento Arquitectónico' : 'Architectural Theory & Thought'}
          </h1>
          <p style={{ margin: 0, fontSize: 12.5, opacity: 0.72, maxWidth: '64ch' }}>
            {es
              ? `${TAR_AUTORES.length} autores y restauradores · ${TAR_BLOQUES.length} bloques temáticos · ${TAR_CONCEPTOS.length} conceptos-etiqueta enlazados a obras y perfiles del Códice.`
              : `${TAR_AUTORES.length} theorists & restorers · ${TAR_BLOQUES.length} thematic blocks · ${TAR_CONCEPTOS.length} concept tags cross-linked to works and Codex profiles.`}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 14px',
            borderRadius: 9999,
            border: '1px solid rgba(228,197,135,0.5)',
            background: 'rgba(228,197,135,0.12)',
            color: '#f6e2b4',
            fontSize: 12,
            cursor: 'pointer',
          }}
        >
          <ArrowLeft size={14} />
          {es ? 'Volver al Códice' : 'Back to Codex'}
        </button>
      </header>

      {/* Block pills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
        <button
          type="button"
          onClick={() => setBlockFilter('ALL')}
          style={{
            padding: '5px 11px',
            borderRadius: 9999,
            border: blockFilter === 'ALL' ? '1px solid #e4c587' : '1px solid rgba(255,255,255,0.14)',
            background: blockFilter === 'ALL' ? 'rgba(228,197,135,0.18)' : 'rgba(255,255,255,0.04)',
            color: '#fff',
            fontSize: 11,
            cursor: 'pointer',
          }}
        >
          {es ? 'Todos los bloques' : 'All blocks'}
        </button>
        {TAR_BLOQUES.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => setBlockFilter(b.id)}
            style={{
              padding: '5px 11px',
              borderRadius: 9999,
              border: blockFilter === b.id ? '1px solid #e4c587' : '1px solid rgba(255,255,255,0.14)',
              background: blockFilter === b.id ? 'rgba(228,197,135,0.18)' : 'rgba(255,255,255,0.04)',
              color: '#fff',
              fontSize: 11,
              cursor: 'pointer',
            }}
          >
            {b.orden}. {b.titulo}
          </button>
        ))}
        <span style={{ width: 12 }} />
        {(['ALL', 'teoria', 'restauracion'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFacetFilter(f)}
            style={{
              padding: '5px 11px',
              borderRadius: 9999,
              border: facetFilter === f ? '1px solid #60a5fa' : '1px solid rgba(255,255,255,0.14)',
              background: facetFilter === f ? 'rgba(96,165,250,0.18)' : 'rgba(255,255,255,0.04)',
              color: '#dbeafe',
              fontSize: 11,
              cursor: 'pointer',
            }}
          >
            {f === 'ALL' ? (es ? 'Ambas facetas' : 'Both facets') : f === 'teoria' ? (es ? 'Teoría' : 'Theory') : (es ? 'Restauración' : 'Restoration')}
          </button>
        ))}
      </div>

      {/* Transversal concept tags */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 18 }}>
        <button
          type="button"
          onClick={() => setConceptFilter('ALL')}
          style={{
            padding: '4px 10px',
            borderRadius: 9999,
            border: conceptFilter === 'ALL' ? '1px solid #e4c587' : '1px solid rgba(255,255,255,0.12)',
            background: 'transparent',
            color: '#e4c587',
            fontSize: 10.5,
            cursor: 'pointer',
          }}
        >
          <Tag size={10} style={{ display: 'inline', marginRight: 4 }} />
          {es ? 'Todos los conceptos' : 'All concepts'}
        </button>
        {TAR_CONCEPTOS.map((c) => (
          <button
            key={c.id}
            type="button"
            title={c.definicion}
            onClick={() => setConceptFilter(conceptFilter === c.id ? 'ALL' : c.id)}
            style={{
              padding: '4px 10px',
              borderRadius: 9999,
              border: conceptFilter === c.id ? '1px solid #e4c587' : '1px solid rgba(228,197,135,0.28)',
              background: conceptFilter === c.id ? 'rgba(228,197,135,0.2)' : 'rgba(228,197,135,0.05)',
              color: '#f5e2b5',
              fontSize: 10.5,
              cursor: 'pointer',
            }}
          >
            #{c.etiqueta}
          </button>
        ))}
      </div>

      {/* Author grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 12 }}>
        {autores.map((a) => (
          <article
            key={a.id}
            data-tar-author={a.id}
            style={{
              borderRadius: 14,
              border: '1px solid rgba(228,197,135,0.24)',
              background: 'rgba(15, 19, 28, 0.78)',
              padding: 14,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 16, fontFamily: "'Cormorant Garamond', Georgia, serif" }}>{a.nombre}</h2>
                <small style={{ opacity: 0.68, fontSize: 11 }}>{a.anios}</small>
              </div>
              <div style={{ display: 'flex', gap: 4 }}>
                {a.facetas.map((fac) => (
                  <span
                    key={fac}
                    style={{
                      fontSize: 9.5,
                      padding: '2px 7px',
                      borderRadius: 9999,
                      border: fac === 'restauracion' ? '1px solid rgba(96,165,250,0.5)' : '1px solid rgba(228,197,135,0.45)',
                      color: fac === 'restauracion' ? '#93c5fd' : '#f3dfb0',
                      textTransform: 'uppercase',
                    }}
                  >
                    {fac}
                  </span>
                ))}
              </div>
            </div>

            <p style={{ margin: 0, fontSize: 12, lineHeight: 1.5, opacity: 0.88 }}>{a.resumen}</p>
            <div style={{ fontSize: 10.5, opacity: 0.72 }}>
              <strong>{es ? 'Textos:' : 'Texts:'}</strong> {a.textosClave.join(' · ')}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {a.conceptos.map((cid) => (
                <button
                  key={cid}
                  type="button"
                  onClick={() => setConceptFilter(cid)}
                  style={{ fontSize: 10, padding: '2px 8px', borderRadius: 9999, border: '1px solid rgba(255,255,255,0.14)', background: 'rgba(255,255,255,0.04)', color: '#e4c587', cursor: 'pointer' }}
                >
                  #{conceptById.get(cid)?.etiqueta ?? cid}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 'auto', paddingTop: 4 }}>
              {a.codexId && (
                <button
                  type="button"
                  onClick={() => onOpenAuthor(a.codexId!)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '5px 10px', borderRadius: 9999, border: '1px solid #e4c587', background: 'rgba(228,197,135,0.16)', color: '#fff4d6', fontSize: 10.5, cursor: 'pointer' }}
                >
                  {es ? 'Perfil en Códice' : 'Codex profile'} <ArrowUpRight size={11} />
                </button>
              )}
              {a.obrasAnclaIds.map((wid) => {
                const w = workById.get(wid);
                if (!w) return null;
                return (
                  <button
                    key={wid}
                    type="button"
                    onClick={() => onOpenWork(wid)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '5px 10px', borderRadius: 9999, border: '1px solid rgba(255,255,255,0.18)', background: 'rgba(255,255,255,0.05)', color: '#fff', fontSize: 10.5, cursor: 'pointer' }}
                  >
                    {t(w.title, lang)} <ArrowUpRight size={11} />
                  </button>
                );
              })}
            </div>

            {a.nota && <small style={{ fontSize: 10, opacity: 0.6 }}>{a.nota}</small>}
          </article>
        ))}
      </div>
    </main>
  );
};
