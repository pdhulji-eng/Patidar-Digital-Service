import { useEffect, useState } from 'react';
import {
  FileText,
  Globe,
  Home,
  Share2,
  Users,
} from 'lucide-react';
import { AdminPortal } from './components/AdminPortal';
import { BrandLogo } from './components/BrandLogo';
import { MembersScreen } from './components/MembersScreen';
import { MobileAppHisab } from './components/MobileAppHisab';
import { AppScreen, MobileAppHome } from './components/MobileAppHome';
import { MobileAppReceipts } from './components/MobileAppReceipts';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { WebsiteShowcaseScreen } from './components/WebsiteShowcaseScreen';
import { BUSINESS_OWNER, SECTOR_TEMPLATES } from './data/patidarData';
import {
  Language,
  MemberRecord,
  SectorId,
  TransactionRecord,
} from './types/app';

const STORAGE_PREFIX = 'pds_demo_v1_';

export default function App() {
  const [lang, setLang] = useState<Language>('hi');
  const [activeScreen, setActiveScreen] = useState<AppScreen>('home');
  const [activeSector, setActiveSector] = useState<SectorId>('mandal');

  // Private Admin Route & Session (kept separate from customer views)
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.location.hash === '#admin';
    }
    return false;
  });
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);

  const template = SECTOR_TEMPLATES[activeSector];
  const [members, setMembers] = useState<MemberRecord[]>(template.members);
  const [transactions, setTransactions] = useState<TransactionRecord[]>(template.transactions);

  // Receipt & Aabhar Banner Maker shared state
  const [bannerDonor, setBannerDonor] = useState('');
  const [bannerVillage, setBannerVillage] = useState('');
  const [bannerAmount, setBannerAmount] = useState('');
  const [bannerPurpose, setBannerPurpose] = useState('');
  const [bannerReceiptNo, setBannerReceiptNo] = useState('');
  const [bannerNote, setBannerNote] = useState('');

  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#admin') {
        setIsAdminRoute(true);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    const tpl = SECTOR_TEMPLATES[activeSector];
    try {
      const saved = localStorage.getItem(`${STORAGE_PREFIX}${activeSector}`);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          members: MemberRecord[];
          transactions: TransactionRecord[];
        };
        setMembers(parsed.members);
        setTransactions(parsed.transactions);
      } else {
        setMembers(tpl.members);
        setTransactions(tpl.transactions);
      }
    } catch {
      setMembers(tpl.members);
      setTransactions(tpl.transactions);
    }

    const firstIncome = tpl.transactions.find((t) => t.type === 'income') ?? tpl.transactions[0];
    setBannerDonor(lang === 'hi' ? firstIncome.partyNameHi : firstIncome.partyName);
    setBannerVillage(tpl.members[0]?.village || 'Malwa');
    setBannerAmount(String(firstIncome.amount));
    setBannerPurpose(lang === 'hi' ? firstIncome.purposeHi : firstIncome.purpose);
    setBannerReceiptNo(firstIncome.receiptNo);
    setBannerNote(
      lang === 'hi'
        ? 'संस्था के विकास व सेवा कार्य में आपके अमूल्य सहयोग के लिए हार्दिक आभार!'
        : 'Heartfelt gratitude for your valuable contribution and support!'
    );
  }, [activeSector, lang]);

  const persist = (nextMembers: MemberRecord[], nextTransactions: TransactionRecord[]) => {
    try {
      localStorage.setItem(
        `${STORAGE_PREFIX}${activeSector}`,
        JSON.stringify({ members: nextMembers, transactions: nextTransactions })
      );
    } catch {
      // Ignore quota errors
    }
  };

  const handleAddTransaction = (tx: TransactionRecord) => {
    const next = [tx, ...transactions];
    setTransactions(next);
    persist(members, next);
  };

  const handleUpdateTransaction = (updated: TransactionRecord) => {
    const next = transactions.map((t) => (t.id === updated.id ? updated : t));
    setTransactions(next);
    persist(members, next);
  };

  const handleDeleteTransaction = (id: string) => {
    const next = transactions.filter((t) => t.id !== id);
    setTransactions(next);
    persist(members, next);
  };

  const handleAddMember = (member: MemberRecord) => {
    const next = [member, ...members];
    setMembers(next);
    persist(next, transactions);
  };

  const handleDeleteMember = (id: string) => {
    const next = members.filter((m) => m.id !== id);
    setMembers(next);
    persist(next, transactions);
  };

  const handleOpenReceiptForTx = (tx: TransactionRecord) => {
    setBannerDonor(lang === 'hi' ? tx.partyNameHi : tx.partyName);
    setBannerAmount(String(tx.amount));
    setBannerPurpose(lang === 'hi' ? tx.purposeHi : tx.purpose);
    setBannerReceiptNo(tx.receiptNo);
    setActiveScreen('receipts');
  };

  const openAdminRoute = () => {
    window.location.hash = 'admin';
    setIsAdminRoute(true);
  };

  const exitAdminRoute = () => {
    if (window.location.hash === '#admin') {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setIsAdminRoute(false);
  };

  const handleAdminLogout = () => {
    setIsAdminAuthenticated(false);
    exitAdminRoute();
  };

  const navTabs: { id: AppScreen; label: string; labelHi: string; icon: typeof Home }[] = [
    { id: 'home', label: 'App Home', labelHi: 'ऐप होम', icon: Home },
    { id: 'hisab', label: 'Hisab', labelHi: 'हिसाब', icon: FileText },
    { id: 'receipts', label: 'Receipts', labelHi: 'रसीद', icon: Share2 },
    { id: 'members', label: 'Members', labelHi: 'सदस्य', icon: Users },
    { id: 'website', label: 'Website', labelHi: 'वेबसाइट', icon: Globe },
  ];

  // If on private Admin Route (#admin), render strictly the Admin Login / Admin Control Panel
  if (isAdminRoute) {
    return (
      <div className="min-h-screen bg-[#F1F5F9] text-[#0F172A]">
        <header className="sticky top-0 z-30 h-[52px] bg-white border-b border-slate-200 px-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BrandLogo size={32} />
            <span className="font-display text-sm font-bold text-[#0B1B36]">
              {BUSINESS_OWNER.businessName}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setLang((prev) => (prev === 'hi' ? 'en' : 'hi'))}
            className="px-2.5 py-1.5 text-xs font-bold text-[#0B1B36] bg-slate-100 hover:bg-slate-200 rounded-lg min-h-[36px] cursor-pointer"
          >
            {lang === 'hi' ? 'EN' : 'हिं'}
          </button>
        </header>

        <main className="max-w-6xl mx-auto p-4 sm:p-6">
          <AdminPortal
            lang={lang}
            isAuthenticated={isAdminAuthenticated}
            onLoginSuccess={() => setIsAdminAuthenticated(true)}
            onLogout={handleAdminLogout}
            onExitToApp={exitAdminRoute}
            activeSector={activeSector}
            onSectorChange={setActiveSector}
            transactions={transactions}
            members={members}
            onAddTransaction={handleAddTransaction}
            onUpdateTransaction={handleUpdateTransaction}
            onDeleteTransaction={handleDeleteTransaction}
            onAddMember={handleAddMember}
            onDeleteMember={handleDeleteMember}
          />
        </main>
        <OfflineIndicator lang={lang} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-[#0F172A] flex flex-col md:flex-row">
      {/* Desktop App Navigation Rail */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-[#0B1B36] text-white border-r border-slate-800 no-print">
        <div className="p-5 border-b border-white/10 flex items-center gap-3">
          <BrandLogo size={42} className="shrink-0" />
          <div className="min-w-0">
            <p className="font-display text-sm font-bold truncate">Patidar Digital</p>
            <p className="text-[11px] text-[#FBBF24] truncate">{BUSINESS_OWNER.website}</p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeScreen === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveScreen(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer min-h-[44px] ${
                  active
                    ? 'bg-[#EA580C] text-white'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{lang === 'hi' ? tab.labelHi : tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-slate-400">
              {lang === 'hi' ? 'भाषा / Language' : 'Language'}
            </span>
            <div className="inline-flex p-0.5 bg-white/10 rounded-lg">
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                  lang === 'hi' ? 'bg-[#F59E0B] text-[#0B1B36]' : 'text-slate-300'
                }`}
              >
                हिं
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                  lang === 'en' ? 'bg-[#F59E0B] text-[#0B1B36]' : 'text-slate-300'
                }`}
              >
                EN
              </button>
            </div>
          </div>

          <PWAInstallButton lang={lang} variant="compact" />
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen">
        {/* Compact Mobile Top App Bar (Customer-Clean: No Admin Locks/Hints) */}
        <header className="sticky top-0 z-30 h-[52px] bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandLogo size={34} className="shrink-0 md:hidden" />
            <div className="min-w-0">
              <p className="font-display text-sm sm:text-base font-bold text-[#0B1B36] truncate">
                {lang === 'hi' ? 'पाटीदार डिजिटल' : 'Patidar Digital'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton lang={lang} variant="compact" />

            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'hi' ? 'en' : 'hi'))}
              className="px-2.5 py-1.5 text-xs font-bold text-[#0B1B36] bg-slate-100 hover:bg-slate-200 rounded-lg min-h-[36px] cursor-pointer"
            >
              {lang === 'hi' ? 'EN' : 'हिं'}
            </button>
          </div>
        </header>

        {/* Scrollable App Viewport */}
        <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 pb-24 md:pb-8">
          {activeScreen === 'home' && (
            <MobileAppHome
              lang={lang}
              activeSector={activeSector}
              onSectorChange={setActiveSector}
              transactions={transactions}
              memberCount={members.length}
              onNavigateScreen={setActiveScreen}
              onOpenReceiptForTx={handleOpenReceiptForTx}
            />
          )}

          {activeScreen === 'hisab' && (
            <MobileAppHisab
              lang={lang}
              activeSector={activeSector}
              transactions={transactions}
              isAdminAuthenticated={isAdminAuthenticated}
              onOpenAdminPanel={openAdminRoute}
              onOpenReceiptForTx={handleOpenReceiptForTx}
            />
          )}

          {activeScreen === 'receipts' && (
            <MobileAppReceipts
              lang={lang}
              activeSector={activeSector}
              bannerDonor={bannerDonor}
              setBannerDonor={setBannerDonor}
              bannerVillage={bannerVillage}
              setBannerVillage={setBannerVillage}
              bannerAmount={bannerAmount}
              setBannerAmount={setBannerAmount}
              bannerPurpose={bannerPurpose}
              setBannerPurpose={setBannerPurpose}
              bannerReceiptNo={bannerReceiptNo}
              setBannerReceiptNo={setBannerReceiptNo}
              bannerNote={bannerNote}
              setBannerNote={setBannerNote}
            />
          )}

          {activeScreen === 'members' && (
            <MembersScreen
              lang={lang}
              activeSector={activeSector}
              members={members}
              isAdminAuthenticated={isAdminAuthenticated}
              onOpenAdminPanel={openAdminRoute}
            />
          )}

          {activeScreen === 'website' && (
            <WebsiteShowcaseScreen
              lang={lang}
              activeSector={activeSector}
              onLaunchAppHome={() => setActiveScreen('home')}
              onOpenAdmin={openAdminRoute}
            />
          )}
        </main>
      </div>

      {/* Fixed Bottom Tab Navigation Bar on Mobile */}
      <nav
        aria-label="Mobile app navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[60px] pb-safe bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-5 items-center no-print"
      >
        {navTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeScreen === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveScreen(tab.id)}
              className={`flex flex-col items-center justify-center h-full min-h-[44px] cursor-pointer ${
                active ? 'text-[#EA580C]' : 'text-slate-500'
              }`}
            >
              <Icon className="w-[20px] h-[20px]" strokeWidth={active ? 2.4 : 1.9} />
              <span className="text-[10px] font-semibold tracking-tight mt-0.5 truncate max-w-[64px]">
                {lang === 'hi' ? tab.labelHi : tab.label}
              </span>
            </button>
          );
        })}
      </nav>

      <OfflineIndicator lang={lang} />
    </div>
  );
}
