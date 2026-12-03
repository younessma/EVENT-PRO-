import { Download, X } from 'lucide-react';
import type { Language } from '../types';
import { BrandLogo } from './BrandLogo';

interface BrandKitModalProps {
  open: boolean;
  lang: Language;
  onClose: () => void;
}

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    emblem3d: string;
    vectorSvg: string;
    downloadPng: string;
    downloadSvg: string;
    close: string;
  }
> = {
  fr: {
    title: 'Identité de Marque — EVENT PRO',
    subtitle: 'Emblème 3D métallique or champagne & cuivre et version vectorielle transparente.',
    emblem3d: 'Édition 3D Métallique (Fond Noir Mat)',
    vectorSvg: 'Version Vectorielle Transparente (SVG)',
    downloadPng: 'Télécharger Logo 3D',
    downloadSvg: 'Télécharger SVG Transparent',
    close: 'Fermer',
  },
  ar: {
    title: 'الهوية البصرية — EVENT PRO',
    subtitle: 'الشعار المعدني ثلاثي الأبعاد بالذهب والنحاس والنسخة المتجهة الشفافة.',
    emblem3d: 'النسخة المعدنية ثلاثية الأبعاد',
    vectorSvg: 'النسخة الشفافة عالية الدقة (SVG)',
    downloadPng: 'تحميل الشعار 3D',
    downloadSvg: 'تحميل SVG شفاف',
    close: 'إغلاق',
  },
  en: {
    title: 'Brand Identity — EVENT PRO',
    subtitle: '3D metallic champagne gold & copper emblem alongside transparent vector lockup.',
    emblem3d: '3D Metallic Edition (Matte Black)',
    vectorSvg: 'Transparent Vector Lockup (SVG)',
    downloadPng: 'Download 3D Emblem',
    downloadSvg: 'Download Transparent SVG',
    close: 'Close',
  },
};

const STANDALONE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 120" fill="none">
  <defs>
    <linearGradient id="gold" x1="16" y1="12" x2="104" y2="108" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FAF0CA"/>
      <stop offset="38%" stop-color="#D4AF37"/>
      <stop offset="75%" stop-color="#B68B28"/>
      <stop offset="100%" stop-color="#8B6514"/>
    </linearGradient>
    <linearGradient id="copper" x1="64" y1="60" x2="104" y2="104" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#E6A57E"/>
      <stop offset="55%" stop-color="#B87333"/>
      <stop offset="100%" stop-color="#7C471E"/>
    </linearGradient>
    <linearGradient id="silver" x1="130" y1="38" x2="130" y2="82" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="50%" stop-color="#D8DBE0"/>
      <stop offset="100%" stop-color="#9297A0"/>
    </linearGradient>
    <linearGradient id="goldText" x1="255" y1="38" x2="255" y2="82" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FAF0CA"/>
      <stop offset="50%" stop-color="#D4AF37"/>
      <stop offset="100%" stop-color="#B87333"/>
    </linearGradient>
  </defs>
  <rect x="35" y="14" width="6" height="11" rx="2" fill="url(#gold)"/>
  <rect x="75" y="14" width="6" height="11" rx="2" fill="url(#gold)"/>
  <path d="M26 22H90C93.866 22 97 25.134 97 29V49C92.5 49 89 52.5 89 57C89 61.5 92.5 65 97 65V91C97 94.866 93.866 98 90 98H26C22.134 98 19 94.866 19 91V29C19 25.134 22.134 22 26 22Z" stroke="url(#gold)" stroke-width="5" stroke-linejoin="round"/>
  <path d="M97 65V91C97 94.866 93.866 98 90 98H62" stroke="url(#copper)" stroke-width="5" stroke-linecap="round"/>
  <rect x="41" y="43" width="34" height="34" stroke="url(#gold)" stroke-width="3.2"/>
  <rect x="41" y="43" width="34" height="34" transform="rotate(45 58 60)" stroke="url(#gold)" stroke-width="3.2"/>
  <polygon points="58,39 63.5,54.5 79,60 63.5,65.5 58,81 52.5,65.5 37,60 52.5,54.5" fill="url(#gold)"/>
  <text x="124" y="71" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-weight="800" font-size="34" letter-spacing="4" fill="url(#silver)">EVENT</text>
  <text x="262" y="71" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-weight="800" font-size="34" letter-spacing="4" fill="url(#goldText)">PRO</text>
</svg>`;

export function BrandKitModal({ open, lang, onClose }: BrandKitModalProps) {
  if (!open) return null;
  const t = COPY[lang];

  function handleDownloadSvg() {
    const blob = new Blob([STANDALONE_SVG], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'event-pro-logo-transparent.svg';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-[#151519] border border-white/[0.12] rounded-lg overflow-hidden shadow-2xl"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08]">
          <div>
            <h3 className="text-base font-semibold text-[#F5F2EB]">{t.title}</h3>
            <p className="text-xs text-[#A19E95] mt-0.5">{t.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="p-1.5 text-[#A19E95] hover:text-[#F5F2EB] rounded-md"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 3D Metallic Logo */}
          <div className="bg-[#0B0B0D] border border-white/[0.08] rounded-lg p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <p className="text-xs font-medium text-[#A19E95]">{t.emblem3d}</p>
              <div className="aspect-square rounded-md overflow-hidden border border-white/[0.08] bg-[#0B0B0D]">
                <img
                  src="/src/assets/images/event_pro_logo_emblem_1796315890633.jpg"
                  alt="EVENT PRO 3D Metallic Logo"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <a
              href="/src/assets/images/event_pro_logo_emblem_1796315890633.jpg"
              download="event-pro-3d-logo.jpg"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#D4AF37] text-[#0B0B0D] rounded-md hover:bg-[#E2C15A] transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.downloadPng}</span>
            </a>
          </div>

          {/* Transparent Vector SVG */}
          <div className="bg-[#0B0B0D] border border-white/[0.08] rounded-lg p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <p className="text-xs font-medium text-[#A19E95]">{t.vectorSvg}</p>
              <div
                className="aspect-square rounded-md border border-white/[0.08] flex items-center justify-center p-6"
                style={{
                  backgroundImage:
                    'linear-gradient(45deg, #131317 25%, transparent 25%), linear-gradient(-45deg, #131317 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #131317 75%), linear-gradient(-45deg, transparent 75%, #131317 75%)',
                  backgroundSize: '20px 20px',
                  backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
                }}
              >
                <BrandLogo variant="stacked" size="lg" />
              </div>
            </div>
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#151519] border border-[#D4AF37]/40 text-[#D4AF37] rounded-md hover:border-[#D4AF37] transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.downloadSvg}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
