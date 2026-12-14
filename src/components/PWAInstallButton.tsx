import { useState } from 'react';
import { Check, Copy, Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Language } from '../types/app';
import { BrandLogo } from './BrandLogo';

interface PWAInstallButtonProps {
  lang: Language;
  variant?: 'compact' | 'banner' | 'button';
}

export function PWAInstallButton({ lang, variant = 'compact' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setShowGuideModal(true);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      setCopiedUrl(false);
    }
  };

  const buttonLabel = lang === 'hi' ? 'ऐप इंस्टॉल करें' : 'Install App';

  return (
    <>
      {variant === 'banner' ? (
        <div className="rounded-2xl bg-gradient-to-r from-[#0B1B36] to-[#163466] text-white p-4 sm:p-5 flex items-center justify-between gap-4 border border-[#F59E0B]/30">
          <div className="flex items-center gap-3.5 min-w-0">
            <BrandLogo size={48} className="shrink-0 rounded-xl shadow-sm" />
            <div className="min-w-0">
              <p className="font-display text-sm sm:text-base font-bold truncate">
                {lang === 'hi'
                  ? 'पाटीदार डिजिटल ऐप मोबाइल में इंस्टॉल करें'
                  : 'Install Patidar Digital App'}
              </p>
              <p className="text-xs text-slate-300 truncate">
                {lang === 'hi'
                  ? 'होम स्क्रीन से सीधे चलाएं · ऑफलाइन भी काम करता है'
                  : 'Launch from Home Screen · Works offline'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleInstallClick}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-bold text-[#0B1B36] bg-[#F59E0B] hover:bg-[#FBBF24] rounded-xl transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer active:scale-[0.98]"
          >
            <Download className="w-4 h-4" />
            <span>{buttonLabel}</span>
          </button>
        </div>
      ) : variant === 'button' ? (
        <button
          type="button"
          onClick={handleInstallClick}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold text-[#0B1B36] bg-[#F59E0B] hover:bg-[#FBBF24] rounded-xl transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer active:scale-[0.98]"
        >
          <Download className="w-4 h-4" />
          <span>{buttonLabel}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleInstallClick}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-xl transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer active:scale-[0.98]"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{buttonLabel}</span>
        </button>
      )}

      {showGuideModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4">
          <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
            <div className="w-10 h-1.5 bg-slate-300 rounded-full mx-auto mb-4 sm:hidden" />

            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <BrandLogo size={44} className="shrink-0" />
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0B1B36]">
                    {lang === 'hi' ? 'मोबाइल ऐप इंस्टॉल गाइड' : 'Install Patidar App'}
                  </h3>
                  <p className="text-xs text-slate-500">Patidar Digital Solutions · PWA</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Close"
                className="w-10 h-10 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isIOS ? (
              <div className="mt-5 space-y-3 text-sm text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <p className="font-semibold text-[#0B1B36] flex items-center gap-2">
                  <Share className="w-4 h-4 text-[#2563EB]" />
                  {lang === 'hi' ? 'iPhone / iPad (Safari) के लिए:' : 'For iPhone / iPad (Safari):'}
                </p>
                <ol className="list-decimal list-inside space-y-2 text-xs sm:text-sm">
                  <li>
                    {lang === 'hi'
                      ? 'नीचे Safari बार में Share आइकन पर टैप करें।'
                      : 'Tap the Share icon in your Safari toolbar.'}
                  </li>
                  <li>
                    {lang === 'hi'
                      ? 'नीचे स्क्रॉल करें और "Add to Home Screen" चुनें।'
                      : 'Scroll down and tap "Add to Home Screen".'}
                  </li>
                  <li>
                    {lang === 'hi'
                      ? 'ऊपर दाईं ओर "Add" पर टैप करें।'
                      : 'Tap "Add" in the top-right corner.'}
                  </li>
                </ol>
              </div>
            ) : (
              <div className="mt-5 space-y-3 text-sm text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <p className="font-semibold text-[#0B1B36] flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-[#EA580C]" />
                  {lang === 'hi'
                    ? 'Android / Chrome / Desktop के लिए:'
                    : 'For Android / Chrome / Desktop:'}
                </p>
                <ol className="list-decimal list-inside space-y-2 text-xs sm:text-sm">
                  <li>
                    {lang === 'hi'
                      ? 'यदि यह ऐप प्रीव्यू फ्रेम में खुला है, तो इसे सीधे ब्राउज़र टैब में खोलें।'
                      : 'If viewing inside a preview frame, open the app directly in a browser tab.'}
                  </li>
                  <li>
                    {lang === 'hi'
                      ? 'ब्राउज़र के ऊपर दाईं ओर मेन्यू (⋮) या एड्रेस बार में इंस्टॉल आइकन पर क्लिक करें।'
                      : 'Tap the browser menu (⋮) or the install icon in the address bar.'}
                  </li>
                  <li>
                    {lang === 'hi'
                      ? '"Install App" या "Add to Home screen" चुनें।'
                      : 'Select "Install App" or "Add to Home screen".'}
                  </li>
                </ol>
              </div>
            )}

            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyUrl}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold text-[#0B1B36] bg-slate-100 hover:bg-slate-200 rounded-xl min-h-[42px] cursor-pointer"
              >
                {copiedUrl ? <Check className="w-4 h-4 text-[#15803D]" /> : <Copy className="w-4 h-4" />}
                <span>
                  {copiedUrl
                    ? lang === 'hi'
                      ? 'लिंक कॉपी हुआ'
                      : 'Link Copied'
                    : lang === 'hi'
                      ? 'ऐप लिंक कॉपी करें'
                      : 'Copy App Link'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="flex-1 py-2.5 px-3 text-xs font-semibold text-white bg-[#0B1B36] hover:bg-[#142D57] rounded-xl min-h-[42px] cursor-pointer"
              >
                {lang === 'hi' ? 'ठीक है' : 'Got It'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
