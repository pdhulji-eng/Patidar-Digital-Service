import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { COPY } from '../data/patidarData';
import { Language } from '../types/app';

interface NavbarProps {
  lang: Language;
  onNavigate: (sectionId: string) => void;
}

export function Navbar({ lang, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = COPY[lang].nav;

  const navItems = [
    { id: 'solutions', label: t.solutions },
    { id: 'features', label: t.features },
    { id: 'live-demo', label: t.liveDemo },
    { id: 'pricing', label: t.pricing },
    { id: 'contact', label: t.contact },
  ];

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 no-print">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('top');
          }}
          className="font-display text-lg font-bold tracking-tight text-[#0B1B36] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
        >
          Patidar Digital Solutions
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(item.id);
              }}
              className="hover:text-[#0B1B36] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#D97706] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary CTA button + mobile menu trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('live-demo')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#0B1B36] rounded-lg hover:bg-[#142D57] transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
          >
            {t.cta}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(item.id);
              }}
              className="block px-3 py-2.5 text-sm font-medium text-slate-700 rounded-lg hover:bg-slate-50 hover:text-[#0B1B36]"
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => handleLinkClick('live-demo')}
            className="w-full mt-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0B1B36] rounded-lg hover:bg-[#142D57] transition-colors min-h-[44px] cursor-pointer"
          >
            {t.cta}
          </button>
        </div>
      )}
    </header>
  );
}
