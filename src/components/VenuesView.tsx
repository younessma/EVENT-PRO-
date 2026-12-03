import { useState } from 'react';
import { CalendarCheck2, Check, X } from 'lucide-react';
import { CITIES, formatMAD, pickText, UI_COPY } from '../i18n/translations';
import type { Language, VenueItem } from '../types';
import { MediaFrame } from './MediaFrame';
import { GoldTextReveal } from './GoldTextReveal';
import type { QuoteTarget } from './QuoteModal';

interface VenuesViewProps {
  lang: Language;
  venues: VenueItem[];
  onRequestQuote: (target: QuoteTarget) => void;
}

export function VenuesView({ lang, venues, onRequestQuote }: VenuesViewProps) {
  const t = UI_COPY[lang];
  const [checkDates, setCheckDates] = useState<Record<string, string>>({});

  return (
    <div className="space-y-8">
      <div className="border-b border-white/[0.08] pb-6 space-y-1.5">
        <GoldTextReveal
          as="h1"
          text={t.venues.title}
          triggerOnView={false}
          className="font-display text-3xl sm:text-4xl font-semibold text-balance"
        />
        <p className="text-sm text-[#A19E95] max-w-2xl">{t.venues.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {venues.map((venue) => {
          const pickedDate = checkDates[venue.id] || '';
          const isBooked = pickedDate ? venue.bookedDates.includes(pickedDate) : false;

          return (
            <article
              key={venue.id}
              className="group bg-[#151519] border border-white/[0.08] rounded-lg overflow-hidden flex flex-col justify-between"
            >
              <div>
                <MediaFrame
                  src={venue.imageUrl}
                  alt={pickText(venue.name, lang)}
                  subtitle={`${pickText(CITIES[venue.city], lang)} · ${pickText(venue.district, lang)}`}
                  aspectClass="aspect-[16/10]"
                />
                <div className="p-6 space-y-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#A19E95]">
                    <span className="text-[#D4AF37] font-medium">{pickText(venue.type, lang)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{pickText(CITIES[venue.city], lang)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{pickText(venue.district, lang)}</span>
                  </div>

                  <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
                    {pickText(venue.name, lang)}
                  </h2>

                  <p className="text-sm text-[#A19E95] leading-relaxed">
                    {pickText(venue.description, lang)}
                  </p>

                  <div className="grid grid-cols-3 gap-3 py-3 border-y border-white/[0.08] text-xs">
                    <div>
                      <span className="block text-[#6E6B64]">{t.venues.seated}</span>
                      <span className="font-mono-tabular text-sm font-semibold text-[#F5F2EB]">
                        {venue.capacitySeated}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[#6E6B64]">{t.venues.cocktail}</span>
                      <span className="font-mono-tabular text-sm font-semibold text-[#F5F2EB]">
                        {venue.capacityCocktail}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[#6E6B64]">{t.discover.fromPrice}</span>
                      <span className="font-mono-tabular text-sm font-semibold text-[#D4AF37]">
                        {formatMAD(venue.basePriceMAD, lang)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-[#A19E95]">{t.venues.amenities}</p>
                    <p className="text-xs text-[#F5F2EB]/90">
                      {venue.amenities.map((a) => pickText(a, lang)).join(' · ')}
                    </p>
                  </div>

                  {/* Interactive Date Availability Check */}
                  <div className="p-3 bg-[#0B0B0D] border border-white/[0.08] rounded-md space-y-2">
                    <label className="flex items-center gap-2 text-xs text-[#A19E95]">
                      <CalendarCheck2 className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>{t.venues.checkDate}</span>
                    </label>
                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        type="date"
                        value={pickedDate}
                        onChange={(e) =>
                          setCheckDates((prev) => ({ ...prev, [venue.id]: e.target.value }))
                        }
                        className="px-3 py-1.5 text-xs font-mono-tabular bg-[#151519] border border-white/[0.1] rounded text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                      />
                      {pickedDate && (
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                            isBooked ? 'text-red-400' : 'text-emerald-400'
                          }`}
                        >
                          {isBooked ? <X className="w-3.5 h-3.5" /> : <Check className="w-3.5 h-3.5" />}
                          {isBooked ? t.venues.dateBooked : t.venues.dateAvailable}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 border-t border-white/[0.08] flex items-center justify-between gap-4">
                <span className="text-xs text-[#A19E95]">
                  {formatMAD(venue.basePriceMAD, lang)} {t.venues.perDay}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onRequestQuote({
                      targetType: 'venue',
                      targetId: venue.id,
                      targetName: pickText(venue.name, lang),
                      defaultCity: venue.city,
                    })
                  }
                  className="px-5 py-2.5 text-xs font-semibold bg-[#D4AF37] text-[#0B0B0D] rounded-md hover:bg-[#E2C15A] transition-colors whitespace-nowrap shrink-0"
                >
                  {t.venues.requestQuote}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
