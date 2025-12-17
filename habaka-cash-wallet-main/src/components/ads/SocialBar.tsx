import { useEffect, useRef } from 'react';

export function SocialBar() {
  const scriptLoaded = useRef(false);

  useEffect(() => {
    if (scriptLoaded.current) return;

    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = 'https://pl28279028.effectivegatecpm.com/a5/0f/f2/a50ff2745aa6d3839d3caf0544fde8ad.js';
    document.body.appendChild(script);
    scriptLoaded.current = true;

    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, []);

  return null; // Social bar is injected by the script
}
