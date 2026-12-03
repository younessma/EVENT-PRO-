import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { CITIES, formatMAD, pickText, UI_COPY } from '../i18n/translations';
import type { Language, VenueItem } from '../types';
import { GoldTextReveal } from './GoldTextReveal';
import type { QuoteTarget } from './QuoteModal';

interface VenuesCarouselSectionProps {
  lang: Language;
  venues: VenueItem[];
  onRequestQuote: (target: QuoteTarget) => void;
  onViewAllVenues: () => void;
}

export function VenuesCarouselSection({
  lang,
  venues,
  onRequestQuote,
  onViewAllVenues,
}: VenuesCarouselSectionProps) {
  const t = UI_COPY[lang].discover.venueCarousel;
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const safeIndex = venues.length > 0 ? activeIndex % venues.length : 0;
  const activeVenue = venues[safeIndex];

  useEffect(() => {
    setActiveIndex(0);
  }, [venues.length]);

  if (!activeVenue) return null;

  function goTo(index: number) {
    if (venues.length === 0) return;
    const normalized = (index + venues.length) % venues.length;
    setDirection(normalized >= safeIndex ? 1 : -1);
    setActiveIndex(normalized);
  }

  return (
    <section className="space-y-6 pt-6 border-t border-white/[0.08]">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs tracking-[0.18em] text-[#D4AF37] font-medium">
            {t.eyebrow}
          </p>
          <GoldTextReveal
            as="h2"
            text={t.title}
            className="font-display text-3xl sm:text-4xl font-semibold text-balance"
          />
          <p className="text-sm text-[#A19E95]">{t.subtitle}</p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => goTo(safeIndex - 1)}
              aria-label={t.prev}
              className="w-10 h-10 rounded-md bg-[#151519] border border-white/[0.12] flex items-center justify-center text-[#F5F2EB] hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors"
            >
              <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => goTo(safeIndex + 1)}
              aria-label={t.next}
              className="w-10 h-10 rounded-md bg-[#151519] border border-white/[0.12] flex items-center justify-center text-[#F5F2EB] hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors"
            >
              <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>
          <button
            type="button"
            onClick={onViewAllVenues}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium bg-[#151519] border border-white/[0.12] text-[#F5F2EB] rounded-md hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors whitespace-nowrap"
          >
            <span>{t.viewAll}</span>
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
          </button>
        </div>
      </div>

      {/* Main Panoramic Showcase Stage */}
      <div className="relative overflow-hidden rounded-lg border border-white/[0.1] bg-[#151519]">
        <div className="relative w-full aspect-[16/9] lg:aspect-[21/9] min-h-[340px] max-h-[540px] overflow-hidden bg-[#0B0B0D]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeVenue.id}
              initial={{ opacity: 0, x: direction * 36, scale: 1.02 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: direction * -36, scale: 0.99 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0"
            >
              {activeVenue.imageUrl ? (
                <img
                  src={activeVenue.imageUrl}
                  alt={pickText(activeVenue.name, lang)}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-[#151519]" />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B0B0D] via-[#0B0B0D]/45 to-transparent"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#0B0B0D]/80 via-transparent to-transparent rtl:bg-gradient-to-l"
              />
            </motion.div>
          </AnimatePresence>

          {/* Top Counter */}
          <div className="absolute top-5 end-5 z-10 px-3 py-1 bg-black/65 backdrop-blur-sm border border-white/15 rounded text-xs font-mono-tabular text-[#F5F2EB]">
            0{safeIndex + 1} / 0{venues.length}
          </div>

          {/* Bottom Content Overlay */}
          <div className="absolute inset-x-0 bottom-0 z-10 p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#D4AF37] font-medium">
                <span>{pickText(activeVenue.type, lang)}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#F5F2EB]/90">
                  {pickText(CITIES[activeVenue.city], lang)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-[#A19E95]">{pickText(activeVenue.district, lang)}</span>
              </div>

              <h3 className="font-display text-3xl sm:text-4xl font-semibold text-white leading-tight text-balance">
                {pickText(activeVenue.name, lang)}
              </h3>

              <p className="text-sm text-[#F5F2EB]/80 leading-relaxed line-clamp-2 max-w-xl">
                {pickText(activeVenue.description, lang)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 lg:gap-8 shrink-0 pt-4 lg:pt-0 border-t lg:border-t-0 border-white/[0.12]">
              <div className="flex items-center gap-6 text-xs">
                <div>
                  <span className="block text-[#A19E95]">{t.seatedLabel}</span>
                  <span className="font-mono-tabular text-base font-semibold text-white">
                    {activeVenue.capacitySeated}
                  </span>
                </div>
                <div>
                  <span className="block text-[#A19E95]">{t.cocktailLabel}</span>
                  <span className="font-mono-tabular text-base font-semibold text-white">
                    {activeVenue.capacityCocktail}
                  </span>
                </div>
                <div>
                  <span className="block text-[#A19E95]">{t.rateLabel}</span>
                  <span className="font-mono-tabular text-base font-semibold text-[#D4AF37]">
                    {formatMAD(activeVenue.basePriceMAD, lang)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onRequestQuote({
                    targetType: 'venue',
                    targetId: activeVenue.id,
                    targetName: pickText(activeVenue.name, lang),
                    defaultCity: activeVenue.city,
                  })
                }
                className="px-5 py-2.5 text-xs font-semibold bg-[#D4AF37] text-[#0B0B0D] rounded-md hover:bg-[#E2C15A] transition-colors whitespace-nowrap shrink-0"
              >
                {t.requestQuote}
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Thumbnail Strip */}
        <div className="p-4 bg-[#0B0B0D] border-t border-white/[0.08] flex items-center gap-4 overflow-x-auto snap-x">
          {venues.map((venue, idx) => {
            const active = idx === safeIndex;
            return (
              <button
                key={venue.id}
                type="button"
                onClick={() => goTo(idx)}
                className={`group shrink-0 snap-start w-56 sm:w-64 text-start rounded-md overflow-hidden border transition-all duration-300 ${
                  active
                    ? 'border-[#D4AF37] bg-[#151519]'
                    : 'border-white/[0.08] bg-[#151519]/60 opacity-70 hover:opacity-100 hover:border-white/25'
                }`}
              >
                <div className="relative h-24 w-full overflow-hidden bg-[#151519]">
                  {venue.imageUrl && (
                    <img
                      src={venue.imageUrl}
                      alt={pickText(venue.name, lang)}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0B0B0D]/80 to-transparent"
                  />
                  <span className="absolute bottom-2 start-2.5 font-mono-tabular text-[10px] text-[#D4AF37]">
                    {pickText(CITIES[venue.city], lang)}
                  </span>
                </div>
                <div className="px-3 py-2.5 space-y-0.5">
                  <p className="text-xs font-semibold text-[#F5F2EB] truncate">
                    {pickText(venue.name, lang)}
                  </p>
                  <p className="font-mono-tabular text-[11px] text-[#A19E95] truncate">
                    {venue.capacitySeated} {t.seatedLabel} · {formatMAD(venue.basePriceMAD, lang)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
