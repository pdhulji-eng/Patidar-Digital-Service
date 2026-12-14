import { useState } from 'react';
import { Check, Copy, Download, Share2 } from 'lucide-react';
import { SECTOR_TEMPLATES } from '../data/patidarData';
import { Language, SectorId } from '../types/app';

interface MobileAppReceiptsProps {
  lang: Language;
  activeSector: SectorId;
  bannerDonor: string;
  setBannerDonor: (v: string) => void;
  bannerVillage: string;
  setBannerVillage: (v: string) => void;
  bannerAmount: string;
  setBannerAmount: (v: string) => void;
  bannerPurpose: string;
  setBannerPurpose: (v: string) => void;
  bannerReceiptNo: string;
  setBannerReceiptNo: (v: string) => void;
  bannerNote: string;
  setBannerNote: (v: string) => void;
}

function formatRupees(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function MobileAppReceipts({
  lang,
  activeSector,
  bannerDonor,
  setBannerDonor,
  bannerVillage,
  setBannerVillage,
  bannerAmount,
  setBannerAmount,
  bannerPurpose,
  setBannerPurpose,
  bannerReceiptNo,
  setBannerReceiptNo,
  bannerNote,
  setBannerNote,
}: MobileAppReceiptsProps) {
  const [makerStyle, setMakerStyle] = useState<'banner' | 'receipt'>('banner');
  const [copiedMsg, setCopiedMsg] = useState(false);

  const template = SECTOR_TEMPLATES[activeSector];
  const orgTitle = lang === 'hi' ? template.orgNameHi : template.orgName;
  const orgLocation = lang === 'hi' ? template.locationHi : template.location;

  const whatsappMessage = `${orgTitle} (${orgLocation})\n${
    makerStyle === 'banner' ? '🙏 हार्दिक आभार / Gratitude' : '🧾 डिजिटल रसीद / Digital Receipt'
  }\nReceipt No: ${bannerReceiptNo}\nName: ${bannerDonor} (${bannerVillage})\nAmount: ₹${Number(
    bannerAmount || 0
  ).toLocaleString('en-IN')}\nPurpose: ${bannerPurpose}\n\n${bannerNote}\n— www.patidardigitalsolution.com`;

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
      ctx.fillStyle = '#0B1B36';
      ctx.fillRect(0, 0, 1080, 720);

      ctx.strokeStyle = '#EA580C';
      ctx.lineWidth = 10;
      ctx.strokeRect(28, 28, 1024, 664);

      ctx.strokeStyle = '#FBBF24';
      ctx.lineWidth = 2;
      ctx.strokeRect(42, 42, 996, 636);

      ctx.fillStyle = '#EA580C';
      ctx.fillRect(72, 72, 936, 92);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 34px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(orgTitle, 540, 128);

      ctx.fillStyle = '#FBBF24';
      ctx.font = 'bold 40px sans-serif';
      ctx.fillText(
        lang === 'hi' ? 'हार्दिक आभार एवं धन्यवाद' : 'Heartfelt Aabhar & Gratitude',
        540,
        232
      );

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

      ctx.fillStyle = '#E2E8F0';
      ctx.font = '24px sans-serif';
      ctx.fillText(bannerNote.slice(0, 74), 540, 585);

      ctx.fillStyle = '#94A3B8';
      ctx.font = '20px sans-serif';
      ctx.fillText(`Receipt: ${bannerReceiptNo}  ·  Patidar Digital Solutions`, 540, 646);
    } else {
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Input Controls */}
      <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-4">
        <div>
          <h1 className="font-display text-lg font-bold text-[#0B1B36]">
            {lang === 'hi'
              ? 'WhatsApp रसीद व आभार बैनर मेकर'
              : 'WhatsApp Receipt & Aabhar Banner'}
          </h1>
          <p className="text-xs text-slate-500">{orgTitle}</p>
        </div>

        <div className="inline-flex p-1 bg-slate-100 rounded-xl w-full">
          <button
            type="button"
            onClick={() => setMakerStyle('banner')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg cursor-pointer min-h-[40px] ${
              makerStyle === 'banner' ? 'bg-[#0B1B36] text-white' : 'text-slate-600'
            }`}
          >
            {lang === 'hi' ? 'आभार बैनर' : 'Aabhar Banner'}
          </button>
          <button
            type="button"
            onClick={() => setMakerStyle('receipt')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg cursor-pointer min-h-[40px] ${
              makerStyle === 'receipt' ? 'bg-[#0B1B36] text-white' : 'text-slate-600'
            }`}
          >
            {lang === 'hi' ? 'डिजिटल रसीद' : 'Digital Receipt'}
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
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-[#EA580C]"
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
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-[#EA580C]"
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
                className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-xl focus:outline-none focus:border-[#EA580C]"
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
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-[#EA580C]"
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
                className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-xl focus:outline-none focus:border-[#EA580C]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              {lang === 'hi' ? 'आभार संदेश' : 'Thank-You Note'}
            </label>
            <textarea
              rows={2}
              value={bannerNote}
              onChange={(e) => setBannerNote(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-[#EA580C]"
            />
          </div>
        </div>
      </div>

      {/* Live Preview & Export Actions */}
      <div className="lg:col-span-7 space-y-4">
        {makerStyle === 'banner' ? (
          <div className="rounded-2xl bg-[#0B1B36] p-6 sm:p-8 text-white border-2 border-[#EA580C] text-center">
            <div className="bg-gradient-to-r from-[#EA580C] to-[#D97706] rounded-xl py-2.5 px-4">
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
            <div className="bg-[#0B1B36] text-white px-5 py-4 flex items-center justify-between gap-4">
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

            <div className="p-5 sm:p-6 space-y-4">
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
                  <p className="text-xs text-slate-500">{lang === 'hi' ? 'दिनांक' : 'Date'}</p>
                  <p className="mt-0.5 font-mono text-slate-800">2026-12-14</p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                <span className="text-sm font-semibold text-[#166534]">
                  {lang === 'hi' ? 'प्राप्त कुल राशि' : 'Total Received'}
                </span>
                <span className="font-mono text-2xl font-bold text-[#15803D] tabular-nums">
                  {formatRupees(Number(bannerAmount) || 0)}/-
                </span>
              </div>

              <p className="text-xs text-slate-500">{bannerNote}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={handleDownloadCardPng}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-semibold text-white bg-[#0B1B36] hover:bg-[#142D57] rounded-xl min-h-[44px] cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{lang === 'hi' ? 'PNG डाउनलोड करें' : 'Download PNG'}</span>
          </button>

          <a
            href={`https://wa.me/?text=${encodeURIComponent(whatsappMessage)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-xl min-h-[44px]"
          >
            <Share2 className="w-4 h-4" />
            <span>{lang === 'hi' ? 'WhatsApp पर भेजें' : 'Share WhatsApp'}</span>
          </a>

          <button
            type="button"
            onClick={handleCopyWhatsApp}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-semibold text-[#0B1B36] bg-white border border-slate-300 hover:bg-slate-50 rounded-xl min-h-[44px] cursor-pointer"
          >
            {copiedMsg ? (
              <>
                <Check className="w-4 h-4 text-[#15803D]" />
                <span>{lang === 'hi' ? 'कॉपी हो गया' : 'Copied'}</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>{lang === 'hi' ? 'मैसेज कॉपी' : 'Copy Text'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
