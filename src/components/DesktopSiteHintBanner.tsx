import React, { useEffect, useState } from 'react';
import { Smartphone, X } from 'lucide-react';
import { useTranslation } from '../utils/i18n';

const DISMISS_KEY = 'saltmatch_desktop_site_hint_dismissed';

export function isPhoneInDesktopSiteMode(): boolean {
  if (typeof window === 'undefined') return false;
  return window.screen.width < 600 && window.innerWidth >= 768;
}

export const DesktopSiteHintBanner: React.FC = () => {
  const { lang } = useTranslation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const checkMode = () => {
      if (window.sessionStorage.getItem(DISMISS_KEY) === '1') {
        setVisible(false);
        return;
      }
      setVisible(isPhoneInDesktopSiteMode());
    };

    checkMode();
    window.addEventListener('resize', checkMode);
    window.addEventListener('orientationchange', checkMode);
    return () => {
      window.removeEventListener('resize', checkMode);
      window.removeEventListener('orientationchange', checkMode);
    };
  }, []);

  if (!visible) return null;

  const handleDismiss = () => {
    try {
      window.sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
    setVisible(false);
  };

  return (
    <div
      role="status"
      className="bg-[#ebf4ee] border-b border-[#d6e7dc] px-4 py-2 print:hidden"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-[#163825] min-w-0">
          <Smartphone className="w-4 h-4 text-[#059669] shrink-0" />
          <p className="leading-snug truncate sm:whitespace-normal">
            {lang === 'hi' ? (
              <>
                <strong>टिप:</strong> Chrome में <strong>Desktop site</strong> चालू है। मोबाइल लेआउट के लिए ऊपर <strong>⋮ → Desktop site</strong> बंद करें।
              </>
            ) : (
              <>
                <strong>Tip:</strong> Chrome <strong>Desktop site</strong> is ON. Tap{' '}
                <strong>⋮ → uncheck &ldquo;Desktop site&rdquo;</strong> for native mobile layout.
              </>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          className="p-1 rounded-full text-[#5f6c64] hover:text-[#0f1713] hover:bg-white/70 transition-colors shrink-0"
          aria-label={lang === 'hi' ? 'सूचना बंद करें' : 'Dismiss tip'}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
