import { useState } from 'react';
import { GAME_ART } from '../game/assets';
import type { LevelArtKey } from '../game/types';

interface ArtImageProps {
  artKey: LevelArtKey;
  className?: string;
  imgClassName?: string;
  altOverride?: string;
}

export function ArtImage({
  artKey,
  className = '',
  imgClassName = 'h-full w-full object-cover',
  altOverride,
}: ArtImageProps) {
  const [failed, setFailed] = useState(false);
  const asset = GAME_ART[artKey];

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-[#e2f3ef] via-[#faf6ee] to-[#fbf1dc] text-[#0d7a67] ${className}`}
        role="img"
        aria-label={altOverride ?? asset.alt}
      >
        <svg viewBox="0 0 64 64" className="h-12 w-12 opacity-70" fill="none">
          <path
            d="M32 6l6.8 13.8L54 22l-11 10.7L45.6 48 32 40.8 18.4 48 21 32.7 10 22l15.2-2.2L32 6z"
            fill="#C98216"
            opacity="0.35"
          />
          <path
            d="M32 10l5.6 11.4L50 23.2l-9 8.8 2.1 12.4L32 38.5l-11.1 5.9L23 32l-9-8.8 12.4-1.8L32 10z"
            stroke="#0D7A67"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden ${className}`}>
      <img
        src={asset.src}
        alt={altOverride ?? asset.alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={imgClassName}
      />
    </div>
  );
}
