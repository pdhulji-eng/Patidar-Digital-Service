import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  MessageCircle,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { BUSINESS_OWNER, PRICING_TIERS, SECTOR_TEMPLATES } from '../data/patidarData';
import { InquiryRecord, Language, MemberRecord, SectorId, TransactionRecord } from '../types/app';
import { BrandLogo } from './BrandLogo';

const ADMIN_PASS_KEY = 'pds_admin_pass_hash_v1';
const INQUIRY_STORAGE_KEY = 'pds_inquiries_v1';
const DEFAULT_ADMIN_PASS = 'Patidar@7874';

async function hashPassword(raw: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(`pds_salt_2026_${raw}`);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback for restricted non-HTTPS contexts
  let h = 5381;
  const salted = `pds_salt_2026_${raw}`;
  for (let i = 0; i < salted.length; i++) {
    h = (h * 33) ^ salted.charCodeAt(i);
  }
  return `fb_${(h >>> 0).toString(16)}`;
}

interface AdminPortalProps {
  lang: Language;
  isAuthenticated: boolean;
  onLoginSuccess: () => void;
  onLogout: () => void;
  onExitToApp: () => void;
  activeSector: SectorId;
  onSectorChange: (sector: SectorId) => void;
  transactions: TransactionRecord[];
  members: MemberRecord[];
  onAddTransaction: (tx: TransactionRecord) => void;
  onUpdateTransaction: (tx: TransactionRecord) => void;
  onDeleteTransaction: (id: string) => void;
  onAddMember: (member: MemberRecord) => void;
  onDeleteMember: (id: string) => void;
}

export function AdminPortal({
  lang,
  isAuthenticated,
  onLoginSuccess,
  onLogout,
  onExitToApp,
  activeSector,
  onSectorChange,
  transactions,
  members,
  onAddTransaction,
  onUpdateTransaction,
  onDeleteTransaction,
  onAddMember,
  onDeleteMember,
}: AdminPortalProps) {
  // Login Form State (No password hints exposed to customers)
  const [adminId, setAdminId] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Admin Dashboard Tabs
  const [adminTab, setAdminTab] = useState<'quotations' | 'ledger' | 'members' | 'password'>(
    'quotations'
  );

  // Inquiries & Quotation Reply Builder
  const [inquiries, setInquiries] = useState<InquiryRecord[]>(() => {
    try {
      const raw = localStorage.getItem(INQUIRY_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as InquiryRecord[]) : [];
    } catch {
      return [];
    }
  });
  const [qCustomerName, setQCustomerName] = useState('');
  const [qOrgName, setQOrgName] = useState('');
  const [qPhone, setQPhone] = useState('');
  const [qPackage, setQPackage] = useState('');
  const [qRate, setQRate] = useState('');
  const [qDeliveryTime, setQDeliveryTime] = useState('');
  const [qNotes, setQNotes] = useState('');
  const [copiedQuote, setCopiedQuote] = useState(false);

  // Ledger Add/Edit State
  const [editingTxId, setEditingTxId] = useState<string | null>(null);
  const [txParty, setTxParty] = useState('');
  const [txPurpose, setTxPurpose] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txType, setTxType] = useState<'income' | 'expense'>('income');
  const [txMode, setTxMode] = useState<'UPI' | 'Cash' | 'Bank'>('UPI');

  // Member Add State
  const [memName, setMemName] = useState('');
  const [memRole, setMemRole] = useState('');
  const [memVillage, setMemVillage] = useState('');
  const [memPhone, setMemPhone] = useState('');
  const [memContrib, setMemContrib] = useState('');

  // Password Change State
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passMsg, setPassMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Ensure default password hash exists in storage on first run
  useEffect(() => {
    (async () => {
      try {
        if (!localStorage.getItem(ADMIN_PASS_KEY)) {
          const defaultHash = await hashPassword(DEFAULT_ADMIN_PASS);
          localStorage.setItem(ADMIN_PASS_KEY, defaultHash);
        }
      } catch {
        // Ignore storage errors
      }
    })();
  }, []);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedId = adminId.trim().toLowerCase();
    const isValidId =
      normalizedId === 'admin' ||
      normalizedId === BUSINESS_OWNER.phone ||
      normalizedId === 'dhulji patidar';

    if (!isValidId) {
      setLoginError(
        lang === 'hi' ? 'अमान्य एडमिन आईडी या पासवर्ड।' : 'Invalid Admin ID or password.'
      );
      return;
    }

    const storedHash =
      localStorage.getItem(ADMIN_PASS_KEY) || (await hashPassword(DEFAULT_ADMIN_PASS));
    const enteredHash = await hashPassword(password);

    if (enteredHash === storedHash) {
      setLoginError('');
      setPassword('');
      onLoginSuccess();
    } else {
      setLoginError(
        lang === 'hi' ? 'अमान्य एडमिन आईडी या पासवर्ड।' : 'Invalid Admin ID or password.'
      );
    }
  };

  const handleLoadInquiryIntoQuote = (inq: InquiryRecord) => {
    const plan = PRICING_TIERS.find((p) => p.id === inq.planId);
    setQCustomerName(inq.contactName);
    setQOrgName(inq.orgName);
    setQPhone(inq.phone);
    setQPackage(plan ? plan.name : '');
    setQRate(plan ? plan.price.replace(/[^\d]/g, '') : '');
    setQDeliveryTime('');
    setQNotes(inq.notes || '');
  };

  const handleDeleteInquiry = (id: string) => {
    const next = inquiries.filter((i) => i.id !== id);
    setInquiries(next);
    try {
      localStorage.setItem(INQUIRY_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const buildQuotationMessage = () => {
    const detailLines = [
      `• Package: ${qPackage.trim() || '—'}`,
      `• Rate / Price: ₹${Number(qRate || 0).toLocaleString('en-IN')}/-`,
      `• Delivery Time: ${qDeliveryTime.trim() || '—'}`,
      qNotes.trim() ? `• Included Features: ${qNotes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return `*Quotation — ${BUSINESS_OWNER.businessName}*
Website: ${BUSINESS_OWNER.website}

Namaste ${qCustomerName.trim() || 'Sir/Madam'},
Thank you for contacting *${BUSINESS_OWNER.businessName}* for *${qOrgName.trim() || 'your organization/business'}*.

*Quotation Details:*
${detailLines}

For confirmation or live walkthrough, please reply or call:
*${BUSINESS_OWNER.ownerName}*
📞 ${BUSINESS_OWNER.phone}
📍 ${BUSINESS_OWNER.address}`;
  };

  const getCustomerWhatsAppHref = () => {
    const cleaned = qPhone.replace(/\D/g, '').slice(-10);
    const target = cleaned.length === 10 ? `91${cleaned}` : BUSINESS_OWNER.whatsappNumber;
    return `https://wa.me/${target}?text=${encodeURIComponent(buildQuotationMessage())}`;
  };

  const handleCopyQuotation = async () => {
    try {
      await navigator.clipboard.writeText(buildQuotationMessage());
      setCopiedQuote(true);
      setTimeout(() => setCopiedQuote(false), 2000);
    } catch {
      setCopiedQuote(false);
    }
  };

  const handleSaveTxForm = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(txAmount);
    if (!txParty.trim() || !txPurpose.trim() || !numeric || numeric <= 0) return;

    if (editingTxId) {
      const existing = transactions.find((t) => t.id === editingTxId);
      if (existing) {
        onUpdateTransaction({
          ...existing,
          partyName: txParty.trim(),
          partyNameHi: txParty.trim(),
          purpose: txPurpose.trim(),
          purposeHi: txPurpose.trim(),
          amount: numeric,
          type: txType,
          mode: txMode,
        });
      }
      setEditingTxId(null);
    } else {
      const prefix = activeSector.slice(0, 3).toUpperCase();
      const now = new Date();
      const dateStr = now.toISOString().slice(0, 10);
      const monthStr = now.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      onAddTransaction({
        id: `tx_${Date.now()}`,
        receiptNo: `${prefix}-${now.getFullYear()}-${String(transactions.length + 1).padStart(3, '0')}`,
        date: dateStr,
        month: monthStr,
        partyName: txParty.trim(),
        partyNameHi: txParty.trim(),
        purpose: txPurpose.trim(),
        purposeHi: txPurpose.trim(),
        type: txType,
        mode: txMode,
        amount: numeric,
      });
    }
    setTxParty('');
    setTxPurpose('');
    setTxAmount('');
  };

  const handleStartEditTx = (tx: TransactionRecord) => {
    setEditingTxId(tx.id);
    setTxParty(tx.partyName);
    setTxPurpose(tx.purpose);
    setTxAmount(String(tx.amount));
    setTxType(tx.type);
    setTxMode(tx.mode);
  };

  const handleSaveMemberForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memName.trim() || !memVillage.trim()) return;
    onAddMember({
      id: `mem_${Date.now()}`,
      name: memName.trim(),
      nameHi: memName.trim(),
      role: memRole.trim() || 'Active Member',
      roleHi: memRole.trim() || 'सक्रिय सदस्य',
      village: memVillage.trim(),
      phone: memPhone.trim() || BUSINESS_OWNER.phone,
      totalContribution: Number(memContrib) || 0,
    });
    setMemName('');
    setMemRole('');
    setMemVillage('');
    setMemPhone('');
    setMemContrib('');
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg(null);

    const storedHash =
      localStorage.getItem(ADMIN_PASS_KEY) || (await hashPassword(DEFAULT_ADMIN_PASS));
    const currentHash = await hashPassword(currPass);

    if (currentHash !== storedHash) {
      setPassMsg({
        type: 'err',
        text: lang === 'hi' ? 'वर्तमान पासवर्ड गलत है।' : 'Current password is incorrect.',
      });
      return;
    }

    if (newPass.length < 6) {
      setPassMsg({
        type: 'err',
        text:
          lang === 'hi'
            ? 'नया पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।'
            : 'New password must be at least 6 characters.',
      });
      return;
    }

    if (newPass !== confirmPass) {
      setPassMsg({
        type: 'err',
        text: lang === 'hi' ? 'दोनों नए पासवर्ड मेल नहीं खाते।' : 'New passwords do not match.',
      });
      return;
    }

    const nextHash = await hashPassword(newPass);
    localStorage.setItem(ADMIN_PASS_KEY, nextHash);
    setCurrPass('');
    setNewPass('');
    setConfirmPass('');
    setPassMsg({
      type: 'ok',
      text:
        lang === 'hi'
          ? 'एडमिन पासवर्ड सफलतापूर्वक बदल दिया गया है!'
          : 'Admin password updated successfully!',
    });
  };

  // Unauthenticated View: Strict Private Admin Login Gate (No password leaks)
  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-3">
              <BrandLogo size={44} className="shrink-0" />
              <div>
                <h1 className="font-display text-lg font-bold text-[#0B1B36]">
                  {lang === 'hi' ? 'एडमिन लॉगिन पोर्टल' : 'Admin Portal Login'}
                </h1>
                <p className="text-xs text-slate-500">{BUSINESS_OWNER.businessName}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onExitToApp}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-[#0B1B36] bg-slate-100 rounded-lg cursor-pointer min-h-[36px]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{lang === 'hi' ? 'वापस' : 'Back'}</span>
            </button>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {lang === 'hi' ? 'एडमिन आईडी / मोबाइल नंबर' : 'Admin ID / Mobile Number'}
              </label>
              <input
                type="text"
                required
                autoComplete="username"
                value={adminId}
                onChange={(e) => setAdminId(e.target.value)}
                placeholder={lang === 'hi' ? 'एडमिन आईडी दर्ज करें' : 'Enter Admin ID or mobile'}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-[#0B1B36]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {lang === 'hi' ? 'पासवर्ड' : 'Password'}
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 pr-11 text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-[#0B1B36]"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((prev) => !prev)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {loginError && (
              <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 text-sm font-semibold text-white bg-[#0B1B36] hover:bg-[#142D57] rounded-xl min-h-[44px] cursor-pointer"
            >
              {lang === 'hi' ? 'एडमिन लॉगिन करें' : 'Sign In to Admin'}
            </button>
          </form>

          <p className="mt-5 pt-4 border-t border-slate-100 text-[11px] text-center text-slate-500">
            {lang === 'hi'
              ? 'यह पेज केवल अधिकृत एडमिनिस्ट्रेटर के लिए सुरक्षित है।'
              : 'Restricted access — authorized business administrator only.'}
          </p>
        </div>
      </div>
    );
  }

  // Authenticated Admin Control Panel
  return (
    <div className="space-y-5">
      {/* Admin Top Header */}
      <div className="rounded-2xl bg-[#0B1B36] text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-8 h-8 text-[#FBBF24] shrink-0" />
          <div>
            <p className="text-xs text-[#FBBF24] font-semibold">
              {BUSINESS_OWNER.ownerName} · {BUSINESS_OWNER.phone}
            </p>
            <h1 className="font-display text-xl font-bold">
              {lang === 'hi' ? 'एडमिन कंट्रोल पैनल' : 'Admin Control Panel'}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExitToApp}
            className="px-3.5 py-2 text-xs font-semibold bg-white/10 hover:bg-white/20 text-white rounded-xl min-h-[40px] cursor-pointer"
          >
            {lang === 'hi' ? 'ऐप देखें' : 'View App'}
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#EA580C] hover:bg-[#C2410C] text-white rounded-xl min-h-[40px] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{lang === 'hi' ? 'लॉगआउट' : 'Logout'}</span>
          </button>
        </div>
      </div>

      {/* Admin Section Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          {
            id: 'quotations' as const,
            label: lang === 'hi' ? 'WhatsApp कोटेशन व ऑर्डर' : 'WhatsApp Quotations & Orders',
          },
          {
            id: 'ledger' as const,
            label: lang === 'hi' ? 'हिसाब प्रबंधन' : 'Manage Ledger',
          },
          {
            id: 'members' as const,
            label: lang === 'hi' ? 'सदस्य प्रबंधन' : 'Manage Members',
          },
          {
            id: 'password' as const,
            label: lang === 'hi' ? 'पासवर्ड बदलें' : 'Change Password',
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setAdminTab(tab.id)}
            className={`px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl min-h-[42px] cursor-pointer transition-colors ${
              adminTab === tab.id
                ? 'bg-[#0B1B36] text-white'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-[#EA580C]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: WhatsApp Quotation & Rate/Time Sender */}
      {adminTab === 'quotations' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Incoming Customer Requests */}
          <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
            <h2 className="font-display text-base font-bold text-[#0B1B36]">
              {lang === 'hi' ? 'ग्राहकों के प्राप्त ऑर्डर' : 'Customer Inquiries'} ({inquiries.length})
            </h2>

            {inquiries.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">
                {lang === 'hi'
                  ? 'अभी तक कोई नया ऑर्डर नहीं है। आप दाईं ओर से किसी भी ग्राहक को सीधे कोटेशन भेज सकते हैं।'
                  : 'No saved website inquiries yet. You can compose and send a direct WhatsApp quotation on the right.'}
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {inquiries.map((inq) => (
                  <div key={inq.id} className="py-3 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#0B1B36]">{inq.orgName}</p>
                        <p className="text-xs text-slate-600">
                          {inq.contactName} · {inq.phone} · {inq.city}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteInquiry(inq.id)}
                        aria-label="Delete inquiry"
                        className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleLoadInquiryIntoQuote(inq)}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg cursor-pointer"
                    >
                      {lang === 'hi' ? 'कोटेशन तैयार करें →' : 'Prepare Quote →'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Admin Quotation Builder with Rate & Delivery Time */}
          <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#0B1B36]">
                {lang === 'hi'
                  ? 'WhatsApp कोटेशन भेजें (रेट व समय सीमा सहित)'
                  : 'Send WhatsApp Quotation (Rate & Time)'}
              </h2>
              <p className="text-xs text-slate-500">
                {lang === 'hi'
                  ? 'ग्राहक को सीधा WhatsApp पर रेट, डिलीवरी समय और फीचर्स का कोटेशन भेजें।'
                  : 'Enter rate, delivery timeframe, and customer mobile to send quotation directly via WhatsApp.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {lang === 'hi' ? 'ग्राहक का नाम' : 'Customer Name'}
                </label>
                <input
                  type="text"
                  value={qCustomerName}
                  onChange={(e) => setQCustomerName(e.target.value)}
                  placeholder={lang === 'hi' ? 'ग्राहक का नाम दर्ज करें' : 'Enter customer name'}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {lang === 'hi' ? 'ग्राहक WhatsApp नंबर' : 'Customer WhatsApp No.'}
                </label>
                <input
                  type="tel"
                  value={qPhone}
                  onChange={(e) => setQPhone(e.target.value)}
                  placeholder={lang === 'hi' ? '10 अंकों का नंबर' : '10-digit mobile number'}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {lang === 'hi' ? 'संस्था / व्यापार का नाम' : 'Organization / Business Name'}
                </label>
                <input
                  type="text"
                  value={qOrgName}
                  onChange={(e) => setQOrgName(e.target.value)}
                  placeholder={lang === 'hi' ? 'संस्था या दुकान का नाम' : 'Organization or shop name'}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {lang === 'hi' ? 'पैकेज का नाम' : 'Package / App Type'}
                </label>
                <input
                  type="text"
                  value={qPackage}
                  onChange={(e) => setQPackage(e.target.value)}
                  placeholder={lang === 'hi' ? 'पैकेज का नाम दर्ज करें' : 'Enter package name'}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {lang === 'hi' ? 'रेट / कुल शुल्क (₹)' : 'Quoted Rate (₹)'}
                </label>
                <input
                  type="number"
                  value={qRate}
                  onChange={(e) => setQRate(e.target.value)}
                  placeholder="0"
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {lang === 'hi' ? 'डिलीवरी समय (Time)' : 'Delivery Timeframe'}
                </label>
                <input
                  type="text"
                  value={qDeliveryTime}
                  onChange={(e) => setQDeliveryTime(e.target.value)}
                  placeholder={lang === 'hi' ? 'डिलीवरी समय लिखें' : 'Enter delivery time'}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                {lang === 'hi' ? 'शामिल फीचर्स / शर्तें' : 'Included Features / Terms'}
              </label>
              <textarea
                rows={2}
                value={qNotes}
                onChange={(e) => setQNotes(e.target.value)}
                placeholder={lang === 'hi' ? 'फीचर्स या शर्तें लिखें' : 'Enter included features or terms'}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
              />
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-700 whitespace-pre-wrap">
              {buildQuotationMessage()}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={getCustomerWhatsAppHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-xl min-h-[44px]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>
                  {lang === 'hi' ? 'WhatsApp पर कोटेशन भेजें' : 'Send Quotation on WhatsApp'}
                </span>
              </a>

              <button
                type="button"
                onClick={handleCopyQuotation}
                className="inline-flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold text-[#0B1B36] bg-slate-100 hover:bg-slate-200 rounded-xl min-h-[44px] cursor-pointer"
              >
                {copiedQuote ? <Check className="w-4 h-4 text-[#15803D]" /> : <Copy className="w-4 h-4" />}
                <span>{copiedQuote ? 'Copied' : 'Copy Quotation'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Admin Ledger Add / Edit / Delete */}
      {adminTab === 'ledger' && (
        <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-base font-bold text-[#0B1B36]">
              {lang === 'hi' ? 'एडमिन खाता एंट्री नियंत्रण' : 'Manage Entries'}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(SECTOR_TEMPLATES) as SectorId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSectorChange(id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                    activeSector === id ? 'bg-[#0B1B36] text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {lang === 'hi' ? SECTOR_TEMPLATES[id].labelHi : SECTOR_TEMPLATES[id].label}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleSaveTxForm}
            className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5"
          >
            <input
              type="text"
              required
              value={txParty}
              onChange={(e) => setTxParty(e.target.value)}
              placeholder={lang === 'hi' ? 'नाम' : 'Party Name'}
              className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg lg:col-span-2"
            />
            <input
              type="text"
              required
              value={txPurpose}
              onChange={(e) => setTxPurpose(e.target.value)}
              placeholder={lang === 'hi' ? 'विवरण' : 'Purpose'}
              className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            />
            <input
              type="number"
              min={1}
              required
              value={txAmount}
              onChange={(e) => setTxAmount(e.target.value)}
              placeholder="₹ Amount"
              className="px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg"
            />
            <div className="flex gap-2">
              <select
                value={txType}
                onChange={(e) => setTxType(e.target.value as 'income' | 'expense')}
                className="flex-1 px-2 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              >
                <option value="income">+</option>
                <option value="expense">-</option>
              </select>
              <select
                value={txMode}
                onChange={(e) => setTxMode(e.target.value as 'UPI' | 'Cash' | 'Bank')}
                className="flex-1 px-2 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              >
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Bank">Bank</option>
              </select>
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{editingTxId ? 'Update' : 'Add'}</span>
            </button>
          </form>

          <div className="divide-y divide-slate-100">
            {transactions.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                {lang === 'hi'
                  ? 'अभी कोई एंट्री नहीं है। ऊपर फॉर्म से पहली एंट्री जोड़ें।'
                  : 'No entries yet. Use the form above to add your first entry.'}
              </p>
            ) : (
              transactions.map((tx) => (
                <div key={tx.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0B1B36] truncate">{tx.partyName}</p>
                    <p className="text-xs text-slate-500">
                      {tx.receiptNo} · {tx.purpose} · {tx.mode}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-sm font-bold text-[#0B1B36] tabular-nums">
                      {tx.type === 'income' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleStartEditTx(tx)}
                      aria-label="Edit entry"
                      className="p-2 text-slate-500 hover:text-[#0B1B36] cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTransaction(tx.id)}
                      aria-label="Delete entry"
                      className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Admin Members Control */}
      {adminTab === 'members' && (
        <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-5">
          <h2 className="font-display text-base font-bold text-[#0B1B36]">
            {lang === 'hi' ? 'सदस्य जोड़ें या हटाएं' : 'Manage Members'}
          </h2>

          <form
            onSubmit={handleSaveMemberForm}
            className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5"
          >
            <input
              type="text"
              required
              value={memName}
              onChange={(e) => setMemName(e.target.value)}
              placeholder="Name"
              className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              value={memRole}
              onChange={(e) => setMemRole(e.target.value)}
              placeholder="Role"
              className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              required
              value={memVillage}
              onChange={(e) => setMemVillage(e.target.value)}
              placeholder="Village"
              className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            />
            <input
              type="tel"
              value={memPhone}
              onChange={(e) => setMemPhone(e.target.value)}
              placeholder="Phone"
              className="px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg"
            />
            <div className="flex gap-2">
              <input
                type="number"
                value={memContrib}
                onChange={(e) => setMemContrib(e.target.value)}
                placeholder="₹"
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg"
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1B36] rounded-lg cursor-pointer shrink-0"
              >
                Add
              </button>
            </div>
          </form>

          <div className="divide-y divide-slate-100">
            {members.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                {lang === 'hi'
                  ? 'अभी कोई सदस्य नहीं है। ऊपर फॉर्म से पहला सदस्य जोड़ें।'
                  : 'No members yet. Use the form above to add your first member.'}
              </p>
            ) : (
              members.map((m) => (
                <div key={m.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#0B1B36]">{m.name}</p>
                    <p className="text-xs text-slate-500">
                      {m.role} · {m.village} · {m.phone}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteMember(m.id)}
                    aria-label="Delete member"
                    className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Change / Edit Admin Password */}
      {adminTab === 'password' && (
        <div className="max-w-lg rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <KeyRound className="w-5 h-5 text-[#EA580C]" />
            <h2 className="font-display text-base font-bold text-[#0B1B36]">
              {lang === 'hi' ? 'एडमिन पासवर्ड बदलें / एडिट करें' : 'Change / Edit Admin Password'}
            </h2>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                {lang === 'hi' ? 'वर्तमान पासवर्ड' : 'Current Password'}
              </label>
              <input
                type="password"
                required
                value={currPass}
                onChange={(e) => setCurrPass(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                {lang === 'hi' ? 'नया पासवर्ड (कम से कम 6 अक्षर)' : 'New Password (min 6 chars)'}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                {lang === 'hi' ? 'नया पासवर्ड दोबारा लिखें' : 'Confirm New Password'}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
              />
            </div>

            {passMsg && (
              <p
                className={`text-xs font-semibold px-3 py-2 rounded-lg border ${
                  passMsg.type === 'ok'
                    ? 'bg-emerald-50 text-[#15803D] border-emerald-200'
                    : 'bg-red-50 text-red-700 border-red-200'
                }`}
              >
                {passMsg.text}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 text-sm font-semibold text-white bg-[#0B1B36] hover:bg-[#142D57] rounded-xl min-h-[44px] cursor-pointer"
            >
              {lang === 'hi' ? 'पासवर्ड सेव करें' : 'Update Admin Password'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
