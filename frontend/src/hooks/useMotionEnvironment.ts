import { useEffect, useState } from 'react';

const query = '(min-width: 1024px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)';

export function useMotionEnvironment() {
  const [canAnimateScroll, setCanAnimateScroll] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches,
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia(query);
    const syncPreference = () => setCanAnimateScroll(mediaQuery.matches);
    mediaQuery.addEventListener('change', syncPreference);
    syncPreference();
    return () => mediaQuery.removeEventListener('change', syncPreference);
  }, []);

  return { canAnimateScroll };
}
