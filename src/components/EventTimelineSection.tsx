import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { Award, CalendarCheck, Compass, ShieldCheck, Sliders } from 'lucide-react';
import { UI_COPY } from '../i18n/translations';
import type { Language } from '../types';
import { GoldTextReveal } from './GoldTextReveal';
import type { QuoteTarget } from './QuoteModal';

interface EventTimelineSectionProps {
  lang: Language;
  onRequestQuote: (target: QuoteTarget) => void;
}

const STEP_ICONS = [CalendarCheck, Compass, Sliders, ShieldCheck, Award] as const;

export function EventTimelineSection({ lang, onRequestQuote }: EventTimelineSectionProps) {
  const t = UI_COPY[lang].discover.timelineSection;
  const prefersReducedMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start 78%', 'end 68%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    restDelta: 0.001,
  });

  return (
    <section className="space-y-12 pt-8 border-t border-white/[0.08]">
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs tracking-[0.18em] text-[#D4AF37] font-medium">
            {t.eyebrow}
          </p>
          <GoldTextReveal
            as="h2"
            text={t.title}
            className="font-display text-3xl sm:text-4xl font-semibold text-balance"
          />
          <p className="text-sm text-[#A19E95] leading-relaxed">{t.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() =>
            onRequestQuote({
              targetType: 'full_event',
              targetId: 'concierge_timeline',
              targetName: 'EVENT PRO Concierge Casablanca',
              defaultCity: 'casablanca',
            })
          }
          className="px-5 py-2.5 text-xs font-semibold bg-[#D4AF37] text-[#0B0B0D] rounded-md hover:bg-[#E2C15A] transition-colors whitespace-nowrap shrink-0 w-fit"
        >
          {t.cta}
        </button>
      </div>

      {/* Animated Vertical Timeline */}
      <div ref={trackRef} className="relative">
        {/* Background static hairline track */}
        <div
          aria-hidden="true"
          className="absolute top-0 bottom-0 start-5 lg:start-1/2 lg:-translate-x-1/2 rtl:lg:translate-x-1/2 w-[1px] bg-white/[0.1]"
        />

        {/* Animated progressive gold spine */}
        {!prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            style={{ scaleY: smoothProgress, transformOrigin: 'top' }}
            className="absolute top-0 bottom-0 start-5 lg:start-1/2 lg:-translate-x-1/2 rtl:lg:translate-x-1/2 w-[2px] bg-gradient-to-b from-[#D4AF37] via-[#F2D77F] to-[#D4AF37]"
          />
        )}

        <div className="space-y-10 lg:space-y-12">
          {t.steps.map((step, idx) => {
            const Icon = STEP_ICONS[idx % STEP_ICONS.length];
            const isEven = idx % 2 === 0;

            return (
              <motion.div
                key={step.milestone}
                initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.55,
                  delay: prefersReducedMotion ? 0 : 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="relative grid grid-cols-1 lg:grid-cols-12 items-center gap-6"
              >
                {/* Center / Start Timeline Node */}
                <div className="absolute top-6 lg:top-1/2 lg:-translate-y-1/2 start-5 -translate-x-1/2 rtl:translate-x-1/2 lg:start-1/2 lg:-translate-x-1/2 rtl:lg:translate-x-1/2 z-10 w-10 h-10 rounded-full bg-[#0B0B0D] border border-[#D4AF37] flex items-center justify-center text-[#D4AF37] shadow-[0_0_20px_rgba(212,175,55,0.2)]">
                  <Icon className="w-4 h-4" strokeWidth={1.75} />
                </div>

                {/* Alternating Desktop Card Placement */}
                <div
                  className={`ps-14 lg:ps-0 ${
                    isEven
                      ? 'lg:col-span-5 lg:col-start-1 lg:pe-6'
                      : 'lg:col-span-5 lg:col-start-8 lg:ps-6'
                  }`}
                >
                  <article className="bg-[#151519] border border-white/[0.08] hover:border-[#D4AF37]/40 transition-colors rounded-lg p-6 space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono-tabular font-semibold text-[#D4AF37]">
                        {step.milestone}
                      </span>
                      <span aria-hidden="true" className="text-white/25">·</span>
                      <span className="text-[#A19E95]">{step.phase}</span>
                    </div>

                    <h3 className="font-display text-2xl font-semibold text-[#F5F2EB] leading-snug">
                      {step.title}
                    </h3>

                    <p className="text-sm text-[#A19E95] leading-relaxed">{step.desc}</p>

                    <div className="pt-3 border-t border-white/[0.06] text-xs text-[#F5F2EB]/80 font-mono-tabular">
                      {step.deliverable}
                    </div>
                  </article>
                </div>

                {/* Desktop Opposite Side Milestone Echo */}
                <div
                  className={`hidden lg:flex items-center ${
                    isEven
                      ? 'lg:col-span-5 lg:col-start-8 lg:ps-6 justify-start'
                      : 'lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:pe-6 justify-end'
                  }`}
                >
                  <span className="font-display text-4xl font-semibold tracking-tight text-white/15 select-none">
                    {step.milestone}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
