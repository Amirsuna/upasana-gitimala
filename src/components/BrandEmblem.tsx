import React from 'react';

interface BrandEmblemProps {
  size?: 'sm' | 'lg';
  className?: string;
}

/**
 * Crisp circular Upasana Gitimala emblem matching the app's plum badge,
 * white ring, open hymnal, soaring dove silhouette, and curved wordmark.
 */
export const BrandEmblem: React.FC<BrandEmblemProps> = ({size = 'sm', className = ''}) => {
  const dims = size === 'lg' ? 'h-24 w-24' : 'h-9 w-9';

  return (
    <svg
      viewBox="0 0 120 120"
      className={`${dims} shrink-0 ${className}`}
      role="img"
      aria-label="Upasana Gitimala emblem"
    >
      <defs>
        <path
          id={size === 'lg' ? 'emblem-arc-lg' : 'emblem-arc-sm'}
          d="M 14,58 A 46,46 0 0,0 106,58"
          fill="none"
        />
      </defs>
      {/* Outer white border ring */}
      <circle cx="60" cy="60" r="57" fill="#46063C" stroke="#E8EDF2" strokeWidth="4.5" />
      <circle cx="60" cy="60" r="51" fill="#3E0435" />

      {/* Open Hymnal Book */}
      <g fill="#FFFFFF" stroke="#3E0435" strokeWidth="1.2" strokeLinejoin="round">
        {/* Left page */}
        <path d="M 28 57 C 37 51, 49 52, 59 60 L 57 77 C 47 70, 35 69, 24 72 Z" />
        {/* Right page */}
        <path d="M 92 57 C 83 51, 71 52, 61 60 L 63 77 C 73 70, 85 69, 96 72 Z" />
        {/* Subtle inner book crease lines */}
        <path d="M 33 62 C 40 59, 48 60, 55 65" fill="none" stroke="#46063C" strokeWidth="1.1" opacity="0.5" />
        <path d="M 32 67 C 40 64, 48 65, 54 70" fill="none" stroke="#46063C" strokeWidth="1.1" opacity="0.5" />
        <path d="M 87 62 C 80 59, 72 60, 65 65" fill="none" stroke="#46063C" strokeWidth="1.1" opacity="0.5" />
        <path d="M 88 67 C 80 64, 72 65, 66 70" fill="none" stroke="#46063C" strokeWidth="1.1" opacity="0.5" />
      </g>

      {/* Soaring Dove silhouette above open book */}
      <g fill="#FFFFFF">
        <path d="M 55 53 C 48 50, 42 43, 39 34 C 47 36, 53 39, 58 44 C 60 33, 63 25, 70 17 C 72 26, 70 36, 66 45 C 74 42, 82 39, 89 33 C 85 43, 78 50, 69 53 C 72 57, 76 60, 81 62 C 73 63, 65 61, 60 56 C 56 58, 50 58, 46 56 C 50 55, 53 54, 55 53 Z" />
      </g>

      {/* Curved title along lower arc */}
      {size === 'lg' && (
        <text
          fill="#FFFFFF"
          fontSize="8.8"
          fontWeight="600"
          letterSpacing="0.8"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          <textPath
            href="#emblem-arc-lg"
            startOffset="50%"
            textAnchor="middle"
          >
            UPASANA GITIMALA
          </textPath>
        </text>
      )}
    </svg>
  );
};
