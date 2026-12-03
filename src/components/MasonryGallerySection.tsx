import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { CITIES, pickText, UI_COPY } from '../i18n/translations';
import type { CityId, Language, LocalizedText } from '../types';
import { GoldTextReveal } from './GoldTextReveal';
import type { QuoteTarget } from './QuoteModal';

export type GalleryCategory = 'weddings' | 'decorations' | 'soirees' | 'corporate';

interface GalleryItem {
  id: string;
  category: GalleryCategory;
  city: Exclude<CityId, 'all'>;
  title: LocalizedText;
  caption: LocalizedText;
  imageUrl: string;
  aspectClass: string;
}

const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal_wedding_aisle',
    category: 'weddings',
    city: 'casablanca',
    title: {
      fr: 'Allée Florale & Lanternes d’Anfa',
      ar: 'ممر الزهور والفوانيس بأنفا',
      en: 'Anfa Floral Ceremony Aisle',
    },
    caption: {
      fr: 'Arches florales ivoire et lanternes en laiton ciselé au crépuscule.',
      ar: 'أقواس زهرية عاجية وفوانيس نحاسية مضاءة عند الغسق.',
      en: 'Ivory floral arches and handcrafted brass lanterns at twilight.',
    },
    imageUrl: '/src/assets/images/masonry_wedding_ceremony_1796310082006.jpg',
    aspectClass: 'aspect-[3/4]',
  },
  {
    id: 'gal_corp_forum',
    category: 'corporate',
    city: 'casablanca',
    title: {
      fr: 'Réception Exécutive & Sommet CFC',
      ar: 'استقبال تنفيذي وقمة القطب المالي',
      en: 'Executive Summit Networking Reception',
    },
    caption: {
      fr: 'Scénographie architecturale sombre et éclairage scénique doré pour dirigeants.',
      ar: 'سينوغرافيا معمارية داكنة وإضاءة ذهبية مخصصة لصناع القرار.',
      en: 'Dark architectural staging with warm golden stage lighting for executives.',
    },
    imageUrl: '/src/assets/images/masonry_corporate_forum_1796310082593.jpg',
    aspectClass: 'aspect-[16/9]',
  },
  {
    id: 'gal_soiree_lounge',
    category: 'soirees',
    city: 'casablanca',
    title: {
      fr: 'Soirée Privée & Cocktail Corniche',
      ar: 'أمسية خاصة وكوكتيل الكورنيش',
      en: 'Private Twilight Cocktail Soiree',
    },
    caption: {
      fr: 'Bar en marbre noir et vue nocturne sur la Mosquée Hassan II.',
      ar: 'بار من الرخام الأسود وإطلالة ليلية على مسجد الحسن الثاني.',
      en: 'Black marble bar lounge overlooking Hassan II Mosque at dusk.',
    },
    imageUrl: '/src/assets/images/masonry_soiree_lounge_1796310083946.jpg',
    aspectClass: 'aspect-square',
  },
  {
    id: 'gal_decor_table',
    category: 'decorations',
    city: 'casablanca',
    title: {
      fr: 'Art de la Table Or & Obsidienne',
      ar: 'فن تزيين الموائد بالذهب والأسود',
      en: 'Obsidian & Brushed Gold Tablescape',
    },
    caption: {
      fr: 'Candélabres sculptés, orchidées blanches et verrerie cristal sur lin noir.',
      ar: 'شمعدانات نحاسية منحوتة، أزهار الأوركيد البيضاء وأواني كريستال.',
      en: 'Sculpted brass candelabras, white orchids, and crystal stemware on black linen.',
    },
    imageUrl: '/src/assets/images/masonry_decor_tablescape_1796310082828.jpg',
    aspectClass: 'aspect-[3/4]',
  },
  {
    id: 'gal_decor_chandeliers',
    category: 'decorations',
    city: 'marrakech',
    title: {
      fr: 'Lustres Monumentaux & Draperies Soie',
      ar: 'ثريات نحاسية ضخمة وستائر حريرية',
      en: 'Monumental Brass Chandeliers & Drapery',
    },
    caption: {
      fr: 'Installation suspendue sur mesure et chemin de bougies sur ardoise.',
      ar: 'تصميم معلق مخصص وممر شموع على أرضية داكنة.',
      en: 'Custom suspended Moroccan brass lanterns with warm silk ceiling drapery.',
    },
    imageUrl: '/src/assets/images/masonry_decor_chandeliers_1796310084264.jpg',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'gal_soiree_rooftop',
    category: 'soirees',
    city: 'casablanca',
    title: {
      fr: 'Terrasse Océan Aïn Diab',
      ar: 'شرفة المحيط عين الذئاب',
      en: 'Ain Diab Oceanfront Terrace Party',
    },
    caption: {
      fr: 'Soirée d’entreprise en plein air face à l’Atlantique sous pergola illuminée.',
      ar: 'أمسية شركات في الهواء الطلق قبالة المحيط الأطلسي.',
      en: 'Open-air corporate evening under an amber-lit coastal pergola.',
    },
    imageUrl: '/src/assets/images/venue_corniche_rooftop_1796308120130.jpg',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'gal_wedding_banquet',
    category: 'weddings',
    city: 'marrakech',
    title: {
      fr: 'Dîner de Mariage Royal aux Chandelles',
      ar: 'عشاء زفاف ملكي على ضوء الشموع',
      en: 'Candlelit Royal Wedding Banquet',
    },
    caption: {
      fr: 'Longues tables d’apparat, lanternes dorées et voiles ivoire.',
      ar: 'موائد فاخرة طويلة، فوانيس ذهبية وستائر عاجية.',
      en: 'Long imperial banquet tables framed by brass lanterns and ivory drapes.',
    },
    imageUrl: '/src/assets/images/event_luxury_wedding_1796308120957.jpg',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'gal_corp_auditorium',
    category: 'corporate',
    city: 'casablanca',
    title: {
      fr: 'Plénière & Conférence Technologique',
      ar: 'جلسة عامة ومؤتمر تكنولوجي',
      en: 'Keynote Auditorium Production',
    },
    caption: {
      fr: 'Scène panoramique 4K et acoustique de précision pour 550 participants.',
      ar: 'منصة بانورامية بدقة 4K وهندسة صوتية لـ 550 مشاركاً.',
      en: 'Panoramic 4K LED staging and precision acoustics for 550 delegates.',
    },
    imageUrl: '/src/assets/images/event_tech_summit_1796308120139.jpg',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'gal_decor_gastronomy',
    category: 'decorations',
    city: 'rabat',
    title: {
      fr: 'Dressage Gastronomique Haute Couture',
      ar: 'تقديم أطباق ضيافة فاخرة',
      en: 'Signature Gala Culinary Plating',
    },
    caption: {
      fr: 'Cuisine franco-marocaine servie sur grès noir mat.',
      ar: 'مطبخ مغربي فرنسي راقٍ يقدم على خزف أسود مطفي.',
      en: 'Franco-Moroccan fine dining plated on matte obsidian stoneware.',
    },
    imageUrl: '/src/assets/images/provider_gastronomy_1796308120223.jpg',
    aspectClass: 'aspect-[4/3]',
  },
];

interface MasonryGallerySectionProps {
  lang: Language;
  onRequestQuote: (target: QuoteTarget) => void;
}

export function MasonryGallerySection({ lang, onRequestQuote }: MasonryGallerySectionProps) {
  const t = UI_COPY[lang].discover.gallerySection;
  const [filter, setFilter] = useState<'all' | GalleryCategory>('all');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const filteredItems = GALLERY_ITEMS.filter((item) =>
    filter === 'all' ? true : item.category === filter
  );

  useEffect(() => {
    if (selectedIndex === null) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredItems.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length
        );
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex, filteredItems.length]);

  const activeItem = selectedIndex !== null ? filteredItems[selectedIndex] : null;

  return (
    <section className="space-y-8 pt-6 border-t border-white/[0.08]">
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

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#151519] border border-white/[0.08] rounded-md w-fit">
          {(['all', 'weddings', 'decorations', 'soirees', 'corporate'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setFilter(cat);
                setSelectedIndex(null);
              }}
              className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                filter === cat
                  ? 'bg-[#D4AF37] text-[#0B0B0D]'
                  : 'text-[#A19E95] hover:text-[#F5F2EB]'
              }`}
            >
              {t.filters[cat]}
            </button>
          ))}
        </div>
      </div>

      {/* True Staggered Masonry Columns */}
      <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
        {filteredItems.map((item, idx) => (
          <figure
            key={item.id}
            onClick={() => setSelectedIndex(idx)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setSelectedIndex(idx);
              }
            }}
            className="break-inside-avoid group relative overflow-hidden rounded-lg border border-white/[0.1] bg-[#151519] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
          >
            <div className={`relative w-full overflow-hidden ${item.aspectClass}`}>
              <img
                src={item.imageUrl}
                alt={pickText(item.title, lang)}
                referrerPolicy="no-referrer"
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B0B0D]/90 via-[#0B0B0D]/25 to-transparent opacity-85 group-hover:opacity-95 transition-opacity"
              />

              <div className="absolute top-3 end-3 w-8 h-8 rounded-md bg-black/60 border border-white/15 flex items-center justify-center text-[#D4AF37] opacity-0 group-hover:opacity-100 transition-opacity">
                <Maximize2 className="w-4 h-4" />
              </div>

              <figcaption className="absolute bottom-0 start-0 end-0 p-5 space-y-1">
                <div className="flex items-center gap-2 text-[11px] text-[#D4AF37] font-medium">
                  <span>{t.filters[item.category]}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#F5F2EB]/75">{pickText(CITIES[item.city], lang)}</span>
                </div>
                <p className="font-display text-xl font-semibold text-[#F5F2EB] leading-snug">
                  {pickText(item.title, lang)}
                </p>
                <p className="text-xs text-[#A19E95] line-clamp-2">
                  {pickText(item.caption, lang)}
                </p>
              </figcaption>
            </div>
          </figure>
        ))}
      </div>

      {/* Lightbox Modal */}
      {activeItem && selectedIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedIndex(null)}
        >
          <div
            className="w-full max-w-4xl bg-[#151519] border border-white/[0.12] rounded-lg overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08]">
              <div className="flex items-center gap-2 text-xs text-[#A19E95]">
                <span className="text-[#D4AF37] font-medium">
                  {t.filters[activeItem.category]}
                </span>
                <span aria-hidden="true">·</span>
                <span>{pickText(CITIES[activeItem.city], lang)}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {selectedIndex + 1} / {filteredItems.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                aria-label={t.closeLightbox}
                className="p-1.5 text-[#A19E95] hover:text-[#F5F2EB] rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative bg-[#0B0B0D] flex items-center justify-center max-h-[65vh] overflow-hidden">
              <img
                src={activeItem.imageUrl}
                alt={pickText(activeItem.title, lang)}
                referrerPolicy="no-referrer"
                className="max-h-[65vh] w-auto object-contain"
              />

              {filteredItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIndex(
                        (selectedIndex - 1 + filteredItems.length) % filteredItems.length
                      )
                    }
                    aria-label="Previous"
                    className="absolute start-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-md bg-black/70 border border-white/15 flex items-center justify-center text-[#F5F2EB] hover:border-[#D4AF37] hover:text-[#D4AF37]"
                  >
                    <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIndex((selectedIndex + 1) % filteredItems.length)
                    }
                    aria-label="Next"
                    className="absolute end-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-md bg-black/70 border border-white/15 flex items-center justify-center text-[#F5F2EB] hover:border-[#D4AF37] hover:text-[#D4AF37]"
                  >
                    <ChevronRight className="w-5 h-5 rtl:rotate-180" />
                  </button>
                </>
              )}
            </div>

            <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/[0.08]">
              <div className="space-y-1">
                <h3 className="font-display text-2xl font-semibold text-[#F5F2EB]">
                  {pickText(activeItem.title, lang)}
                </h3>
                <p className="text-sm text-[#A19E95]">{pickText(activeItem.caption, lang)}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const chosen = activeItem;
                  setSelectedIndex(null);
                  onRequestQuote({
                    targetType: 'full_event',
                    targetId: chosen.id,
                    targetName: pickText(chosen.title, lang),
                    defaultCity: chosen.city,
                  });
                }}
                className="px-5 py-2.5 text-xs font-semibold bg-[#D4AF37] text-[#0B0B0D] rounded-md hover:bg-[#E2C15A] transition-colors whitespace-nowrap shrink-0"
              >
                {t.requestSimilar}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
