import React from 'react';
import { Mic, MicOff, X, Sparkles, AlertCircle } from 'lucide-react';
import { useTranslation } from '../utils/i18n';

interface VoiceSearchOverlayProps {
  isOpen: boolean;
  transcript: string;
  error: string | null;
  onClose: () => void;
  onRetry: () => void;
}

export const VoiceSearchOverlay: React.FC<VoiceSearchOverlayProps> = ({
  isOpen,
  transcript,
  error,
  onClose,
  onRetry,
}) => {
  const { lang } = useTranslation();

  if (!isOpen && !error) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-search-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-slate-900/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-t-[28px] sm:rounded-3xl p-6 pb-[calc(1.75rem+env(safe-area-inset-bottom))] sm:p-8 shadow-2xl flex flex-col items-center text-center gap-5 relative border border-slate-100 animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 rounded-full bg-slate-200 mx-auto -mt-2 sm:hidden" />
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          aria-label="Close voice search"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Pulse Mic Animation */}
        <div className="relative flex items-center justify-center my-2">
          {isOpen && !error && (
            <>
              <div className="absolute w-24 h-24 rounded-full bg-rose-500/20 animate-ping" />
              <div className="absolute w-20 h-20 rounded-full bg-rose-500/30 animate-pulse" />
            </>
          )}
          <div
            className={`relative z-10 w-16 h-16 rounded-full flex items-center justify-center shadow-lg transition-colors ${
              error
                ? 'bg-amber-100 text-amber-700'
                : 'bg-rose-500 text-white'
            }`}
          >
            {error ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8 animate-pulse" />}
          </div>
        </div>

        {/* Title & Subtitle */}
        <div className="flex flex-col gap-1.5 max-w-xs">
          <h3 id="voice-search-title" className="text-xl font-bold text-slate-900 tracking-tight flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            {error
              ? (lang === 'hi' ? 'आवाज़ पहचानी नहीं गई' : 'Speech Not Detected')
              : (lang === 'hi' ? 'दवा या साल्ट का नाम बोलें...' : 'Speak Medicine or Salt Name...')}
          </h3>
          <p className="text-xs text-slate-500">
            {lang === 'hi'
              ? 'जैसे: Augmentin, Telma 40, Dolo, Metformin'
              : 'e.g. "Augmentin 625", "Telma 40", "Metformin 500", "Pan-D"'}
          </p>
        </div>

        {/* Live transcript or Error box */}
        {error ? (
          <div className="w-full p-4 rounded-2xl bg-amber-50 border border-amber-200/80 text-xs text-amber-900 flex items-start gap-2.5 text-left">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div className="flex-1 flex flex-col gap-2">
              <span>{error}</span>
              <button
                type="button"
                onClick={onRetry}
                className="text-xs font-bold text-emerald-800 hover:text-emerald-950 underline text-left cursor-pointer"
              >
                {lang === 'hi' ? 'दोबारा बोलें (Retry)' : 'Try Speaking Again'}
              </button>
            </div>
          </div>
        ) : (
          <div className="w-full min-h-[64px] p-4 rounded-2xl bg-slate-50 border border-slate-200/60 flex items-center justify-center">
            {transcript ? (
              <span className="text-lg font-bold text-[#183b28] tracking-tight">
                &ldquo;{transcript}&rdquo;
              </span>
            ) : (
              <span className="text-xs text-slate-400 italic">
                {lang === 'hi' ? 'सुन रहे हैं... (Listening...)' : 'Listening for your voice...'}
              </span>
            )}
          </div>
        )}

        {/* Action Button */}
        <div className="w-full pt-1 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-5 rounded-full text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
          >
            {lang === 'hi' ? 'रद्द करें (Cancel)' : 'Cancel'}
          </button>
        </div>
      </div>
    </div>
  );
};
