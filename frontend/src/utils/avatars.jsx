import React from 'react';

export const AVATAR_OPTIONS = [
  { id: 'astro', label: 'Astro Kid', tagline: 'Space Explorer' },
  { id: 'robo', label: 'Robo Bot', tagline: 'Logic Engine' },
  { id: 'dino', label: 'Dino Champ', tagline: 'Power Puller' },
  { id: 'ninja', label: 'Quiz Ninja', tagline: 'Swift Thinker' },
];

export function AvatarBadge({ avatar = 'astro', team = 'blue', size = 48, className = '' }) {
  const isBlue = team === 'blue';
  const primary = isBlue ? '#2563EB' : '#DC2626';
  const secondary = isBlue ? '#93C5FD' : '#FCA5A5';
  const bg = isBlue ? '#DBEAFE' : '#FEE2E2';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label={`${avatar} ${team} team avatar`}
    >
      <circle cx="32" cy="32" r="30" fill={bg} stroke={primary} strokeWidth="3" />
      {avatar === 'astro' && (
        <g>
          <circle cx="32" cy="34" r="16" fill="#FFFFFF" stroke={primary} strokeWidth="2.5" />
          <rect x="20" y="25" width="24" height="14" rx="7" fill="#1E293B" />
          <circle cx="27" cy="32" r="2.5" fill="#38BDF8" />
          <circle cx="37" cy="32" r="2.5" fill="#38BDF8" />
          <line x1="32" y1="18" x2="32" y2="11" stroke={primary} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="32" cy="10" r="3.2" fill="#F59E0B" />
        </g>
      )}
      {avatar === 'robo' && (
        <g>
          <rect x="17" y="20" width="30" height="26" rx="6" fill={secondary} stroke={primary} strokeWidth="2.5" />
          <rect x="22" y="27" width="20" height="8" rx="3" fill="#0F172A" />
          <circle cx="27" cy="31" r="2.5" fill="#34D399" />
          <circle cx="37" cy="31" r="2.5" fill="#34D399" />
          <rect x="24" y="39" width="16" height="3" rx="1.5" fill={primary} />
          <line x1="32" y1="20" x2="32" y2="12" stroke={primary} strokeWidth="2.5" />
          <circle cx="32" cy="11" r="3" fill="#F59E0B" />
        </g>
      )}
      {avatar === 'dino' && (
        <g>
          <path d="M20 42 C18 26, 26 18, 36 19 C45 20, 48 28, 46 38 L34 38 L34 45 L20 45 Z" fill="#10B981" stroke="#047857" strokeWidth="2.2" />
          <circle cx="38" cy="26" r="2.5" fill="#0F172A" />
          <polygon points="22,22 26,15 29,21" fill="#F59E0B" />
          <polygon points="29,19 33,13 36,19" fill="#F59E0B" />
          <rect x="22" y="42" width="18" height="7" rx="3" fill={primary} />
        </g>
      )}
      {avatar === 'ninja' && (
        <g>
          <circle cx="32" cy="33" r="16" fill="#1E293B" stroke={primary} strokeWidth="2.5" />
          <rect x="16" y="24" width="32" height="6" rx="2" fill={primary} />
          <rect x="21" y="29" width="22" height="9" rx="4" fill="#FDE68A" />
          <circle cx="27" cy="33.5" r="2.2" fill="#0F172A" />
          <circle cx="37" cy="33.5" r="2.2" fill="#0F172A" />
        </g>
      )}
    </svg>
  );
}
