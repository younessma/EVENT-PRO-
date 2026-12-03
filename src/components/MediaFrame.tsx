import { useState } from 'react';
import { Compass } from 'lucide-react';

interface MediaFrameProps {
  src?: string;
  alt: string;
  subtitle?: string;
  className?: string;
  aspectClass?: string;
}

export function MediaFrame({
  src,
  alt,
  subtitle,
  className = '',
  aspectClass = 'aspect-[4/3]',
}: MediaFrameProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative overflow-hidden bg-[#151519] border-b border-white/[0.06] flex flex-col justify-between p-6 ${aspectClass} ${className}`}
      >
        <svg
          aria-hidden="true"
          className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
          viewBox="0 0 400 300"
          fill="none"
        >
          <defs>
            <pattern id="ep-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" stroke="#D4AF37" strokeWidth="0.5" strokeOpacity="0.35" />
            </pattern>
          </defs>
          <rect width="400" height="300" fill="url(#ep-grid)" />
          <circle cx="320" cy="70" r="95" stroke="#D4AF37" strokeWidth="0.8" strokeOpacity="0.45" />
          <circle cx="320" cy="70" r="60" stroke="#D4AF37" strokeWidth="0.6" strokeOpacity="0.3" />
        </svg>
        <div className="relative z-10 flex items-center justify-between text-[#D4AF37]">
          <Compass className="w-5 h-5" strokeWidth={1.5} />
          <span className="font-mono-tabular text-[11px] tracking-[0.18em] text-[#A19E95]">
            EVENT PRO
          </span>
        </div>
        <div className="relative z-10 space-y-1">
          <p className="font-display text-xl text-[#F5F2EB] leading-snug line-clamp-2">{alt}</p>
          {subtitle && <p className="text-xs text-[#A19E95] truncate">{subtitle}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#151519] ${aspectClass} ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#0B0B0D]/80 via-[#0B0B0D]/20 to-transparent pointer-events-none"
      />
    </div>
  );
}
