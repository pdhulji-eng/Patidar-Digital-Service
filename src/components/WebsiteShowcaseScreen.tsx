import { useState } from 'react';
import {
  ArrowRight,
  Check,
  FileSpreadsheet,
  Globe,
  Lock,
  MapPin,
  MessageCircle,
  MessageSquareShare,
  Phone,
  Send,
  Smartphone,
  User,
} from 'lucide-react';
import {
  BRAND_ASSETS,
  BUSINESS_OWNER,
  COPY,
  PRICING_TIERS,
  SECTOR_TEMPLATES,
} from '../data/patidarData';
import { InquiryRecord, Language, SectorId } from '../types/app';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface WebsiteShowcaseScreenProps {
  lang: Language;
  activeSector: SectorId;
  onLaunchAppHome: () => void;
  onOpenAdmin: () => void;
}

const INQUIRY_STORAGE_KEY = 'pds_inquiries_v1';

export function WebsiteShowcaseScreen({
  lang,
  activeSector,
  onLaunchAppHome,
  onOpenAdmin,
}: WebsiteShowcaseScreenProps) {
  const t = COPY[lang];
  const [selectedPlanId, setSelectedPlanId] = useState('rural-starter');
  const [orgName, setOrgName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<InquiryRecord | null>(null);
  const [posterError, setPosterError] = useState(false);

  const featureIcons = [Smartphone, MessageSquareShare, Lock, FileSpreadsheet];

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = phone.replace(/\D/g, '');
    if (!orgName.trim() || !contactName.trim() || !city.trim() || cleaned.length < 10) {
      setErrorMsg(
        lang === 'hi'
          ? 'कृपया संस्था का नाम, आपका नाम, शहर/गांव और 10 अंकों का मोबाइल नंबर भरें।'
          : 'Please fill organization name, your name, city/village, and a 10-digit mobile number.'
      );
      return;
    }

    setErrorMsg('');
    const record: InquiryRecord = {
      id: `inq_${Date.now()}`,
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      orgName: orgName.trim(),
      sector: activeSector,
      contactName: contactName.trim(),
      phone: cleaned.slice(-10),
      city: city.trim(),
      planId: selectedPlanId,
      notes: notes.trim(),
    };

    try {
      const existing = JSON.parse(localStorage.getItem(INQUIRY_STORAGE_KEY) || '[]') as InquiryRecord[];
      localStorage.setItem(INQUIRY_STORAGE_KEY, JSON.stringify([record, ...existing].slice(0, 10)));
    } catch {
      // Ignore storage errors
    }

    setSubmittedRecord(record);
    setOrgName('');
    setContactName('');
    setPhone('');
    setCity('');
    setNotes('');
  };

  const buildWhatsAppLink = (rec: InquiryRecord) => {
    const planName = PRICING_TIERS.find((p) => p.id === rec.planId)?.name ?? rec.planId;
    const text = `Namaste ${BUSINESS_OWNER.ownerName} (${BUSINESS_OWNER.businessName})!\nNew Custom App Inquiry via ${BUSINESS_OWNER.website}:\n- Organization: ${rec.orgName}\n- Contact: ${rec.contactName} (${rec.phone})\n- Village/City: ${rec.city}\n- Plan: ${planName}\n${
      rec.notes ? `- Notes: ${rec.notes}` : ''
    }\nPlease share Quotation (Rate & Delivery Time).`;
    return `https://wa.me/${BUSINESS_OWNER.whatsappNumber}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="space-y-6">
      {/* Website Hero Card */}
      <div className="rounded-2xl bg-[#0B1B36] text-white p-5 sm:p-8 border border-slate-800">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center gap-3">
              <BrandLogo size={52} className="shrink-0" />
              <div className="min-w-0">
                <p className="font-display text-lg sm:text-xl font-bold text-white">
                  {BUSINESS_OWNER.businessName}
                </p>
                <p className="text-xs font-mono text-[#FBBF24] truncate">
                  {BUSINESS_OWNER.website} · {t.hero.kicker}
                </p>
              </div>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold leading-tight [text-wrap:balance]">
              {t.hero.headline}
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              {t.hero.subheadline}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <PWAInstallButton lang={lang} variant="button" />

              <button
                type="button"
                onClick={onLaunchAppHome}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-xl min-h-[44px] cursor-pointer"
              >
                <span>{lang === 'hi' ? 'मोबाइल ऐप चलाकर देखें' : 'Open Live Mobile App'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 flex justify-center">
            {!posterError && (
              <img
                src={BRAND_ASSETS.poster}
                alt="Patidar Digital Solutions Official Promotional Poster"
                referrerPolicy="no-referrer"
                onError={() => setPosterError(true)}
                className="w-full max-w-[260px] rounded-xl border border-white/20 shadow-lg"
              />
            )}
          </div>
        </div>
      </div>

      {/* Dedicated Website App Install Banner */}
      <PWAInstallButton lang={lang} variant="banner" />

      {/* Customer-Visible Contact & Owner Info Card */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-[#EA580C]">
              {lang === 'hi' ? 'सीधा संपर्क एवं कार्यालय पता' : 'Direct Contact & Office Address'}
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#0B1B36]">
              <span className="inline-flex items-center gap-2 font-bold">
                <User className="w-4 h-4 text-[#EA580C]" />
                {lang === 'hi' ? BUSINESS_OWNER.ownerNameHi : BUSINESS_OWNER.ownerName}
              </span>
              <span className="inline-flex items-center gap-2 font-mono font-semibold text-[#2563EB]">
                <Globe className="w-4 h-4" />
                {BUSINESS_OWNER.website}
              </span>
              <span className="inline-flex items-center gap-2 font-mono font-semibold">
                <Phone className="w-4 h-4 text-[#15803D]" />
                {BUSINESS_OWNER.phoneDisplay}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 flex items-start gap-2">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <span>{lang === 'hi' ? BUSINESS_OWNER.addressHi : BUSINESS_OWNER.address}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={`tel:+91${BUSINESS_OWNER.phone}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#0B1B36] hover:bg-[#142D57] rounded-xl min-h-[44px]"
            >
              <Phone className="w-4 h-4" />
              <span>{lang === 'hi' ? 'कॉल करें' : 'Call Now'}</span>
            </a>

            <a
              href={`https://wa.me/${BUSINESS_OWNER.whatsappNumber}?text=${encodeURIComponent(
                `Namaste ${BUSINESS_OWNER.ownerName}, I visited ${BUSINESS_OWNER.website} and would like to request a quote for a custom mobile app.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-xl min-h-[44px]"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{lang === 'hi' ? 'WhatsApp करें' : 'WhatsApp'}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {t.capabilities.items.map((item, idx) => {
          const Icon = featureIcons[idx];
          return (
            <div
              key={item.num}
              className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#EA580C]">{item.num}</span>
                  <Icon className="w-5 h-5 text-[#2563EB]" />
                </div>
                <h2 className="mt-2 font-display text-base sm:text-lg font-bold text-[#0B1B36]">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
              <p className="mt-4 pt-3 border-t border-slate-100 text-xs font-medium text-slate-500">
                {item.metric}
              </p>
            </div>
          );
        })}
      </div>

      {/* Packages + Custom App Order Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 space-y-3">
          {PRICING_TIERS.map((tier) => {
            const selected = selectedPlanId === tier.id;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => setSelectedPlanId(tier.id)}
                className={`w-full text-left rounded-2xl p-5 border transition-colors cursor-pointer ${
                  selected
                    ? 'bg-[#0B1B36] text-white border-[#0B1B36]'
                    : 'bg-white text-slate-900 border-slate-200 hover:border-[#EA580C]'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p
                      className={`text-xs font-semibold ${
                        selected ? 'text-[#FBBF24]' : 'text-[#EA580C]'
                      }`}
                    >
                      {lang === 'hi' ? tier.tagHi : tier.tag}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-bold">
                      {lang === 'hi' ? tier.nameHi : tier.name}
                    </h3>
                  </div>
                  <p className="font-mono text-2xl font-bold tabular-nums shrink-0">
                    {tier.price}/-
                  </p>
                </div>

                <ul className="mt-3 space-y-1.5 text-xs sm:text-sm">
                  {(lang === 'hi' ? tier.featuresHi : tier.features).slice(0, 3).map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check
                        className={`w-4 h-4 mt-0.5 shrink-0 ${
                          selected ? 'text-[#FBBF24]' : 'text-[#15803D]'
                        }`}
                      />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-5">
          <h2 className="font-display text-lg font-bold text-[#0B1B36]">
            {lang === 'hi' ? 'अपनी संस्था का ऐप बुक करें' : 'Book Your Custom Mobile App'}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {SECTOR_TEMPLATES[activeSector].label} ·{' '}
            {PRICING_TIERS.find((p) => p.id === selectedPlanId)?.price}/-
          </p>

          {submittedRecord ? (
            <div className="mt-5 space-y-4">
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                <p className="text-sm font-bold text-[#166534]">
                  {lang === 'hi' ? 'ऑर्डर रिक्वेस्ट सेव हो गई!' : 'App Request Saved!'}
                </p>
                <p className="mt-1 text-xs text-emerald-900">
                  {submittedRecord.orgName} ({submittedRecord.city})
                </p>
              </div>

              <a
                href={buildWhatsAppLink(submittedRecord)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-xl min-h-[44px]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>
                  {lang === 'hi'
                    ? `${BUSINESS_OWNER.ownerNameHi} को WhatsApp भेजें`
                    : `Send to ${BUSINESS_OWNER.ownerName} on WhatsApp`}
                </span>
              </a>

              <button
                type="button"
                onClick={() => setSubmittedRecord(null)}
                className="w-full py-2.5 text-xs font-semibold text-[#0B1B36] bg-slate-100 rounded-xl cursor-pointer"
              >
                {lang === 'hi' ? 'नई रिक्वेस्ट भरें' : 'New Request'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmitOrder} className="mt-4 space-y-3">
              <input
                type="text"
                required
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                placeholder={lang === 'hi' ? 'मंडल / मंदिर / दुकान का नाम *' : 'Mandal / Shop Name *'}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
              />
              <input
                type="text"
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder={lang === 'hi' ? 'आपका नाम *' : 'Your Name *'}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
              />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={lang === 'hi' ? 'मोबाइल / WhatsApp नंबर *' : 'Mobile / WhatsApp *'}
                className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-xl"
              />
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder={lang === 'hi' ? 'गांव / शहर *' : 'Village / City *'}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
              />
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={lang === 'hi' ? 'अन्य जानकारी (वैकल्पिक)' : 'Notes (optional)'}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
              />

              {errorMsg && <p className="text-xs font-semibold text-red-700">{errorMsg}</p>}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-xl min-h-[44px] cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{lang === 'hi' ? 'डेमो व कोटेशन मांगें' : 'Request Custom App'}</span>
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Official Website Footer Bar (with quiet Admin Portal access tucked away from main UI) */}
      <div className="rounded-2xl bg-white border border-slate-200 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
        <div>
          <span className="font-semibold text-[#0B1B36]">
            {BUSINESS_OWNER.businessName} ·{' '}
            <span className="font-mono text-[#EA580C]">{BUSINESS_OWNER.website}</span>
          </span>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {BUSINESS_OWNER.ownerName} · {BUSINESS_OWNER.address} · {BUSINESS_OWNER.phone}
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <span>
            {lang === 'hi'
              ? 'ग्रामीण विशेष ऑफर ₹1,999/- से शुरू'
              : 'Rural Special Offer from ₹1,999/-'}
          </span>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
          >
            Office
          </button>
        </div>
      </div>
    </div>
  );
}
