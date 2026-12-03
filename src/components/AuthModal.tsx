import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { CITIES, pickText, ROLES, UI_COPY } from '../i18n/translations';
import type { CityId, Language, UserProfile, UserRole } from '../types';

interface AuthModalProps {
  open: boolean;
  lang: Language;
  onClose: () => void;
  onAuthenticated: (token: string, user: UserProfile) => void;
  onQuickRole: (role: UserRole) => Promise<void>;
}

export function AuthModal({ open, lang, onClose, onAuthenticated, onQuickRole }: AuthModalProps) {
  const t = UI_COPY[lang];
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState<UserRole>('client');
  const [city, setCity] = useState<Exclude<CityId, 'all'>>('casablanca');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        mode === 'login'
          ? { email, password }
          : { name, email, password, role, city, company: company || undefined };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t.authModal.errorGeneric);
      } else {
        onAuthenticated(data.token, data.user);
        onClose();
      }
    } catch {
      setError(t.authModal.errorGeneric);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg bg-[#151519] border border-white/[0.1] rounded-lg overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08]">
          <div>
            <h3 className="text-base font-semibold text-[#F5F2EB]">{t.authModal.title}</h3>
            <p className="text-xs text-[#A19E95] mt-0.5">{t.authModal.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.bookingModal.close}
            className="p-2 text-[#A19E95] hover:text-[#F5F2EB] rounded-md"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#A19E95]">{t.authModal.demoTitle}</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['client', 'organizer', 'provider', 'venue_owner'] as UserRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={async () => {
                    await onQuickRole(r);
                    onClose();
                  }}
                  className="px-3 py-2 text-xs font-medium bg-[#0B0B0D] border border-white/[0.1] hover:border-[#D4AF37] text-[#F5F2EB] rounded-md transition-colors whitespace-nowrap"
                >
                  {pickText(ROLES[r], lang)}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-white/[0.08] pt-4">
            <div className="flex gap-1 p-1 bg-[#0B0B0D] rounded-md mb-4">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`flex-1 py-1.5 text-xs font-medium rounded transition-colors ${
                  mode === 'login' ? 'bg-[#151519] text-[#D4AF37]' : 'text-[#A19E95] hover:text-[#F5F2EB]'
                }`}
              >
                {t.authModal.loginTab}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                }}
                className={`flex-1 py-1.5 text-xs font-medium rounded transition-colors ${
                  mode === 'register'
                    ? 'bg-[#151519] text-[#D4AF37]'
                    : 'text-[#A19E95] hover:text-[#F5F2EB]'
                }`}
              >
                {t.authModal.registerTab}
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {error && (
                <div className="p-3 text-xs text-red-300 bg-red-950/50 border border-red-500/30 rounded-md">
                  {error}
                </div>
              )}

              {mode === 'register' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#A19E95] mb-1">{t.authModal.name} *</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#A19E95] mb-1">{t.authModal.company}</label>
                    <input
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#A19E95] mb-1">{t.authModal.email} *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A19E95] mb-1">{t.authModal.password} *</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              {mode === 'register' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#A19E95] mb-1">{t.authModal.role}</label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as UserRole)}
                      className="w-full px-3 py-2 text-sm bg-[#0B0B0D] border border-white/[0.1] rounded-md text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                    >
                      {(['client', 'organizer', 'provider', 'venue_owner'] as UserRole[]).map((r) => (
                        <option key={r} value={r}>
                          {pickText(ROLES[r], lang)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#A19E95] mb-1">{t.authModal.city}</label>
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
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 text-sm font-semibold bg-[#D4AF37] text-[#0B0B0D] rounded-md hover:bg-[#E2C15A] disabled:opacity-50 transition-colors"
              >
                {mode === 'login' ? t.authModal.submitLogin : t.authModal.submitRegister}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
