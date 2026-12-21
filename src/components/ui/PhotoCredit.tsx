import React from 'react';
import photographs from '@/data/architecturePhotos.json';

const index: Record<string, { image: string; source: string; author: string; license: string }> = photographs;

export function PhotoCredit({ workId, src }: { workId: string; src: string }) {
  const photo = index[workId];
  if (!photo || photo.image !== src) return null;
  const match = photo.license.match(/^CC (BY(?:-SA)?)(?: (\d\.\d))?/i);
  const licenseUrl = match
    ? `https://creativecommons.org/licenses/${match[1].toLowerCase()}/${match[2] || '4.0'}/${/ de$/i.test(photo.license) ? 'de/' : ''}`
    : photo.license === 'CC0' ? 'https://creativecommons.org/publicdomain/zero/1.0/' : 'https://creativecommons.org/publicdomain/mark/1.0/';
  return <span className="photo-credit">
    <a href={photo.source} target="_blank" rel="noreferrer">{photo.author || 'Wikimedia'}</a> ·{' '}
    <a href={licenseUrl} target="_blank" rel="noreferrer">{photo.license}</a> · WebP
  </span>;
}
