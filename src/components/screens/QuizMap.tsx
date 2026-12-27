import React, { useEffect, useState } from 'react';
import { loadWorldCountriesPick } from '@/utils/countriesPickCache';
import type { Point } from './quizChallenges';

let outlines: string | undefined;
function path(points: number[][]) {
  return points.map(([x, y], i) => (i && Math.abs(points[i - 1][0] - x) < 180 ? 'L' : 'M')
    + (180 + x).toFixed(2) + ',' + (90 - y).toFixed(2)).join('');
}

export const QuizMap: React.FC<{ points: Point[] }> = ({ points }) => {
  const [land, setLand] = useState(outlines);
  useEffect(() => {
    let active = true;
    if (!outlines) void loadWorldCountriesPick().then((data) => {
      if (!data || !active) return;
      outlines = data.features.map(({geometry}) => {
        if (geometry.type === 'Polygon') return path(geometry.coordinates[0]);
        if (geometry.type === 'MultiPolygon') return geometry.coordinates.map((poly) => path(poly[0])).join('');
        return '';
      }).join('');
      setLand(outlines);
    });
    return () => {active = false;};
  }, []);
  const track = points.length > 4;
  return (
    <svg viewBox="-4 -2 368 182" aria-hidden="true" className="q51-map">
      <path d={land} fill="#4a554c" stroke="#938e78" strokeWidth="0.22" />
      {Array.from({ length: 11 }, (_, i) => <path key={i} d={'M' + (i + 1) * 30 + ',0v180 M0,' + i * 30 + 'h360'}
        stroke="#f1ddb0" opacity=".16" strokeWidth=".2" />)}
      {track && <path d={path(points)} fill="none" stroke="#f6ca7d" strokeWidth="1.2" />}
      {(track ? [points[0], points[points.length - 1]] : points).map(([x, y], i) => (
        <g transform={'translate(' + (180 + x) + ' ' + (90 - y) + ')'} key={i}>
          <circle r="5" fill="#ffc16b" opacity=".25" />
          <circle r="2" fill="#ffdb8d" stroke="#16120b" strokeWidth=".7" />
        </g>
      ))}
    </svg>
  );
};
