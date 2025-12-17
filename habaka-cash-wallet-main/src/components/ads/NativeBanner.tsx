import { useEffect, useRef } from 'react';

export function NativeBanner() {
  const containerRef = useRef<HTMLDivElement>(null);
  const scriptLoaded = useRef(false);

  useEffect(() => {
    if (scriptLoaded.current || !containerRef.current) return;

    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('data-cfasync', 'false');
    script.src = 'https://pl28279048.effectivegatecpm.com/41c83824758bfda265dcb584002b8fa1/invoke.js';
    
    containerRef.current.appendChild(script);
    scriptLoaded.current = true;

    return () => {
      if (containerRef.current && script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, []);

  return (
    <div className="w-full my-4">
      <div 
        ref={containerRef}
        className="bg-card rounded-xl border border-border p-3 overflow-hidden"
        style={{ aspectRatio: '4/1', minHeight: '80px' }}
      >
        <div id="container-41c83824758bfda265dcb584002b8fa1"></div>
      </div>
    </div>
  );
}
