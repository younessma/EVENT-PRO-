import { useState, type FormEvent } from 'react';
import { Check, CheckCircle2, Plus, RefreshCw, Trash2, X } from 'lucide-react';
import {
  CATEGORIES,
  CITIES,
  DISCIPLINES,
  EVENT_STATUS_LABELS,
  formatMAD,
  pickText,
  QUOTE_STATUS_LABELS,
  ROLES,
  UI_COPY,
} from '../i18n/translations';
import type {
  CityId,
  EventCategory,
  EventItem,
  EventStatus,
  Language,
  PlatformAnalytics,
  ProviderDiscipline,
  QuoteItem,
  UserProfile,
  UserRole,
  VenueItem,
} from '../types';
import { GoldTextReveal } from './GoldTextReveal';

interface StudioViewProps {
  lang: Language;
  currentUser: UserProfile | null;
  authToken: string | null;
  events: EventItem[];
  venues: VenueItem[];
  quotes: QuoteItem[];
  analytics: PlatformAnalytics;
  onQuickRole: (role: UserRole) => Promise<void>;
  onRefresh: () => Promise<void>;
}

type StudioTab = 'events' | 'create' | 'quotes' | 'catalog';

export function StudioView({
  lang,
  currentUser,
  authToken,
  events,
  venues,
  quotes,
  analytics,
  onQuickRole,
  onRefresh,
}: StudioViewProps) {
  const t = UI_COPY[lang];
  const [tab, setTab] = useState<StudioTab>('events');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Create Event form state
  const [titleFr, setTitleFr] = useState('');
  const [titleAr, setTitleAr] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [city, setCity] = useState<Exclude<CityId, 'all'>>('casablanca');
  const [district, setDistrict] = useState('Anfa');
  const [category, setCategory] = useState<EventCategory>('gala');
  const [venueId, setVenueId] = useState(venues[0]?.id || 'ven_anfa_palace');
  const [date, setDate] = useState('2027-02-20');
  const [time, setTime] = useState('20:00');
  const [capacity, setCapacity] = useState(240);
  const [priceMAD, setPriceMAD] = useState(1400);
  const [vipPriceMAD, setVipPriceMAD] = useState(2600);
  const [description, setDescription] = useState('');
  const [submittingEvent, setSubmittingEvent] = useState(false);

  // Quote reply inputs
  const [quoteAmounts, setQuoteAmounts] = useState<Record<string, number>>({});
  const [quoteNotes, setQuoteNotes] = useState<Record<string, string>>({});

  // Add Venue / Provider form state
  const [catalogType, setCatalogType] = useState<'venue' | 'provider'>('venue');
  const [catName, setCatName] = useState('');
  const [catCity, setCatCity] = useState<Exclude<CityId, 'all'>>('casablanca');
  const [catDistrict, setCatDistrict] = useState('Maârif');
  const [catSeated, setCatSeated] = useState(180);
  const [catCocktail, setCatCocktail] = useState(280);
  const [catBasePrice, setCatBasePrice] = useState(48000);
  const [catDiscipline, setCatDiscipline] = useState<ProviderDiscipline>('catering');
  const [catDescription, setCatDescription] = useState('');
  const [submittingCatalog, setSubmittingCatalog] = useState(false);

  async function ensureRole(needed: UserRole): Promise<boolean> {
    if (currentUser?.role === needed && authToken) return true;
    await onQuickRole(needed);
    return true;
  }

  async function handlePublishEvent(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    setSubmittingEvent(true);
    try {
      let tokenToUse = authToken;
      if (currentUser?.role !== 'organizer') {
        await onQuickRole('organizer');
        // Note: onQuickRole updates parent state; if needed user can click submit or we warn
      }
      if (!tokenToUse) {
        setError('Please select Organizer role above to publish.');
        setSubmittingEvent(false);
        return;
      }
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenToUse}`,
        },
        body: JSON.stringify({
          titleFr,
          titleAr: titleAr || titleFr,
          titleEn: titleEn || titleFr,
          city,
          district,
          category,
          venueId,
          date,
          time,
          capacity,
          priceMAD,
          vipPriceMAD,
          description,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not publish event');
      } else {
        setFeedback(t.studio.form.publishedSuccess);
        setTitleFr('');
        setTitleAr('');
        setTitleEn('');
        setDescription('');
        await onRefresh();
        setTab('events');
      }
    } catch {
      setError('Network error while publishing event.');
    } finally {
      setSubmittingEvent(false);
    }
  }

  async function handleCycleStatus(ev: EventItem) {
    setError(null);
    const nextStatus: EventStatus =
      ev.status === 'published' ? 'draft' : ev.status === 'draft' ? 'sold_out' : 'published';
    const res = await fetch(`/api/events/${ev.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Switch to Organizer role to update event status.');
    } else {
      await onRefresh();
    }
  }

  async function handleDeleteEvent(id: string) {
    setError(null);
    const res = await fetch(`/api/events/${id}`, {
      method: 'DELETE',
      headers: {
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Switch to Organizer role to delete this event.');
    } else {
      await onRefresh();
    }
  }

  async function handleQuoteAction(
    q: QuoteItem,
    action: 'quote' | 'accept' | 'decline'
  ) {
    setError(null);
    const proposedPriceMAD = quoteAmounts[q.id] || q.budgetMAD;
    const responseNote = quoteNotes[q.id] || '';
    const res = await fetch(`/api/quotes/${q.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: JSON.stringify({ action, proposedPriceMAD, responseNote }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Failed to update quote.');
    } else {
      await onRefresh();
    }
  }

  async function handleCatalogSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    setSubmittingCatalog(true);
    try {
      const endpoint = catalogType === 'venue' ? '/api/venues' : '/api/providers';
      const body =
        catalogType === 'venue'
          ? {
              name: catName,
              city: catCity,
              district: catDistrict,
              capacitySeated: catSeated,
              capacityCocktail: catCocktail,
              basePriceMAD: catBasePrice,
              description: catDescription,
            }
          : {
              name: catName,
              city: catCity,
              discipline: catDiscipline,
              startingPriceMAD: catBasePrice,
              description: catDescription,
            };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Please switch to Organizer, Provider, or Venue Partner role.');
      } else {
        setFeedback(t.studio.venueForm.success);
        setCatName('');
        setCatDescription('');
        await onRefresh();
      }
    } catch {
      setError('Network error while saving catalog entry.');
    } finally {
      setSubmittingCatalog(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div className="space-y-1.5">
          <GoldTextReveal
            as="h1"
            text={t.studio.title}
            triggerOnView={false}
            className="font-display text-3xl sm:text-4xl font-semibold text-balance"
          />
          <p className="text-sm text-[#A19E95]">{t.studio.subtitle}</p>
        </div>

        {/* Role Switcher inside Pro Studio */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#A19E95]">{t.studio.switchNotice}</span>
          {(['organizer', 'provider', 'venue_owner'] as UserRole[]).map((roleOption) => {
            const active = currentUser?.role === roleOption;
            return (
              <button
                key={roleOption}
                type="button"
                onClick={() => ensureRole(roleOption)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#D4AF37] text-[#0B0B0D] border-[#D4AF37]'
                    : 'bg-[#151519] text-[#F5F2EB] border-white/[0.1] hover:border-[#D4AF37]'
                }`}
              >
                {pickText(ROLES[roleOption], lang)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Studio KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border border-white/[0.08] bg-[#151519] rounded-lg divide-y lg:divide-y-0 lg:divide-x rtl:lg:divide-x-reverse divide-white/[0.08]">
        <div className="p-5">
          <p className="text-xs text-[#A19E95]">{t.studio.kpis.revenue}</p>
          <p className="font-mono-tabular text-2xl font-semibold text-[#D4AF37] mt-1.5">
            {formatMAD(analytics.confirmedVolumeMAD, lang)}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#A19E95]">{t.studio.kpis.tickets}</p>
          <p className="font-mono-tabular text-2xl font-semibold text-[#F5F2EB] mt-1.5">
            {analytics.totalBookingsCount}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#A19E95]">{t.studio.kpis.occupancy}</p>
          <p className="font-mono-tabular text-2xl font-semibold text-[#F5F2EB] mt-1.5">
            {analytics.occupancyRate}%
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#A19E95]">{t.studio.kpis.quotes}</p>
          <p className="font-mono-tabular text-2xl font-semibold text-[#F5F2EB] mt-1.5">
            {analytics.pendingQuotesCount}
          </p>
        </div>
      </div>

      {/* Studio Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#151519] border border-white/[0.08] rounded-md w-fit">
        {(
          [
            { id: 'events', label: t.studio.tabs.events },
            { id: 'create', label: t.studio.tabs.createEvent },
            { id: 'quotes', label: t.studio.tabs.quotes },
            { id: 'catalog', label: t.studio.tabs.catalog },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setTab(item.id);
              setError(null);
              setFeedback(null);
            }}
            className={`px-4 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
              tab === item.id
                ? 'bg-[#D4AF37] text-[#0B0B0D]'
                : 'text-[#A19E95] hover:text-[#F5F2EB]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-3 text-xs text-red-300 bg-red-950/50 border border-red-500/30 rounded-md">
          {error}
        </div>
      )}
      {feedback && (
        <div className="flex items-center gap-2 p-3 text-xs text-emerald-300 bg-emerald-950/40 border border-emerald-500/30 rounded-md">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Tab 1: Events Table */}
      {tab === 'events' && (
        <div className="bg-[#151519] border border-white/[0.08] rounded-lg overflow-x-auto">
          <table className="w-full text-start border-collapse min-w-[720px]">
            <thead>
              <tr className="border-b border-white/[0.08] text-xs text-[#A19E95]">
                <th className="py-3.5 px-4 text-start font-medium">{t.studio.table.event}</th>
                <th className="py-3.5 px-4 text-start font-medium">{t.studio.table.dateCity}</th>
                <th className="py-3.5 px-4 text-end font-medium">{t.studio.table.sold}</th>
                <th className="py-3.5 px-4 text-end font-medium">{t.studio.table.price}</th>
                <th className="py-3.5 px-4 text-start font-medium">{t.studio.table.status}</th>
                <th className="py-3.5 px-4 text-end font-medium">{t.studio.table.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-sm">
              {events.map((ev) => (
                <tr key={ev.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="font-medium text-[#F5F2EB]">{pickText(ev.title, lang)}</div>
                    <div className="text-xs text-[#A19E95]">{ev.venueName}</div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#A19E95]">
                    <div className="font-mono-tabular text-[#F5F2EB]">{ev.date}</div>
                    <div>{pickText(CITIES[ev.city], lang)}</div>
                  </td>
                  <td className="py-3.5 px-4 text-end font-mono-tabular text-[#F5F2EB]">
                    {ev.seatsSold} / {ev.capacity}
                  </td>
                  <td className="py-3.5 px-4 text-end font-mono-tabular text-[#D4AF37]">
                    {formatMAD(ev.priceMAD, lang)}
                  </td>
                  <td className="py-3.5 px-4 text-xs">
                    <span
                      className={
                        ev.status === 'published'
                          ? 'text-emerald-400'
                          : ev.status === 'sold_out'
                            ? 'text-amber-400'
                            : 'text-[#A19E95]'
                      }
                    >
                      {pickText(EVENT_STATUS_LABELS[ev.status], lang)}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-end">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCycleStatus(ev)}
                        title={t.studio.table.toggleStatus}
                        className="p-1.5 text-[#A19E95] hover:text-[#D4AF37] border border-white/[0.08] rounded transition-colors"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteEvent(ev.id)}
                        title={t.studio.table.delete}
                        className="p-1.5 text-[#A19E95] hover:text-red-400 border border-white/[0.08] rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 2: Publish New Event */}
      {tab === 'create' && (
        <form
          onSubmit={handlePublishEvent}
          className="bg-[#151519] border border-white/[0.08] rounded-lg p-6 space-y-5 max-w-3xl"
        >
          {currentUser?.role !== 'organizer' && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-[#0B0B0D] border border-[#D4AF37]/30 rounded-md text-xs">
              <span className="text-[#A19E95]">
                {pickText(ROLES.organizer, lang)} role required to publish new events.
              </span>
              <button
                type="button"
                onClick={() => onQuickRole('organizer')}
                className="px-3 py-1.5 font-semibold bg-[#D4AF37] text-[#0B0B0D] rounded"
              >
                Activate {pickText(ROLES.organizer, lang)}
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-[#A19E95] mb-1.5">{t.studio.form.titleFr} *</label>
              <input
                type="text"
                required
                value={titleFr}
                onChange={(e) => setTitleFr(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A19E95] mb-1.5">{t.studio.form.titleAr}</label>
              <input
                type="text"
                value={titleAr}
                onChange={(e) => setTitleAr(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A19E95] mb-1.5">{t.studio.form.titleEn}</label>
              <input
                type="text"
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs text-[#A19E95] mb-1.5">{t.studio.form.city}</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value as Exclude<CityId, 'all'>)}
                className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB]"
              >
                {(['casablanca', 'rabat', 'marrakech', 'tanger', 'agadir'] as const).map((c) => (
                  <option key={c} value={c}>
                    {pickText(CITIES[c], lang)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#A19E95] mb-1.5">{t.studio.form.district}</label>
              <input
                type="text"
                required
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A19E95] mb-1.5">{t.studio.form.category}</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EventCategory)}
                className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB]"
              >
                {(['gala', 'conference', 'wedding', 'cultural'] as const).map((cat) => (
                  <option key={cat} value={cat}>
                    {pickText(CATEGORIES[cat], lang)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#A19E95] mb-1.5">{t.studio.form.venue}</label>
              <select
                value={venueId}
                onChange={(e) => setVenueId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB]"
              >
                {venues.map((v) => (
                  <option key={v.id} value={v.id}>
                    {pickText(v.name, lang)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            <div>
              <label className="block text-xs text-[#A19E95] mb-1.5">{t.studio.form.date}</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A19E95] mb-1.5">{t.studio.form.time}</label>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A19E95] mb-1.5">{t.studio.form.capacity}</label>
              <input
                type="number"
                min={10}
                max={10000}
                required
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono-tabular bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A19E95] mb-1.5">{t.studio.form.price}</label>
              <input
                type="number"
                min={0}
                required
                value={priceMAD}
                onChange={(e) => setPriceMAD(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono-tabular bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A19E95] mb-1.5">{t.studio.form.vipPrice}</label>
              <input
                type="number"
                min={0}
                required
                value={vipPriceMAD}
                onChange={(e) => setVipPriceMAD(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono-tabular bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#A19E95] mb-1.5">{t.studio.form.description} *</label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB]"
            />
          </div>

          <button
            type="submit"
            disabled={submittingEvent || currentUser?.role !== 'organizer'}
            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold bg-[#D4AF37] text-[#0B0B0D] rounded-md hover:bg-[#E2C15A] disabled:opacity-50 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{t.studio.form.publishBtn}</span>
          </button>
        </form>
      )}

      {/* Tab 3: Quotes & RFPs Governance */}
      {tab === 'quotes' && (
        <div className="space-y-4">
          {quotes.length === 0 ? (
            <div className="p-10 text-center bg-[#151519] border border-white/[0.08] rounded-lg text-sm text-[#A19E95]">
              {t.bookings.emptyQuotes}
            </div>
          ) : (
            quotes.map((q) => (
              <div
                key={q.id}
                className="bg-[#151519] border border-white/[0.08] rounded-lg p-6 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#A19E95]">
                      <span className="font-mono-tabular text-[#D4AF37]">{q.reference}</span>
                      <span aria-hidden="true">·</span>
                      <span>{q.targetName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{pickText(CITIES[q.city], lang)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{q.eventDate}</span>
                    </div>
                    <h3 className="text-base font-semibold text-[#F5F2EB]">
                      {pickText(q.eventType, lang)} — {q.requesterName}
                    </h3>
                    <p className="text-xs text-[#A19E95]">{q.notes}</p>
                  </div>

                  <div className="text-end space-y-1">
                    <span className="block text-xs text-[#A19E95]">
                      {q.guestCount} guests · Budget{' '}
                      <span className="font-mono-tabular text-[#F5F2EB]">
                        {formatMAD(q.budgetMAD, lang)}
                      </span>
                    </span>
                    <span className="block text-xs font-medium text-[#D4AF37]">
                      {pickText(QUOTE_STATUS_LABELS[q.status], lang)}
                    </span>
                  </div>
                </div>

                {q.status === 'pending' && (
                  <div className="pt-4 border-t border-white/[0.08] grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                    <div className="md:col-span-3">
                      <label className="block text-xs text-[#A19E95] mb-1">
                        {t.studio.quoteActions.proposePrice}
                      </label>
                      <input
                        type="number"
                        min={500}
                        step={500}
                        value={quoteAmounts[q.id] ?? q.budgetMAD}
                        onChange={(e) =>
                          setQuoteAmounts((prev) => ({
                            ...prev,
                            [q.id]: Number(e.target.value),
                          }))
                        }
                        className="w-full px-3 py-2 text-sm font-mono-tabular bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB]"
                      />
                    </div>
                    <div className="md:col-span-5">
                      <label className="block text-xs text-[#A19E95] mb-1">
                        {t.studio.quoteActions.replyNote}
                      </label>
                      <input
                        type="text"
                        value={quoteNotes[q.id] ?? ''}
                        onChange={(e) =>
                          setQuoteNotes((prev) => ({ ...prev, [q.id]: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB]"
                      />
                    </div>
                    <div className="md:col-span-4 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handleQuoteAction(q, 'quote')}
                        className="px-4 py-2 text-xs font-semibold bg-[#D4AF37] text-[#0B0B0D] rounded-md hover:bg-[#E2C15A] whitespace-nowrap"
                      >
                        {t.studio.quoteActions.sendQuote}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuoteAction(q, 'decline')}
                        className="p-2 text-red-400 border border-white/[0.1] rounded-md hover:border-red-400"
                        title={t.studio.quoteActions.decline}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {q.proposedPriceMAD && (
                  <div className="pt-3 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-3 text-xs">
                    <span className="text-[#A19E95]">
                      {q.responseNote || 'Proposal submitted'}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="font-mono-tabular font-semibold text-[#D4AF37]">
                        {formatMAD(q.proposedPriceMAD, lang)}
                      </span>
                      {q.status === 'quoted' && (
                        <button
                          type="button"
                          onClick={() => handleQuoteAction(q, 'accept')}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{t.studio.quoteActions.accept}</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 4: Publish Venue or Provider */}
      {tab === 'catalog' && (
        <form
          onSubmit={handleCatalogSubmit}
          className="bg-[#151519] border border-white/[0.08] rounded-lg p-6 space-y-5 max-w-2xl"
        >
          <div>
            <label className="block text-xs text-[#A19E95] mb-1.5">{t.studio.venueForm.type}</label>
            <div className="grid grid-cols-2 gap-2 p-1 bg-[#0B0B0D] rounded-md">
              <button
                type="button"
                onClick={() => setCatalogType('venue')}
                className={`py-2 text-xs font-medium rounded ${
                  catalogType === 'venue' ? 'bg-[#D4AF37] text-[#0B0B0D]' : 'text-[#A19E95]'
                }`}
              >
                {t.studio.venueForm.venueOption}
              </button>
              <button
                type="button"
                onClick={() => setCatalogType('provider')}
                className={`py-2 text-xs font-medium rounded ${
                  catalogType === 'provider' ? 'bg-[#D4AF37] text-[#0B0B0D]' : 'text-[#A19E95]'
                }`}
              >
                {t.studio.venueForm.providerOption}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#A19E95] mb-1.5">
                {t.studio.venueForm.name} *
              </label>
              <input
                type="text"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A19E95] mb-1.5">{t.studio.form.city}</label>
              <select
                value={catCity}
                onChange={(e) => setCatCity(e.target.value as Exclude<CityId, 'all'>)}
                className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB]"
              >
                {(['casablanca', 'rabat', 'marrakech', 'tanger', 'agadir'] as const).map((c) => (
                  <option key={c} value={c}>
                    {pickText(CITIES[c], lang)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {catalogType === 'venue' ? (
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs text-[#A19E95] mb-1.5">
                  {t.studio.venueForm.district}
                </label>
                <input
                  type="text"
                  required
                  value={catDistrict}
                  onChange={(e) => setCatDistrict(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A19E95] mb-1.5">
                  {t.studio.venueForm.capacitySeated}
                </label>
                <input
                  type="number"
                  min={10}
                  required
                  value={catSeated}
                  onChange={(e) => setCatSeated(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono-tabular bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A19E95] mb-1.5">
                  {t.studio.venueForm.capacityCocktail}
                </label>
                <input
                  type="number"
                  min={10}
                  required
                  value={catCocktail}
                  onChange={(e) => setCatCocktail(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono-tabular bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A19E95] mb-1.5">
                  {t.studio.venueForm.basePrice}
                </label>
                <input
                  type="number"
                  min={1000}
                  required
                  value={catBasePrice}
                  onChange={(e) => setCatBasePrice(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono-tabular bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB]"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#A19E95] mb-1.5">
                  {t.studio.venueForm.discipline}
                </label>
                <select
                  value={catDiscipline}
                  onChange={(e) => setCatDiscipline(e.target.value as ProviderDiscipline)}
                  className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB]"
                >
                  {(['catering', 'scenography', 'audiovisual', 'photography', 'security'] as const).map(
                    (d) => (
                      <option key={d} value={d}>
                        {pickText(DISCIPLINES[d], lang)}
                      </option>
                    )
                  )}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#A19E95] mb-1.5">
                  {t.studio.venueForm.basePrice}
                </label>
                <input
                  type="number"
                  min={200}
                  required
                  value={catBasePrice}
                  onChange={(e) => setCatBasePrice(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono-tabular bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB]"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs text-[#A19E95] mb-1.5">
              {t.studio.venueForm.description} *
            </label>
            <textarea
              rows={3}
              required
              value={catDescription}
              onChange={(e) => setCatDescription(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB]"
            />
          </div>

          <button
            type="submit"
            disabled={submittingCatalog}
            className="px-6 py-2.5 text-sm font-semibold bg-[#D4AF37] text-[#0B0B0D] rounded-md hover:bg-[#E2C15A] disabled:opacity-50 transition-colors"
          >
            {t.studio.venueForm.submit}
          </button>
        </form>
      )}
    </div>
  );
}
