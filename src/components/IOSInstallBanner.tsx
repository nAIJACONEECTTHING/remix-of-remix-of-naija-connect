import { useEffect, useState } from "react";
import { Share, PlusSquare, X } from "lucide-react";

const KEY = "ignite-ios-install-dismissed";

export function IOSInstallBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent;
    const isIOS = /iPad|iPhone|iPod/.test(ua) || (ua.includes("Mac") && "ontouchend" in document);
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as any).standalone === true;
    const inFrame = window.self !== window.top;
    if (isIOS && !standalone && !inFrame && !localStorage.getItem(KEY)) {
      const t = setTimeout(() => setShow(true), 4000);
      return () => clearTimeout(t);
    }
  }, []);

  if (!show) return null;
  const dismiss = () => { localStorage.setItem(KEY, "1"); setShow(false); };

  return (
    <div className="fixed left-3 right-3 z-[300] rounded-3xl bg-card/95 backdrop-blur-2xl border border-border p-4 shadow-2xl"
      style={{ bottom: "calc(env(safe-area-inset-bottom) + 76px)" }}>
      <button onClick={dismiss} aria-label="Dismiss" className="absolute top-3 right-3"><X className="h-4 w-4 text-muted-foreground" /></button>
      <div className="flex items-center gap-3 mb-3">
        <img src="/icons/icon-192x192.png" alt="" className="w-11 h-11 rounded-2xl" />
        <div>
          <p className="font-bold text-foreground text-[15px]">Install Intimate</p>
          <p className="text-muted-foreground text-[12px]">Full-screen, faster, feels like an app</p>
        </div>
      </div>
      <ol className="space-y-2 text-[13px] text-foreground">
        <li className="flex items-center gap-2"><span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-[11px] font-bold flex items-center justify-center">1</span>Tap <Share className="h-4 w-4 text-primary" strokeWidth={1.8} /> Share in Safari</li>
        <li className="flex items-center gap-2"><span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-[11px] font-bold flex items-center justify-center">2</span>Choose <PlusSquare className="h-4 w-4 text-primary" strokeWidth={1.8} /> Add to Home Screen</li>
      </ol>
    </div>
  );
}
