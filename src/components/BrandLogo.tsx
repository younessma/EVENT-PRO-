import { useId } from 'react';

interface BrandLogoProps {
  variant?: 'horizontal' | 'stacked';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function EventProEmblemSvg({
  className = 'w-8 h-8',
}: {
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const goldGradId = `ep-gold-${uid}`;
  const copperGradId = `ep-copper-${uid}`;
  const bevelGradId = `ep-bevel-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={goldGradId} x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FAF0CA" />
          <stop offset="35%" stopColor="#D4AF37" />
          <stop offset="72%" stopColor="#B68B28" />
          <stop offset="100%" stopColor="#8B6514" />
        </linearGradient>
        <linearGradient id={copperGradId} x1="36" y1="32" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6A57E" />
          <stop offset="50%" stopColor="#B87333" />
          <stop offset="100%" stopColor="#7C471E" />
        </linearGradient>
        <linearGradient id={bevelGradId} x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
          <stop offset="50%" stopColor="#D4AF37" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#B87333" stopOpacity="0.5" />
        </linearGradient>
      </defs>

      {/* Top calendar binding pins */}
      <rect x="19" y="5" width="4" height="7" rx="1.5" fill={`url(#${goldGradId})`} />
      <rect x="41" y="5" width="4" height="7" rx="1.5" fill={`url(#${goldGradId})`} />

      {/* Outer calendar & ticket-notched architectural frame */}
      <path
        d="M14 10H50C52.2091 10 54 11.7909 54 14V26.5C51.5 26.5 49.5 28.5 49.5 31C49.5 33.5 51.5 35.5 54 35.5V50C54 52.2091 52.2091 54 50 54H14C11.7909 54 10 52.2091 10 50V14C10 11.7909 11.7909 10 14 10Z"
        stroke={`url(#${goldGradId})`}
        strokeWidth="3.2"
        strokeLinejoin="round"
      />

      {/* Copper accent lower-right ticket corner */}
      <path
        d="M54 35.5V50C54 52.2091 52.2091 54 50 54H34"
        stroke={`url(#${copperGradId})`}
        strokeWidth="3.2"
        strokeLinecap="round"
      />

      {/* Inner beveled hairline */}
      <rect
        x="15.5"
        y="15.5"
        width="33"
        height="33"
        rx="2"
        stroke={`url(#${bevelGradId})`}
        strokeWidth="0.9"
      />

      {/* Moroccan 8-pointed geometric star (Rub el Hizb) */}
      <rect
        x="22.5"
        y="22.5"
        width="19"
        height="19"
        stroke={`url(#${goldGradId})`}
        strokeWidth="2.1"
        strokeLinejoin="miter"
      />
      <rect
        x="22.5"
        y="22.5"
        width="19"
        height="19"
        transform="rotate(45 32 32)"
        stroke={`url(#${goldGradId})`}
        strokeWidth="2.1"
        strokeLinejoin="miter"
      />

      {/* Sculpted faceted star core */}
      <polygon
        points="32,20 35.2,28.8 44,32 35.2,35.2 32,44 28.8,35.2 20,32 28.8,28.8"
        fill={`url(#${goldGradId})`}
      />
      <circle cx="32" cy="32" r="2.2" fill="#0B0B0D" />
    </svg>
  );
}

export function BrandLogo({
  variant = 'horizontal',
  size = 'md',
  className = '',
}: BrandLogoProps) {
  const iconSize =
    size === 'lg' ? 'w-14 h-14' : size === 'sm' ? 'w-6 h-6' : 'w-8 h-8';
  const textSize =
    size === 'lg'
      ? 'text-2xl sm:text-3xl tracking-[0.16em]'
      : size === 'sm'
        ? 'text-base tracking-[0.12em]'
        : 'text-lg sm:text-xl tracking-[0.14em]';

  if (variant === 'stacked') {
    return (
      <span
        dir="ltr"
        className={`inline-flex flex-col items-center justify-center gap-3 select-none whitespace-nowrap ${className}`}
      >
        <EventProEmblemSvg className={iconSize} />
        <span className={`font-sans font-bold leading-none ${textSize}`}>
          <span className="bg-gradient-to-b from-[#FFFFFF] via-[#D8DBE0] to-[#9297A0] bg-clip-text text-transparent">
            EVENT{' '}
          </span>
          <span className="bg-gradient-to-b from-[#FAF0CA] via-[#D4AF37] to-[#B87333] bg-clip-text text-transparent">
            PRO
          </span>
        </span>
      </span>
    );
  }

  return (
    <span
      dir="ltr"
      className={`inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0 ${className}`}
    >
      <EventProEmblemSvg className={iconSize} />
      <span className={`font-sans font-bold leading-none ${textSize}`}>
        <span className="bg-gradient-to-b from-[#FFFFFF] via-[#D8DBE0] to-[#9297A0] bg-clip-text text-transparent">
          EVENT{' '}
        </span>
        <span className="bg-gradient-to-b from-[#FAF0CA] via-[#D4AF37] to-[#B87333] bg-clip-text text-transparent">
          PRO
        </span>
      </span>
    </span>
  );
}
