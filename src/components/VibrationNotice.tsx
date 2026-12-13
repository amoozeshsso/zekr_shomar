import { Info, X } from 'lucide-react';

interface VibrationNoticeProps {
  visible: boolean;
  onDismiss: () => void;
}

export function VibrationNotice({ visible, onDismiss }: VibrationNoticeProps) {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-start justify-between gap-3 rounded-2xl border border-amber-200/90 bg-amber-50/80 px-4 py-3 text-xs sm:text-sm text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200"
    >
      <div className="flex items-start gap-2.5 leading-relaxed">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" aria-hidden="true" />
        <p>
          مرورگر یا دستگاه فعلی شما از قابلیت لرزش (Vibration API) پشتیبانی نمی‌کند. شمارنده بدون
          لرزش به کار خود ادامه می‌دهد.
        </p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="بستن اعلان لرزش"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-amber-800 hover:bg-amber-200/60 focus-visible:outline-2 focus-visible:outline-amber-600 dark:text-amber-300 dark:hover:bg-amber-900/50"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
