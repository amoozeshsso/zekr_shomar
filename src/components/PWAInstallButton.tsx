import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="tap-target flex h-11 min-w-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#0E6B66] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#0B5955] focus-visible:outline-2 focus-visible:outline-teal-700 dark:bg-teal-600 dark:hover:bg-teal-500"
      >
        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>نصب برنامه</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="tap-target flex h-11 min-w-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-stone-300/70 bg-[#FFFEFB] px-3 text-xs font-semibold text-teal-800 transition-colors hover:bg-stone-100/80 focus-visible:outline-2 focus-visible:outline-teal-700 dark:border-slate-800 dark:bg-[#121B1F] dark:text-teal-400 dark:hover:bg-slate-800/70"
        >
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>نصب در آیفون</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          >
            <div className="w-full max-w-sm rounded-3xl border border-stone-300/70 bg-[#FFFEFB] p-6 shadow-xl dark:border-slate-800 dark:bg-[#121B1F]">
              <div className="flex items-center justify-between gap-2">
                <h2 id="ios-install-title" className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                  نصب روی صفحه اصلی آیفون
                </h2>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="بستن راهنما"
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-zinc-500 hover:bg-stone-100 dark:text-zinc-400 dark:hover:bg-slate-800"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                <li className="flex items-center gap-2">
                  <span>۱. در نوار پایین سافاری دکمه</span>
                  <Share className="inline h-4 w-4 shrink-0 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                  <strong>Share</strong>
                  <span>را بزنید.</span>
                </li>
                <li>
                  ۲. گزینه <strong>Add to Home Screen</strong> را انتخاب کنید تا برنامه به‌صورت مستقل و آفلاین روی گوشی بماند.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="tap-target mt-5 min-h-[48px] w-full rounded-2xl bg-[#0E6B66] py-2.5 text-sm font-bold text-white hover:bg-[#0B5955] dark:bg-teal-600 dark:hover:bg-teal-500"
              >
                متوجه شدم
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
