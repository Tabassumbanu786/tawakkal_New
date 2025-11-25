import { useState, useEffect } from 'react';

type ViewMode = 'grid' | 'list';

export const useViewMode = (storageKey: string = 'product-view-mode', defaultMode: ViewMode = 'grid'): [ViewMode, (mode: ViewMode) => void] => {
  const [viewMode, setViewModeState] = useState<ViewMode>(() => {
    const stored = localStorage.getItem(storageKey);
    return (stored === 'list' || stored === 'grid') ? stored : defaultMode;
  });

  const setViewMode = (mode: ViewMode) => {
    setViewModeState(mode);
    localStorage.setItem(storageKey, mode);
  };

  return [viewMode, setViewMode];
};
