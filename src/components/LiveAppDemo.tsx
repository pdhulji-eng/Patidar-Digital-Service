import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileText,
  Lock,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Share2,
  Unlock,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { COPY, SECTOR_TEMPLATES } from '../data/patidarData';
import {
  DemoTab,
  Language,
  MemberRecord,
  SectorId,
  TransactionRecord,
} from '../types/app';

interface LiveAppDemoProps {
  lang: Language;
  activeSector: SectorId;
  onSectorChange: (sector: SectorId) => void;
}

interface StoredSectorState {
  members: MemberRecord[];
  transactions: TransactionRecord[];
}

const STORAGE_PREFIX = 'pds_demo_v1_';

function formatRupees(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function LiveAppDemo({ lang, activeSector, onSectorChange }: LiveAppDemoProps) {
  const template = SECTOR_TEMPLATES[activeSector];
  const t = COPY[lang].demo;

  const [activeTab, setActiveTab] = useState<DemoTab>('dashboard');
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [showPinPrompt, setShowPinPrompt] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  // Per-sector persisted data
  const [members, setMembers] = useState<MemberRecord[]>(template.members);
  const [transactions, setTransactions] = useState<TransactionRecord[]>(template.transactions);

  // Search & filter
  const [memberSearch, setMemberSearch] = useState('');
  const [txFilter, setTxFilter] = useState<'all' | 'income' | 'expense'>('all');

  // Add Transaction form
  const [showAddTx, setShowAddTx] = useState(false);
  const [newParty, setNewParty] = useState('');
  const [newPurpose, setNewPurpose] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newType, setNewType] = useState<'income' | 'expense'>('income');
  const [newMode, setNewMode] = useState<'UPI' | 'Cash' | 'Bank'>('UPI');

  // Add Member form
  const [showAddMember, setShowAddMember] = useState(false);
  const [mName, setMName] = useState('');
  const [mRole, setMRole] = useState('');
  const [mVillage, setMVillage] = useState('');
  const [mPhone, setMPhone] = useState('');
  const [mContribution, setMContribution] = useState('');

  // WhatsApp Receipt & Aabhar Banner Maker state
  const [makerStyle, setMakerStyle] = useState<'banner' | 'receipt'>('banner');
  const [bannerDonor, setBannerDonor] = useState('');
  const [bannerVillage, setBannerVillage] = useState('');
  const [bannerAmount, setBannerAmount] = useState('');
  const [bannerPurpose, setBannerPurpose] = useState('');
  const [bannerReceiptNo, setBannerReceiptNo] = useState('');
  const [bannerNote, setBannerNote] = useState('');
  const [copiedMsg, setCopiedMsg] = useState(false);

  // Load sector data when activeSector changes
  useEffect(() => {
    const tpl = SECTOR_TEMPLATES[activeSector];
    try {
      const saved = localStorage.getItem(`${STORAGE_PREFIX}${activeSector}`);
      if (saved) {
        const parsed = JSON.parse(saved) as StoredSectorState;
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

    const firstIncome = tpl.transactions.find((item) => item.type === 'income') ?? tpl.transactions[0];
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
    setShowAddTx(false);
    setShowAddMember(false);
    setShowPinPrompt(false);
    setPinInput('');
    setPinError('');
  }, [activeSector, lang]);

  // Persist changes
  const persistState = (nextMembers: MemberRecord[], nextTransactions: TransactionRecord[]) => {
    try {
      localStorage.setItem(
        `${STORAGE_PREFIX}${activeSector}`,
        JSON.stringify({ members: nextMembers, transactions: nextTransactions })
      );
    } catch {
      // Ignore storage quota errors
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

  const totals = useMemo(() => {
    const income = transactions
      .filter((item) => item.type === 'income')
      .reduce((sum, item) => sum + item.amount, 0);
    const expense = transactions
      .filter((item) => item.type === 'expense')
      .reduce((sum, item) => sum + item.amount, 0);
    return {
      income,
      expense,
      balance: income - expense,
      progressPct: Math.min(100, Math.round((income / template.goalAmount) * 100)),
    };
  }, [transactions, template.goalAmount]);

  const filteredTransactions = useMemo(() => {
    if (txFilter === 'all') return transactions;
    return transactions.filter((item) => item.type === txFilter);
  }, [transactions, txFilter]);

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.nameHi.toLowerCase().includes(q) ||
        m.village.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q)
    );
  }, [members, memberSearch]);

  const maxChartValue = useMemo(() => {
    return Math.max(...template.monthlySeries.map((s) => Math.max(s.income, s.expense)), 1);
  }, [template.monthlySeries]);

  const handleVerifyPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === template.adminPin) {
      setAdminUnlocked(true);
      setShowPinPrompt(false);
      setPinError('');
      setPinInput('');
    } else {
      setPinError(
        lang === 'hi'
          ? 'गलत पिन! डेमो के लिए 1234 दर्ज करें।'
          : 'Incorrect PIN. Use 1234 for this live demo.'
      );
    }
  };

  const requireAdminThen = (action: () => void) => {
    if (adminUnlocked) {
      action();
    } else {
      setShowPinPrompt(true);
    }
  };

  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(newAmount);
    if (!newParty.trim() || !newPurpose.trim() || !numericAmount || numericAmount <= 0) return;

    const nextNum = 110 + transactions.length + 1;
    const prefix = activeSector.slice(0, 3).toUpperCase();
    const newTx: TransactionRecord = {
      id: `tx_${Date.now()}`,
      receiptNo: `${prefix}-2026-${nextNum}`,
      date: '2026-12-14',
      month: 'Dec 2026',
      partyName: newParty.trim(),
      partyNameHi: newParty.trim(),
      purpose: newPurpose.trim(),
      purposeHi: newPurpose.trim(),
      type: newType,
      mode: newMode,
      amount: numericAmount,
    };

    const nextTransactions = [newTx, ...transactions];
    setTransactions(nextTransactions);
    persistState(members, nextTransactions);
    setNewParty('');
    setNewPurpose('');
    setNewAmount('');
    setShowAddTx(false);
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mName.trim() || !mVillage.trim()) return;
    const numericContrib = Number(mContribution) || 0;
    const newMember: MemberRecord = {
      id: `mem_${Date.now()}`,
      name: mName.trim(),
      nameHi: mName.trim(),
      role: mRole.trim() || (lang === 'hi' ? 'सक्रिय सदस्य' : 'Active Member'),
      roleHi: mRole.trim() || 'सक्रिय सदस्य',
      village: mVillage.trim(),
      phone: mPhone.trim() || '98260 00000',
      totalContribution: numericContrib,
    };
    const nextMembers = [newMember, ...members];
    setMembers(nextMembers);
    persistState(nextMembers, transactions);
    setMName('');
    setMRole('');
    setMVillage('');
    setMPhone('');
    setMContribution('');
    setShowAddMember(false);
  };

  const openReceiptMakerForTx = (tx: TransactionRecord) => {
    setBannerDonor(lang === 'hi' ? tx.partyNameHi : tx.partyName);
    setBannerAmount(String(tx.amount));
    setBannerPurpose(lang === 'hi' ? tx.purposeHi : tx.purpose);
    setBannerReceiptNo(tx.receiptNo);
    setActiveTab('receipt');
  };

  const orgTitle = lang === 'hi' ? template.orgNameHi : template.orgName;
  const orgLocation = lang === 'hi' ? template.locationHi : template.location;

  const whatsappMessage = `${orgTitle} (${orgLocation})\n${
    makerStyle === 'banner' ? '🙏 हार्दिक आभार / Gratitude' : '🧾 डिजिटल रसीद / Digital Receipt'
  }\nReceipt No: ${bannerReceiptNo}\nName: ${bannerDonor} (${bannerVillage})\nAmount: ₹${Number(
    bannerAmount || 0
  ).toLocaleString('en-IN')}\nPurpose: ${bannerPurpose}\n\n${bannerNote}\n— Powered by Patidar Digital Solutions`;

  const handleCopyWhatsApp = async () => {
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopiedMsg(true);
      setTimeout(() => setCopiedMsg(false), 2200);
    } catch {
      setCopiedMsg(false);
    }
  };

  const handleDownloadCardPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (makerStyle === 'banner') {
      // Navy & Gold Aabhar Banner Canvas
      ctx.fillStyle = '#0B1B36';
      ctx.fillRect(0, 0, 1080, 720);

      // Gold outer border
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 10;
      ctx.strokeRect(28, 28, 1024, 664);

      ctx.strokeStyle = '#FBBF24';
      ctx.lineWidth = 2;
      ctx.strokeRect(42, 42, 996, 636);

      // Header bar
      ctx.fillStyle = '#EA580C';
      ctx.fillRect(72, 72, 936, 92);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 34px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(orgTitle, 540, 128);

      ctx.fillStyle = '#FBBF24';
      ctx.font = 'bold 40px sans-serif';
      ctx.fillText(lang === 'hi' ? 'हार्दिक आभार एवं धन्यवाद' : 'Heartfelt Aabhar & Gratitude', 540, 232);

      // Donor Card
      ctx.fillStyle = '#13294E';
      ctx.fillRect(110, 270, 860, 250);
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 2;
      ctx.strokeRect(110, 270, 860, 250);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 42px sans-serif';
      ctx.fillText(bannerDonor || 'Supporter', 540, 345);

      ctx.fillStyle = '#CBD5E1';
      ctx.font = '24px sans-serif';
      ctx.fillText(`${bannerVillage}  ·  ${bannerPurpose}`, 540, 395);

      ctx.fillStyle = '#FBBF24';
      ctx.font = 'bold 56px monospace';
      ctx.fillText(`₹${Number(bannerAmount || 0).toLocaleString('en-IN')}/-`, 540, 478);

      // Note & Footer
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '24px sans-serif';
      ctx.fillText(bannerNote.slice(0, 74), 540, 585);

      ctx.fillStyle = '#94A3B8';
      ctx.font = '20px sans-serif';
      ctx.fillText(`Receipt: ${bannerReceiptNo}  ·  Patidar Digital Solutions`, 540, 646);
    } else {
      // Clean White Official Digital Receipt Canvas
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, 1080, 720);

      ctx.fillStyle = '#0B1B36';
      ctx.fillRect(0, 0, 1080, 145);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 34px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(orgTitle, 64, 72);

      ctx.fillStyle = '#FBBF24';
      ctx.font = '22px sans-serif';
      ctx.fillText(`${orgLocation}  ·  Official Digital Receipt`, 64, 112);

      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 28px monospace';
      ctx.fillText(`Receipt No: ${bannerReceiptNo}`, 64, 220);

      ctx.font = '28px sans-serif';
      ctx.fillStyle = '#475569';
      ctx.fillText('Received with thanks from:', 64, 290);
      ctx.fillStyle = '#0B1B36';
      ctx.font = 'bold 38px sans-serif';
      ctx.fillText(`${bannerDonor} (${bannerVillage})`, 64, 342);

      ctx.fillStyle = '#475569';
      ctx.font = '28px sans-serif';
      ctx.fillText(`Purpose: ${bannerPurpose}`, 64, 412);

      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(64, 456, 952, 120);
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2;
      ctx.strokeRect(64, 456, 952, 120);

      ctx.fillStyle = '#15803D';
      ctx.font = 'bold 52px monospace';
      ctx.fillText(`Amount: ₹${Number(bannerAmount || 0).toLocaleString('en-IN')}/-`, 96, 532);

      ctx.fillStyle = '#64748B';
      ctx.font = '22px sans-serif';
      ctx.fillText('Verified Digital Receipt · Patidar Digital Solutions', 64, 650);
    }

    const link = document.createElement('a');
    link.download = `${activeSector}_${makerStyle}_${bannerReceiptNo || 'card'}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleExportCsv = () => {
    const header = ['Receipt No', 'Date', 'Party Name', 'Purpose', 'Type', 'Mode', 'Amount (INR)'];
    const rows = transactions.map((tx) => [
      tx.receiptNo,
      tx.date,
      `"${(lang === 'hi' ? tx.partyNameHi : tx.partyName).replace(/"/g, '""')}"`,
      `"${(lang === 'hi' ? tx.purposeHi : tx.purpose).replace(/"/g, '""')}"`,
      tx.type,
      tx.mode,
      String(tx.amount),
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeSector}_monthly_hisab.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const tabs: { id: DemoTab; label: string; labelHi: string; icon: typeof Wallet }[] = [
    { id: 'dashboard', label: 'Dashboard & Ledger', labelHi: 'डैशबोर्ड व हिसाब', icon: Wallet },
    { id: 'members', label: 'Members Directory', labelHi: 'सक्रिय सदस्य', icon: Users },
    {
      id: 'receipt',
      label: 'WhatsApp Receipt & Banner',
      labelHi: 'WhatsApp रसीद व बैनर',
      icon: Share2,
    },
    { id: 'hisab', label: 'Monthly Hisab & PDF', labelHi: 'मासिक हिसाब व PDF', icon: FileText },
  ];

  return (
    <section id="live-demo" className="py-16 lg:py-20 bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 no-print">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold text-[#D97706]">
              {lang === 'hi' ? 'इंटरैक्टिव मोबाइल एवं वेब ऐप डेमो' : 'Interactive Mobile & Web App Suite'}
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#0B1B36] tracking-tight [text-wrap:balance]">
              {t.title}
            </h2>
            <p className="mt-2 text-base text-slate-600 leading-relaxed">{t.subtitle}</p>
          </div>

          {/* Admin PIN Control & Reset */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (adminUnlocked) {
                  setAdminUnlocked(false);
                  setShowAddTx(false);
                  setShowAddMember(false);
                } else {
                  setShowPinPrompt((prev) => !prev);
                }
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer ${
                adminUnlocked
                  ? 'bg-[#15803D] text-white border-[#15803D]'
                  : 'bg-slate-100 text-[#0B1B36] border-slate-200 hover:bg-slate-200'
              }`}
            >
              {adminUnlocked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              <span>
                {adminUnlocked
                  ? lang === 'hi'
                    ? 'एडमिन अनलॉक है (लॉक करें)'
                    : 'Admin Unlocked (Lock)'
                  : lang === 'hi'
                    ? 'एडमिन पिन खोलें (1234)'
                    : 'Unlock Admin PIN (1234)'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleResetDemo}
              title={lang === 'hi' ? 'डेमो डेटा रीसेट करें' : 'Reset demo data'}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-[#0B1B36] bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{lang === 'hi' ? 'रीसेट' : 'Reset'}</span>
            </button>
          </div>
        </div>

        {/* Inline Admin PIN Entry Bar */}
        {showPinPrompt && !adminUnlocked && (
          <form
            onSubmit={handleVerifyPin}
            className="mt-5 p-4 rounded-xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print"
          >
            <div>
              <p className="text-sm font-semibold text-[#0B1B36]">
                {lang === 'hi'
                  ? 'एडमिन पिन दर्ज करें (डेमो पिन: 1234)'
                  : 'Enter Treasurer / Admin PIN (Demo PIN: 1234)'}
              </p>
              <p className="text-xs text-slate-600">
                {lang === 'hi'
                  ? 'सुरक्षा के लिए केवल पिन अनलॉक करने पर ही नई रसीद या सदस्य जोड़े जा सकते हैं।'
                  : 'Financial entries and member additions are PIN-protected against unauthorized edits.'}
              </p>
              {pinError && <p className="mt-1 text-xs font-medium text-red-700">{pinError}</p>}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="PIN: 1234"
                className="w-32 px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#D97706]"
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1B36] hover:bg-[#142D57] rounded-lg min-h-[40px] cursor-pointer whitespace-nowrap"
              >
                {lang === 'hi' ? 'सत्यापित करें' : 'Verify PIN'}
              </button>
            </div>
          </form>
        )}

        {/* Sector Switcher Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 no-print">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
            {(Object.keys(SECTOR_TEMPLATES) as SectorId[]).map((sId) => {
              const s = SECTOR_TEMPLATES[sId];
              const isSelected = activeSector === sId;
              return (
                <button
                  key={sId}
                  type="button"
                  onClick={() => onSectorChange(sId)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
                    isSelected
                      ? 'bg-[#0B1B36] text-white shadow-sm'
                      : 'text-slate-600 hover:text-[#0B1B36]'
                  }`}
                >
                  {lang === 'hi' ? s.labelHi : s.label}
                </button>
              );
            })}
          </div>

          <p className="text-xs text-slate-500">
            {orgTitle} · {orgLocation}
          </p>
        </div>

        {/* Main App Workspace Frame */}
        <div className="mt-5 rounded-2xl border border-slate-200 bg-[#F8FAFC] overflow-hidden">
          {/* App Internal Top Bar */}
          <div className="bg-[#0B1B36] text-white px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
            <div>
              <p className="text-xs text-[#FBBF24]">
                {lang === 'hi' ? template.goalLabelHi : template.goalLabel}
              </p>
              <h3 className="font-display text-lg sm:text-xl font-bold">{orgTitle}</h3>
            </div>

            {/* App Tab Switcher */}
            <div className="flex flex-wrap items-center gap-1.5">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
                      active
                        ? 'bg-[#F59E0B] text-[#0B1B36]'
                        : 'bg-white/10 text-slate-200 hover:bg-white/20'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{lang === 'hi' ? tab.labelHi : tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab Content Area */}
          <div className="p-5 sm:p-6">
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                {/* 3 KPI Summary Row + Goal Progress */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-4 rounded-xl bg-white border border-slate-200">
                    <p className="text-xs font-medium text-slate-500">
                      {lang === 'hi' ? 'कुल आवक / संग्रह' : 'Total Collection'}
                    </p>
                    <p className="mt-1 font-mono text-2xl font-bold text-[#15803D] tabular-nums">
                      {formatRupees(totals.income)}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-white border border-slate-200">
                    <p className="text-xs font-medium text-slate-500">
                      {lang === 'hi' ? 'कुल जावक / खर्च' : 'Total Expenses'}
                    </p>
                    <p className="mt-1 font-mono text-2xl font-bold text-[#B45309] tabular-nums">
                      {formatRupees(totals.expense)}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-white border border-slate-200">
                    <p className="text-xs font-medium text-slate-500">
                      {lang === 'hi' ? 'शेष बचत कोष' : 'Net Available Balance'}
                    </p>
                    <p className="mt-1 font-mono text-2xl font-bold text-[#0B1B36] tabular-nums">
                      {formatRupees(totals.balance)}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-white border border-slate-200">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-500">
                        {lang === 'hi' ? 'लक्ष्य प्रगति' : 'Fund Goal Progress'}
                      </span>
                      <span className="font-mono font-semibold text-[#0B1B36] tabular-nums">
                        {totals.progressPct}%
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-sm font-semibold text-slate-700 tabular-nums">
                      {formatRupees(totals.income)} / {formatRupees(template.goalAmount)}
                    </p>
                    <div className="mt-2.5 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-[#D97706] rounded-full transition-all"
                        style={{ width: `${totals.progressPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Chart + Recent Transactions */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* 6-Month Bar Chart */}
                  <div className="lg:col-span-5 p-5 rounded-xl bg-white border border-slate-200">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display text-base font-bold text-[#0B1B36]">
                        {lang === 'hi' ? 'मासिक आवक-जावक चार्ट' : '6-Month Income vs Expense'}
                      </h4>
                      <div className="flex items-center gap-3 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-sm bg-[#0B1B36]" />
                          {lang === 'hi' ? 'आवक' : 'Income'}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-sm bg-[#F59E0B]" />
                          {lang === 'hi' ? 'खर्च' : 'Expense'}
                        </span>
                      </div>
                    </div>

                    <div className="mt-6 h-52 flex items-end justify-between gap-3 pt-4 border-b border-slate-200">
                      {template.monthlySeries.map((item) => {
                        const incPct = Math.round((item.income / maxChartValue) * 100);
                        const expPct = Math.round((item.expense / maxChartValue) * 100);
                        return (
                          <div key={item.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                            <div className="w-full flex items-end justify-center gap-1 h-40">
                              <div
                                title={`${lang === 'hi' ? item.monthHi : item.month} Income: ${formatRupees(item.income)}`}
                                className="w-3.5 sm:w-4 bg-[#0B1B36] rounded-t"
                                style={{ height: `${Math.max(8, incPct)}%` }}
                              />
                              <div
                                title={`${lang === 'hi' ? item.monthHi : item.month} Expense: ${formatRupees(item.expense)}`}
                                className="w-3.5 sm:w-4 bg-[#F59E0B] rounded-t"
                                style={{ height: `${Math.max(6, expPct)}%` }}
                              />
                            </div>
                            <span className="text-[11px] font-medium text-slate-600 pb-2">
                              {lang === 'hi' ? item.monthHi : item.month}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Ledger List & Add Entry */}
                  <div className="lg:col-span-7 p-5 rounded-xl bg-white border border-slate-200">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                      <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
                        {(['all', 'income', 'expense'] as const).map((f) => (
                          <button
                            key={f}
                            type="button"
                            onClick={() => setTxFilter(f)}
                            className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                              txFilter === f
                                ? 'bg-white text-[#0B1B36] shadow-sm'
                                : 'text-slate-600 hover:text-[#0B1B36]'
                            }`}
                          >
                            {f === 'all'
                              ? lang === 'hi'
                                ? 'सभी'
                                : 'All'
                              : f === 'income'
                                ? lang === 'hi'
                                  ? 'आवक'
                                  : 'Income'
                                : lang === 'hi'
                                  ? 'खर्च'
                                  : 'Expense'}
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => requireAdminThen(() => setShowAddTx((prev) => !prev))}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#D97706] hover:bg-[#B45309] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
                      >
                        <Plus className="w-4 h-4" />
                        <span>{lang === 'hi' ? 'नई एंट्री जोड़ें' : 'Add New Entry'}</span>
                      </button>
                    </div>

                    {showAddTx && adminUnlocked && (
                      <form
                        onSubmit={handleAddTransaction}
                        className="mb-4 p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3"
                      >
                        <input
                          type="text"
                          required
                          value={newParty}
                          onChange={(e) => setNewParty(e.target.value)}
                          placeholder={lang === 'hi' ? 'व्यक्ति / संस्था का नाम' : 'Donor / Party Name'}
                          className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#D97706]"
                        />
                        <input
                          type="text"
                          required
                          value={newPurpose}
                          onChange={(e) => setNewPurpose(e.target.value)}
                          placeholder={lang === 'hi' ? 'विवरण / उद्देश्य' : 'Purpose / Bill Detail'}
                          className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#D97706]"
                        />
                        <input
                          type="number"
                          min={1}
                          required
                          value={newAmount}
                          onChange={(e) => setNewAmount(e.target.value)}
                          placeholder={lang === 'hi' ? 'राशि (₹)' : 'Amount (₹)'}
                          className="px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#D97706]"
                        />
                        <div className="flex items-center gap-2">
                          <select
                            value={newType}
                            onChange={(e) => setNewType(e.target.value as 'income' | 'expense')}
                            className="flex-1 px-2.5 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                          >
                            <option value="income">{lang === 'hi' ? 'आवक (+)' : 'Income (+)'}</option>
                            <option value="expense">{lang === 'hi' ? 'खर्च (-)' : 'Expense (-)'}</option>
                          </select>
                          <select
                            value={newMode}
                            onChange={(e) => setNewMode(e.target.value as 'UPI' | 'Cash' | 'Bank')}
                            className="px-2.5 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                          >
                            <option value="UPI">UPI</option>
                            <option value="Cash">Cash</option>
                            <option value="Bank">Bank</option>
                          </select>
                          <button
                            type="submit"
                            className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1B36] rounded-lg hover:bg-[#142D57] cursor-pointer"
                          >
                            {lang === 'hi' ? 'जोड़ें' : 'Save'}
                          </button>
                        </div>
                      </form>
                    )}

                    <div className="divide-y divide-slate-100">
                      {filteredTransactions.map((tx) => (
                        <div
                          key={tx.id}
                          className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#0B1B36] truncate">
                              {lang === 'hi' ? tx.partyNameHi : tx.partyName}
                            </p>
                            <p className="text-xs text-slate-500">
                              {tx.receiptNo} · {tx.date} · {tx.mode} ·{' '}
                              {lang === 'hi' ? tx.purposeHi : tx.purpose}
                            </p>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                            <span
                              className={`font-mono text-sm font-bold tabular-nums ${
                                tx.type === 'income' ? 'text-[#15803D]' : 'text-[#B45309]'
                              }`}
                            >
                              {tx.type === 'income' ? '+' : '-'}
                              {formatRupees(tx.amount)}
                            </span>

                            {tx.type === 'income' && (
                              <button
                                type="button"
                                onClick={() => openReceiptMakerForTx(tx)}
                                className="px-2.5 py-1.5 text-xs font-medium text-[#0B1B36] bg-slate-100 hover:bg-amber-100 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                              >
                                {lang === 'hi' ? 'रसीद / बैनर' : 'Receipt / Banner'}
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'members' && (
              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={memberSearch}
                      onChange={(e) => setMemberSearch(e.target.value)}
                      placeholder={
                        lang === 'hi' ? 'नाम या गांव से सदस्य खोजें...' : 'Search member or village...'
                      }
                      className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#D97706]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => requireAdminThen(() => setShowAddMember((prev) => !prev))}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0B1B36] hover:bg-[#142D57] rounded-lg whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>{lang === 'hi' ? 'नया सदस्य जोड़ें' : 'Add Member'}</span>
                  </button>
                </div>

                {showAddMember && adminUnlocked && (
                  <form
                    onSubmit={handleAddMember}
                    className="mb-5 p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
                  >
                    <input
                      type="text"
                      required
                      value={mName}
                      onChange={(e) => setMName(e.target.value)}
                      placeholder={lang === 'hi' ? 'सदस्य का नाम' : 'Member Name'}
                      className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                    />
                    <input
                      type="text"
                      value={mRole}
                      onChange={(e) => setMRole(e.target.value)}
                      placeholder={lang === 'hi' ? 'पद (जैसे सदस्य)' : 'Role (e.g., Member)'}
                      className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                    />
                    <input
                      type="text"
                      required
                      value={mVillage}
                      onChange={(e) => setMVillage(e.target.value)}
                      placeholder={lang === 'hi' ? 'गांव / शहर' : 'Village / City'}
                      className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                    />
                    <input
                      type="text"
                      value={mPhone}
                      onChange={(e) => setMPhone(e.target.value)}
                      placeholder={lang === 'hi' ? 'मोबाइल नंबर' : 'Mobile Number'}
                      className="px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg"
                    />
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min={0}
                        value={mContribution}
                        onChange={(e) => setMContribution(e.target.value)}
                        placeholder={lang === 'hi' ? 'सहयोग ₹' : 'Amount ₹'}
                        className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 text-xs font-semibold text-white bg-[#D97706] rounded-lg hover:bg-[#B45309] shrink-0 cursor-pointer"
                      >
                        {lang === 'hi' ? 'जोड़ें' : 'Add'}
                      </button>
                    </div>
                  </form>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                        <th className="py-3 pr-4">{lang === 'hi' ? 'सदस्य का नाम' : 'Member Name'}</th>
                        <th className="py-3 px-4">{lang === 'hi' ? 'पद' : 'Role'}</th>
                        <th className="py-3 px-4">{lang === 'hi' ? 'गांव / क्षेत्र' : 'Village'}</th>
                        <th className="py-3 px-4">{lang === 'hi' ? 'मोबाइल' : 'Phone'}</th>
                        <th className="py-3 pl-4 text-right">
                          {lang === 'hi' ? 'कुल सहयोग' : 'Total Contribution'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {filteredMembers.map((member) => (
                        <tr key={member.id} className="hover:bg-slate-50">
                          <td className="py-3 pr-4 font-semibold text-[#0B1B36]">
                            {lang === 'hi' ? member.nameHi : member.name}
                          </td>
                          <td className="py-3 px-4 text-slate-600">
                            {lang === 'hi' ? member.roleHi : member.role}
                          </td>
                          <td className="py-3 px-4 text-slate-600">{member.village}</td>
                          <td className="py-3 px-4 font-mono text-slate-600 tabular-nums">
                            {member.phone}
                          </td>
                          <td className="py-3 pl-4 text-right font-mono font-bold text-[#15803D] tabular-nums">
                            {formatRupees(member.totalContribution)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'receipt' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Editor Form */}
                <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-display text-base font-bold text-[#0B1B36]">
                      {lang === 'hi'
                        ? 'WhatsApp रसीद व आभार बैनर मेकर'
                        : 'WhatsApp Receipt & Aabhar Banner Maker'}
                    </h4>
                  </div>

                  <div className="inline-flex p-1 bg-slate-100 rounded-lg w-full">
                    <button
                      type="button"
                      onClick={() => setMakerStyle('banner')}
                      className={`flex-1 py-2 text-xs font-semibold rounded-md cursor-pointer ${
                        makerStyle === 'banner'
                          ? 'bg-[#0B1B36] text-white'
                          : 'text-slate-600 hover:text-[#0B1B36]'
                      }`}
                    >
                      {lang === 'hi' ? 'आभार बैनर (Aabhar)' : 'Aabhar Banner'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMakerStyle('receipt')}
                      className={`flex-1 py-2 text-xs font-semibold rounded-md cursor-pointer ${
                        makerStyle === 'receipt'
                          ? 'bg-[#0B1B36] text-white'
                          : 'text-slate-600 hover:text-[#0B1B36]'
                      }`}
                    >
                      {lang === 'hi' ? 'डिजिटल रसीद (Receipt)' : 'Digital Receipt'}
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        {lang === 'hi' ? 'दानदाता / ग्राहक का नाम' : 'Donor / Customer Name'}
                      </label>
                      <input
                        type="text"
                        value={bannerDonor}
                        onChange={(e) => setBannerDonor(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#D97706]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          {lang === 'hi' ? 'गांव / शहर' : 'Village / City'}
                        </label>
                        <input
                          type="text"
                          value={bannerVillage}
                          onChange={(e) => setBannerVillage(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#D97706]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          {lang === 'hi' ? 'राशि (₹)' : 'Amount (₹)'}
                        </label>
                        <input
                          type="number"
                          value={bannerAmount}
                          onChange={(e) => setBannerAmount(e.target.value)}
                          className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#D97706]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          {lang === 'hi' ? 'उद्देश्य / मद' : 'Purpose'}
                        </label>
                        <input
                          type="text"
                          value={bannerPurpose}
                          onChange={(e) => setBannerPurpose(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#D97706]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          {lang === 'hi' ? 'रसीद क्रमांक' : 'Receipt No.'}
                        </label>
                        <input
                          type="text"
                          value={bannerReceiptNo}
                          onChange={(e) => setBannerReceiptNo(e.target.value)}
                          className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#D97706]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        {lang === 'hi' ? 'आभार संदेश' : 'Thank-You Message'}
                      </label>
                      <textarea
                        rows={2}
                        value={bannerNote}
                        onChange={(e) => setBannerNote(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#D97706]"
                      />
                    </div>
                  </div>
                </div>

                {/* Live Preview & Actions */}
                <div className="lg:col-span-7 space-y-4">
                  {makerStyle === 'banner' ? (
                    <div className="rounded-2xl bg-[#0B1B36] p-6 sm:p-8 text-white border-2 border-[#C8962E] text-center">
                      <div className="bg-gradient-to-r from-[#EA580C] to-[#D97706] rounded-lg py-2.5 px-4">
                        <p className="font-display text-lg sm:text-xl font-bold">{orgTitle}</p>
                        <p className="text-xs text-amber-100">{orgLocation}</p>
                      </div>

                      <p className="mt-5 font-display text-xl sm:text-2xl font-bold text-[#FBBF24]">
                        {lang === 'hi' ? 'हार्दिक आभार एवं धन्यवाद' : 'Heartfelt Aabhar & Gratitude'}
                      </p>

                      <div className="mt-4 rounded-xl bg-[#13294E] border border-[#F59E0B]/40 p-5">
                        <p className="font-display text-2xl sm:text-3xl font-bold">
                          {bannerDonor || (lang === 'hi' ? 'सम्माननीय सहयोगी' : 'Valued Supporter')}
                        </p>
                        <p className="mt-1 text-sm text-slate-300">
                          {bannerVillage} · {bannerPurpose}
                        </p>
                        <p className="mt-3 font-mono text-3xl sm:text-4xl font-bold text-[#FBBF24] tabular-nums">
                          {formatRupees(Number(bannerAmount) || 0)}/-
                        </p>
                      </div>

                      <p className="mt-4 text-sm text-slate-200 max-w-lg mx-auto">{bannerNote}</p>
                      <p className="mt-4 pt-3 border-t border-white/10 text-xs text-slate-400 font-mono">
                        Receipt {bannerReceiptNo} · Patidar Digital Solutions
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-white border border-slate-300 overflow-hidden">
                      <div className="bg-[#0B1B36] text-white px-6 py-4 flex items-center justify-between gap-4">
                        <div>
                          <p className="font-display text-lg font-bold">{orgTitle}</p>
                          <p className="text-xs text-[#FBBF24]">{orgLocation}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-slate-300">
                            {lang === 'hi' ? 'डिजिटल रसीद' : 'Digital Receipt'}
                          </p>
                          <p className="font-mono text-sm font-semibold">{bannerReceiptNo}</p>
                        </div>
                      </div>

                      <div className="p-6 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-xs text-slate-500">
                              {lang === 'hi' ? 'श्रीमान / संस्था का नाम' : 'Received From'}
                            </p>
                            <p className="mt-0.5 font-semibold text-[#0B1B36]">{bannerDonor}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">
                              {lang === 'hi' ? 'गांव / पता' : 'Village / Address'}
                            </p>
                            <p className="mt-0.5 font-semibold text-[#0B1B36]">{bannerVillage}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">
                              {lang === 'hi' ? 'सहयोग / बिल विवरण' : 'Purpose'}
                            </p>
                            <p className="mt-0.5 font-medium text-slate-800">{bannerPurpose}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">
                              {lang === 'hi' ? 'दिनांक' : 'Date'}
                            </p>
                            <p className="mt-0.5 font-mono text-slate-800">2026-12-14</p>
                          </div>
                        </div>

                        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                          <span className="text-sm font-semibold text-[#166534]">
                            {lang === 'hi' ? 'प्राप्त कुल राशि' : 'Total Amount Received'}
                          </span>
                          <span className="font-mono text-2xl font-bold text-[#15803D] tabular-nums">
                            {formatRupees(Number(bannerAmount) || 0)}/-
                          </span>
                        </div>

                        <p className="text-xs text-slate-500">{bannerNote}</p>
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleDownloadCardPng}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0B1B36] hover:bg-[#142D57] rounded-lg transition-colors whitespace-nowrap cursor-pointer min-h-[42px]"
                    >
                      <Download className="w-4 h-4" />
                      <span>
                        {lang === 'hi' ? 'PNG इमेज डाउनलोड करें' : 'Download PNG Image'}
                      </span>
                    </button>

                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(whatsappMessage)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors whitespace-nowrap min-h-[42px]"
                    >
                      <Share2 className="w-4 h-4" />
                      <span>{lang === 'hi' ? 'WhatsApp पर भेजें' : 'Share on WhatsApp'}</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleCopyWhatsApp}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0B1B36] bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer min-h-[42px]"
                    >
                      {copiedMsg ? (
                        <>
                          <Check className="w-4 h-4 text-[#15803D]" />
                          <span>{lang === 'hi' ? 'कॉपी हो गया' : 'Copied Text'}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>{lang === 'hi' ? 'मैसेज कॉपी करें' : 'Copy Message'}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'hisab' && (
              <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
                  <div>
                    <h4 className="font-display text-lg font-bold text-[#0B1B36]">
                      {orgTitle} — {lang === 'hi' ? 'मासिक हिसाब एवं ऑडिट रिपोर्ट' : 'Monthly Hisab & Audit Statement'}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {orgLocation} · FY 2026-27
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 no-print">
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B1B36] bg-slate-100 hover:bg-slate-200 rounded-lg whitespace-nowrap cursor-pointer min-h-[40px]"
                    >
                      <Download className="w-4 h-4" />
                      <span>{lang === 'hi' ? 'CSV डाउनलोड' : 'Export CSV'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0B1B36] hover:bg-[#142D57] rounded-lg whitespace-nowrap cursor-pointer min-h-[40px]"
                    >
                      <Printer className="w-4 h-4" />
                      <span>{lang === 'hi' ? 'PDF प्रिंट / सेव करें' : 'Print / Save PDF'}</span>
                    </button>
                  </div>
                </div>

                {/* Monthly Summary Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                        <th className="py-2.5 pr-4">{lang === 'hi' ? 'माह' : 'Month'}</th>
                        <th className="py-2.5 px-4 text-right">{lang === 'hi' ? 'कुल आवक' : 'Income'}</th>
                        <th className="py-2.5 px-4 text-right">{lang === 'hi' ? 'कुल खर्च' : 'Expense'}</th>
                        <th className="py-2.5 pl-4 text-right">{lang === 'hi' ? 'मासिक बचत' : 'Net Savings'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {template.monthlySeries.map((row) => (
                        <tr key={row.month}>
                          <td className="py-2.5 pr-4 font-semibold text-[#0B1B36]">
                            {lang === 'hi' ? row.monthHi : row.month} 2026
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono text-[#15803D] tabular-nums">
                            {formatRupees(row.income)}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono text-[#B45309] tabular-nums">
                            {formatRupees(row.expense)}
                          </td>
                          <td className="py-2.5 pl-4 text-right font-mono font-bold text-[#0B1B36] tabular-nums">
                            {formatRupees(row.income - row.expense)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
