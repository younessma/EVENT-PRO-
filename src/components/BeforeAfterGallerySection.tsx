import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { CITIES, pickText, UI_COPY } from '../i18n/translations';
import type { CityId, Language, LocalizedText } from '../types';
import { GoldTextReveal } from './GoldTextReveal';
import type { QuoteTarget } from './QuoteModal';

interface TransformationCase {
  id: string;
  city: Exclude<CityId, 'all'>;
  title: LocalizedText;
  subtitle: LocalizedText;
  specs: LocalizedText;
  beforeImage: string;
  afterImage: string;
}

const TRANSFORMATIONS: TransformationCase[] = [
  {
    id: 'tr_anfa_ballroom',
    city: 'casablanca',
    title: {
      fr: 'Palais d’Anfa — Métamorphose Dîner de Gala',
      ar: 'قصر أنفا — تحول قاعة العشاء الفاخر',
      en: 'Palais d’Anfa — Black-Tie Gala Transformation',
    },
    subtitle: {
      fr: 'Installation de 420 couverts sur tables noires laquées, compositions d’orchidées blanches, éclairage architectural laiton et scène acoustique.',
      ar: 'تجهيز 420 مقعداً على موائد سوداء فاخرة مع تنسيقات الأوركيد البيضاء وإضاءة معمارية دافئة.',
      en: '420-seat black-lacquer banquet setup with white orchid florals, recessed brass uplighting, and acoustic stage.',
    },
    specs: {
      fr: '14 heures de montage · Éclairage DMX · 420 couverts',
      ar: '14 ساعة تركيب · إضاءة معمارية · 420 ضيفاً',
      en: '14h build time · DMX lighting · 420 seated',
    },
    beforeImage: '/src/assets/images/transform_anfa_before_1796310694509.jpg',
    afterImage: '/src/assets/images/venue_anfa_palace_1796308118388.jpg',
  },
  {
    id: 'tr_royal_chandeliers',
    city: 'marrakech',
    title: {
      fr: 'Grand Salon Royal — Draperies Soie & Lustres Laiton',
      ar: 'الصالون الملكي — ستائر حريرية وثريات نحاسية',
      en: 'Grand Royal Hall — Silk Drapery & Brass Chandeliers',
    },
    subtitle: {
      fr: 'Vélum plissé sous charpente, suspension de 18 lustres marocains ciselés, allée de lanternes aux chandelles et mobilier doré.',
      ar: 'سقف حريري مكسو، 18 ثريا نحاسية مغربية منقوشة وممر فوانيس مضاءة بالشموع.',
      en: 'Pleated ceiling silk canopy, 18 suspended Moroccan brass lanterns, candlelit slate aisle, and gilded seating.',
    },
    specs: {
      fr: '22 heures de scénographie · 18 lustres artisanaux · 350 invités',
      ar: '22 ساعة سينوغرافيا · 18 ثريا تقليدية · 350 ضيفاً',
      en: '22h rigging · 18 bespoke chandeliers · 350 guests',
    },
    beforeImage: '/src/assets/images/transform_gala_before_1796310696452.jpg',
    afterImage: '/src/assets/images/masonry_decor_chandeliers_1796310084264.jpg',
  },
];

interface BeforeAfterGallerySectionProps {
  lang: Language;
  onRequestQuote: (target: QuoteTarget) => void;
}

export function BeforeAfterGallerySection({
  lang,
  onRequestQuote,
}: BeforeAfterGallerySectionProps) {
  const t = UI_COPY[lang].discover.beforeAfterSection;
  const [activeCaseIndex, setActiveCaseIndex] = useState(0);
  const [sliderPos, setSliderPos] = useState(52);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const activeCase = TRANSFORMATIONS[activeCaseIndex];

  function updateFromClientX(clientX: number) {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.min(98, Math.max(2, rawPct));
    setSliderPos(Math.round(clamped * 10) / 10);
  }

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateFromClientX(e.clientX);
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!isDragging) return;
    updateFromClientX(e.clientX);
  }

  function handlePointerUp(e: PointerEvent<HTMLDivElement>) {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSliderPos((p) => Math.max(0, p - 4));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSliderPos((p) => Math.min(100, p + 4));
    }
  }

  return (
    <section className="space-y-6 pt-6 border-t border-white/[0.08]">
      {/* Header & Case Selector */}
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
          <p className="text-sm text-[#A19E95]">{t.subtitle}</p>
        </div>

        {/* Transformation Switcher */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#151519] border border-white/[0.08] rounded-md w-fit">
          {TRANSFORMATIONS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveCaseIndex(idx);
                setSliderPos(52);
              }}
              className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                activeCaseIndex === idx
                  ? 'bg-[#D4AF37] text-[#0B0B0D]'
                  : 'text-[#A19E95] hover:text-[#F5F2EB]'
              }`}
            >
              0{idx + 1}. {pickText(CITIES[item.city], lang)}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Comparison Stage */}
      <div className="bg-[#151519] border border-white/[0.1] rounded-lg overflow-hidden">
        <div
          ref={containerRef}
          role="slider"
          tabIndex={0}
          aria-label={t.title}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(sliderPos)}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onKeyDown={handleKeyDown}
          className="relative w-full aspect-[4/3] lg:aspect-[16/9] max-h-[600px] select-none touch-none overflow-hidden cursor-ew-resize bg-[#0B0B0D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
        >
          {/* Layer 1 (Base): BEFORE (Empty Architectural Room) */}
          <img
            src={activeCase.beforeImage}
            alt={`${pickText(activeCase.title, lang)} — ${t.beforeLabel}`}
            referrerPolicy="no-referrer"
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />

          {/* Layer 2 (Overlay Clipped): AFTER (Decorated Hall) */}
          <div
            className={`absolute inset-0 pointer-events-none ${
              isDragging ? '' : 'transition-[clip-path] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]'
            }`}
            style={{
              clipPath: `inset(0 ${100 - sliderPos}% 0 0)`,
            }}
          >
            <img
              src={activeCase.afterImage}
              alt={`${pickText(activeCase.title, lang)} — ${t.afterLabel}`}
              referrerPolicy="no-referrer"
              draggable={false}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Subtle Top Contrast Scrim for Labels */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/70 to-transparent pointer-events-none"
          />

          {/* Top Labels: After (left) & Before (right) — directional physical alignment */}
          <div
            className={`absolute top-4 left-4 z-10 px-3 py-1.5 bg-black/70 backdrop-blur-sm border border-[#D4AF37]/40 rounded text-xs font-medium text-[#D4AF37] pointer-events-none transition-opacity duration-200 ${
              sliderPos < 16 ? 'opacity-0' : 'opacity-100'
            }`}
          >
            {t.afterLabel}
          </div>

          <div
            className={`absolute top-4 right-4 z-10 px-3 py-1.5 bg-black/70 backdrop-blur-sm border border-white/20 rounded text-xs font-medium text-[#F5F2EB] pointer-events-none transition-opacity duration-200 ${
              sliderPos > 84 ? 'opacity-0' : 'opacity-100'
            }`}
          >
            {t.beforeLabel}
          </div>

          {/* Interactive Gold Reveal Seam & Handle */}
          <div
            aria-hidden="true"
            className={`absolute inset-y-0 z-20 pointer-events-none ${
              isDragging ? '' : 'transition-[left] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]'
            }`}
            style={{ left: `${sliderPos}%` }}
          >
            {/* Vertical gold line with luminous edge */}
            <div className="absolute inset-y-0 -translate-x-1/2 w-[2px] bg-[#D4AF37] shadow-[0_0_18px_rgba(212,175,55,0.65)]" />

            {/* Circular handle */}
            <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#0B0B0D] border-2 border-[#D4AF37] shadow-xl flex items-center justify-center text-[#D4AF37]">
              <MoveHorizontal className="w-5 h-5" strokeWidth={1.75} />
            </div>
          </div>
        </div>

        {/* Bottom Caption, Presets & CTA Bar */}
        <div className="p-6 border-t border-white/[0.08] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#A19E95]">
              <span className="text-[#D4AF37] font-medium">
                {pickText(CITIES[activeCase.city], lang)}
              </span>
              <span aria-hidden="true">·</span>
              <span>{pickText(activeCase.specs, lang)}</span>
            </div>
            <h3 className="font-display text-2xl font-semibold text-[#F5F2EB]">
              {pickText(activeCase.title, lang)}
            </h3>
            <p className="text-sm text-[#A19E95] leading-relaxed">
              {pickText(activeCase.subtitle, lang)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {/* Quick Reveal Presets */}
            <div className="flex items-center gap-1 p-1 bg-[#0B0B0D] border border-white/[0.08] rounded-md">
              {[
                { label: t.presetAfter, val: 96 },
                { label: t.presetSplit, val: 50 },
                { label: t.presetBefore, val: 4 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setSliderPos(preset.val)}
                  className="px-2.5 py-1 text-[11px] font-mono-tabular text-[#A19E95] hover:text-[#D4AF37] rounded transition-colors whitespace-nowrap"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                onRequestQuote({
                  targetType: 'full_event',
                  targetId: activeCase.id,
                  targetName: pickText(activeCase.title, lang),
                  defaultCity: activeCase.city,
                })
              }
              className="px-5 py-2.5 text-xs font-semibold bg-[#D4AF37] text-[#0B0B0D] rounded-md hover:bg-[#E2C15A] transition-colors whitespace-nowrap shrink-0"
            >
              {t.requestScenography}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
