import type { LevelEmblemKey } from '../game/types';

export function TitleEmblem() {
  return (
    <svg
      viewBox="0 0 340 92"
      className="w-full max-w-[340px] h-auto"
      role="img"
      aria-label="Lambang Jejak Bintang Islam"
    >
      {/* Decorative Islamic eight-point star crest */}
      <g transform="translate(42, 46)">
        <rect
          x="-24"
          y="-24"
          width="48"
          height="48"
          rx="6"
          transform="rotate(0)"
          fill="#0D7A67"
          stroke="#172A3A"
          strokeWidth="2.5"
        />
        <rect
          x="-24"
          y="-24"
          width="48"
          height="48"
          rx="6"
          transform="rotate(45)"
          fill="#0D7A67"
          stroke="#172A3A"
          strokeWidth="2.5"
        />
        <circle cx="0" cy="0" r="19" fill="#FAF6EE" stroke="#C98216" strokeWidth="2.5" />
        {/* Crescent moon */}
        <path
          d="M6 -11a12 12 0 1 0 9 18 9.5 9.5 0 1 1-9-18z"
          fill="#C98216"
        />
        {/* Star */}
        <path
          d="M7 -9l1.8 3.6 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z"
          fill="#0D7A67"
        />
      </g>
      <text
        x="86"
        y="40"
        fill="#0D7A67"
        fontFamily="Fredoka, system-ui, sans-serif"
        fontWeight="700"
        fontSize="16"
        letterSpacing="0.06em"
      >
        PETUALANGAN 7 LEVEL
      </text>
      <text
        x="84"
        y="70"
        fill="#172A3A"
        fontFamily="Fredoka, system-ui, sans-serif"
        fontWeight="700"
        fontSize="26"
      >
        Jejak Bintang Islam
      </text>
      <line x1="86" y1="80" x2="314" y2="80" stroke="#C98216" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function LevelEmblem({
  emblem,
  color,
  className = 'w-6 h-6',
}: {
  emblem: LevelEmblemKey;
  color: string;
  className?: string;
}) {
  switch (emblem) {
    case 'heart':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 20.5s-7-4.4-8.8-9.1C1.9 7.9 4.4 4.5 7.9 4.5c2 0 3.3 1.1 4.1 2.4.8-1.3 2.1-2.4 4.1-2.4 3.5 0 6 3.4 4.7 6.9-1.8 4.7-8.8 9.1-8.8 9.1z"
            fill={color}
            stroke="#172A3A"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="8.5" cy="9" r="1.4" fill="#FFF" opacity="0.65" />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 2.5l2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 16.4 6.6 19.3l1-6.1-4.4-4.3 6.1-.9L12 2.5z"
            fill={color}
            stroke="#172A3A"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'mosque':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 3v3M5 20v-7a7 7 0 0 1 14 0v7H5z"
            fill={color}
            stroke="#172A3A"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M10 20v-4a2 2 0 1 1 4 0v4" fill="#FAF6EE" stroke="#172A3A" strokeWidth="1.5" />
          <path d="M3 20h18" stroke="#172A3A" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'garden':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 21V11M12 11c-4.5 0-7-2.5-7-6 3.5 0 6 1.8 7 6zm0 0c4.5 0 7-2.5 7-6-3.5 0-6 1.8-7 6z"
            fill={color}
            stroke="#172A3A"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M8 21h8" stroke="#172A3A" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'shield':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 2.8L4.5 5.8v5.9c0 4.6 3.1 8.4 7.5 9.5 4.4-1.1 7.5-4.9 7.5-9.5V5.8L12 2.8z"
            fill={color}
            stroke="#172A3A"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M12 7.5l1.3 2.7 3 .4-2.2 2.1.5 3L12 14.3l-2.6 1.4.5-3-2.2-2.1 3-.4L12 7.5z" fill="#FAF6EE" />
        </svg>
      );
    case 'astrolabe':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="12" cy="13" r="7.5" fill={color} stroke="#172A3A" strokeWidth="1.6" />
          <circle cx="12" cy="13" r="4" fill="#FAF6EE" stroke="#172A3A" strokeWidth="1.4" />
          <path d="M12 3v3M9.5 15.5l5-5" stroke="#172A3A" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'cape':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M7 5c2 1.2 8 1.2 10 0l3 15c-4-1.8-12-1.8-16 0L7 5z"
            fill={color}
            stroke="#172A3A"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M12 9l1.2 2.5 2.7.4-2 1.9.5 2.7-2.4-1.3-2.4 1.3.5-2.7-2-1.9 2.7-.4L12 9z" fill="#FDE68A" />
        </svg>
      );
  }
}

export function StarIcon({
  filled,
  className = 'w-5 h-5',
}: {
  filled: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M12 2.8l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 2.8z"
        fill={filled ? '#E9A320' : '#E9E0CE'}
        stroke={filled ? '#8A5607' : '#BFB29B'}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {filled && <path d="M12 5.8l1.2 2.5" stroke="#FFF8DF" strokeWidth="1.4" strokeLinecap="round" />}
    </svg>
  );
}

/** Living SVG Pohon Kebaikan that grows with daily Pahala simulation */
export function GoodDeedTreeSvg({ stage }: { stage: number }) {
  return (
    <svg
      viewBox="0 0 220 190"
      className="w-full max-w-[230px] h-auto mx-auto"
      role="img"
      aria-label={`Pohon Kebaikan tahap ${stage + 1} dari 5`}
    >
      {/* Sun glow behind tree */}
      <circle cx="110" cy="86" r={stage >= 3 ? 66 : 52} fill="#FBF1DC" opacity="0.9" />
      {/* Ground mound */}
      <ellipse cx="110" cy="170" rx="76" ry="14" fill="#CBE4D9" />
      <ellipse cx="110" cy="170" rx="48" ry="8" fill="#A9D2C1" />

      {/* Trunk */}
      <path
        d={
          stage === 0
            ? 'M105 168 L108 142 L112 142 L115 168 Z'
            : stage === 1
              ? 'M103 168 Q106 142 108 118 L112 118 Q114 142 117 168 Z'
              : 'M98 168 Q103 136 104 102 L116 102 Q117 136 122 168 Z'
        }
        fill="#7A5230"
        stroke="#4D331D"
        strokeWidth="1.8"
      />

      {/* Stage 0: Sprout */}
      {stage === 0 && (
        <g>
          <path d="M110 144 C94 142 90 128 96 122 C104 122 110 132 110 144Z" fill="#2A9D8F" stroke="#172A3A" strokeWidth="1.5" />
          <path d="M110 144 C126 142 130 128 124 122 C116 122 110 132 110 144Z" fill="#0D7A67" stroke="#172A3A" strokeWidth="1.5" />
        </g>
      )}

      {/* Stage 1+: Growing Canopy */}
      {stage >= 1 && (
        <g>
          <path d="M110 128 L86 108" stroke="#7A5230" strokeWidth="4" strokeLinecap="round" />
          <path d="M110 122 L134 104" stroke="#7A5230" strokeWidth="4" strokeLinecap="round" />
          <circle cx="110" cy="96" r={stage === 1 ? 26 : 36} fill="#14917B" stroke="#0B5346" strokeWidth="2" />
        </g>
      )}

      {/* Stage 2+: Lush Side Leaves */}
      {stage >= 2 && (
        <g>
          <circle cx="78" cy="100" r="24" fill="#0D7A67" stroke="#0B5346" strokeWidth="1.8" />
          <circle cx="142" cy="100" r="24" fill="#0D7A67" stroke="#0B5346" strokeWidth="1.8" />
          <circle cx="110" cy="68" r="28" fill="#1F9E86" stroke="#0B5346" strokeWidth="1.8" />
        </g>
      )}

      {/* Stage 3+: Blooming Jasmine Flowers */}
      {stage >= 3 && (
        <g>
          {[
            [82, 86],
            [110, 56],
            [138, 86],
            [94, 108],
            [128, 108],
          ].map(([x, y], i) => (
            <g key={i} transform={`translate(${x}, ${y})`}>
              <circle cx="0" cy="-4" r="4" fill="#FFFDF7" />
              <circle cx="4" cy="0" r="4" fill="#FFFDF7" />
              <circle cx="0" cy="4" r="4" fill="#FFFDF7" />
              <circle cx="-4" cy="0" r="4" fill="#FFFDF7" />
              <circle cx="0" cy="0" r="3" fill="#E9A320" />
            </g>
          ))}
        </g>
      )}

      {/* Stage 4: Golden Fruits of Goodness */}
      {stage >= 4 && (
        <g>
          {[
            [70, 104],
            [102, 78],
            [124, 66],
            [150, 102],
            [112, 104],
          ].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="7" fill="#E9A320" stroke="#8A5607" strokeWidth="1.6" />
              <circle cx={x - 2} cy={y - 2} r="2" fill="#FFF6D6" opacity="0.85" />
            </g>
          ))}
          {/* Top radiant star */}
          <path
            d="M110 22l3 6.2 6.8 1-4.9 4.8 1.2 6.8-6.1-3.2-6.1 3.2 1.2-6.8-4.9-4.8 6.8-1L110 22z"
            fill="#E9A320"
            stroke="#8A5607"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </g>
      )}
    </svg>
  );
}
