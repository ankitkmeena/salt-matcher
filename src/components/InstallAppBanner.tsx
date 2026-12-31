import React, { useState } from 'react';
import { Download, X, Share, PlusSquare, WifiOff, RefreshCw, Smartphone } from 'lucide-react';
import { usePwaInstall } from '../utils/usePwaInstall';
import { useTranslation } from '../utils/i18n';

export const InstallAppBanner: React.FC = () => {
  const {
    isOffline,
    canInstallNative,
    isIosInstallable,
    canShowInstallBanner,
    updateAvailable,
    promptInstall,
    dismissPrompt,
    applyUpdate,
  } = usePwaInstall();
  const { lang } = useTranslation();
  const [iosGuideOpen, setIosGuideOpen] = useState(false);

  return (
    <>
      {/* Offline Mode Indicator Pill */}
      {isOffline && (
        <div
          role="status"
          className="fixed top-[calc(3.75rem+env(safe-area-inset-top))] md:top-[4.25rem] left-1/2 -translate-x-1/2 z-40 px-3.5 py-1.5 rounded-full bg-slate-900/95 text-white text-[11px] font-semibold shadow-lg backdrop-blur-md flex items-center gap-1.5 whitespace-nowrap"
        >
          <WifiOff className="w-3.5 h-3.5 text-amber-400" />
          <span>
            {lang === 'hi'
              ? 'ऑफ़लाइन मोड • सेव की गई दवाइयां उपलब्ध हैं'
              : 'Offline mode • Saved catalog ready'}
          </span>
        </div>
      )}

      {/* App Update Available Toast */}
      {updateAvailable && (
        <div
          role="status"
          className="fixed top-[calc(3.75rem+env(safe-area-inset-top))] md:top-[4.25rem] right-4 z-40 px-4 py-2.5 rounded-2xl bg-[#183b28] text-white text-xs font-semibold shadow-xl flex items-center gap-3"
        >
          <span>{lang === 'hi' ? 'नया अपडेट तैयार है' : 'New version ready'}</span>
          <button
            type="button"
            onClick={applyUpdate}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-400 text-slate-950 font-bold text-[11px] active:scale-95 transition-transform"
          >
            <RefreshCw className="w-3 h-3" />
            {lang === 'hi' ? 'अपडेट करें' : 'Reload'}
          </button>
        </div>
      )}

      {/* Compact PWA Install Banner */}
      {canShowInstallBanner && (
        <div className="px-4 sm:px-8 max-w-7xl mx-auto w-full pt-3 md:pt-4">
          <div className="rounded-2xl bg-[#183b28] text-white px-3.5 py-3 sm:px-5 sm:py-3.5 shadow-[0_8px_24px_rgba(24,59,40,0.16)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#27583d] border border-emerald-300/30 flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5 text-emerald-300" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs sm:text-sm font-bold text-white leading-tight truncate">
                  {lang === 'hi' ? 'SaltMatch ऐप इंस्टॉल करें' : 'Install SaltMatch App'}
                </span>
                <span className="text-[11px] text-emerald-200/85 truncate">
                  {lang === 'hi'
                    ? 'ऑफ़लाइन उपयोग और तेज़ सर्च के लिए होम स्क्रीन पर जोड़ें'
                    : 'Fast, offline-ready access from your home screen'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {canInstallNative ? (
                <button
                  type="button"
                  onClick={() => promptInstall()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs active:scale-95 transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{lang === 'hi' ? 'इंस्टॉल' : 'Install'}</span>
                </button>
              ) : isIosInstallable ? (
                <button
                  type="button"
                  onClick={() => setIosGuideOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs active:scale-95 transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{lang === 'hi' ? 'जोड़ें' : 'Add'}</span>
                </button>
              ) : null}

              <button
                type="button"
                onClick={dismissPrompt}
                className="p-2 rounded-full text-emerald-200/80 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Dismiss install banner"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* iOS Safari Add to Home Screen Bottom Sheet */}
      {iosGuideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/55 backdrop-blur-xs"
          onClick={() => setIosGuideOpen(false)}
        >
          <div
            className="w-full sm:max-w-sm bg-white rounded-t-[28px] sm:rounded-3xl p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:pb-6 shadow-2xl flex flex-col gap-4 animate-sheet-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-slate-200 mx-auto sm:hidden" />
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {lang === 'hi' ? 'iPhone पर इंस्टॉल करें' : 'Install on iPhone / iPad'}
              </h3>
              <button
                type="button"
                onClick={() => setIosGuideOpen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:bg-slate-100"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col gap-3 text-xs text-slate-600">
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#f8f9fa]">
                <div className="w-8 h-8 rounded-xl bg-white shadow-2xs flex items-center justify-center text-[#183b28] shrink-0">
                  <Share className="w-4 h-4" />
                </div>
                <p>
                  {lang === 'hi' ? (
                    <>नीचे Safari बार में <strong>Share</strong> आइकन दबाएं।</>
                  ) : (
                    <>Tap the <strong>Share</strong> button in Safari&apos;s toolbar.</>
                  )}
                </p>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#f8f9fa]">
                <div className="w-8 h-8 rounded-xl bg-white shadow-2xs flex items-center justify-center text-[#183b28] shrink-0">
                  <PlusSquare className="w-4 h-4" />
                </div>
                <p>
                  {lang === 'hi' ? (
                    <><strong>Add to Home Screen</strong> चुनें और <strong>Add</strong> दबाएं।</>
                  ) : (
                    <>Scroll down, tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.</>
                  )}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIosGuideOpen(false)}
              className="w-full py-3 rounded-full bg-[#183b28] text-white font-bold text-xs active:scale-[0.98] transition-transform"
            >
              {lang === 'hi' ? 'समझ गया' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
