import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center gap-2 rounded-2xl border border-stone-300/70 bg-[#FFFEFB] px-4 py-2.5 text-xs font-medium text-zinc-700 dark:border-slate-800 dark:bg-[#121B1F] dark:text-zinc-300"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-teal-800 dark:text-teal-400" aria-hidden="true" />
      <span>حالت آفلاین فعال است؛ تمام شمارش‌ها به‌صورت امن در حافظه دستگاه ذخیره می‌شوند.</span>
    </div>
  );
}
