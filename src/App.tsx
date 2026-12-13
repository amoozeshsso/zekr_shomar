import { useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Sun, Vibrate, VolumeX } from 'lucide-react';
import { CounterView } from './components/CounterView';
import {
  CrescentStarIcon,
  IslamicPatternBackground,
  RubElHizbIcon,
} from './components/IslamicMotifs';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SetupView } from './components/SetupView';
import { VibrationNotice } from './components/VibrationNotice';
import {
  MAX_PHRASES,
  type MultiCounterSession,
  type PhraseItem,
  type PhraseStatus,
  type ThemeMode,
  type VibrationAvailability,
} from './types/counter';
import {
  hasLocalSessionSnapshot,
  loadSession,
  loadTheme,
  requestPersistentStorage,
  restoreSessionFromIndexedDB,
  saveSession,
  saveTheme,
  loadVibrationEnabled,
  saveVibrationEnabled,
} from './utils/storage';
import {
  detectVibrationSupport,
  triggerCompleteVibration,
  triggerTapVibration,
} from './utils/vibration';

const TAP_GUARD_MS = 35;

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [session, setSession] = useState<MultiCounterSession>(() => loadSession());
  const [vibrationAvailability, setVibrationAvailability] = useState<VibrationAvailability>(() =>
    detectVibrationSupport(),
  );
  const [noticeDismissed, setNoticeDismissed] = useState(false);
  const [vibrationEnabled, setVibrationEnabled] = useState<boolean>(() => loadVibrationEnabled());

  const sessionRef = useRef<MultiCounterSession>(session);
  const lastTapTimeRef = useRef<number>(0);

  useEffect(() => {
    void requestPersistentStorage();

    if (!hasLocalSessionSnapshot()) {
      let cancelled = false;
      void restoreSessionFromIndexedDB().then((restored) => {
        if (!cancelled && restored) {
          sessionRef.current = restored;
          setSession(restored);
        }
      });
      return () => {
        cancelled = true;
      };
    }
  }, []);

  useEffect(() => {
    sessionRef.current = session;
    saveSession(session);
  }, [session]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleToggleVibration = () => {
    setVibrationEnabled((previous) => {
      const next = !previous;
      saveVibrationEnabled(next);
      return next;
    });
  };

  const handleStart = (draftItems: Array<{ id: string; phrase: string; total: number }>) => {
    const previousItems = sessionRef.current.items;
    const items: PhraseItem[] = draftItems.slice(0, MAX_PHRASES).map((draft) => {
      const previous = previousItems.find((item) => item.id === draft.id);
      // Keep progress for unchanged phrases; only a newly added or edited phrase starts fresh.
      if (previous && previous.total === draft.total && previous.phrase === draft.phrase) {
        return previous;
      }
      return {
        id: draft.id,
        phrase: draft.phrase,
        total: draft.total,
        remaining: draft.total,
        completed: 0,
        status: 'running' as const,
      };
    });

    if (items.length === 0) return;

    const next: MultiCounterSession = {
      mode: 'counting',
      items,
      activeId: items[0].id,
    };
    sessionRef.current = next;
    setSession(next);
  };

  const handleSelectPhrase = (id: string) => {
    const current = sessionRef.current;
    if (!current.items.some((item) => item.id === id)) return;
    const next: MultiCounterSession = {
      ...current,
      activeId: id,
    };
    sessionRef.current = next;
    setSession(next);
  };

  const handleMainTap = () => {
    const now = performance.now();
    if (now - lastTapTimeRef.current < TAP_GUARD_MS) {
      return;
    }

    const current = sessionRef.current;
    if (current.mode !== 'counting') return;

    const activeIndex = current.items.findIndex((item) => item.id === current.activeId);
    const activeItem = activeIndex >= 0 ? current.items[activeIndex] : current.items[0];
    if (!activeItem || activeItem.status !== 'running' || activeItem.remaining <= 0) {
      return;
    }

    lastTapTimeRef.current = now;

    const nextRemaining = activeItem.remaining - 1;
    const nextCompleted = activeItem.completed + 1;
    const isNowComplete = nextRemaining === 0;

    // Call native haptics directly from the user's tap event.
    if (vibrationEnabled) {
      if (isNowComplete) {
        void triggerCompleteVibration();
      } else {
        void triggerTapVibration();
      }
    }

    const updatedItem: PhraseItem = {
      ...activeItem,
      remaining: nextRemaining,
      completed: nextCompleted,
      status: isNowComplete ? 'completed' : 'running',
    };

    const nextItems = current.items.map((item) =>
      item.id === activeItem.id ? updatedItem : item,
    );

    const next: MultiCounterSession = {
      ...current,
      items: nextItems,
    };

    sessionRef.current = next;
    setSession(next);
  };

  const handleTogglePause = () => {
    const current = sessionRef.current;
    if (current.mode !== 'counting') return;

    const activeItem = current.items.find((item) => item.id === current.activeId);
    if (!activeItem || (activeItem.status !== 'running' && activeItem.status !== 'paused')) {
      return;
    }

    const nextStatus: PhraseStatus = activeItem.status === 'running' ? 'paused' : 'running';
    const nextItems = current.items.map((item) =>
      item.id === activeItem.id ? { ...item, status: nextStatus } : item,
    );

    const next: MultiCounterSession = {
      ...current,
      items: nextItems,
    };
    sessionRef.current = next;
    setSession(next);
  };

  const handleRestartActive = () => {
    const current = sessionRef.current;
    if (current.mode !== 'counting') return;

    const nextItems = current.items.map((item) =>
      item.id === current.activeId
        ? {
            ...item,
            remaining: item.total,
            completed: 0,
            status: 'running' as const,
          }
        : item,
    );

    const next: MultiCounterSession = {
      ...current,
      items: nextItems,
    };
    sessionRef.current = next;
    setSession(next);
  };

  const handleRestartAll = () => {
    const current = sessionRef.current;
    if (current.mode !== 'counting') return;

    const nextItems = current.items.map((item) => ({
      ...item,
      remaining: item.total,
      completed: 0,
      status: 'running' as const,
    }));

    const next: MultiCounterSession = {
      ...current,
      items: nextItems,
      activeId: current.activeId,
    };
    sessionRef.current = next;
    setSession(next);
  };

  const handleEditSetup = () => {
    const current = sessionRef.current;
    // Editing is always available; progress is preserved when returning to counting.
    const next: MultiCounterSession = {
      mode: 'setup',
      items: current.items,
      activeId: current.activeId,
    };
    sessionRef.current = next;
    setSession(next);
  };

  const activeItem =
    session.items.find((item) => item.id === session.activeId) ?? session.items[0];

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-dvh flex-col bg-[#F7F5F0] text-zinc-900 transition-colors duration-200 dark:bg-[#0B1114] dark:text-zinc-100">
        <IslamicPatternBackground />

        <header className="relative z-10 mx-auto flex h-auto min-h-14 w-full max-w-3xl shrink-0 items-center justify-between bg-[#F7F5F0]/95 px-4 pb-1 pt-[max(env(safe-area-inset-top),24px)] backdrop-blur-sm dark:bg-[#0B1114]/95 sm:px-6">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <RubElHizbIcon className="h-6 w-6 shrink-0 text-teal-800 dark:text-amber-400/90" />
            <span className="font-phrase text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              ذکر شمار
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />

            <button
              type="button"
              onClick={handleToggleVibration}
              aria-label={vibrationEnabled ? 'غیرفعال کردن لرزش' : 'فعال کردن لرزش'}
              aria-pressed={vibrationEnabled}
              title={vibrationEnabled ? 'لرزش فعال است' : 'لرزش غیرفعال است'}
              className="tap-target flex h-11 min-w-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-stone-300/70 bg-[#FFFEFB] px-2.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-stone-100/80 focus-visible:outline-2 focus-visible:outline-teal-700 dark:border-slate-800 dark:bg-[#121B1F] dark:text-zinc-200 dark:hover:bg-slate-800/70"
            >
              {vibrationEnabled ? <Vibrate className="h-4 w-4 text-teal-800 dark:text-teal-400" aria-hidden="true" /> : <VolumeX className="h-4 w-4 text-zinc-500" aria-hidden="true" />}
              <span>{vibrationEnabled ? 'لرزش روشن' : 'لرزش خاموش'}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={theme === 'dark' ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک'}
              className="tap-target flex h-11 min-w-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-stone-300/70 bg-[#FFFEFB] px-3 text-xs font-medium text-zinc-700 transition-colors hover:bg-stone-100/80 focus-visible:outline-2 focus-visible:outline-teal-700 dark:border-slate-800 dark:bg-[#121B1F] dark:text-zinc-200 dark:hover:bg-slate-800/70"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
                  <span>حالت روشن</span>
                </>
              ) : (
                <>
                  <CrescentStarIcon className="h-4 w-4 text-teal-800" />
                  <span>حالت تاریک</span>
                </>
              )}
            </button>
          </div>
        </header>

        <main className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col gap-3 px-4 pb-5 pt-1 sm:px-6 sm:pb-8">
          <OfflineIndicator />

          <VibrationNotice
            visible={vibrationAvailability === 'unsupported' && !noticeDismissed}
            onDismiss={() => setNoticeDismissed(true)}
          />

          {session.mode === 'setup' || !activeItem ? (
            <SetupView initialItems={session.items} onStart={handleStart} />
          ) : (
            <CounterView
              items={session.items}
              activeItem={activeItem}
              onSelectPhrase={handleSelectPhrase}
              onTap={handleMainTap}
              onTogglePause={handleTogglePause}
              onRestartActive={handleRestartActive}
              onEditSetup={handleEditSetup}
            />
          )}
        </main>
      </div>
    </MotionConfig>
  );
}
