import React, { useEffect, useState } from 'react';
import './skyDrop.css';

interface SkyDropTransitionProps {
  title: string;
  coords?: string;
  onDone: () => void;
}

const ALT_STEPS = ['12 400 m · ÓRBITA', '1 850 m · APROXIMACIÓN', '180 m · CUBIERTA', '1,7 m · CALLE'];

export const SkyDropTransition: React.FC<SkyDropTransitionProps> = ({ title, coords, onDone }) => {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    const t1 = window.setTimeout(() => setStepIdx(1), 240);
    const t2 = window.setTimeout(() => setStepIdx(2), 540);
    const t3 = window.setTimeout(() => setStepIdx(3), 820);
    const done = window.setTimeout(onDone, 1180);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(done);
    };
  }, [onDone]);

  return (
    <div className="hq-skydrop" role="presentation" aria-hidden="true">
      <div className="hq-skydrop-rings" />
      <div className="hq-skydrop-flash" />
      <div className="hq-skydrop-crosshair">
        <span className="hq-skydrop-kicker">{coords ?? 'WGS-84 · DESCENSO AÉREO'}</span>
        <strong className="hq-skydrop-title">{title}</strong>
        <span className="hq-skydrop-alt">{ALT_STEPS[stepIdx]}</span>
      </div>
    </div>
  );
};
