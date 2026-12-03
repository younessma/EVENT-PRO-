import { useState, type FormEvent } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { formatMAD, pickText, TIER_LABELS, UI_COPY } from '../i18n/translations';
import type { BookingItem, BookingTier, EventItem, Language, UserProfile } from '../types';

interface BookingModalProps {
  event: EventItem | null;
  lang: Language;
  currentUser: UserProfile | null;
  authToken: string | null;
  onClose: () => void;
  onSuccess: (booking: BookingItem) => void;
  onViewBookings: () => void;
}

export function BookingModal({
  event,
  lang,
  currentUser,
  authToken,
  onClose,
  onSuccess,
  onViewBookings,
}: BookingModalProps) {
  const t = UI_COPY[lang];
  const [tier, setTier] = useState<BookingTier>('standard');
  const [quantity, setQuantity] = useState(1);
  const [attendeeName, setAttendeeName] = useState(currentUser?.name || '');
  const [attendeeEmail, setAttendeeEmail] = useState(currentUser?.email || '');
  const [attendeePhone, setAttendeePhone] = useState('+212 6 ');
  const [company, setCompany] = useState(currentUser?.company || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingItem | null>(null);

  if (!event) return null;

  const unitPrice =
    tier === 'vip'
      ? event.vipPriceMAD
      : tier === 'corporate'
        ? event.corporatePriceMAD
        : event.priceMAD;
  const subtotal = unitPrice * quantity;
  const tva = Math.round(subtotal * 0.2);
  const total = subtotal + tva;
  const remaining = Math.max(0, event.capacity - event.seatsSold);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!event) return;
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          eventId: event.id,
          tier,
          quantity,
          attendeeName,
          attendeeEmail,
          attendeePhone,
          company: company || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Booking failed');
      } else {
        setConfirmedBooking(data.booking);
        onSuccess(data.booking);
      }
    } catch {
      setError('Network error while confirming booking.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-xl bg-[#151519] border border-white/[0.1] rounded-lg overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08]">
          <div>
            <h3 className="text-base font-semibold text-[#F5F2EB]">{t.bookingModal.title}</h3>
            <p className="text-xs text-[#A19E95] mt-0.5 truncate max-w-md">
              {pickText(event.title, lang)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.bookingModal.close}
            className="p-2 text-[#A19E95] hover:text-[#F5F2EB] transition-colors rounded-md"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmedBooking ? (
          <div className="p-6 space-y-6">
            <div className="flex items-start gap-3 p-4 bg-[#0B0B0D] border border-[#D4AF37]/35 rounded-md">
              <CheckCircle2 className="w-6 h-6 text-[#D4AF37] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#F5F2EB]">{t.bookingModal.successTitle}</p>
                <p className="text-xs text-[#A19E95]">
                  {t.bookingModal.successRef}:{' '}
                  <span className="font-mono-tabular text-[#D4AF37] font-medium">
                    {confirmedBooking.reference}
                  </span>
                </p>
              </div>
            </div>

            <div className="space-y-2 text-sm border-t border-b border-white/[0.08] py-4">
              <div className="flex justify-between">
                <span className="text-[#A19E95]">{pickText(event.title, lang)}</span>
                <span className="font-mono-tabular text-[#F5F2EB]">{event.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A19E95]">{pickText(TIER_LABELS[confirmedBooking.tier], lang)}</span>
                <span className="font-mono-tabular text-[#F5F2EB]">x{confirmedBooking.quantity}</span>
              </div>
              <div className="flex justify-between font-semibold pt-2 border-t border-white/[0.06]">
                <span className="text-[#F5F2EB]">{t.bookingModal.total}</span>
                <span className="font-mono-tabular text-[#D4AF37]">
                  {formatMAD(confirmedBooking.totalMAD, lang)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm text-[#A19E95] hover:text-[#F5F2EB] transition-colors"
              >
                {t.bookingModal.close}
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onViewBookings();
                }}
                className="px-5 py-2.5 text-sm font-semibold bg-[#D4AF37] text-[#0B0B0D] rounded-md hover:bg-[#E2C15A] transition-colors whitespace-nowrap"
              >
                {t.bookingModal.viewBookings}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
            {error && (
              <div className="p-3 text-xs text-red-300 bg-red-950/50 border border-red-500/30 rounded-md">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-medium text-[#A19E95]">
                {t.bookingModal.tierLabel}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {(['standard', 'vip', 'corporate'] as BookingTier[]).map((itemTier) => {
                  const p =
                    itemTier === 'vip'
                      ? event.vipPriceMAD
                      : itemTier === 'corporate'
                        ? event.corporatePriceMAD
                        : event.priceMAD;
                  const active = tier === itemTier;
                  return (
                    <button
                      key={itemTier}
                      type="button"
                      onClick={() => setTier(itemTier)}
                      className={`text-start p-3 rounded-md border transition-colors ${
                        active
                          ? 'bg-[#D4AF37]/10 border-[#D4AF37] text-[#F5F2EB]'
                          : 'bg-[#0B0B0D] border-white/[0.08] text-[#A19E95] hover:border-white/20'
                      }`}
                    >
                      <div className="text-xs font-medium truncate">
                        {pickText(TIER_LABELS[itemTier], lang)}
                      </div>
                      <div className="font-mono-tabular text-sm font-semibold text-[#D4AF37] mt-1">
                        {formatMAD(p, lang)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#A19E95] mb-1.5">
                  {t.bookingModal.quantityLabel} ({remaining} max)
                </label>
                <div className="flex items-center border border-white/[0.1] bg-[#0B0B0D] rounded-md">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-4 py-2 text-sm text-[#F5F2EB] hover:text-[#D4AF37]"
                  >
                    −
                  </button>
                  <span className="flex-1 text-center font-mono-tabular text-sm text-[#F5F2EB]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(Math.min(20, remaining), q + 1))}
                    className="px-4 py-2 text-sm text-[#F5F2EB] hover:text-[#D4AF37]"
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#A19E95] mb-1.5">
                  {t.bookingModal.company}
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#A19E95] mb-1.5">
                  {t.bookingModal.fullName} *
                </label>
                <input
                  type="text"
                  required
                  value={attendeeName}
                  onChange={(e) => setAttendeeName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A19E95] mb-1.5">
                  {t.bookingModal.phone} *
                </label>
                <input
                  type="tel"
                  required
                  value={attendeePhone}
                  onChange={(e) => setAttendeePhone(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#A19E95] mb-1.5">
                {t.bookingModal.email} *
              </label>
              <input
                type="email"
                required
                value={attendeeEmail}
                onChange={(e) => setAttendeeEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div className="bg-[#0B0B0D] border border-white/[0.08] rounded-md p-4 space-y-2 text-sm">
              <div className="flex justify-between text-[#A19E95]">
                <span>{t.bookingModal.subtotal}</span>
                <span className="font-mono-tabular">{formatMAD(subtotal, lang)}</span>
              </div>
              <div className="flex justify-between text-[#A19E95]">
                <span>{t.bookingModal.tva}</span>
                <span className="font-mono-tabular">{formatMAD(tva, lang)}</span>
              </div>
              <div className="flex justify-between font-semibold text-[#F5F2EB] pt-2 border-t border-white/[0.08]">
                <span>{t.bookingModal.total}</span>
                <span className="font-mono-tabular text-[#D4AF37]">{formatMAD(total, lang)}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm text-[#A19E95] hover:text-[#F5F2EB]"
              >
                {t.bookingModal.close}
              </button>
              <button
                type="submit"
                disabled={submitting || remaining === 0}
                className="px-5 py-2.5 text-sm font-semibold bg-[#D4AF37] text-[#0B0B0D] rounded-md hover:bg-[#E2C15A] disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                {submitting ? t.bookingModal.processing : t.bookingModal.confirmBtn}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
