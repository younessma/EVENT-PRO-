import { useState, type FormEvent } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { CITIES, pickText, UI_COPY } from '../i18n/translations';
import type { CityId, Language, QuoteItem, UserProfile } from '../types';

export interface QuoteTarget {
  targetType: 'venue' | 'provider' | 'full_event';
  targetId: string;
  targetName: string;
  defaultCity?: Exclude<CityId, 'all'>;
}

interface QuoteModalProps {
  target: QuoteTarget | null;
  lang: Language;
  currentUser: UserProfile | null;
  authToken: string | null;
  onClose: () => void;
  onSuccess: (quote: QuoteItem) => void;
}

export function QuoteModal({
  target,
  lang,
  currentUser,
  authToken,
  onClose,
  onSuccess,
}: QuoteModalProps) {
  const t = UI_COPY[lang];
  const [city, setCity] = useState<Exclude<CityId, 'all'>>(target?.defaultCity || 'casablanca');
  const [eventType, setEventType] = useState('Gala Corporate / Lancement');
  const [eventDate, setEventDate] = useState('2027-02-14');
  const [guestCount, setGuestCount] = useState(180);
  const [budgetMAD, setBudgetMAD] = useState(120000);
  const [requesterName, setRequesterName] = useState(currentUser?.name || '');
  const [requesterEmail, setRequesterEmail] = useState(currentUser?.email || '');
  const [requesterPhone, setRequesterPhone] = useState('+212 6 ');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedQuote, setSubmittedQuote] = useState<QuoteItem | null>(null);

  if (!target) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!target) return;
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          targetType: target.targetType,
          targetId: target.targetId,
          targetName: target.targetName,
          city,
          eventType,
          eventDate,
          guestCount,
          budgetMAD,
          requesterName,
          requesterEmail,
          requesterPhone,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Submission failed');
      } else {
        setSubmittedQuote(data.quote);
        onSuccess(data.quote);
      }
    } catch {
      setError('Network error while sending brief.');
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
            <h3 className="text-base font-semibold text-[#F5F2EB]">{t.quoteModal.title}</h3>
            <p className="text-xs text-[#D4AF37] mt-0.5 truncate max-w-md">{target.targetName}</p>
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

        {submittedQuote ? (
          <div className="p-6 space-y-5">
            <div className="flex items-start gap-3 p-4 bg-[#0B0B0D] border border-[#D4AF37]/35 rounded-md">
              <CheckCircle2 className="w-6 h-6 text-[#D4AF37] shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[#F5F2EB]">{t.quoteModal.successMsg}</p>
                <p className="text-xs text-[#A19E95] mt-1 font-mono-tabular">
                  {submittedQuote.reference}
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-sm font-semibold bg-[#D4AF37] text-[#0B0B0D] rounded-md hover:bg-[#E2C15A] transition-colors"
              >
                {t.bookingModal.close}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
            {error && (
              <div className="p-3 text-xs text-red-300 bg-red-950/50 border border-red-500/30 rounded-md">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#A19E95] mb-1.5">
                  {t.quoteModal.eventType} *
                </label>
                <input
                  type="text"
                  required
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A19E95] mb-1.5">
                  {t.toolbar.cityLabel} *
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value as Exclude<CityId, 'all'>)}
                  className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                >
                  {(['casablanca', 'rabat', 'marrakech', 'tanger', 'agadir'] as const).map((c) => (
                    <option key={c} value={c}>
                      {pickText(CITIES[c], lang)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#A19E95] mb-1.5">
                  {t.quoteModal.dateLabel} *
                </label>
                <input
                  type="date"
                  required
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A19E95] mb-1.5">
                  {t.quoteModal.guestsLabel} *
                </label>
                <input
                  type="number"
                  min={5}
                  max={10000}
                  required
                  value={guestCount}
                  onChange={(e) => setGuestCount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono-tabular bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A19E95] mb-1.5">
                  {t.quoteModal.budgetLabel} *
                </label>
                <input
                  type="number"
                  min={1000}
                  step={500}
                  required
                  value={budgetMAD}
                  onChange={(e) => setBudgetMAD(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono-tabular bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#A19E95] mb-1.5">
                  {t.quoteModal.nameLabel} *
                </label>
                <input
                  type="text"
                  required
                  value={requesterName}
                  onChange={(e) => setRequesterName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A19E95] mb-1.5">
                  {t.quoteModal.emailLabel} *
                </label>
                <input
                  type="email"
                  required
                  value={requesterEmail}
                  onChange={(e) => setRequesterEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A19E95] mb-1.5">
                  {t.quoteModal.phoneLabel} *
                </label>
                <input
                  type="tel"
                  required
                  value={requesterPhone}
                  onChange={(e) => setRequesterPhone(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#A19E95] mb-1.5">
                {t.quoteModal.notesLabel}
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm text-[#A19E95] hover:text-[#F5F2EB]"
              >
                {t.bookingModal.close}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 text-sm font-semibold bg-[#D4AF37] text-[#0B0B0D] rounded-md hover:bg-[#E2C15A] disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                {t.quoteModal.submitBtn}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
