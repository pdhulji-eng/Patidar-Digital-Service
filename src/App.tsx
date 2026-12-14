import { useEffect, useState } from 'react';
import {
  FileText,
  Globe,
  Home,
  Lock,
  Share2,
  Unlock,
  Users,
  X,
} from 'lucide-react';
import { BrandLogo } from './components/BrandLogo';
import { MembersScreen } from './components/MembersScreen';
import { MobileAppHisab } from './components/MobileAppHisab';
import { AppScreen, MobileAppHome } from './components/MobileAppHome';
import { MobileAppReceipts } from './components/MobileAppReceipts';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { WebsiteShowcaseScreen } from './components/WebsiteShowcaseScreen';
import { SECTOR_TEMPLATES } from './data/patidarData';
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

  const template = SECTOR_TEMPLATES[activeSector];
  const [members, setMembers] = useState<MemberRecord[]>(template.members);
  const [transactions, setTransactions] = useState<TransactionRecord[]>(template.transactions);

  // Admin PIN & Bottom Sheet modals
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [showPinSheet, setShowPinSheet] = useState(false);
  const [pendingAction, setPendingAction] = useState<'tx' | 'member' | null>(null);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [showAddTxSheet, setShowAddTxSheet] = useState(false);
  const [newParty, setNewParty] = useState('');
  const [newPurpose, setNewPurpose] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newType, setNewType] = useState<'income' | 'expense'>('income');
  const [newMode, setNewMode] = useState<'UPI' | 'Cash' | 'Bank'>('UPI');

  const [showAddMemberSheet, setShowAddMemberSheet] = useState(false);
  const [mName, setMName] = useState('');
  const [mRole, setMRole] = useState('');
  const [mVillage, setMVillage] = useState('');
  const [mPhone, setMPhone] = useState('');
  const [mContribution, setMContribution] = useState('');

  // Receipt & Aabhar Banner Maker shared state
  const [bannerDonor, setBannerDonor] = useState('');
  const [bannerVillage, setBannerVillage] = useState('');
  const [bannerAmount, setBannerAmount] = useState('');
  const [bannerPurpose, setBannerPurpose] = useState('');
  const [bannerReceiptNo, setBannerReceiptNo] = useState('');
  const [bannerNote, setBannerNote] = useState('');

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

  const handleResetDemo = () => {
    try {
      localStorage.removeItem(`${STORAGE_PREFIX}${activeSector}`);
    } catch {
      // Ignore
    }
    setMembers(template.members);
    setTransactions(template.transactions);
  };

  const triggerProtectedAction = (action: 'tx' | 'member') => {
    if (adminUnlocked) {
      if (action === 'tx') setShowAddTxSheet(true);
      else setShowAddMemberSheet(true);
    } else {
      setPendingAction(action);
      setPinError('');
      setShowPinSheet(true);
    }
  };

  const handleVerifyPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === template.adminPin) {
      setAdminUnlocked(true);
      setShowPinSheet(false);
      setPinInput('');
      setPinError('');
      if (pendingAction === 'tx') setShowAddTxSheet(true);
      if (pendingAction === 'member') setShowAddMemberSheet(true);
      setPendingAction(null);
    } else {
      setPinError(lang === 'hi' ? 'गलत पिन! डेमो पिन 1234 दर्ज करें।' : 'Incorrect PIN. Use 1234.');
    }
  };

  const handleSaveTx = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(newAmount);
    if (!newParty.trim() || !newPurpose.trim() || !numeric || numeric <= 0) return;

    const prefix = activeSector.slice(0, 3).toUpperCase();
    const tx: TransactionRecord = {
      id: `tx_${Date.now()}`,
      receiptNo: `${prefix}-2026-${110 + transactions.length + 1}`,
      date: '2026-12-14',
      month: 'Dec 2026',
      partyName: newParty.trim(),
      partyNameHi: newParty.trim(),
      purpose: newPurpose.trim(),
      purposeHi: newPurpose.trim(),
      type: newType,
      mode: newMode,
      amount: numeric,
    };

    const next = [tx, ...transactions];
    setTransactions(next);
    persist(members, next);
    setNewParty('');
    setNewPurpose('');
    setNewAmount('');
    setShowAddTxSheet(false);
  };

  const handleSaveMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mName.trim() || !mVillage.trim()) return;
    const member: MemberRecord = {
      id: `mem_${Date.now()}`,
      name: mName.trim(),
      nameHi: mName.trim(),
      role: mRole.trim() || (lang === 'hi' ? 'सक्रिय सदस्य' : 'Active Member'),
      roleHi: mRole.trim() || 'सक्रिय सदस्य',
      village: mVillage.trim(),
      phone: mPhone.trim() || '98260 00000',
      totalContribution: Number(mContribution) || 0,
    };
    const next = [member, ...members];
    setMembers(next);
    persist(next, transactions);
    setMName('');
    setMRole('');
    setMVillage('');
    setMPhone('');
    setMContribution('');
    setShowAddMemberSheet(false);
  };

  const handleOpenReceiptForTx = (tx: TransactionRecord) => {
    setBannerDonor(lang === 'hi' ? tx.partyNameHi : tx.partyName);
    setBannerAmount(String(tx.amount));
    setBannerPurpose(lang === 'hi' ? tx.purposeHi : tx.purpose);
    setBannerReceiptNo(tx.receiptNo);
    setActiveScreen('receipts');
  };

  const navTabs: { id: AppScreen; label: string; labelHi: string; icon: typeof Home }[] = [
    { id: 'home', label: 'App Home', labelHi: 'ऐप होम', icon: Home },
    { id: 'hisab', label: 'Hisab', labelHi: 'हिसाब', icon: FileText },
    { id: 'receipts', label: 'Receipts', labelHi: 'रसीद', icon: Share2 },
    { id: 'members', label: 'Members', labelHi: 'सदस्य', icon: Users },
    { id: 'website', label: 'Website', labelHi: 'वेबसाइट', icon: Globe },
  ];

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-[#0F172A] flex flex-col md:flex-row">
      {/* Desktop App Navigation Rail */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-[#0B1B36] text-white border-r border-slate-800 no-print">
        <div className="p-5 border-b border-white/10 flex items-center gap-3">
          <BrandLogo size={42} className="shrink-0" />
          <div className="min-w-0">
            <p className="font-display text-sm font-bold truncate">Patidar Digital</p>
            <p className="text-[11px] text-[#FBBF24] truncate">www.patidardigitalsolution.com</p>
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
        {/* Compact Mobile Top App Bar (52px height) */}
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

            <button
              type="button"
              onClick={() => {
                if (adminUnlocked) {
                  setAdminUnlocked(false);
                } else {
                  setPendingAction(null);
                  setShowPinSheet(true);
                }
              }}
              aria-label="Admin PIN status"
              className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border cursor-pointer ${
                adminUnlocked
                  ? 'bg-emerald-50 text-[#15803D] border-emerald-200'
                  : 'bg-slate-100 text-[#0B1B36] border-slate-200'
              }`}
            >
              {adminUnlocked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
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
              adminUnlocked={adminUnlocked}
              onUnlockClick={() => {
                if (adminUnlocked) setAdminUnlocked(false);
                else {
                  setPendingAction(null);
                  setShowPinSheet(true);
                }
              }}
              onOpenAddEntry={() => triggerProtectedAction('tx')}
              onNavigateScreen={setActiveScreen}
              onOpenReceiptForTx={handleOpenReceiptForTx}
            />
          )}

          {activeScreen === 'hisab' && (
            <MobileAppHisab
              lang={lang}
              activeSector={activeSector}
              transactions={transactions}
              onOpenAddEntry={() => triggerProtectedAction('tx')}
              onOpenReceiptForTx={handleOpenReceiptForTx}
              onResetDemo={handleResetDemo}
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
              onOpenAddMember={() => triggerProtectedAction('member')}
            />
          )}

          {activeScreen === 'website' && (
            <WebsiteShowcaseScreen
              lang={lang}
              activeSector={activeSector}
              onLaunchAppHome={() => setActiveScreen('home')}
            />
          )}
        </main>
      </div>

      {/* Fixed Bottom Tab Navigation Bar on Mobile (60px height, 5 tabs) */}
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

      {/* Bottom Sheet: Admin PIN */}
      {showPinSheet && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4">
          <form
            onSubmit={handleVerifyPin}
            className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="w-10 h-1.5 bg-slate-300 rounded-full mx-auto mb-4 sm:hidden" />
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0B1B36]">
                {lang === 'hi' ? 'एडमिन पिन दर्ज करें' : 'Enter Admin PIN'}
              </h3>
              <button
                type="button"
                onClick={() => setShowPinSheet(false)}
                className="w-10 h-10 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {lang === 'hi' ? 'डेमो एडमिन पिन: 1234' : 'Demo Admin PIN: 1234'}
            </p>
            <input
              type="password"
              inputMode="numeric"
              autoFocus
              maxLength={6}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="PIN: 1234"
              className="mt-4 w-full px-4 py-3 text-center text-lg font-mono tracking-widest border border-slate-300 rounded-xl focus:outline-none focus:border-[#EA580C]"
            />
            {pinError && <p className="mt-2 text-xs font-semibold text-red-700">{pinError}</p>}
            <button
              type="submit"
              className="mt-4 w-full py-3 text-sm font-semibold text-white bg-[#0B1B36] hover:bg-[#142D57] rounded-xl min-h-[44px] cursor-pointer"
            >
              {lang === 'hi' ? 'अनलॉक करें' : 'Unlock Admin'}
            </button>
          </form>
        </div>
      )}

      {/* Bottom Sheet: Add Transaction */}
      {showAddTxSheet && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4">
          <form
            onSubmit={handleSaveTx}
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white p-6 shadow-xl space-y-3"
          >
            <div className="w-10 h-1.5 bg-slate-300 rounded-full mx-auto mb-2 sm:hidden" />
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0B1B36]">
                {lang === 'hi' ? 'नई रसीद / खर्च जोड़ें' : 'Add New Entry'}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddTxSheet(false)}
                className="w-10 h-10 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <input
              type="text"
              required
              value={newParty}
              onChange={(e) => setNewParty(e.target.value)}
              placeholder={lang === 'hi' ? 'व्यक्ति / संस्था का नाम' : 'Donor / Party Name'}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
            />
            <input
              type="text"
              required
              value={newPurpose}
              onChange={(e) => setNewPurpose(e.target.value)}
              placeholder={lang === 'hi' ? 'विवरण / उद्देश्य' : 'Purpose / Bill Detail'}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                min={1}
                required
                value={newAmount}
                onChange={(e) => setNewAmount(e.target.value)}
                placeholder="₹ Amount"
                className="px-3 py-2.5 text-sm font-mono border border-slate-300 rounded-xl"
              />
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as 'income' | 'expense')}
                className="px-2.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white"
              >
                <option value="income">{lang === 'hi' ? 'आवक (+)' : 'Income'}</option>
                <option value="expense">{lang === 'hi' ? 'खर्च (-)' : 'Expense'}</option>
              </select>
              <select
                value={newMode}
                onChange={(e) => setNewMode(e.target.value as 'UPI' | 'Cash' | 'Bank')}
                className="px-2.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white"
              >
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Bank">Bank</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-3 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-xl min-h-[44px] cursor-pointer"
            >
              {lang === 'hi' ? 'एंट्री सेव करें' : 'Save Entry'}
            </button>
          </form>
        </div>
      )}

      {/* Bottom Sheet: Add Member */}
      {showAddMemberSheet && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4">
          <form
            onSubmit={handleSaveMember}
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white p-6 shadow-xl space-y-3"
          >
            <div className="w-10 h-1.5 bg-slate-300 rounded-full mx-auto mb-2 sm:hidden" />
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0B1B36]">
                {lang === 'hi' ? 'नया सदस्य जोड़ें' : 'Add Member'}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddMemberSheet(false)}
                className="w-10 h-10 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <input
              type="text"
              required
              value={mName}
              onChange={(e) => setMName(e.target.value)}
              placeholder={lang === 'hi' ? 'सदस्य का नाम' : 'Member Name'}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={mRole}
                onChange={(e) => setMRole(e.target.value)}
                placeholder={lang === 'hi' ? 'पद' : 'Role'}
                className="px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
              />
              <input
                type="text"
                required
                value={mVillage}
                onChange={(e) => setMVillage(e.target.value)}
                placeholder={lang === 'hi' ? 'गांव / शहर' : 'Village'}
                className="px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="tel"
                value={mPhone}
                onChange={(e) => setMPhone(e.target.value)}
                placeholder={lang === 'hi' ? 'मोबाइल नंबर' : 'Phone'}
                className="px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-xl"
              />
              <input
                type="number"
                min={0}
                value={mContribution}
                onChange={(e) => setMContribution(e.target.value)}
                placeholder={lang === 'hi' ? 'सहयोग ₹' : 'Amount ₹'}
                className="px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-xl"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 text-sm font-semibold text-white bg-[#0B1B36] hover:bg-[#142D57] rounded-xl min-h-[44px] cursor-pointer"
            >
              {lang === 'hi' ? 'सदस्य सेव करें' : 'Save Member'}
            </button>
          </form>
        </div>
      )}

      <OfflineIndicator lang={lang} />
    </div>
  );
}
