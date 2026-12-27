import React from 'react';
import { ArrowLeft, Compass, Globe2 } from 'lucide-react';
import type { AppSettings } from '@/types/harq';

interface NotFoundScreenProps {
  path: string;
  settings: AppSettings;
  onGlobe: () => void;
  onCatalog: () => void;
}

export const NotFoundScreen: React.FC<NotFoundScreenProps> = ({ path, settings, onGlobe, onCatalog }) => {
  const es = settings.lang === 'es';
  return (
    <main
      data-harq-notfound
      style={{
        height: '100%',
        width: '100%',
        display: 'grid',
        placeItems: 'center',
        padding: '28px',
        background:
          'radial-gradient(ellipse 65% 50% at 50% 45%, rgba(228,197,135,0.08), transparent 68%), #090a0c',
        color: '#eae3d2',
      }}
    >
      <div
        style={{
          maxWidth: '480px',
          width: '100%',
          padding: '32px',
          borderRadius: '20px',
          border: '1px solid rgba(228,197,135,0.34)',
          background: 'rgba(13,16,22,0.88)',
          backdropFilter: 'blur(18px)',
          boxShadow: '0 24px 64px rgba(0,0,0,0.55)',
        }}
      >
        <p
          style={{
            margin: '0 0 8px',
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: '11px',
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color: '#e4c587',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <Compass size={14} /> 404 · {es ? 'RUTA NO ENCONTRADA' : 'ROUTE NOT FOUND'}
        </p>
        <h1
          style={{
            margin: '0 0 12px',
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontSize: '34px',
            fontWeight: 500,
            lineHeight: 1.08,
            color: '#fffbf2',
          }}
        >
          {es ? 'Esta coordenada no existe en HARQ' : 'This coordinate does not exist in HARQ'}
        </h1>
        <p style={{ margin: '0 0 22px', fontSize: '13.5px', lineHeight: 1.55, color: 'rgba(234,227,210,0.74)' }}>
          {es ? 'Ruta solicitada:' : 'Requested route:'}{' '}
          <code
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: '12px',
              padding: '2px 7px',
              borderRadius: '6px',
              background: 'rgba(255,255,255,0.06)',
              color: '#f5d996',
            }}
          >
            #/{path}
          </code>
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <button
            type="button"
            onClick={onGlobe}
            style={{
              minHeight: '44px',
              padding: '0 20px',
              borderRadius: '9999px',
              border: '1px solid rgba(228,197,135,0.78)',
              background: 'rgba(228,197,135,0.18)',
              color: '#fff6de',
              fontSize: '12.5px',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
            }}
          >
            <Globe2 size={15} /> {es ? 'Ir al Globo 360°' : 'Open 360° Globe'}
          </button>
          <button
            type="button"
            onClick={onCatalog}
            style={{
              minHeight: '44px',
              padding: '0 20px',
              borderRadius: '9999px',
              border: '1px solid rgba(255,255,255,0.2)',
              background: 'rgba(255,255,255,0.05)',
              color: '#eae3d2',
              fontSize: '12.5px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
            }}
          >
            <ArrowLeft size={15} /> {es ? 'Explorar Obras' : 'Browse Works'}
          </button>
        </div>
      </div>
    </main>
  );
};
