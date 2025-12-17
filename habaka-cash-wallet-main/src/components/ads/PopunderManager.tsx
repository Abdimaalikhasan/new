import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

const POPUNDER_COOLDOWN = 90000; // 90 seconds

export function PopunderManager() {
  const location = useLocation();
  const lastPopunderTime = useRef<number>(0);
  const scriptLoaded = useRef(false);
  const previousPath = useRef<string>(location.pathname);

  useEffect(() => {
    // Only trigger on navigation between dashboard, exchange, and settings
    const allowedPaths = ['/dashboard', '/exchange', '/settings'];
    const isAllowedPath = allowedPaths.includes(location.pathname);
    const wasAllowedPath = allowedPaths.includes(previousPath.current);
    const isNavigation = previousPath.current !== location.pathname;

    previousPath.current = location.pathname;

    // Don't trigger on signup, login, or withdraw pages
    if (!isAllowedPath || !wasAllowedPath || !isNavigation) return;

    // Check cooldown
    const now = Date.now();
    if (now - lastPopunderTime.current < POPUNDER_COOLDOWN) return;

    // Load popunder script
    if (!scriptLoaded.current) {
      const script = document.createElement('script');
      script.type = 'text/javascript';
      script.src = 'https://pl28278999.effectivegatecpm.com/74/ce/ca/74cecab095ff8aa33d1fc867e062b75d.js';
      document.body.appendChild(script);
      scriptLoaded.current = true;
      lastPopunderTime.current = now;
    }
  }, [location.pathname]);

  return null;
}
