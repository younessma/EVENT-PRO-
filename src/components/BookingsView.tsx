import { useState } from 'react';
import { Check, CheckCircle2, XCircle } from 'lucide-react';
import {
  BOOKING_STATUS_LABELS,
  CITIES,
  formatMAD,
  pickText,
  QUOTE_STATUS_LABELS,
  TIER_LABELS,
  UI_COPY,
} from '../i18n/translations';
import type { BookingItem, Language, QuoteItem } from '../types';
import { GoldTextReveal } from './GoldTextReveal';

interface BookingsViewProps {
  lang: Language;
  bookings: BookingItem[];
  quotes: QuoteItem[];
  authToken: string | null;
  onExplore: () => void;
  onRefresh: () => Promise<void>;
}

function PassMatrixSvg({ seed }: { seed: string }) {
  // Deterministic 5x5 symmetric geometric verification seal SVG
  const cells: boolean[] = [];
  for (let i = 0; i < 15; i++) {
    const code = seed.charCodeAt(i % seed.length) + i * 17;
    cells.push(code % 3 !== 0);
  }

  return (
    <svg
      viewBox="0 0 60 60"
      className="w-16 h-16 shrink-0 bg-[#0B0B0D] border border-[#D4AF37]/30 rounded p-1.5"
      aria-hidden="true"
    >
      {Array.from({ length: 5 }).map((_, row) =>
        Array.from({ length: 5 }).map((__, col) => {
          const mirrorCol = col < 3 ? col : 4 - col;
          const active = cells[row * 3 + mirrorCol];
          if (!active) return null;
          return (
            <rect
              key={`${row}-${col}`}
              x={col * 11 + 3}
              y={row * 11 + 3}
              width={9}
              height={9}
              rx={1}
              fill="#D4AF37"
            />
          );
        })
      )}
    </svg>
  );
}

export function BookingsView({
  lang,
  bookings,
  quotes,
  authToken,
  onExplore,
  onRefresh,
}: BookingsViewProps) {
  const t = UI_COPY[lang];
  const [activeTab, setActiveTab] = useState<'tickets' | 'quotes'>('tickets');
  const [busyId, setBusyId] = useState<string | null>(null);

  async function handleCancelBooking(id: string) {
    if (!authToken) return;
    setBusyId(id);
    try {
      await fetch(`/api/bookings/${id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      await onRefresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleAcceptOffer(id: string) {
    if (!authToken) return;
    setBusyId(id);
    try {
      await fetch(`/api/quotes/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ action: 'accept' }),
      });
      await onRefresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-white/[0.08] pb-6 space-y-1.5">
        <GoldTextReveal
          as="h1"
          text={t.bookings.title}
          triggerOnView={false}
          className="font-display text-3xl sm:text-4xl font-semibold text-balance"
        />
        <p className="text-sm text-[#A19E95] max-w-2xl">{t.bookings.subtitle}</p>
      </div>

      <div className="flex items-center gap-1.5 p-1 bg-[#151519] border border-white/[0.08] rounded-md w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('tickets')}
          className={`px-4 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
            activeTab === 'tickets'
              ? 'bg-[#D4AF37] text-[#0B0B0D]'
              : 'text-[#A19E95] hover:text-[#F5F2EB]'
          }`}
        >
          {t.bookings.ticketsTab} ({bookings.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('quotes')}
          className={`px-4 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
            activeTab === 'quotes'
              ? 'bg-[#D4AF37] text-[#0B0B0D]'
              : 'text-[#A19E95] hover:text-[#F5F2EB]'
          }`}
        >
          {t.bookings.quotesTab} ({quotes.length})
        </button>
      </div>

      {activeTab === 'tickets' && (
        <div className="space-y-4">
          {bookings.length === 0 ? (
            <div className="p-12 text-center bg-[#151519] border border-white/[0.08] rounded-lg space-y-4">
              <p className="text-sm text-[#A19E95]">{t.bookings.emptyTickets}</p>
              <button
                type="button"
                onClick={onExplore}
                className="px-5 py-2.5 text-xs font-semibold bg-[#D4AF37] text-[#0B0B0D] rounded-md hover:bg-[#E2C15A]"
              >
                {t.bookings.exploreBtn}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {bookings.map((bk) => {
                const confirmed = bk.status === 'confirmed';
                return (
                  <article
                    key={bk.id}
                    className="bg-[#151519] border border-white/[0.08] rounded-lg p-6 flex flex-col justify-between gap-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-2">
                        <p className="font-mono-tabular text-[11px] tracking-[0.14em] text-[#D4AF37]">
                          {t.bookings.passLabel} · {bk.reference}
                        </p>
                        <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
                          {pickText(bk.eventTitle, lang)}
                        </h2>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#A19E95]">
                          <span>{bk.venueName}</span>
                          <span aria-hidden="true">·</span>
                          <span>{pickText(CITIES[bk.city], lang)}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular">{bk.eventDate}</span>
                        </div>
                      </div>
                      <PassMatrixSvg seed={bk.reference} />
                    </div>

                    <div className="grid grid-cols-3 gap-3 py-3 border-y border-white/[0.08] text-xs">
                      <div>
                        <span className="block text-[#6E6B64]">{t.bookingModal.tierLabel}</span>
                        <span className="font-medium text-[#F5F2EB]">
                          {pickText(TIER_LABELS[bk.tier], lang)} × {bk.quantity}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[#6E6B64]">{t.bookingModal.fullName}</span>
                        <span className="font-medium text-[#F5F2EB] truncate block">
                          {bk.attendeeName}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[#6E6B64]">{t.bookingModal.total}</span>
                        <span className="font-mono-tabular font-semibold text-[#D4AF37]">
                          {formatMAD(bk.totalMAD, lang)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                          confirmed ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {confirmed ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <XCircle className="w-4 h-4" />
                        )}
                        {pickText(BOOKING_STATUS_LABELS[bk.status], lang)}
                      </span>

                      {confirmed && (
                        <button
                          type="button"
                          disabled={busyId === bk.id}
                          onClick={() => handleCancelBooking(bk.id)}
                          className="px-3.5 py-1.5 text-xs text-[#A19E95] hover:text-red-400 border border-white/[0.1] rounded-md transition-colors"
                        >
                          {t.bookings.cancelBtn}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'quotes' && (
        <div className="space-y-4">
          {quotes.length === 0 ? (
            <div className="p-12 text-center bg-[#151519] border border-white/[0.08] rounded-lg text-sm text-[#A19E95]">
              {t.bookings.emptyQuotes}
            </div>
          ) : (
            quotes.map((q) => (
              <div
                key={q.id}
                className="bg-[#151519] border border-white/[0.08] rounded-lg p-6 space-y-3"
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
                      {pickText(q.eventType, lang)}
                    </h3>
                    <p className="text-xs text-[#A19E95]">{q.notes}</p>
                  </div>

                  <div className="text-end space-y-1">
                    <span className="block font-mono-tabular text-sm text-[#F5F2EB]">
                      {formatMAD(q.budgetMAD, lang)}
                    </span>
                    <span className="block text-xs font-medium text-[#D4AF37]">
                      {pickText(QUOTE_STATUS_LABELS[q.status], lang)}
                    </span>
                  </div>
                </div>

                {q.proposedPriceMAD && (
                  <div className="pt-3 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-[#A19E95]">
                      <span className="text-[#F5F2EB] font-medium">{t.bookings.proposedOffer} </span>
                      <span className="font-mono-tabular text-[#D4AF37] font-semibold">
                        {formatMAD(q.proposedPriceMAD, lang)}
                      </span>
                      {q.responseNote && <span> — {q.responseNote}</span>}
                    </div>
                    {q.status === 'quoted' && (
                      <button
                        type="button"
                        disabled={busyId === q.id}
                        onClick={() => handleAcceptOffer(q.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#D4AF37] text-[#0B0B0D] rounded-md hover:bg-[#E2C15A]"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{t.bookings.acceptOffer}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
