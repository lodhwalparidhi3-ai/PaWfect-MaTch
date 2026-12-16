import React, { useState } from 'react';
import { DogProfile } from '../types/pawfect';

interface DogAvatarProps {
  dog: Pick<DogProfile, 'name' | 'breed' | 'photos' | 'illustrationKey'>;
  className?: string;
  showFallbackLabel?: boolean;
}

const BREED_PALETTES: Record<
  NonNullable<DogProfile['illustrationKey']>,
  { bg: string; coat: string; ear: string; nose: string; collar: string }
> = {
  indie: { bg: '#ECFDF5', coat: '#D99B52', ear: '#A96E30', nose: '#292524', collar: '#0F766E' },
  golden: { bg: '#FEF3C7', coat: '#E5A94C', ear: '#C88428', nose: '#292524', collar: '#0284C7' },
  beagle: { bg: '#F1F5F9', coat: '#F8FAFC', ear: '#92400E', nose: '#1E293B', collar: '#DC2626' },
  lab: { bg: '#F0FDF4', coat: '#E7C578', ear: '#C69D48', nose: '#292524', collar: '#0F766E' },
  cocker: { bg: '#FFF7ED', coat: '#D48C46', ear: '#A45A1E', nose: '#292524', collar: '#059669' },
  pug: { bg: '#F8FAFC', coat: '#E5CFAF', ear: '#334155', nose: '#1E293B', collar: '#EA580C' },
  shihtzu: { bg: '#F0F9FF', coat: '#F1F5F9', ear: '#78716C', nose: '#1E293B', collar: '#0F766E' },
  husky: { bg: '#EFF6FF', coat: '#CBD5E1', ear: '#475569', nose: '#0F172A', collar: '#0284C7' },
};

export const DogAvatar: React.FC<DogAvatarProps> = ({
  dog,
  className = 'w-full h-full object-cover',
  showFallbackLabel = true,
}) => {
  const [imgError, setImgError] = useState(false);
  const primaryPhoto = dog.photos[0];

  if (primaryPhoto && !imgError) {
    return (
      <img
        src={primaryPhoto}
        alt={`${dog.name}, ${dog.breed}`}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={className}
      />
    );
  }

  const palette = BREED_PALETTES[dog.illustrationKey ?? 'indie'];

  return (
    <div
      className={`flex flex-col items-center justify-center relative overflow-hidden select-none ${className}`}
      style={{ backgroundColor: palette.bg }}
      role="img"
      aria-label={`${dog.name}, ${dog.breed} portrait illustration`}
    >
      <svg
        viewBox="0 0 220 220"
        className="w-3/4 h-3/4 max-w-[200px] max-h-[200px]"
        aria-hidden="true"
      >
        <circle cx="110" cy="115" r="76" fill="#FFFFFF" opacity="0.7" />
        {/* Ears */}
        <ellipse cx="64" cy="95" rx="20" ry="38" transform="rotate(-14 64 95)" fill={palette.ear} />
        <ellipse cx="156" cy="95" rx="20" ry="38" transform="rotate(14 156 95)" fill={palette.ear} />
        {/* Body */}
        <path
          d="M66 196 C66 150, 154 150, 154 196 Z"
          fill={palette.coat}
        />
        {/* Collar */}
        <path
          d="M78 156 Q110 172 142 156"
          fill="none"
          stroke={palette.collar}
          strokeWidth="10"
          strokeLinecap="round"
        />
        <circle cx="110" cy="169" r="5" fill="#F59E0B" />
        {/* Head */}
        <circle cx="110" cy="105" r="46" fill={palette.coat} />
        {/* Muzzle */}
        <ellipse cx="110" cy="122" rx="22" ry="16" fill="#FFFBEB" />
        {/* Eyes */}
        <circle cx="92" cy="98" r="5.5" fill="#0F172A" />
        <circle cx="128" cy="98" r="5.5" fill="#0F172A" />
        <circle cx="93.5" cy="96.5" r="1.8" fill="#FFFFFF" />
        <circle cx="129.5" cy="96.5" r="1.8" fill="#FFFFFF" />
        {/* Nose & Smile */}
        <ellipse cx="110" cy="116" rx="8" ry="5.5" fill={palette.nose} />
        <path
          d="M100 127 Q110 136 120 127"
          fill="none"
          stroke={palette.nose}
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      {showFallbackLabel && (
        <span className="mt-1 text-xs font-medium text-slate-600">{dog.breed}</span>
      )}
    </div>
  );
};
