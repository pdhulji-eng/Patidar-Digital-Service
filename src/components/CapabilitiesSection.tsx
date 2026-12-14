import { ArrowUpRight, FileSpreadsheet, Lock, MessageSquareShare, Smartphone } from 'lucide-react';
import { COPY, SECTOR_TEMPLATES } from '../data/patidarData';
import { Language, SectorId } from '../types/app';

interface CapabilitiesSectionProps {
  lang: Language;
  activeSector: SectorId;
  onSelectSectorAndJump: (sector: SectorId) => void;
}

export function CapabilitiesSection({
  lang,
  activeSector,
  onSelectSectorAndJump,
}: CapabilitiesSectionProps) {
  const t = COPY[lang].capabilities;

  const sectorCards: {
    id: SectorId;
    title: string;
    titleHi: string;
    summary: string;
    summaryHi: string;
    example: string;
  }[] = [
    {
      id: 'mandal',
      title: 'Mitra Mandal',
      titleHi: 'मित्र मंडल',
      summary: 'Festival collections, member rosters, tent & prasad expenses, and WhatsApp donor receipts.',
      summaryHi: 'उत्सव चंदा संग्रह, सक्रिय सदस्य सूची, टेंट-प्रसाद खर्च व तुरंत WhatsApp रसीद।',
      example: lang === 'hi' ? SECTOR_TEMPLATES.mandal.orgNameHi : SECTOR_TEMPLATES.mandal.orgName,
    },
    {
      id: 'mandir',
      title: 'Mandir Committee',
      titleHi: 'मंदिर कमेटी',
      summary: 'Construction fund goal tracking, trust transparency, bhandara donations, and PDF audits.',
      summaryHi: 'मंदिर निर्माण लक्ष्य ट्रैकर, ट्रस्ट पारदर्शिता, अन्नदान रसीद व मासिक PDF रिपोर्ट।',
      example: lang === 'hi' ? SECTOR_TEMPLATES.mandir.orgNameHi : SECTOR_TEMPLATES.mandir.orgName,
    },
    {
      id: 'samaj',
      title: 'Samaj Sangathan',
      titleHi: 'समाज संगठन',
      summary: 'Village-wise member directory, scholarship funds, samuhik vivah accounts, and event banners.',
      summaryHi: 'ग्राम-वार समाज सदस्य डायरेक्टरी, छात्रवृत्ति कोष, सामूहिक विवाह हिसाब व आभार बैनर।',
      example: lang === 'hi' ? SECTOR_TEMPLATES.samaj.orgNameHi : SECTOR_TEMPLATES.samaj.orgName,
    },
    {
      id: 'vyapar',
      title: 'Dukan & Vyapar',
      titleHi: 'दुकान व व्यापार',
      summary: 'Customer khata ledger, digital billing receipts on WhatsApp, and monthly profit summaries.',
      summaryHi: 'ग्राहक उधार-जमा खाता, WhatsApp डिजिटल बिल व मासिक मुनाफा-खर्च विवरण।',
      example: lang === 'hi' ? SECTOR_TEMPLATES.vyapar.orgNameHi : SECTOR_TEMPLATES.vyapar.orgName,
    },
  ];

  const capabilityIcons = [Smartphone, MessageSquareShare, Lock, FileSpreadsheet];

  return (
    <section id="solutions" className="py-16 lg:py-20 bg-[#F8FAFC] border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Sector Solutions Grid */}
        <div className="max-w-3xl">
          <p className="text-xs font-semibold text-[#D97706]">
            {lang === 'hi' ? 'किसके लिए उपयोगी' : 'Built for Local Organizations & Businesses'}
          </p>
          <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#0B1B36] tracking-tight [text-wrap:balance]">
            {lang === 'hi'
              ? 'हर संस्था और व्यापार की जरूरत के अनुसार कस्टम ऐप'
              : 'Tailored digital apps for every committee and merchant'}
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {sectorCards.map((card) => {
            const isActive = activeSector === card.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onSelectSectorAndJump(card.id)}
                className={`text-left p-5 rounded-xl border transition-colors flex flex-col justify-between cursor-pointer ${
                  isActive
                    ? 'bg-[#0B1B36] text-white border-[#0B1B36]'
                    : 'bg-white text-slate-900 border-slate-200 hover:border-[#D97706]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold">
                      {lang === 'hi' ? card.titleHi : card.title}
                    </h3>
                    <ArrowUpRight
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#FBBF24]' : 'text-slate-400'
                      }`}
                    />
                  </div>
                  <p
                    className={`mt-2 text-sm leading-relaxed ${
                      isActive ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {lang === 'hi' ? card.summaryHi : card.summary}
                  </p>
                </div>

                <div
                  className={`mt-5 pt-3 border-t text-xs font-medium ${
                    isActive
                      ? 'border-white/15 text-[#FBBF24]'
                      : 'border-slate-100 text-[#D97706]'
                  }`}
                >
                  {lang === 'hi' ? `डेमो देखें: ${card.example}` : `Open Demo: ${card.example}`}
                </div>
              </button>
            );
          })}
        </div>

        {/* Core Features Asymmetric Bento Grid */}
        <div id="features" className="mt-16 pt-14 border-t border-slate-200">
          <div className="max-w-3xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1B36] tracking-tight [text-wrap:balance]">
              {t.sectionTitle}
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">{t.sectionSubtitle}</p>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
            {t.items.map((item, idx) => {
              const Icon = capabilityIcons[idx];
              const isWide = idx === 0 || idx === 3;
              return (
                <div
                  key={item.num}
                  className={`p-6 rounded-xl bg-white border border-slate-200 flex flex-col justify-between ${
                    isWide ? 'md:col-span-2' : 'md:col-span-1'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm font-semibold text-[#D97706]">
                          {item.num}
                        </span>
                        <h3 className="font-display text-lg font-bold text-[#0B1B36]">
                          {item.title}
                        </h3>
                      </div>
                      <Icon className="w-5 h-5 text-slate-400 shrink-0" />
                    </div>
                    <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                      {item.desc}
                    </p>
                  </div>

                  <div className="mt-6 pt-3 border-t border-slate-100 text-xs font-medium text-slate-500">
                    {item.metric}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
