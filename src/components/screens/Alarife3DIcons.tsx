import React from 'react';
import type { ConstructiveLayer } from '@/data/alarifeBimData';

/* ============================================================================
 * HARQ · ALARIFE · TWINMOTION-STYLE 3D ISOMETRIC ARCHITECTURAL ELEMENT ICONS
 * Crisp shaded 3D isometric cutaway miniatures for walls (multi-layer CTE),
 * doors, windows, columns, beams, floor slabs, roofs, and spatial zones.
 * ============================================================================ */

export const IsoWall3D: React.FC<{ layers: ConstructiveLayer[]; size?: number }> = ({ layers, size = 48 }) => {
  const total = layers.reduce((s, l) => s + l.thicknessMm, 0) || 1;
  // Render a 3D isometric cutaway wall block with visible stacked multi-layer section on the right face!
  let acc = 0;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      {/* Ground drop shadow */}
      <polygon points="8,48 40,58 58,48 26,38" fill="rgba(15,23,42,0.12)" />
      {/* Left main exterior wall face */}
      <polygon points="10,20 38,30 38,52 10,42" fill={layers[0]?.color ?? '#e2ddd2'} stroke="#334155" strokeWidth="1" />
      {/* Top horizontal composite layers */}
      {layers.map((ly, i) => {
        const f0 = acc / total;
        acc += ly.thicknessMm;
        const f1 = acc / total;
        const dx0 = f0 * 16;
        const dy0 = -f0 * 8;
        const dx1 = f1 * 16;
        const dy1 = -f1 * 8;
        return (
          <g key={i}>
            <polygon
              points={`${10 + dx0},${20 + dy0} ${38 + dx0},${30 + dy0} ${38 + dx1},${30 + dy1} ${10 + dx1},${20 + dy1}`}
              fill={ly.color}
              stroke="rgba(15,23,42,0.35)"
              strokeWidth="0.7"
            />
            {/* Right vertical cutaway face exposing each constructive layer! */}
            <polygon
              points={`${38 + dx0},${30 + dy0} ${38 + dx1},${30 + dy1} ${38 + dx1},${52 + dy1} ${38 + dx0},${52 + dy0}`}
              fill={ly.color}
              filter="brightness(0.88)"
              stroke="rgba(15,23,42,0.45)"
              strokeWidth="0.7"
            />
          </g>
        );
      })}
      {/* Crisp highlight rim */}
      <polyline points="10,20 38,30 54,22" stroke="rgba(255,255,255,0.75)" strokeWidth="1.2" fill="none" />
    </svg>
  );
};

export const IsoSlab3D: React.FC<{ layers: ConstructiveLayer[]; isRoof?: boolean; size?: number }> = ({
  layers, isRoof = false, size = 48,
}) => {
  const total = layers.reduce((s, l) => s + l.thicknessMm, 0) || 1;
  let acc = 0;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <polygon points="6,44 32,56 58,44 32,32" fill="rgba(15,23,42,0.12)" />
      {/* Top surface */}
      <polygon
        points="8,24 32,12 56,24 32,36"
        fill={isRoof ? '#dbeafe' : (layers[0]?.color ?? '#e5e0d5')}
        stroke="#334155"
        strokeWidth="1"
      />
      {/* Stacked layered thickness edges */}
      {layers.map((ly, i) => {
        const y0 = (acc / total) * 18;
        acc += ly.thicknessMm;
        const y1 = (acc / total) * 18;
        return (
          <g key={i}>
            <polygon
              points={`8,${24 + y0} 32,${36 + y0} 32,${36 + y1} 8,${24 + y1}`}
              fill={ly.color}
              stroke="rgba(15,23,42,0.3)"
              strokeWidth="0.6"
            />
            <polygon
              points={`32,${36 + y0} 56,${24 + y0} 56,${24 + y1} 32,${36 + y1}`}
              fill={ly.color}
              filter="brightness(0.85)"
              stroke="rgba(15,23,42,0.35)"
              strokeWidth="0.6"
            />
          </g>
        );
      })}
      <polyline points="8,24 32,36 56,24" stroke="rgba(255,255,255,0.7)" strokeWidth="1" />
    </svg>
  );
};

export const IsoColumn3D: React.FC<{ steel?: boolean; size?: number }> = ({ steel = false, size = 46 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <ellipse cx="32" cy="54" rx="16" ry="6" fill="rgba(15,23,42,0.14)" />
    {/* Base plate */}
    <polygon points="18,48 32,55 46,48 32,41" fill="#64748b" stroke="#334155" strokeWidth="1" />
    {/* Column shaft */}
    <polygon points="23,14 32,19 32,51 23,46" fill={steel ? '#38bdf8' : '#cbd5e1'} stroke="#1e293b" strokeWidth="1" />
    <polygon points="32,19 41,14 41,46 32,51" fill={steel ? '#0284c7' : '#94a3b8'} stroke="#1e293b" strokeWidth="1" />
    <polygon points="23,14 32,9 41,14 32,19" fill={steel ? '#7dd3fc' : '#f1f5f9'} stroke="#1e293b" strokeWidth="1" />
    {/* Rebar dots if concrete */}
    {!steel && (
      <>
        <circle cx="29" cy="14" r="1.4" fill="#c48f2d" />
        <circle cx="35" cy="14" r="1.4" fill="#c48f2d" />
        <circle cx="32" cy="12" r="1.4" fill="#c48f2d" />
        <circle cx="32" cy="16" r="1.4" fill="#c48f2d" />
      </>
    )}
  </svg>
);

export const IsoBeam3D: React.FC<{ steel?: boolean; size?: number }> = ({ steel = false, size = 46 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <polygon points="8,46 46,56 58,49 20,39" fill="rgba(15,23,42,0.12)" />
    <polygon points="8,24 46,36 46,48 8,36" fill={steel ? '#38bdf8' : '#cbd5e1'} stroke="#1e293b" strokeWidth="1" />
    <polygon points="8,24 18,19 56,31 46,36" fill={steel ? '#bae6fd' : '#f1f5f9'} stroke="#1e293b" strokeWidth="1" />
    <polygon points="46,36 56,31 56,43 46,48" fill={steel ? '#0369a1' : '#94a3b8'} stroke="#1e293b" strokeWidth="1" />
  </svg>
);

export const IsoDoor3D: React.FC<{ isAccess?: boolean; size?: number }> = ({ isAccess = false, size = 46 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <ellipse cx="34" cy="54" rx="18" ry="6" fill="rgba(15,23,42,0.12)" />
    {/* Wall frame */}
    <polygon points="16,14 44,24 44,52 16,42" fill="#e2e8f0" stroke="#334155" strokeWidth="1" />
    {/* Dark opening void */}
    <polygon points="22,19 38,25 38,50 22,44" fill="#1e293b" />
    {/* Open wooden / armored architectural door leaf */}
    <polygon
      points="22,19 36,13 36,39 22,44"
      fill={isAccess ? '#b4743b' : '#d4a373'}
      stroke="#5c3a1e"
      strokeWidth="1.1"
    />
    <circle cx="33" cy="28" r="1.6" fill="#f8fafc" />
    {/* Floor swing arc */}
    <path d="M 38 50 Q 43 44 36 39" stroke="#0284c7" strokeWidth="1.2" strokeDasharray="3 2" fill="none" />
  </svg>
);

export const IsoWindow3D: React.FC<{ size?: number }> = ({ size = 46 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <polygon points="10,20 50,34 50,52 10,38" fill="#e2e8f0" stroke="#334155" strokeWidth="1" />
    {/* Aluminum frame */}
    <polygon points="16,16 48,27 48,47 16,36" fill="#1e293b" stroke="#0f172a" strokeWidth="1.2" />
    {/* Sky-reflective glazing */}
    <polygon points="19,19 45,28 45,44 19,35" fill="#7dd3fc" fillOpacity="0.72" />
    <line x1="32" y1="23.5" x2="32" y2="39.5" stroke="#1e293b" strokeWidth="1.8" />
    {/* Gloss diagonal reflection */}
    <polygon points="22,20 27,22 22,34 19,33" fill="rgba(255,255,255,0.55)" />
  </svg>
);

export const IsoZone3D: React.FC<{ color: string; size?: number }> = ({ color, size = 46 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <polygon points="10,34 32,45 54,34 32,23" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="1.3" />
    <polygon points="10,20 32,31 32,45 10,34" fill={color} fillOpacity="0.32" stroke={color} strokeWidth="1" />
    <polygon points="32,31 54,20 54,34 32,45" fill={color} fillOpacity="0.45" stroke={color} strokeWidth="1" />
    <polygon points="10,20 32,9 54,20 32,31" fill={color} fillOpacity="0.18" stroke={color} strokeWidth="1.2" strokeDasharray="3 2" />
  </svg>
);
