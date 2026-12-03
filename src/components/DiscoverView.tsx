import { ArrowRight, Search } from 'lucide-react';
import { CATEGORIES, CITIES, formatMAD, pickText, UI_COPY } from '../i18n/translations';
import type { EventCategory, EventItem, Language, PlatformAnalytics, VenueItem } from '../types';
import { MediaFrame } from './MediaFrame';
import { BeforeAfterGallerySection } from './BeforeAfterGallerySection';
import { EventTimelineSection } from './EventTimelineSection';
import { GoldTextReveal } from './GoldTextReveal';
import { MasonryGallerySection } from './MasonryGallerySection';
import { PremiumStatsSection } from './PremiumStatsSection';
import { VenuesCarouselSection } from './VenuesCarouselSection';
import type { QuoteTarget } from './QuoteModal';

interface DiscoverViewProps {
  lang: Language;
  events: EventItem[];
  venues: VenueItem[];
  analytics: PlatformAnalytics;
  selectedCategory: 'all' | EventCategory;
  searchQuery: string;
  heroReady?: boolean;
  onCategoryChange: (cat: 'all' | EventCategory) => void;
  onSearchChange: (q: string) => void;
  onResetFilters: () => void;
  onBookEvent: (event: EventItem) => void;
  onRequestQuote: (target: QuoteTarget) => void;
  onViewAllVenues: () => void;
}

export function DiscoverView({
  lang,
  events,
  venues,
  analytics,
  selectedCategory,
  searchQuery,
  heroReady = true,
  onCategoryChange,
  onSearchChange,
  onResetFilters,
  onBookEvent,
  onRequestQuote,
  onViewAllVenues,
}: DiscoverViewProps) {
  const t = UI_COPY[lang];

  return (
    <div className="space-y-16">
      {/* Hero Split — 2-Column Balanced Frame */}
      <section className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between bg-[#151519] border border-white/[0.08] rounded-lg p-8 lg:p-10">
            <div className="space-y-5">
              <p className="text-xs tracking-[0.16em] text-[#D4AF37] font-medium">
                {t.hero.eyebrow}
              </p>
              <GoldTextReveal
                as="h1"
                text={t.hero.headline}
                active={heroReady}
                triggerOnView={false}
                className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] leading-[1.08] font-semibold text-balance tracking-tight"
              />
              <p className="text-base text-[#A19E95] leading-relaxed max-w-xl">
                {t.hero.subheadline}
              </p>
            </div>

            <div className="pt-8 mt-8 border-t border-white/[0.08] flex flex-wrap items-center gap-4">
              <a
                href="#live-events"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#D4AF37] text-[#0B0B0D] rounded-md hover:bg-[#E2C15A] transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t.hero.primaryCta}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </a>
              <button
                type="button"
                onClick={() =>
                  onRequestQuote({
                    targetType: 'full_event',
                    targetId: 'concierge_casablanca',
                    targetName: 'EVENT PRO Concierge Casablanca',
                    defaultCity: 'casablanca',
                  })
                }
                className="px-5 py-3 text-sm font-medium text-[#F5F2EB] border border-white/[0.14] rounded-md hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0"
              >
                {t.hero.secondaryCta}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 min-h-[300px] lg:min-h-[440px]">
            <div className="relative h-full w-full rounded-lg overflow-hidden border border-white/[0.08] bg-[#151519]">
              <img
                src="/src/assets/images/hero_casablanca_gala_1796308120387.jpg"
                alt="EVENT PRO Casablanca Gala Reception"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B0B0D]/85 via-[#0B0B0D]/20 to-transparent"
              />
              <div className="absolute bottom-6 start-6 end-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono-tabular text-xs tracking-[0.2em] text-[#D4AF37]">
                    {t.hero.slogan}
                  </p>
                  <p className="font-display text-2xl text-[#F5F2EB] mt-1">
                    {pickText(CITIES.casablanca, lang)} · Anfa · Corniche · CFC
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Market Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border border-white/[0.08] bg-[#151519] rounded-lg divide-y lg:divide-y-0 lg:divide-x rtl:lg:divide-x-reverse divide-white/[0.08]">
          <div className="p-6">
            <p className="text-xs text-[#A19E95]">{t.metrics.events}</p>
            <p className="font-mono-tabular text-2xl sm:text-3xl font-semibold text-[#F5F2EB] mt-2">
              {analytics.totalEvents}
            </p>
          </div>
          <div className="p-6">
            <p className="text-xs text-[#A19E95]">{t.metrics.venues}</p>
            <p className="font-mono-tabular text-2xl sm:text-3xl font-semibold text-[#F5F2EB] mt-2">
              {analytics.totalVenues}
            </p>
          </div>
          <div className="p-6">
            <p className="text-xs text-[#A19E95]">{t.metrics.providers}</p>
            <p className="font-mono-tabular text-2xl sm:text-3xl font-semibold text-[#F5F2EB] mt-2">
              {analytics.totalProviders}
            </p>
          </div>
          <div className="p-6">
            <p className="text-xs text-[#A19E95]">{t.metrics.volume}</p>
            <p className="font-mono-tabular text-2xl sm:text-3xl font-semibold text-[#D4AF37] mt-2">
              {formatMAD(analytics.confirmedVolumeMAD, lang)}
            </p>
          </div>
        </div>
      </section>

      {/* Live Events & Ticketing */}
      <section id="live-events" className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
          <div className="space-y-1.5">
            <GoldTextReveal
              as="h2"
              text={t.discover.sectionTitle}
              className="font-display text-3xl sm:text-4xl font-semibold text-balance"
            />
            <p className="text-sm text-[#A19E95]">{t.discover.sectionSubtitle}</p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative min-w-[240px]">
              <Search className="w-4 h-4 text-[#6E6B64] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={t.discover.searchPlaceholder}
                className="w-full ps-9 pe-3 py-2 text-sm bg-[#151519] border border-white/[0.1] rounded-md text-[#F5F2EB] placeholder:text-[#6E6B64] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>
        </div>

        {/* Category Filter Segmented Controls */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#151519] border border-white/[0.08] rounded-md w-fit">
          {(['all', 'gala', 'conference', 'wedding', 'cultural'] as const).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onCategoryChange(cat)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#D4AF37] text-[#0B0B0D]'
                    : 'text-[#A19E95] hover:text-[#F5F2EB]'
                }`}
              >
                {pickText(CATEGORIES[cat], lang)}
              </button>
            );
          })}
        </div>

        {events.length === 0 ? (
          <div className="p-12 text-center bg-[#151519] border border-white/[0.08] rounded-lg space-y-4">
            <p className="text-sm text-[#A19E95]">{t.discover.noResults}</p>
            <button
              type="button"
              onClick={onResetFilters}
              className="px-4 py-2 text-xs font-medium bg-[#0B0B0D] border border-white/[0.14] text-[#F5F2EB] rounded-md hover:border-[#D4AF37]"
            >
              {t.discover.resetFilters}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {events.map((ev) => {
              const remaining = Math.max(0, ev.capacity - ev.seatsSold);
              const isSoldOut = ev.status === 'sold_out' || remaining === 0;
              return (
                <article
                  key={ev.id}
                  className="group bg-[#151519] border border-white/[0.08] rounded-lg overflow-hidden flex flex-col justify-between hover:border-[#D4AF37]/40 transition-colors"
                >
                  <div>
                    <MediaFrame
                      src={ev.imageUrl}
                      alt={pickText(ev.title, lang)}
                      subtitle={`${pickText(CITIES[ev.city], lang)} · ${ev.date}`}
                      aspectClass="aspect-[16/10]"
                    />
                    <div className="p-6 space-y-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#A19E95]">
                        <span className="text-[#D4AF37] font-medium">
                          {pickText(CATEGORIES[ev.category], lang)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{pickText(CITIES[ev.city], lang)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{pickText(ev.district, lang)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          {ev.date} · {ev.time}
                        </span>
                      </div>

                      <h3 className="font-display text-2xl font-semibold text-[#F5F2EB] leading-snug text-balance">
                        {pickText(ev.title, lang)}
                      </h3>
                      <p className="text-sm text-[#A19E95] leading-relaxed line-clamp-2">
                        {pickText(ev.description, lang)}
                      </p>

                      <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6E6B64]">
                        <span>{ev.venueName}</span>
                        <span aria-hidden="true">/</span>
                        <span className="font-mono-tabular text-[#A19E95]">
                          {remaining} {t.discover.seatsLeft}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-4 border-t border-white/[0.08] flex items-center justify-between gap-4">
                    <div>
                      <span className="block text-[11px] text-[#A19E95]">{t.discover.fromPrice}</span>
                      <span className="font-mono-tabular text-lg font-semibold text-[#D4AF37]">
                        {formatMAD(ev.priceMAD, lang)}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={isSoldOut}
                      onClick={() => onBookEvent(ev)}
                      className="px-5 py-2.5 text-xs font-semibold bg-[#D4AF37] text-[#0B0B0D] rounded-md hover:bg-[#E2C15A] disabled:bg-[#27272E] disabled:text-[#6E6B64] transition-colors whitespace-nowrap shrink-0"
                    >
                      {isSoldOut ? t.discover.soldOutBtn : t.discover.reserveBtn}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Premium Animated Statistics Section */}
      <PremiumStatsSection lang={lang} analytics={analytics} />

      {/* Horizontal Reception Halls Carousel */}
      <VenuesCarouselSection
        lang={lang}
        venues={venues}
        onRequestQuote={onRequestQuote}
        onViewAllVenues={onViewAllVenues}
      />

      {/* Interactive Before & After Scenography Comparison */}
      <BeforeAfterGallerySection lang={lang} onRequestQuote={onRequestQuote} />

      {/* Masonry Portfolio Gallery */}
      <MasonryGallerySection lang={lang} onRequestQuote={onRequestQuote} />

      {/* Scroll-Driven Event Preparation Timeline */}
      <EventTimelineSection lang={lang} onRequestQuote={onRequestQuote} />

      {/* Editorial 01-04 Platform Architecture */}
      <section className="space-y-8 pt-6 border-t border-white/[0.08]">
        <div className="max-w-2xl space-y-2">
          <GoldTextReveal
            as="h2"
            text={t.discover.pillarsTitle}
            className="font-display text-3xl sm:text-4xl font-semibold text-balance"
          />
          <p className="text-sm text-[#A19E95]">{t.discover.pillarsSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {t.discover.pillars.map((pillar) => (
            <div
              key={pillar.num}
              className="p-6 bg-[#151519] border border-white/[0.08] rounded-lg space-y-3"
            >
              <span className="font-mono-tabular text-sm text-[#D4AF37] font-medium block">
                {pillar.num}
              </span>
              <h3 className="text-base font-semibold text-[#F5F2EB]">{pillar.title}</h3>
              <p className="text-sm text-[#A19E95] leading-relaxed">{pillar.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
