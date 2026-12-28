import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  FileText,
  Globe,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  Users,
} from 'lucide-react';
import { BUSINESS_OWNER, SECTOR_TEMPLATES } from '../data/patidarData';
import { Language, SectorId, TransactionRecord } from '../types/app';
import { PWAInstallButton } from './PWAInstallButton';

export type AppScreen = 'home' | 'hisab' | 'receipts' | 'members' | 'website';

interface MobileAppHomeProps {
  lang: Language;
  activeSector: SectorId;
  onSectorChange: (sector: SectorId) => void;
  transactions: TransactionRecord[];
  memberCount: number;
  onNavigateScreen: (screen: AppScreen) => void;
  onOpenReceiptForTx: (tx: TransactionRecord) => void;
}

function formatRupees(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function MobileAppHome({
  lang,
  activeSector,
  onSectorChange,
  transactions,
  memberCount,
  onNavigateScreen,
  onOpenReceiptForTx,
}: MobileAppHomeProps) {
  const template = SECTOR_TEMPLATES[activeSector];
  const orgName = lang === 'hi' ? template.orgNameHi : template.orgName;
  const orgLocation = lang === 'hi' ? template.locationHi : template.location;

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  const netBalance = totalIncome - totalExpense;
  const progressPct =
    template.goalAmount > 0
      ? Math.min(100, Math.round((totalIncome / template.goalAmount) * 100))
      : totalIncome > 0
        ? 100
        : 0;

  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (progressPct / 100) * circumference;

  return (
    <div className="space-y-5">
      {/* Install App Banner directly on Homepage */}
      <PWAInstallButton lang={lang} variant="banner" />

      {/* Active Organization Card + Horizontal Sector Switcher */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-4">
        <div>
          <p className="text-xs font-semibold text-[#EA580C]">
            {lang === 'hi' ? template.labelHi : template.label}
            {orgLocation ? ` · ${orgLocation}` : ''}
          </p>
          <h1 className="mt-0.5 font-display text-xl sm:text-2xl font-bold text-[#0B1B36] truncate">
            {orgName}
          </h1>
        </div>

        {/* Horizontal Touch Switcher for 4 App Templates */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {(Object.keys(SECTOR_TEMPLATES) as SectorId[]).map((id) => {
            const item = SECTOR_TEMPLATES[id];
            const selected = id === activeSector;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSectorChange(id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer ${
                  selected
                    ? 'bg-[#0B1B36] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {lang === 'hi' ? item.labelHi : item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2-Column Mobile App Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-4 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500 truncate">
              {lang === 'hi' ? 'कुल संग्रह' : 'Total Fund'}
            </p>
            <p className="mt-1 font-mono text-lg sm:text-2xl font-bold text-[#15803D] tabular-nums truncate">
              {formatRupees(totalIncome)}
            </p>
            {template.goalAmount > 0 && (
              <p className="mt-0.5 text-[11px] text-slate-500 truncate">
                {lang === 'hi'
                  ? `लक्ष्य ${formatRupees(template.goalAmount)}`
                  : `Goal ${formatRupees(template.goalAmount)}`}
              </p>
            )}
          </div>
          <svg width="62" height="62" viewBox="0 0 64 64" className="shrink-0 -rotate-90">
            <circle cx="32" cy="32" r={radius} fill="none" stroke="#E2E8F0" strokeWidth="6" />
            <circle
              cx="32"
              cy="32"
              r={radius}
              fill="none"
              stroke="#EA580C"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeOffset}
            />
          </svg>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-col justify-center">
          <p className="text-xs font-medium text-slate-500">
            {lang === 'hi' ? 'शेष बचत' : 'Net Balance'}
          </p>
          <p className="mt-1 font-mono text-lg sm:text-2xl font-bold text-[#0B1B36] tabular-nums">
            {formatRupees(netBalance)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#B45309] font-mono tabular-nums">
            {lang === 'hi'
              ? `खर्च: ${formatRupees(totalExpense)}`
              : `Spent: ${formatRupees(totalExpense)}`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigateScreen('members')}
          className="rounded-2xl bg-white border border-slate-200 p-4 text-left hover:border-[#2563EB] transition-colors cursor-pointer flex flex-col justify-center"
        >
          <p className="text-xs font-medium text-slate-500">
            {lang === 'hi' ? 'सक्रिय सदस्य' : 'Active Members'}
          </p>
          <p className="mt-1 font-mono text-lg sm:text-2xl font-bold text-[#1D4ED8] tabular-nums">
            {memberCount}
          </p>
          <p className="mt-0.5 text-[11px] text-[#2563EB] font-medium">
            {lang === 'hi' ? 'सूची देखें →' : 'View directory →'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateScreen('website')}
          className="rounded-2xl bg-[#0B1B36] text-white p-4 text-left hover:bg-[#142D57] transition-colors cursor-pointer flex flex-col justify-center"
        >
          <p className="text-xs font-medium text-[#FBBF24]">
            {lang === 'hi' ? 'ग्रामीण विशेष ऑफर' : 'Rural Special Offer'}
          </p>
          <p className="mt-1 font-mono text-lg sm:text-2xl font-bold tabular-nums">₹1,999/-</p>
          <p className="mt-0.5 text-[11px] text-slate-300">
            {lang === 'hi' ? 'वेबसाइट व ऑर्डर →' : 'Website & Order →'}
          </p>
        </button>
      </div>

      {/* 4 Quick Action App Tiles (Customer-Safe Controls Only) */}
      <div>
        <h2 className="text-sm font-bold text-[#0B1B36] mb-3">
          {lang === 'hi' ? 'त्वरित सेवाएं' : 'Quick Actions'}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => onNavigateScreen('receipts')}
            className="p-4 rounded-2xl bg-[#15803D] text-white hover:bg-[#166534] transition-colors text-left flex flex-col justify-between min-h-[96px] cursor-pointer active:scale-[0.98]"
          >
            <Share2 className="w-6 h-6" />
            <span className="font-display text-sm font-bold mt-3">
              {lang === 'hi' ? 'WhatsApp रसीद' : 'WhatsApp Receipt'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateScreen('hisab')}
            className="p-4 rounded-2xl bg-white border border-slate-200 text-[#0B1B36] hover:border-[#2563EB] transition-colors text-left flex flex-col justify-between min-h-[96px] cursor-pointer active:scale-[0.98]"
          >
            <FileText className="w-6 h-6 text-[#2563EB]" />
            <span className="font-display text-sm font-bold mt-3">
              {lang === 'hi' ? 'मासिक PDF रिपोर्ट' : 'Monthly PDF'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateScreen('members')}
            className="p-4 rounded-2xl bg-white border border-slate-200 text-[#0B1B36] hover:border-[#EA580C] transition-colors text-left flex flex-col justify-between min-h-[96px] cursor-pointer active:scale-[0.98]"
          >
            <Users className="w-6 h-6 text-[#EA580C]" />
            <span className="font-display text-sm font-bold mt-3">
              {lang === 'hi' ? 'सदस्य सूची' : 'Members'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateScreen('website')}
            className="p-4 rounded-2xl bg-[#EA580C] text-white hover:bg-[#C2410C] transition-colors text-left flex flex-col justify-between min-h-[96px] cursor-pointer active:scale-[0.98]"
          >
            <Globe className="w-6 h-6" />
            <span className="font-display text-sm font-bold mt-3">
              {lang === 'hi' ? 'अपना ऐप बनवाएं' : 'Order App'}
            </span>
          </button>
        </div>
      </div>

      {/* Recent Activity Tap List */}
      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
        <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#0B1B36]">
            {lang === 'hi' ? 'हालिया लेन-देन (टैप करें)' : 'Recent Transactions'}
          </h2>
          <button
            type="button"
            onClick={() => onNavigateScreen('hisab')}
            className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer min-h-[36px] px-2"
          >
            {lang === 'hi' ? 'सभी देखें' : 'See All'}
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {transactions.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <p className="text-sm font-medium text-slate-500">
                {lang === 'hi' ? 'अभी कोई लेन-देन दर्ज नहीं है।' : 'No transactions recorded yet.'}
              </p>
            </div>
          ) : (
            transactions.slice(0, 5).map((tx) => (
              <button
                key={tx.id}
                type="button"
                onClick={() => onOpenReceiptForTx(tx)}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors text-left min-h-[64px] cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      tx.type === 'income'
                        ? 'bg-emerald-50 text-[#15803D]'
                        : 'bg-amber-50 text-[#B45309]'
                    }`}
                  >
                    {tx.type === 'income' ? (
                      <ArrowDownLeft className="w-5 h-5" />
                    ) : (
                      <ArrowUpRight className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0B1B36] truncate">
                      {lang === 'hi' ? tx.partyNameHi : tx.partyName}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {tx.receiptNo} · {lang === 'hi' ? tx.purposeHi : tx.purpose}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`font-mono text-sm font-bold tabular-nums ${
                      tx.type === 'income' ? 'text-[#15803D]' : 'text-[#B45309]'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'}
                    {formatRupees(tx.amount)}
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Customer-Visible Contact & Website Card inside Mobile App */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-[#EA580C]">
              {lang === 'hi' ? 'संपर्क एवं कार्यालय विवरण' : 'Contact & Office Details'}
            </p>
            <h2 className="font-display text-base font-bold text-[#0B1B36]">
              {lang === 'hi' ? BUSINESS_OWNER.ownerNameHi : BUSINESS_OWNER.ownerName} ·{' '}
              {BUSINESS_OWNER.businessName}
            </h2>
          </div>
          <span className="font-mono text-xs font-semibold text-[#2563EB]">
            {BUSINESS_OWNER.website}
          </span>
        </div>

        <p className="text-xs text-slate-600 flex items-start gap-2">
          <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
          <span>{lang === 'hi' ? BUSINESS_OWNER.addressHi : BUSINESS_OWNER.address}</span>
        </p>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <a
            href={`tel:+91${BUSINESS_OWNER.phone}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B1B36] hover:bg-[#142D57] rounded-xl min-h-[40px]"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>
              {lang === 'hi' ? 'कॉल करें: ' : 'Call: '}
              {BUSINESS_OWNER.phone}
            </span>
          </a>

          <a
            href={`https://wa.me/${BUSINESS_OWNER.whatsappNumber}?text=${encodeURIComponent(
              `Namaste ${BUSINESS_OWNER.ownerName}, I saw Patidar Digital Solutions (${BUSINESS_OWNER.website}) and want details for a custom mobile app.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-xl min-h-[40px]"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>{lang === 'hi' ? 'WhatsApp संपर्क' : 'WhatsApp Us'}</span>
          </a>

          <button
            type="button"
            onClick={() => onNavigateScreen('website')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0B1B36] bg-slate-100 hover:bg-slate-200 rounded-xl min-h-[40px] cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{lang === 'hi' ? 'वेबसाइट खोलें' : 'Open Website'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
