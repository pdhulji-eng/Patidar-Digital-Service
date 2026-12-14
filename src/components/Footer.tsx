import { useState } from 'react';
import { BRAND_ASSETS, COPY } from '../data/patidarData';
import { Language } from '../types/app';

interface FooterProps {
  lang: Language;
  onNavigate: (sectionId: string) => void;
}

export function Footer({ lang, onNavigate }: FooterProps) {
  const [logoError, setLogoError] = useState(false);
  const nav = COPY[lang].nav;

  return (
    <footer className="bg-[#0B1B36] text-slate-300 py-12 no-print">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-8 border-b border-white/10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full overflow-hidden border border-[#C8962E]/60 bg-[#071226] shrink-0 flex items-center justify-center">
              {!logoError ? (
                <img
                  src={BRAND_ASSETS.logo}
                  alt="Patidar Digital Solutions Emblem"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="font-display text-sm font-bold text-[#F59E0B]">PDS</span>
              )}
            </div>
            <div>
              <p className="font-display text-lg font-bold text-white">
                Patidar Digital Solutions
              </p>
              <p className="text-xs text-[#FBBF24]">
                Mobile App &amp; Digital Solutions · Mitra Mandal · Mandir Committee · Vyapar
              </p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-6 text-sm">
            {[
              { id: 'solutions', label: nav.solutions },
              { id: 'features', label: nav.features },
              { id: 'live-demo', label: nav.liveDemo },
              { id: 'pricing', label: nav.pricing },
              { id: 'contact', label: nav.contact },
            ].map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.id);
                }}
                className="text-slate-300 hover:text-white transition-colors whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} Patidar Digital Solutions.{' '}
            {lang === 'hi'
              ? 'कस्टम मोबाइल ऐप एवं डिजिटल समाधान।'
              : 'Custom Mobile App & Website Development.'}
          </p>
          <p>
            {lang === 'hi'
              ? 'ग्रामीण विशेष ऑफर ₹1,999/- से शुरू'
              : 'Rural Special Offer starting at ₹1,999/-'}
          </p>
        </div>
      </div>
    </footer>
  );
}
