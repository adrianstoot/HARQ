import React, { useCallback, useRef } from 'react';

interface TasteSpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

/**
 * HARQ Taste Spotlight Card (adapted from Aceternity/21st concepts):
 * Warm-obsidian frosted surface with concentric border radius and a subtle
 * cursor-tracking champagne-gold specular sheen (no neon AI gradients).
 */
export const TasteSpotlightCard: React.FC<TasteSpotlightCardProps> = ({
  children,
  className = '',
  onPointerMove,
  ...rest
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handleMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const el = cardRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--spot-x', `${Math.round(e.clientX - rect.left)}px`);
        el.style.setProperty('--spot-y', `${Math.round(e.clientY - rect.top)}px`);
      }
      onPointerMove?.(e);
    },
    [onPointerMove],
  );

  return (
    <div
      ref={cardRef}
      className={`harq-taste-spotlight ${className}`}
      onPointerMove={handleMove}
      {...rest}
    >
      {children}
    </div>
  );
};
