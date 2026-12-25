import React, { useState } from 'react';
import { Crown, Sparkles, X, Award } from 'lucide-react';
import { ambientAudio } from '@/utils/ambientAudio';
import './goldenPack.css';

export interface GoldenPackReveal {
  id: string;
  name: string;
  eraLabel: string;
  lifespan: string;
  portrait: string;
  workTitle?: string;
}

interface GoldenPackOpenerProps {
  es: boolean;
  card: GoldenPackReveal;
  onCollect: () => void;
  onClose: () => void;
}

/**
 * Interactive 3D Metallic Foil Booster Pack Opening Experience.
 * Tilt follows cursor; clicking tears the foil seal with golden burst VFX
 * and unveils a holographic "99 MASTER" Architect card flying to the album.
 */
export const GoldenPackOpener: React.FC<GoldenPackOpenerProps> = ({
  es,
  card,
  onCollect,
  onClose,
}) => {
  const [stage, setStage] = useState<'sealed' | 'ripping' | 'revealed'>('sealed');
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ rx: -ny * 18, ry: nx * 20 });
  };

  const openPack = () => {
    if (stage !== 'sealed') return;
    setStage('ripping');
    ambientAudio.playSfx('confirm');
    window.setTimeout(() => setStage('revealed'), 680);
  };

  return (
    <div className="hq-pack-scrim" role="dialog" aria-modal="true" data-golden-pack-modal onClick={onClose}>
      <div className="hq-pack-stage" onClick={(e) => e.stopPropagation()} onPointerMove={handleMove} onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}>
        <button type="button" className="hq-pack-close" onClick={onClose} aria-label={es ? 'Cerrar' : 'Close'}>
          <X size={14} />
        </button>

        {stage !== 'revealed' ? (
          <button
            type="button"
            className={`hq-foil-pack ${stage === 'ripping' ? 'is-ripping' : ''}`}
            data-open-foil-pack
            onClick={openPack}
            style={{ transform: `perspective(950px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)` }}
          >
            <div className="hq-foil-shine" aria-hidden="true" />
            <div className="hq-foil-top-tear" aria-hidden="true" />
            <span className="hq-foil-badge">HARQ · {es ? 'MAESTROS' : 'MASTERS'}</span>
            <div className="hq-foil-emblem">
              <Crown size={44} strokeWidth={1.4} />
            </div>
            <strong className="hq-foil-title">GOLDEN<br />ARCHITECTS</strong>
            <small className="hq-foil-cta">
              <Sparkles size={12} /> {es ? 'PULSA PARA ABRIR EL SOBRE' : 'CLICK TO OPEN PACK'}
            </small>
          </button>
        ) : (
          <div className="hq-pack-reveal" data-golden-pack-revealed>
            <div className="hq-pack-burst" aria-hidden="true" />
            <div className="hq-pack-kicker">
              ✦ {es ? 'NUEVO MAESTRO DORADO ADQUIRIDO' : 'NEW GOLDEN MASTER ACQUIRED'}
            </div>
            <div
              className="hq-master-card"
              style={{ transform: `perspective(950px) rotateX(${tilt.rx * 0.7}deg) rotateY(${tilt.ry * 0.7}deg)` }}
            >
              <div className="hq-master-holo" aria-hidden="true" />
              <div className="hq-master-top">
                <span>99 <small>MASTER</small></span>
                <Crown size={18} />
              </div>
              <div className="hq-master-photo">
                <img src={card.portrait} alt={card.name} />
              </div>
              <div className="hq-master-body">
                <span className="hq-master-sub">{es ? 'CARTA DORADA' : 'GOLDEN CARD'} · {card.eraLabel}</span>
                <strong>{card.name}</strong>
                <small>{card.lifespan}</small>
                {card.workTitle && <p>{card.workTitle}</p>}
              </div>
            </div>

            <button
              type="button"
              className="hq-pack-collect"
              onClick={() => { onCollect(); onClose(); }}
            >
              <Award size={14} /> {es ? 'Guardar en el álbum' : 'Collect & Slot into Album'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
