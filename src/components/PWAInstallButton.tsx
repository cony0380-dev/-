import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
}

export function PWAInstallButton() {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (!promptEvent) return null;
  return (
    <button
      type="button"
      onClick={() => {
        void promptEvent.prompt();
        setPromptEvent(null);
      }}
      className="w-full min-h-[44px] px-3 rounded-xl bg-[#0F5C5C]/8 border border-[#0F5C5C]/20 text-[#0F5C5C] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#0F5C5C]/12 transition-colors"
    >
      <Download className="w-4 h-4" aria-hidden="true" />
      加到主畫面（離線也能開百寶箱與 SOS）
    </button>
  );
}
