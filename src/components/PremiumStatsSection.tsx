import { useEffect, useRef, useState } from 'react';
import { Award, Briefcase, CalendarCheck, Ticket } from 'lucide-react';
import { UI_COPY } from '../i18n/translations';
import type { Language, PlatformAnalytics } from '../types';
import { GoldTextReveal } from './GoldTextReveal';

interface PremiumStatsSectionProps {
  lang: Language;
  analytics: PlatformAnalytics;
}

interface StatMetric {
  key: 'eventsOrganized' | 'satisfiedClients' | 'partnerProviders' | 'bookings';
  label: string;
  target: number;
  suffix: string;
  icon: typeof CalendarCheck;
}

export function PremiumStatsSection({ lang, analytics }: PremiumStatsSectionProps) {
  const t = UI_COPY[lang].discover.statsSection;
  const sectionRef = useRef<HTMLElement | null>(null);
  const [hasEntered, setHasEntered] = useState(false);

  const metrics: StatMetric[] = [
    {
      key: 'eventsOrganized',
      label: t.items.eventsOrganized,
      target: 420 + analytics.totalEvents,
      suffix: '+',
      icon: CalendarCheck,
    },
    {
      key: 'satisfiedClients',
      label: t.items.satisfiedClients,
      target: 1850,
      suffix: '+',
      icon: Award,
    },
    {
      key: 'partnerProviders',
      label: t.items.partnerProviders,
      target: 140 + analytics.totalProviders,
      suffix: '+',
      icon: Briefcase,
    },
    {
      key: 'bookings',
      label: t.items.bookings,
      target: 12400 + analytics.totalBookingsCount,
      suffix: '+',
      icon: Ticket,
    },
  ];

  const [counts, setCounts] = useState<number[]>([0, 0, 0, 0]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || hasEntered) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasEntered]);

  useEffect(() => {
    if (!hasEntered) return;

    const targets = metrics.map((m) => m.target);
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setCounts(targets);
      return;
    }

    const duration = 1600;
    const startTime = performance.now();
    let frameId = 0;

    function tick(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Smooth ease-out cubic deceleration
      const eased = 1 - Math.pow(1 - progress, 3);

      setCounts(targets.map((target) => Math.round(target * eased)));

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    }

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [
    hasEntered,
    analytics.totalEvents,
    analytics.totalProviders,
    analytics.totalBookingsCount,
  ]);

  const numberFormatter = new Intl.NumberFormat(
    lang === 'ar' ? 'ar-MA' : lang === 'en' ? 'en-US' : 'fr-FR'
  );

  return (
    <section
      ref={sectionRef}
      className="bg-[#0B0B0D] border border-white/[0.12] rounded-lg p-8 sm:p-10 space-y-8"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/[0.1] pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs tracking-[0.18em] text-[#D4AF37] font-medium">
            {t.eyebrow}
          </p>
          <GoldTextReveal
            as="h2"
            text={t.title}
            className="font-display text-3xl sm:text-4xl font-semibold text-balance"
          />
        </div>
        <p className="text-sm text-white/65 max-w-md">{t.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={item.key}
              className="bg-[#151519] border border-white/[0.12] rounded-lg p-6 flex flex-col justify-between gap-6 transition-colors hover:border-[#D4AF37]/50"
            >
              <div className="flex items-center justify-between">
                <div className="w-11 h-11 rounded-md bg-black border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
                  <Icon className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <span className="font-mono-tabular text-xs text-white/40">
                  0{idx + 1}
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="font-mono-tabular text-3xl sm:text-4xl font-semibold text-white tracking-tight">
                  {numberFormatter.format(counts[idx] ?? 0)}
                  <span className="text-[#D4AF37]">{item.suffix}</span>
                </div>
                <p className="text-sm font-medium text-white/80">{item.label}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
