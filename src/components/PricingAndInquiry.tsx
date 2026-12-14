import { useEffect, useState } from 'react';
import { Check, MessageCircle, Send } from 'lucide-react';
import { COPY, PRICING_TIERS, SECTOR_TEMPLATES } from '../data/patidarData';
import { InquiryRecord, Language, SectorId } from '../types/app';

interface PricingAndInquiryProps {
  lang: Language;
  selectedPlanId: string;
  onSelectPlan: (planId: string) => void;
  activeSector: SectorId;
}

const INQUIRY_STORAGE_KEY = 'pds_inquiries_v1';

export function PricingAndInquiry({
  lang,
  selectedPlanId,
  onSelectPlan,
  activeSector,
}: PricingAndInquiryProps) {
  const pricingCopy = COPY[lang].pricing;
  const inquiryCopy = COPY[lang].inquiry;

  const [orgName, setOrgName] = useState('');
  const [sector, setSector] = useState<SectorId>(activeSector);
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [planId, setPlanId] = useState(selectedPlanId);
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<InquiryRecord | null>(null);
  const [savedInquiries, setSavedInquiries] = useState<InquiryRecord[]>(() => {
    try {
      const raw = localStorage.getItem(INQUIRY_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as InquiryRecord[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    setPlanId(selectedPlanId);
  }, [selectedPlanId]);

  useEffect(() => {
    setSector(activeSector);
  }, [activeSector]);

  const handleChoosePlan = (id: string) => {
    onSelectPlan(id);
    setPlanId(id);
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPhone = phone.replace(/\D/g, '');
    if (!orgName.trim() || !contactName.trim() || !city.trim()) {
      setErrorMsg(
        lang === 'hi'
          ? 'कृपया संस्था का नाम, संपर्क व्यक्ति और शहर/गांव दर्ज करें।'
          : 'Please enter your organization name, contact name, and city/village.'
      );
      return;
    }
    if (cleanedPhone.length < 10) {
      setErrorMsg(
        lang === 'hi'
          ? 'कृपया 10 अंकों का सही मोबाइल / WhatsApp नंबर दर्ज करें।'
          : 'Please enter a valid 10-digit mobile or WhatsApp number.'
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
      sector,
      contactName: contactName.trim(),
      phone: cleanedPhone.slice(-10),
      city: city.trim(),
      planId,
      notes: notes.trim(),
    };

    const nextList = [record, ...savedInquiries].slice(0, 5);
    setSavedInquiries(nextList);
    try {
      localStorage.setItem(INQUIRY_STORAGE_KEY, JSON.stringify(nextList));
    } catch {
      // Ignore storage quota errors
    }

    setSubmittedRecord(record);
    setOrgName('');
    setContactName('');
    setPhone('');
    setCity('');
    setNotes('');
  };

  const selectedPlanObj = PRICING_TIERS.find((p) => p.id === planId) ?? PRICING_TIERS[0];

  const buildWhatsAppLink = (rec: InquiryRecord) => {
    const planLabel = PRICING_TIERS.find((p) => p.id === rec.planId)?.name ?? rec.planId;
    const sectorLabel = SECTOR_TEMPLATES[rec.sector].label;
    const text = `Namaste Patidar Digital Solutions!\nNew App Inquiry:\n- Organization: ${rec.orgName}\n- Category: ${sectorLabel}\n- Contact: ${rec.contactName} (${rec.phone})\n- City/Village: ${rec.city}\n- Package: ${planLabel}\n${
      rec.notes ? `- Notes: ${rec.notes}` : ''
    }`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  };

  return (
    <>
      {/* Pricing Section */}
      <section id="pricing" className="py-16 lg:py-20 bg-[#F8FAFC] border-b border-slate-200 no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold text-[#D97706]">
              {lang === 'hi' ? 'पैकेज और कीमतें' : 'Plans & Packages'}
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#0B1B36] tracking-tight [text-wrap:balance]">
              {pricingCopy.title}
            </h2>
            <p className="mt-2 text-base text-slate-600 leading-relaxed">{pricingCopy.subtitle}</p>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {PRICING_TIERS.map((tier) => {
              const isHighlighted = Boolean(tier.recommended);
              return (
                <div
                  key={tier.id}
                  className={`rounded-2xl p-6 sm:p-7 flex flex-col justify-between border ${
                    isHighlighted
                      ? 'bg-[#0B1B36] text-white border-[#0B1B36]'
                      : 'bg-white text-slate-900 border-slate-200'
                  }`}
                >
                  <div>
                    <p
                      className={`text-xs font-semibold ${
                        isHighlighted ? 'text-[#FBBF24]' : 'text-[#D97706]'
                      }`}
                    >
                      {lang === 'hi' ? tier.tagHi : tier.tag}
                    </p>
                    <h3 className="mt-2 font-display text-xl font-bold">
                      {lang === 'hi' ? tier.nameHi : tier.name}
                    </h3>

                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="font-mono text-3xl sm:text-4xl font-bold tabular-nums">
                        {tier.price}
                      </span>
                      <span
                        className={`text-xs ${isHighlighted ? 'text-slate-300' : 'text-slate-500'}`}
                      >
                        /-
                      </span>
                    </div>
                    <p
                      className={`mt-1 text-xs ${
                        isHighlighted ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {lang === 'hi' ? tier.priceNoteHi : tier.priceNote}
                    </p>

                    <p
                      className={`mt-4 text-sm leading-relaxed ${
                        isHighlighted ? 'text-slate-200' : 'text-slate-600'
                      }`}
                    >
                      {lang === 'hi' ? tier.descriptionHi : tier.description}
                    </p>

                    <ul
                      className={`mt-6 pt-5 border-t space-y-3 text-sm ${
                        isHighlighted ? 'border-white/15' : 'border-slate-100'
                      }`}
                    >
                      {(lang === 'hi' ? tier.featuresHi : tier.features).map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5">
                          <Check
                            className={`w-4 h-4 mt-0.5 shrink-0 ${
                              isHighlighted ? 'text-[#FBBF24]' : 'text-[#15803D]'
                            }`}
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleChoosePlan(tier.id)}
                    className={`mt-8 w-full py-3 px-4 text-sm font-semibold rounded-lg transition-colors cursor-pointer min-h-[44px] ${
                      isHighlighted
                        ? 'bg-[#F59E0B] text-[#0B1B36] hover:bg-[#FBBF24]'
                        : 'bg-[#0B1B36] text-white hover:bg-[#142D57]'
                    }`}
                  >
                    {pricingCopy.selectPlan}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Lead Capture & WhatsApp Contact Section */}
      <section id="contact" className="py-16 lg:py-20 bg-white border-b border-slate-200 no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-[#D97706]">
                {lang === 'hi' ? 'कॉल या व्हाट्सएप करें · लाइव डेमो देखें' : 'Call or WhatsApp · Book Live Demo'}
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#0B1B36] tracking-tight [text-wrap:balance]">
                {inquiryCopy.title}
              </h2>
              <p className="mt-3 text-base text-slate-600 leading-relaxed">
                {inquiryCopy.subtitle}
              </p>

              <div className="mt-7 p-5 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-3">
                <p className="text-xs font-semibold text-slate-500">
                  {lang === 'hi' ? 'चयनित पैकेज' : 'Selected Package'}
                </p>
                <div className="flex items-baseline justify-between">
                  <p className="font-display text-lg font-bold text-[#0B1B36]">
                    {lang === 'hi' ? selectedPlanObj.nameHi : selectedPlanObj.name}
                  </p>
                  <p className="font-mono text-xl font-bold text-[#D97706] tabular-nums">
                    {selectedPlanObj.price}/-
                  </p>
                </div>
                <p className="text-xs text-slate-600">
                  {lang === 'hi' ? selectedPlanObj.priceNoteHi : selectedPlanObj.priceNote}
                </p>
              </div>

              {savedInquiries.length > 0 && (
                <div className="mt-6">
                  <p className="text-xs font-semibold text-slate-500 mb-2">
                    {lang === 'hi' ? 'आपकी हालिया रिक्वेस्ट' : 'Your Recent Requests'}
                  </p>
                  <div className="space-y-2">
                    {savedInquiries.slice(0, 2).map((item) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-[#0B1B36] truncate">{item.orgName}</p>
                          <p className="text-slate-500">
                            {item.city} · {item.createdAt}
                          </p>
                        </div>
                        <a
                          href={buildWhatsAppLink(item)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#15803D] font-semibold hover:underline shrink-0"
                        >
                          WhatsApp
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8">
                {submittedRecord ? (
                  <div className="space-y-5">
                    <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                      <p className="font-display text-lg font-bold text-[#166534]">
                        {lang === 'hi'
                          ? 'आपकी रिक्वेस्ट सफलतापूर्वक दर्ज हो गई है!'
                          : 'Your Custom App Request is Saved!'}
                      </p>
                      <p className="mt-1 text-sm text-emerald-900">
                        {lang === 'hi'
                          ? `${submittedRecord.orgName} (${submittedRecord.city}) के लिए विवरण सेव कर लिया गया है। तुरंत डेमो के लिए नीचे WhatsApp पर भेजें।`
                          : `Details for ${submittedRecord.orgName} (${submittedRecord.city}) have been saved. Send directly on WhatsApp below for immediate demo scheduling.`}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <a
                        href={buildWhatsAppLink(submittedRecord)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors min-h-[44px]"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>
                          {lang === 'hi' ? 'WhatsApp पर अभी भेजें' : 'Send Now on WhatsApp'}
                        </span>
                      </a>

                      <button
                        type="button"
                        onClick={() => setSubmittedRecord(null)}
                        className="px-4 py-3 text-sm font-semibold text-[#0B1B36] bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer min-h-[44px]"
                      >
                        {lang === 'hi' ? 'एक और रिक्वेस्ट भेजें' : 'Submit Another Request'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          {lang === 'hi'
                            ? 'संस्था / मंडल / दुकान का नाम *'
                            : 'Organization / Shop Name *'}
                        </label>
                        <input
                          type="text"
                          required
                          value={orgName}
                          onChange={(e) => setOrgName(e.target.value)}
                          placeholder={
                            lang === 'hi' ? 'उदा. श्री राम मित्र मंडल' : 'e.g. Shree Ram Mitra Mandal'
                          }
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#D97706]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          {lang === 'hi' ? 'श्रेणी चुनें' : 'Category'}
                        </label>
                        <select
                          value={sector}
                          onChange={(e) => setSector(e.target.value as SectorId)}
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#D97706]"
                        >
                          {(Object.keys(SECTOR_TEMPLATES) as SectorId[]).map((id) => (
                            <option key={id} value={id}>
                              {lang === 'hi'
                                ? SECTOR_TEMPLATES[id].labelHi
                                : SECTOR_TEMPLATES[id].label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          {lang === 'hi' ? 'आपका नाम *' : 'Your Full Name *'}
                        </label>
                        <input
                          type="text"
                          required
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder={lang === 'hi' ? 'अध्यक्ष / मालिक का नाम' : 'President / Owner Name'}
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#D97706]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          {lang === 'hi' ? 'मोबाइल / WhatsApp नंबर *' : 'Mobile / WhatsApp Number *'}
                        </label>
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="98260 00000"
                          className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#D97706]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          {lang === 'hi' ? 'गांव / शहर व जिला *' : 'Village / City & District *'}
                        </label>
                        <input
                          type="text"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder={lang === 'hi' ? 'नीमच / मंदसौर / रतलाम' : 'Neemuch / Mandsaur / Ratlam'}
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#D97706]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          {lang === 'hi' ? 'पैकेज चुनें' : 'Selected Package'}
                        </label>
                        <select
                          value={planId}
                          onChange={(e) => {
                            setPlanId(e.target.value);
                            onSelectPlan(e.target.value);
                          }}
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#D97706]"
                        >
                          {PRICING_TIERS.map((p) => (
                            <option key={p.id} value={p.id}>
                              {lang === 'hi' ? p.nameHi : p.name} ({p.price}/-)
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {lang === 'hi' ? 'अन्य आवश्यकता (वैकल्पिक)' : 'Custom Requirements (Optional)'}
                      </label>
                      <textarea
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder={
                          lang === 'hi'
                            ? 'जैसे: मंदिर निर्माण चंदा रसीद, दुकान का बिल व उधार खाता, वेबसाइट आदि।'
                            : 'e.g., Temple donation receipts, shop billing & khata, custom website.'
                        }
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#D97706]"
                      />
                    </div>

                    {errorMsg && (
                      <p className="text-xs font-semibold text-red-700">{errorMsg}</p>
                    )}

                    <button
                      type="submit"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#D97706] hover:bg-[#B45309] rounded-lg transition-colors cursor-pointer min-h-[44px]"
                    >
                      <Send className="w-4 h-4" />
                      <span>
                        {lang === 'hi'
                          ? 'लाइव डेमो व कोटेशन प्राप्त करें'
                          : 'Request Live Demo & Quote'}
                      </span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
