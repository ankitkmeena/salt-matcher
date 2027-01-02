import { useState, useEffect } from 'react';

export type ViewMode = 'mobile' | 'desktop';

const VIEW_MODE_KEY = 'saltmatch_view_mode';
const VIEW_MODE_EVENT = 'saltmatch:viewmodechange';

const VIEWPORT_CONTENT: Record<ViewMode, string> = {
  mobile: 'width=device-width, initial-scale=1.0, viewport-fit=cover',
  desktop: 'width=1280',
};

export function getSavedViewMode(): ViewMode {
  if (typeof window === 'undefined') return 'mobile';
  const saved = window.localStorage.getItem(VIEW_MODE_KEY);
  return saved === 'desktop' ? 'desktop' : 'mobile';
}

export function applyViewportMode(mode: ViewMode): void {
  if (typeof document === 'undefined') return;
  let meta = document.querySelector('meta[name="viewport"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute('name', 'viewport');
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', VIEWPORT_CONTENT[mode]);
  document.documentElement.dataset.viewMode = mode;
}

export function saveViewMode(mode: ViewMode): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(VIEW_MODE_KEY, mode);
  applyViewportMode(mode);
  window.dispatchEvent(new Event(VIEW_MODE_EVENT));
}

/**
 * React hook to switch between Mobile (device-width) and Desktop (1280px) viewport modes.
 */
export function useViewMode() {
  const [viewMode, setViewModeState] = useState<ViewMode>(getSavedViewMode);

  useEffect(() => {
    applyViewportMode(getSavedViewMode());
    const handleSync = () => setViewModeState(getSavedViewMode());
    window.addEventListener(VIEW_MODE_EVENT, handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener(VIEW_MODE_EVENT, handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const setViewMode = (mode: ViewMode) => {
    saveViewMode(mode);
    setViewModeState(mode);
  };

  const toggleViewMode = () => {
    setViewMode(viewMode === 'desktop' ? 'mobile' : 'desktop');
  };

  return { viewMode, setViewMode, toggleViewMode };
}
