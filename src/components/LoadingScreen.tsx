import { useEffect, useRef, useState } from 'react';
import type { Language } from '../types';

interface LoadingScreenProps {
  lang: Language;
  durationMs?: number;
  onComplete: () => void;
}

const RADIUS = 108;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const SKIP_LABELS: Record<Language, string> = {
  fr: 'Passer l’introduction',
  ar: 'تخطي المقدمة',
  en: 'Skip intro',
};

export function LoadingScreen({
  lang,
  durationMs = 8000,
  onComplete,
}: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const start = performance.now();
    let frameId = 0;
    let fadeTimer = 0;

    function tick(now: number) {
      const elapsed = now - start;
      const linear = Math.min(elapsed / durationMs, 1);
      // Gentle ease-in-out sine curve for refined 8-second stroke reveal
      const eased = -(Math.cos(Math.PI * linear) - 1) / 2;
      setProgress(eased);

      if (linear < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setFadingOut(true);
        fadeTimer = window.setTimeout(() => {
          onCompleteRef.current();
        }, 450);
      }
    }

    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
      window.clearTimeout(fadeTimer);
    };
  }, [durationMs]);

  function handleSkip() {
    if (fadingOut) return;
    setFadingOut(true);
    window.setTimeout(() => {
      onComplete();
    }, 300);
  }

  const dashOffset = CIRCUMFERENCE * (1 - progress);
  const percent = Math.round(progress * 100);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="EVENT PRO"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0B0B0D] transition-opacity duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="relative flex items-center justify-center w-[260px] h-[260px] sm:w-[290px] sm:h-[290px]">
        <svg
          viewBox="0 0 240 240"
          className="w-full h-full -rotate-90"
          aria-hidden="true"
        >
          {/* Subtle inner architectural ring */}
          <circle
            cx="120"
            cy="120"
            r="94"
            fill="none"
            stroke="rgba(255, 255, 255, 0.06)"
            strokeWidth="0.75"
          />

          {/* Track ring */}
          <circle
            cx="120"
            cy="120"
            r={RADIUS}
            fill="none"
            stroke="rgba(212, 175, 55, 0.14)"
            strokeWidth="1.25"
          />

          {/* Progressive golden drawing circle */}
          <circle
            cx="120"
            cy="120"
            r={RADIUS}
            fill="none"
            stroke="#D4AF37"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
            style={{
              filter: 'drop-shadow(0 0 10px rgba(212, 175, 55, 0.45))',
            }}
          />
        </svg>

        {/* Centered Brand Mark */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <span className="font-display text-3xl sm:text-[2.15rem] font-bold tracking-[0.14em] text-[#F5F2EB] leading-none">
            EVENT PRO
          </span>
          <span className="font-mono-tabular text-[9px] tracking-[0.24em] text-[#D4AF37] mt-2.5">
            CREATE. ORGANIZE. CELEBRATE.
          </span>
        </div>
      </div>

      {/* Progress & Discreet Skip */}
      <div className="mt-8 flex flex-col items-center gap-4">
        <span className="font-mono-tabular text-xs tracking-[0.22em] text-[#A19E95]">
          {percent}%
        </span>

        <button
          type="button"
          onClick={handleSkip}
          className="text-xs text-[#6E6B64] hover:text-[#D4AF37] transition-colors px-3 py-1.5"
        >
          {SKIP_LABELS[lang]}
        </button>
      </div>
    </div>
  );
}
