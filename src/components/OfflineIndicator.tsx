import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export function OfflineIndicator() {
  const [offline, setOffline] = useState(
    () => (typeof navigator !== 'undefined' ? !navigator.onLine : false)
  );

  useEffect(() => {
    const onOnline = () => setOffline(false);
    const onOffline = () => setOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (!offline) return null;
  return (
    <div
      role="status"
      className="shrink-0 bg-[#92400E] text-white px-3 py-1.5 text-[11px] font-semibold flex items-center justify-center gap-1.5"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      離線模式：仍可瀏覽所有生存卡、校園地圖、百寶箱與 SOS 面板
    </div>
  );
}
