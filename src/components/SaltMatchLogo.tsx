import React from 'react';

interface SaltMatchLogoProps {
  className?: string;
  /** Shows just the paired capsules without the rounded square background. */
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
    <path d="M16 21a7 7 0 0 1 14 0v11H16V21Z" fill={bare ? 'currentColor' : '#10b981'} />
    <path
      d="M16 32h14v11a7 7 0 0 1-14 0V32Z"
      fill={bare ? 'currentColor' : '#d1f2de'}
      fillOpacity={bare ? 0.45 : 1}
    />
    <path
      d="M34 21a7 7 0 0 1 14 0v11H34V21Z"
      fill={bare ? 'currentColor' : '#d1f2de'}
      fillOpacity={bare ? 0.45 : 1}
    />
    <path d="M34 32h14v11a7 7 0 0 1-14 0V32Z" fill={bare ? 'currentColor' : '#10b981'} />
  </svg>
);
