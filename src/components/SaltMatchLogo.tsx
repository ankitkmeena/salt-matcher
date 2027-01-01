import React from 'react';

interface SaltMatchLogoProps {
  className?: string;
  /** Shows just the monogram strokes without the rounded square background. */
  bare?: boolean;
}

export const SaltMatchLogo: React.FC<SaltMatchLogoProps> = ({
  className = 'w-8 h-8',
  bare = false,
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 64 64"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    {!bare && <rect width="64" height="64" rx="16" fill="#163825" />}
    <path
      d="M42 20H28a7 7 0 0 0 0 14h8"
      stroke={bare ? 'currentColor' : '#6ee7b7'}
      strokeWidth="7"
      strokeLinecap="round"
    />
    <path
      d="M22 44h14a7 7 0 0 0 0-14h-8"
      stroke={bare ? 'currentColor' : '#d1f2de'}
      strokeWidth="7"
      strokeLinecap="round"
      strokeOpacity={bare ? 0.72 : 1}
    />
  </svg>
);
