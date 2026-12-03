import { useState } from 'react';
import { Calculator } from 'lucide-react';
import { CITIES, DISCIPLINES, formatMAD, pickText, UI_COPY } from '../i18n/translations';
import type { Language, ProviderDiscipline, ProviderItem } from '../types';
import { MediaFrame } from './MediaFrame';
import { GoldTextReveal } from './GoldTextReveal';
import type { QuoteTarget } from './QuoteModal';

interface ProvidersViewProps {
  lang: Language;
  providers: ProviderItem[];
  onRequestQuote: (target: QuoteTarget) => void;
}

export function ProvidersView({ lang, providers, onRequestQuote }: ProvidersViewProps) {
  const t = UI_COPY[lang];
  const [discipline, setDiscipline] = useState<'all' | ProviderDiscipline>('all');
  const [guests, setGuests] = useState(150);
  const [tier, setTier] = useState<'essential' | 'executive' | 'prestige'>('executive');

  const filtered = providers.filter((p) =>
    discipline === 'all' ? true : p.discipline === discipline
  );

  const perGuestBase = tier === 'prestige' ? 1450 : tier === 'executive' ? 880 : 490;
  const productionFixed = tier === 'prestige' ? 95000 : tier === 'executive' ? 52000 : 24000;
  const estimatedSubtotal = guests * perGuestBase + productionFixed;
  const estimatedTotalTTC = Math.round(estimatedSubtotal * 1.2);

  return (
    <div className="space-y-10">
      <div className="border-b border-white/[0.08] pb-6 space-y-1.5">
        <GoldTextReveal
          as="h1"
          text={t.providers.title}
          triggerOnView={false}
          className="font-display text-3xl sm:text-4xl font-semibold text-balance"
        />
        <p className="text-sm text-[#A19E95] max-w-2xl">{t.providers.subtitle}</p>
      </div>

      {/* Interactive MAD Budget Estimator */}
      <section className="p-6 bg-[#151519] border border-[#D4AF37]/30 rounded-lg grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-4 space-y-1">
          <div className="flex items-center gap-2 text-[#D4AF37]">
            <Calculator className="w-4 h-4" />
            <h2 className="text-sm font-semibold text-[#F5F2EB]">{t.providers.calculatorTitle}</h2>
          </div>
          <p className="text-xs text-[#A19E95]">
            {pickText(CITIES.casablanca, lang)} · Catering · AV · Scenography · Protocol
          </p>
        </div>

        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="flex justify-between text-xs text-[#A19E95] mb-1.5">
              <span>{t.providers.calculatorGuests}</span>
              <span className="font-mono-tabular text-[#F5F2EB]">{guests}</span>
            </label>
            <input
              type="range"
              min={30}
              max={800}
              step={10}
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="w-full accent-[#D4AF37]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#A19E95] mb-1.5">
              {t.providers.calculatorTier}
            </label>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[#0B0B0D] rounded-md">
              {(
                [
                  { id: 'essential', label: t.providers.tierEssential },
                  { id: 'executive', label: t.providers.tierExecutive },
                  { id: 'prestige', label: t.providers.tierPrestige },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTier(opt.id)}
                  className={`py-1.5 px-2 text-[11px] font-medium rounded transition-colors truncate ${
                    tier === opt.id ? 'bg-[#D4AF37] text-[#0B0B0D]' : 'text-[#A19E95] hover:text-[#F5F2EB]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-3 lg:text-end space-y-0.5">
          <span className="block text-xs text-[#A19E95]">{t.providers.calculatorEstimate}</span>
          <span className="font-mono-tabular text-2xl font-semibold text-[#D4AF37]">
            {formatMAD(estimatedTotalTTC, lang)}
          </span>
        </div>
      </section>

      {/* Discipline Filters */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#151519] border border-white/[0.08] rounded-md w-fit">
        {(['all', 'catering', 'scenography', 'audiovisual', 'security'] as const).map((disc) => (
          <button
            key={disc}
            type="button"
            onClick={() => setDiscipline(disc)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              discipline === disc
                ? 'bg-[#D4AF37] text-[#0B0B0D]'
                : 'text-[#A19E95] hover:text-[#F5F2EB]'
            }`}
          >
            {pickText(DISCIPLINES[disc], lang)}
          </button>
        ))}
      </div>

      {/* Providers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((prov) => (
          <article
            key={prov.id}
            className="group bg-[#151519] border border-white/[0.08] rounded-lg overflow-hidden flex flex-col justify-between"
          >
            <div>
              <MediaFrame
                src={prov.imageUrl}
                alt={pickText(prov.name, lang)}
                subtitle={pickText(DISCIPLINES[prov.discipline], lang)}
                aspectClass="aspect-[16/9]"
              />
              <div className="p-6 space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#A19E95]">
                  <span className="text-[#D4AF37] font-medium">
                    {pickText(DISCIPLINES[prov.discipline], lang)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{pickText(CITIES[prov.city], lang)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">
                    {prov.completedEvents} {t.providers.completed}
                  </span>
                </div>

                <h3 className="font-display text-2xl font-semibold text-[#F5F2EB]">
                  {pickText(prov.name, lang)}
                </h3>
                <p className="text-sm text-[#A19E95] leading-relaxed">
                  {pickText(prov.description, lang)}
                </p>

                <div className="space-y-2 pt-2 border-t border-white/[0.08]">
                  <p className="text-xs font-medium text-[#A19E95]">{t.providers.packages}</p>
                  <div className="space-y-1.5">
                    {prov.packages.map((pkg, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs">
                        <span className="text-[#F5F2EB]">{pickText(pkg.name, lang)}</span>
                        <span className="font-mono-tabular text-[#D4AF37] font-medium">
                          {formatMAD(pkg.priceMAD, lang)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-white/[0.08] flex items-center justify-between gap-4">
              <div className="text-xs text-[#A19E95]">
                {t.providers.leadTime}:{' '}
                <span className="font-mono-tabular text-[#F5F2EB]">
                  {prov.leadTimeDays} {t.providers.days}
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  onRequestQuote({
                    targetType: 'provider',
                    targetId: prov.id,
                    targetName: pickText(prov.name, lang),
                    defaultCity: prov.city,
                  })
                }
                className="px-5 py-2.5 text-xs font-semibold bg-[#D4AF37] text-[#0B0B0D] rounded-md hover:bg-[#E2C15A] transition-colors whitespace-nowrap shrink-0"
              >
                {t.providers.requestQuote}
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
