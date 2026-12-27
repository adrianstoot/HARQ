import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';
import miesRaw from '@/data/mies121.json';

interface MiesEntry {
  id: string;
  es: string;
  en: string;
  etapa: string;
  proyecto: string;
  obra: string;
  ciudad: string;
  pais: string;
  estado: string;
  tipologia: string;
  cliente: string;
  materiales: string;
  nota: string;
}

const DATA = miesRaw as { total: number; alcance: string; obras: MiesEntry[] };
const ETAPAS = ['Todas', ...Array.from(new Set(DATA.obras.map((o) => o.etapa)))];

export const MiesCompleteArchive: React.FC<{ es: boolean }> = ({ es }) => {
  const [open, setOpen] = useState(true);
  const [etapa, setEtapa] = useState('Todas');
  const [q, setQ] = useState('');
  const [limit, setLimit] = useState(50);

  const filtered = useMemo(() => {
    const norm = q.trim().toLowerCase();
    return DATA.obras.filter((o) => {
      if (etapa !== 'Todas' && o.etapa !== etapa) return false;
      if (!norm) return true;
      return `${o.es} ${o.en} ${o.ciudad} ${o.pais} ${o.tipologia} ${o.etapa}`.toLowerCase().includes(norm);
    });
  }, [etapa, q]);

  return (
    <section
      data-mies-121-archive
      style={{
        marginTop: 22,
        padding: '16px 18px',
        background: 'linear-gradient(155deg, rgba(11,17,28,0.88), rgba(7,10,16,0.92))',
        border: '1px solid rgba(228,197,135,0.28)',
        clipPath: 'polygon(14px 0, calc(100% - 14px) 0, 100% 14px, 100% calc(100% - 14px), calc(100% - 14px) 100%, 14px 100%, 0 calc(100% - 14px), 0 14px)',
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div>
          <div style={{ fontFamily: 'var(--at-mono)', fontSize: 10, letterSpacing: '0.18em', color: '#e4c587', textTransform: 'uppercase' }}>
            {es ? 'CRONOLOGÍA COMPLETA DOCUMENTADA' : 'COMPLETE DOCUMENTED CHRONOLOGY'}
          </div>
          <h3 style={{ margin: '2px 0 0', fontSize: 18, color: '#f6f2ea', fontWeight: 500 }}>
            {es
              ? `Mies van der Rohe — ${DATA.total} obras catalogadas`
              : `Mies van der Rohe — ${DATA.total} cataloged works`}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 14px',
            background: 'rgba(228,197,135,0.12)',
            border: '1px solid rgba(228,197,135,0.42)',
            color: '#f2dfb3',
            fontFamily: 'var(--at-mono)',
            fontSize: 10,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            cursor: 'pointer',
          }}
        >
          {open ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          {open ? (es ? 'Ocultar lista' : 'Hide list') : (es ? `Desplegar (${DATA.total})` : `Expand (${DATA.total})`)}
        </button>
      </div>

      {open && (
        <div style={{ marginTop: 14 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 12 }}>
            <label style={{ position: 'relative', flex: '1 1 220px', maxWidth: 320 }}>
              <Search size={12} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'rgba(228,197,135,0.7)' }} />
              <input
                type="search"
                value={q}
                onChange={(e) => { setQ(e.target.value); setLimit(50); }}
                placeholder={es ? 'Filtrar entre las 121 obras…' : 'Filter across all 121 works…'}
                style={{
                  width: '100%',
                  padding: '6px 10px 6px 28px',
                  background: 'rgba(6,10,17,0.85)',
                  border: '1px solid rgba(145,198,242,0.28)',
                  color: '#f1f5f9',
                  fontSize: 12,
                  outline: 'none',
                }}
              />
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
              {ETAPAS.map((et) => (
                <button
                  key={et}
                  type="button"
                  onClick={() => { setEtapa(et); setLimit(50); }}
                  style={{
                    padding: '4px 10px',
                    background: etapa === et ? 'rgba(228,197,135,0.22)' : 'rgba(255,255,255,0.04)',
                    border: `1px solid ${etapa === et ? '#e4c587' : 'rgba(145,198,242,0.2)'}`,
                    color: etapa === et ? '#fff2d0' : 'rgba(226,232,240,0.78)',
                    fontFamily: 'var(--at-mono)',
                    fontSize: 10,
                    cursor: 'pointer',
                  }}
                >
                  {et === 'Todas' ? (es ? `Todas (${DATA.total})` : `All (${DATA.total})`) : et}
                </button>
              ))}
            </div>
          </div>

          <div style={{ fontSize: 11, color: 'rgba(148,163,184,0.85)', marginBottom: 8, fontFamily: 'var(--at-mono)' }}>
            {es ? `Mostrando ${filtered.length} de ${DATA.total} entradas (fuentes: Krohn / MoMA Johnson, sin duplicar las 9 fichas principales del catálogo global).` : `Showing ${filtered.length} of ${DATA.total} entries (Krohn / MoMA Johnson sources; global catalog remains untouched).`}
          </div>

          <div
            style={{
              maxHeight: 340,
              overflowY: 'auto',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: 8,
              paddingRight: 4,
            }}
          >
            {filtered.slice(0, limit).map((o) => (
              <article
                key={o.id}
                style={{
                  padding: '9px 11px',
                  background: 'rgba(6,11,19,0.72)',
                  border: '1px solid rgba(145,198,242,0.16)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 3,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, fontSize: 10, fontFamily: 'var(--at-mono)', color: '#e4c587' }}>
                  <span>{o.obra || o.proyecto || 's/f'}</span>
                  <span style={{ color: 'rgba(148,198,240,0.78)' }}>{o.etapa}</span>
                </div>
                <strong style={{ fontSize: 12.5, color: '#f5f2eb', fontWeight: 500 }}>{es ? o.es : o.en}</strong>
                <span style={{ fontSize: 11, color: 'rgba(203,213,225,0.78)' }}>
                  {[o.ciudad, o.pais].filter(Boolean).join(', ')} · {o.estado}
                </span>
                {o.nota && <p style={{ margin: '2px 0 0', fontSize: 11, color: 'rgba(148,163,184,0.86)', lineHeight: 1.35 }}>{o.nota}</p>}
              </article>
            ))}
          </div>
          {filtered.length > limit && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 10 }}>
              <button
                type="button"
                onClick={() => setLimit((n) => n + 50)}
                style={{
                  minHeight: 40,
                  padding: '0 20px',
                  borderRadius: 9999,
                  border: '1px solid rgba(228,197,135,0.48)',
                  background: 'rgba(228,197,135,0.12)',
                  color: '#fff2d0',
                  fontFamily: 'var(--at-mono)',
                  fontSize: 10.5,
                  letterSpacing: '0.12em',
                  cursor: 'pointer',
                }}
              >
                {es
                  ? `Mostrar más (${filtered.length - limit} restantes)`
                  : `Show more (${filtered.length - limit} remaining)`}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
