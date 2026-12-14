import { useState } from 'react';
import { ArrowRight, Smartphone } from 'lucide-react';
import { BRAND_ASSETS, COPY, SECTOR_TEMPLATES } from '../data/patidarData';
import { Language, SectorId } from '../types/app';

interface HeroSectionProps {
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  onNavigate: (sectionId: string) => void;
  onSelectSector: (sector: SectorId) => void;
}

export function HeroSection({
  lang,
  onLanguageChange,
  onNavigate,
  onSelectSector,
}: HeroSectionProps) {
  const [previewMode, setPreviewMode] = useState<'app' | 'poster'>('app');
  const [logoError, setLogoError] = useState(false);
  const [posterError, setPosterError] = useState(false);

  const t = COPY[lang].hero;
  const mandal = SECTOR_TEMPLATES.mandal;

  return (
    <section id="top" className="bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-14 lg:pt-12 lg:pb-16">
        {/* Workspace Toolbar: Language Switcher & Official Emblem Attribution */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 mb-8 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full overflow-hidden border border-[#C8962E]/50 bg-[#0B1B36] shrink-0 flex items-center justify-center">
              {!logoError ? (
                <img
                  src={BRAND_ASSETS.logo}
                  alt="Patidar Digital Solutions Official Emblem"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="font-display text-sm font-bold text-[#F59E0B]">PDS</span>
              )}
            </div>
            <div className="text-xs sm:text-sm text-slate-600">
              <span className="font-semibold text-[#0B1B36]">
                {lang === 'hi' ? 'पाटीदार डिजिटल सॉल्यूशंस' : 'Patidar Digital Solutions'}
              </span>
              <span className="mx-2 text-slate-300" aria-hidden="true">
                ·
              </span>
              <span>{t.kicker}</span>
            </div>
          </div>

          <div
            role="group"
            aria-label="Language toggle"
            className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200"
          >
            <button
              type="button"
              onClick={() => onLanguageChange('hi')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                lang === 'hi'
                  ? 'bg-[#0B1B36] text-white shadow-sm'
                  : 'text-slate-600 hover:text-[#0B1B36]'
              }`}
            >
              हिन्दी
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                lang === 'en'
                  ? 'bg-[#0B1B36] text-white shadow-sm'
                  : 'text-slate-600 hover:text-[#0B1B36]'
              }`}
            >
              English
            </button>
          </div>
        </div>

        {/* 2-Column Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Core Proposition */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <h1
                className="font-display font-bold text-[#0B1B36] tracking-tight leading-[1.12] [text-wrap:balance]"
                style={{ fontSize: 'clamp(2.15rem, 3.8vw, 3.45rem)' }}
              >
                {t.headline}
              </h1>

              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                {t.subheadline}
              </p>

              {/* Rural Special Offer Highlight Bar (Unboxed editorial surface, no pill spam) */}
              <div className="mt-7 p-4 sm:p-5 rounded-xl bg-[#0B1B36] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#FBBF24]">
                    {lang === 'hi'
                      ? 'ग्रामीण विशेष ऑफर · 100% डिजिटल समाधान'
                      : 'Gramin Vishesh Offer · 100% Digital Solution'}
                  </p>
                  <p className="mt-1 font-display text-lg sm:text-xl font-bold">
                    {lang === 'hi'
                      ? 'कस्टम मोबाइल ऐप केवल ₹1,999/- से शुरू'
                      : 'Custom Mobile App Starting at ₹1,999/-'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('pricing')}
                  className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-[#0B1B36] bg-[#F59E0B] hover:bg-[#FBBF24] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer"
                >
                  {lang === 'hi' ? 'पैकेज देखें' : 'View Packages'}
                </button>
              </div>

              {/* Primary & Secondary Actions */}
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('live-demo')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#D97706] hover:bg-[#B45309] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1B36]"
                >
                  <span>{t.primaryCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#0B1B36] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
                >
                  <span>{t.secondaryCta}</span>
                </button>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-600">
              <span>{t.trustLine}</span>
            </div>
          </div>

          {/* Right Column: Interactive Switchable Showcase (Live Phone Frame / Official Poster) */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="flex items-center justify-between gap-3 mb-3">
              <span className="text-xs font-semibold text-slate-500">
                {previewMode === 'app'
                  ? lang === 'hi'
                    ? 'ओटला बावसी मंडल (सैंपल ऐप)'
                    : 'Otla Bawsi Mandal (Sample App)'
                  : lang === 'hi'
                    ? 'आधिकारिक प्रमोशनल पोस्टर'
                    : 'Official Promotional Poster'}
              </span>

              <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200">
                <button
                  type="button"
                  onClick={() => setPreviewMode('app')}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    previewMode === 'app'
                      ? 'bg-white text-[#0B1B36] shadow-sm'
                      : 'text-slate-600 hover:text-[#0B1B36]'
                  }`}
                >
                  {t.switchApp}
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('poster')}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    previewMode === 'poster'
                      ? 'bg-white text-[#0B1B36] shadow-sm'
                      : 'text-slate-600 hover:text-[#0B1B36]'
                  }`}
                >
                  {t.switchPoster}
                </button>
              </div>
            </div>

            <div className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 flex items-center justify-center">
              {previewMode === 'poster' ? (
                <div className="w-full max-w-[360px] rounded-xl overflow-hidden border border-slate-200 bg-[#0B1B36]">
                  {!posterError ? (
                    <img
                      src={BRAND_ASSETS.poster}
                      alt="Patidar Digital Solutions Official Poster — Custom Mobile App Development starting at ₹1,999"
                      referrerPolicy="no-referrer"
                      onError={() => setPosterError(true)}
                      className="w-full h-auto object-cover block"
                    />
                  ) : (
                    <div className="p-8 text-center text-white space-y-2">
                      <Smartphone className="w-8 h-8 text-[#F59E0B] mx-auto" />
                      <p className="font-display font-bold text-lg">Patidar Digital Solutions</p>
                      <p className="text-xs text-slate-300">
                        Custom Mobile Apps · Starting at ₹1,999
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                /* Interactive Mini Phone Showcase */
                <div className="w-full max-w-[330px] rounded-[28px] border-[6px] border-[#0F172A] bg-white shadow-lg overflow-hidden">
                  {/* App Header */}
                  <div className="bg-gradient-to-r from-[#EA580C] to-[#D97706] px-4 py-3 text-white flex items-center justify-between">
                    <div className="min-w-0">
                      <p className="text-[11px] text-amber-100 truncate">
                        {lang === 'hi' ? 'सक्रिय मंडल ऐप' : 'Active Mandal App'}
                      </p>
                      <p className="font-display text-sm font-bold truncate">
                        {lang === 'hi' ? mandal.orgNameHi : mandal.orgName}
                      </p>
                    </div>
                    <span className="text-xs font-mono font-semibold bg-white/15 px-2 py-0.5 rounded">
                      PIN
                    </span>
                  </div>

                  {/* App Body */}
                  <div className="p-3.5 space-y-3.5 bg-[#F8FAFC]">
                    {/* Banner Card */}
                    <div className="rounded-xl bg-[#0B1B36] p-3 text-white">
                      <p className="text-[11px] text-[#FBBF24]">
                        {lang === 'hi' ? 'वार्षिक कोष संग्रह' : 'Annual Fund Collection'}
                      </p>
                      <div className="mt-1 flex items-baseline justify-between">
                        <span className="font-mono text-xl font-bold tabular-nums">
                          ₹25,800
                        </span>
                        <span className="text-[11px] text-slate-300">
                          {lang === 'hi' ? 'लक्ष्य: ₹1,00,000' : 'Goal: ₹1,00,000'}
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                        <div className="h-full w-1/4 bg-[#F59E0B] rounded-full" />
                      </div>
                    </div>

                    {/* Active Members Mini Row */}
                    <div>
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="font-semibold text-slate-800">
                          {lang === 'hi' ? 'सक्रिय सदस्य' : 'Active Members'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectSector('mandal');
                            onNavigate('live-demo');
                          }}
                          className="text-[#D97706] font-medium hover:underline cursor-pointer"
                        >
                          {lang === 'hi' ? 'सभी देखें' : 'Open App'}
                        </button>
                      </div>
                      <div className="grid grid-cols-4 gap-2 text-center">
                        {mandal.members.slice(0, 4).map((m) => (
                          <div
                            key={m.id}
                            className="rounded-lg bg-white border border-slate-200 p-1.5"
                          >
                            <div className="w-7 h-7 mx-auto rounded-full bg-[#0B1B36] text-[#FBBF24] text-[10px] font-bold flex items-center justify-center">
                              {m.name.slice(0, 2).toUpperCase()}
                            </div>
                            <p className="mt-1 text-[10px] font-medium text-slate-700 truncate">
                              {(lang === 'hi' ? m.nameHi : m.name).split(' ')[0]}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Recent WhatsApp Receipt Action */}
                    <div className="rounded-xl bg-white border border-slate-200 p-3 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 truncate">
                          {lang === 'hi' ? 'रमेशचंद्र पाटीदार' : 'Rameshchandra Patidar'}
                        </p>
                        <p className="text-[11px] text-slate-500 font-mono tabular-nums">
                          OBM-2026-101 · ₹11,000
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectSector('mandal');
                          onNavigate('live-demo');
                        }}
                        className="px-2.5 py-1.5 text-[11px] font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {lang === 'hi' ? 'WhatsApp रसीद' : 'WhatsApp Receipt'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 4-Column Full-Width Highlight Strip Below Hero */}
        <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="font-mono text-2xl font-bold text-[#0B1B36] tabular-nums">₹1,999/-</p>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              {lang === 'hi' ? 'ग्रामीण विशेष ऑफर से शुरू' : 'Rural Special Offer starting price'}
            </p>
          </div>
          <div>
            <p className="font-mono text-2xl font-bold text-[#0B1B36] tabular-nums">Android + iOS</p>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              {lang === 'hi' ? 'दोनों मोबाइल प्लेटफॉर्म सपोर्ट' : 'Cross-platform mobile app build'}
            </p>
          </div>
          <div>
            <p className="font-mono text-2xl font-bold text-[#0B1B36] tabular-nums">1-Click</p>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              {lang === 'hi' ? 'WhatsApp रसीद व आभार बैनर' : 'WhatsApp receipt & Aabhar banner'}
            </p>
          </div>
          <div>
            <p className="font-mono text-2xl font-bold text-[#0B1B36] tabular-nums">PDF + PIN</p>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              {lang === 'hi' ? 'मासिक हिसाब रिपोर्ट व एडमिन सुरक्षा' : 'Monthly audit PDF & Admin PIN lock'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
