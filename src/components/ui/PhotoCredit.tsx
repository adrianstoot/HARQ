import React from 'react';
import photographs from '@/data/architecturePhotos.json';

const index: Record<string, { image: string; source: string; author: string; license: string }> = photographs;

export function PhotoCredit({ workId, src }: { workId: string; src: string }) {
  const photo = index[workId];
  if (!photo || photo.image !== src) return null;
  return (
    <span className="photo-credit">
      <span>{photo.author || 'Wikimedia Commons'}</span> ·{' '}
      <span>{photo.license}</span> · WebP
    </span>
  );
}
