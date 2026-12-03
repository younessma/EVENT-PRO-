import { useCallback, useEffect, useState } from 'react';
import { Menu, User, X } from 'lucide-react';
import { AuthModal } from './components/AuthModal';
import { BookingModal } from './components/BookingModal';
import { BookingsView } from './components/BookingsView';
import { BrandKitModal } from './components/BrandKitModal';
import { BrandLogo } from './components/BrandLogo';
import { DiscoverView } from './components/DiscoverView';
import { LoadingScreen } from './components/LoadingScreen';
import { ProvidersView } from './components/ProvidersView';
import { QuoteModal, type QuoteTarget } from './components/QuoteModal';
import { StudioView } from './components/StudioView';
import { VenuesView } from './components/VenuesView';
import { WelcomeModal } from './components/WelcomeModal';
import { CITIES, pickText, ROLES, UI_COPY } from './i18n/translations';
import type {
  BookingItem,
  CityId,
  EventCategory,
  EventItem,
  Language,
  PlatformAnalytics,
  ProviderItem,
  QuoteItem,
  UserProfile,
  UserRole,
  VenueItem,
} from './types';

type ActiveSection = 'discover' | 'venues' | 'providers' | 'studio' | 'bookings';

const INITIAL_ANALYTICS: PlatformAnalytics = {
  totalEvents: 0,
  totalVenues: 0,
  totalProviders: 0,
  totalBookingsCount: 0,
  confirmedVolumeMAD: 0,
  occupancyRate: 0,
  pendingQuotesCount: 0,
};

export default function App() {
  const [lang, setLang] = useState<Language>('fr');
  const [section, setSection] = useState<ActiveSection>('discover');
  const [city, setCity] = useState<CityId>('casablanca');
  const [category, setCategory] = useState<'all' | EventCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // In-memory auth session (never persisted in localStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);

  // Live API Data
  const [events, setEvents] = useState<EventItem[]>([]);
  const [venues, setVenues] = useState<VenueItem[]>([]);
  const [providers, setProviders] = useState<ProviderItem[]>([]);
  const [analytics, setAnalytics] = useState<PlatformAnalytics>(INITIAL_ANALYTICS);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [quotes, setQuotes] = useState<QuoteItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals & Mobile drawer
  const [showSplash, setShowSplash] = useState(true);
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [bookingTarget, setBookingTarget] = useState<EventItem | null>(null);
  const [quoteTarget, setQuoteTarget] = useState<QuoteTarget | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [brandKitOpen, setBrandKitOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const t = UI_COPY[lang];

  // Sync HTML lang + RTL direction
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const fetchCatalog = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (city !== 'all') params.set('city', city);
      if (category !== 'all') params.set('category', category);
      if (searchQuery.trim()) params.set('q', searchQuery.trim());
      const res = await fetch(`/api/catalog?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setEvents(data.events || []);
        setVenues(data.venues || []);
        setProviders(data.providers || []);
        setAnalytics(data.analytics || INITIAL_ANALYTICS);
      }
    } finally {
      setLoading(false);
    }
  }, [city, category, searchQuery]);

  const fetchPrivateData = useCallback(async (token: string | null) => {
    if (!token) {
      setBookings([]);
      setQuotes([]);
      return;
    }
    const headers = { Authorization: `Bearer ${token}` };
    const [bRes, qRes] = await Promise.all([
      fetch('/api/bookings', { headers }),
      fetch('/api/quotes', { headers }),
    ]);
    if (bRes.ok) {
      const bData = await bRes.json();
      setBookings(bData.bookings || []);
    }
    if (qRes.ok) {
      const qData = await qRes.json();
      setQuotes(qData.quotes || []);
    }
  }, []);

  const switchDemoRole = useCallback(
    async (role: UserRole) => {
      const res = await fetch('/api/auth/demo-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      if (res.ok) {
        const data = await res.json();
        setAuthToken(data.token);
        setCurrentUser(data.user);
        await fetchPrivateData(data.token);
      }
    },
    [fetchPrivateData]
  );

  // Initialize default client session on first mount
  useEffect(() => {
    switchDemoRole('client');
  }, [switchDemoRole]);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  const refreshAll = useCallback(async () => {
    await Promise.all([fetchCatalog(), fetchPrivateData(authToken)]);
  }, [fetchCatalog, fetchPrivateData, authToken]);

  const navItems: { id: ActiveSection; label: string }[] = [
    { id: 'discover', label: t.nav.discover },
    { id: 'venues', label: t.nav.venues },
    { id: 'providers', label: t.nav.providers },
    { id: 'studio', label: t.nav.studio },
    { id: 'bookings', label: t.nav.bookings },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0B0D] text-[#F5F2EB]">
      {showSplash && (
        <LoadingScreen
          lang={lang}
          durationMs={8000}
          onComplete={() => {
            setShowSplash(false);
            try {
              if (!window.localStorage.getItem('eventpro_welcome_seen')) {
                setWelcomeOpen(true);
              }
            } catch {
              setWelcomeOpen(true);
            }
          }}
        />
      )}

      {/* Strict 3-Zone Top Navigation Header */}
      <header className="sticky top-0 z-40 bg-[#0B0B0D]/95 backdrop-blur-md border-b border-white/[0.08]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Logo */}
          <button
            type="button"
            onClick={() => setSection('discover')}
            aria-label="EVENT PRO"
            className="whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded"
          >
            <BrandLogo variant="horizontal" size="md" />
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            {navItems.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b ${
                    active
                      ? 'text-[#D4AF37] border-[#D4AF37]'
                      : 'text-[#A19E95] border-transparent hover:text-[#F5F2EB]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary CTA Action (+ mobile menu trigger on <md) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() =>
                setQuoteTarget({
                  targetType: 'full_event',
                  targetId: 'concierge_casablanca',
                  targetName: 'EVENT PRO Concierge Casablanca',
                  defaultCity: city === 'all' ? 'casablanca' : city,
                })
              }
              className="px-4 py-2 text-xs font-semibold bg-[#D4AF37] text-[#0B0B0D] rounded-md hover:bg-[#E2C15A] transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.cta}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle Menu"
              className="md:hidden p-2 text-[#A19E95] hover:text-[#F5F2EB]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/[0.08] bg-[#151519] px-4 py-3 flex flex-col gap-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSection(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`text-start py-2 text-sm font-medium ${
                  section === item.id ? 'text-[#D4AF37]' : 'text-[#A19E95]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Non-sticky Workspace Control Strip: City Scope, Role/Account & Instant Language */}
      <div className="border-b border-white/[0.06] bg-[#151519]/60">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-4 text-xs">
          {/* City Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[#6E6B64] me-1">{t.toolbar.cityLabel}:</span>
            {(['casablanca', 'all', 'rabat', 'marrakech', 'tanger', 'agadir'] as CityId[]).map(
              (c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCity(c)}
                  className={`px-2.5 py-1 rounded transition-colors whitespace-nowrap ${
                    city === c
                      ? 'bg-[#D4AF37]/15 text-[#D4AF37] font-medium'
                      : 'text-[#A19E95] hover:text-[#F5F2EB]'
                  }`}
                >
                  {pickText(CITIES[c], lang)}
                </button>
              )
            )}
          </div>

          {/* Account + Instant Language Selector (FR / AR / EN) */}
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="inline-flex items-center gap-1.5 text-[#A19E95] hover:text-[#D4AF37] transition-colors whitespace-nowrap"
            >
              <User className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>
                {currentUser
                  ? `${currentUser.name} (${pickText(ROLES[currentUser.role], lang)})`
                  : t.toolbar.accountBtn}
              </span>
            </button>

            <div className="flex items-center gap-1 p-0.5 bg-[#0B0B0D] border border-white/[0.08] rounded">
              {(
                [
                  { code: 'fr', label: 'FR' },
                  { code: 'ar', label: 'العربية' },
                  { code: 'en', label: 'EN' },
                ] as const
              ).map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLang(item.code)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                    lang === item.code
                      ? 'bg-[#D4AF37] text-[#0B0B0D]'
                      : 'text-[#A19E95] hover:text-[#F5F2EB]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-10">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-80 bg-[#151519] border border-white/[0.06] rounded-lg animate-pulse"
              />
            ))}
          </div>
        ) : (
          <>
            {section === 'discover' && (
              <DiscoverView
                lang={lang}
                events={events}
                venues={venues}
                analytics={analytics}
                selectedCategory={category}
                searchQuery={searchQuery}
                heroReady={!showSplash}
                onCategoryChange={setCategory}
                onSearchChange={setSearchQuery}
                onResetFilters={() => {
                  setCity('all');
                  setCategory('all');
                  setSearchQuery('');
                }}
                onBookEvent={(ev) => setBookingTarget(ev)}
                onRequestQuote={(target) => setQuoteTarget(target)}
                onViewAllVenues={() => setSection('venues')}
              />
            )}

            {section === 'venues' && (
              <VenuesView
                lang={lang}
                venues={venues}
                onRequestQuote={(target) => setQuoteTarget(target)}
              />
            )}

            {section === 'providers' && (
              <ProvidersView
                lang={lang}
                providers={providers}
                onRequestQuote={(target) => setQuoteTarget(target)}
              />
            )}

            {section === 'studio' && (
              <StudioView
                lang={lang}
                currentUser={currentUser}
                authToken={authToken}
                events={events}
                venues={venues}
                quotes={quotes}
                analytics={analytics}
                onQuickRole={switchDemoRole}
                onRefresh={refreshAll}
              />
            )}

            {section === 'bookings' && (
              <BookingsView
                lang={lang}
                bookings={bookings}
                quotes={quotes}
                authToken={authToken}
                onExplore={() => setSection('discover')}
                onRefresh={refreshAll}
              />
            )}
          </>
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-white/[0.08] bg-[#0B0B0D] mt-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-xs text-[#A19E95]">
          <div className="space-y-2.5">
            <BrandLogo variant="horizontal" size="md" />
            <p className="font-mono-tabular text-[11px] tracking-[0.18em] text-[#D4AF37]">
              {t.footer.tagline}
            </p>
            <p>{t.footer.hq}</p>
            <button
              type="button"
              onClick={() => setBrandKitOpen(true)}
              className="text-xs text-[#D4AF37] hover:underline pt-0.5"
            >
              {lang === 'ar'
                ? 'الهوية البصرية والشعار (3D / SVG)'
                : lang === 'en'
                  ? 'Brand Identity & Logo Assets (3D / SVG)'
                  : 'Identité de Marque & Logo (3D / SVG)'}
            </button>
          </div>

          <div className="space-y-2">
            <p className="text-[#F5F2EB] font-medium">{t.footer.expansion}</p>
            <p>{t.footer.currencyNote}</p>
            <div className="flex flex-wrap gap-4 pt-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSection(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#D4AF37] transition-colors"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="md:text-end space-y-2">
            <p>{t.footer.rights}</p>
            <div className="inline-flex items-center gap-2">
              {(['fr', 'ar', 'en'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`px-2 py-1 rounded border ${
                    lang === code
                      ? 'border-[#D4AF37] text-[#D4AF37]'
                      : 'border-white/[0.08] text-[#A19E95]'
                  }`}
                >
                  {code === 'ar' ? 'العربية' : code.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </footer>

      {/* Interactive Modals */}
      <BookingModal
        event={bookingTarget}
        lang={lang}
        currentUser={currentUser}
        authToken={authToken}
        onClose={() => setBookingTarget(null)}
        onSuccess={async () => {
          await refreshAll();
        }}
        onViewBookings={() => setSection('bookings')}
      />

      <QuoteModal
        target={quoteTarget}
        lang={lang}
        currentUser={currentUser}
        authToken={authToken}
        onClose={() => setQuoteTarget(null)}
        onSuccess={async () => {
          await refreshAll();
        }}
      />

      <AuthModal
        open={authModalOpen}
        lang={lang}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={async (token, user) => {
          setAuthToken(token);
          setCurrentUser(user);
          await fetchPrivateData(token);
        }}
        onQuickRole={switchDemoRole}
      />

      <WelcomeModal
        open={welcomeOpen}
        lang={lang}
        onLanguageChange={setLang}
        onClose={() => {
          setWelcomeOpen(false);
          try {
            window.localStorage.setItem('eventpro_welcome_seen', '1');
          } catch {
            // Ignore storage restrictions
          }
        }}
        onRequestQuote={() =>
          setQuoteTarget({
            targetType: 'full_event',
            targetId: 'concierge_casablanca',
            targetName: 'EVENT PRO Concierge Casablanca',
            defaultCity: city === 'all' ? 'casablanca' : city,
          })
        }
      />
      <BrandKitModal
        open={brandKitOpen}
        lang={lang}
        onClose={() => setBrandKitOpen(false)}
      />
    </div>
  );
}
