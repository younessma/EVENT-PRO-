import { useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, X } from 'lucide-react';
import { UI_COPY } from '../i18n/translations';
import type { Language } from '../types';

interface WelcomeModalProps {
  open: boolean;
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  onClose: () => void;
  onRequestQuote: () => void;
}

export function WelcomeModal({
  open,
  lang,
  onLanguageChange,
  onClose,
  onRequestQuote,
}: WelcomeModalProps) {
  const t = UI_COPY[lang].discover.welcomePopup;

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-popup-title"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-[#151519] border border-[#D4AF37]/35 rounded-lg overflow-hidden shadow-2xl"
      >
        {/* Top Bar with Brand & Language Switcher */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08] bg-[#0B0B0D]">
          <div className="flex items-center gap-3">
            <span className="font-display text-lg font-bold tracking-[0.08em] text-[#F5F2EB]">
              EVENT PRO
            </span>
            <span aria-hidden="true" className="text-white/20">·</span>
            <span className="font-mono-tabular text-[10px] tracking-[0.18em] text-[#D4AF37]">
              CREATE. ORGANIZE. CELEBRATE.
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-0.5 p-0.5 bg-[#151519] border border-white/[0.08] rounded">
              {(['fr', 'ar', 'en'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onLanguageChange(code)}
                  className={`px-2 py-0.5 text-[10px] font-medium rounded transition-colors ${
                    lang === code
                      ? 'bg-[#D4AF37] text-[#0B0B0D]'
                      : 'text-[#A19E95] hover:text-[#F5F2EB]'
                  }`}
                >
                  {code === 'ar' ? 'AR' : code.toUpperCase()}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.close}
              className="p-1.5 text-[#A19E95] hover:text-[#F5F2EB] transition-colors rounded-md"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Visual Header Accent */}
        <div className="relative h-40 w-full overflow-hidden bg-[#0B0B0D]">
          <img
            src="/src/assets/images/hero_casablanca_gala_1796308120387.jpg"
            alt="EVENT PRO Casablanca"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#151519] via-[#0B0B0D]/45 to-transparent"
          />
          <p className="absolute bottom-3 start-6 text-xs tracking-[0.16em] text-[#D4AF37] font-medium">
            {t.eyebrow}
          </p>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8 space-y-5">
          <div className="space-y-2.5">
            <h2
              id="welcome-popup-title"
              className="font-display text-3xl sm:text-[2rem] font-semibold text-[#F5F2EB] leading-tight text-balance"
            >
              {t.headline}
            </h2>
            <p className="text-sm text-[#A19E95] leading-relaxed">{t.description}</p>
          </div>

          <ul className="space-y-2 py-4 border-y border-white/[0.08] text-xs text-[#F5F2EB]/90">
            {t.highlights.map((item) => (
              <li key={item} className="leading-relaxed">
                {item}
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#D4AF37] text-[#0B0B0D] rounded-md hover:bg-[#E2C15A] transition-colors whitespace-nowrap"
            >
              <span>{t.primaryCta}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onRequestQuote();
              }}
              className="px-4 py-2.5 text-xs font-medium text-[#F5F2EB] border border-white/[0.14] rounded-md hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors whitespace-nowrap"
            >
              {t.secondaryCta}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
