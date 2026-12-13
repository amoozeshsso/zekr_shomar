import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Edit3,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { PhraseItem } from '../types/counter';
import { formatFaNumber } from '../utils/format';
import { GirihCorner, GirihCounterHalo, RubElHizbIcon } from './IslamicMotifs';

interface CounterViewProps {
  items: PhraseItem[];
  activeItem: PhraseItem;
  onSelectPhrase: (id: string) => void;
  onTap: () => void;
  onTogglePause: () => void;
  onRestartActive: () => void;
  onRestartAll: () => void;
  onEditSetup: () => void;
}

function getRemainingFontClass(remaining: number): string {
  const digits = String(remaining).length;
  if (digits <= 3) return 'text-[4rem] sm:text-[5.25rem] lg:text-[6rem]';
  if (digits <= 5) return 'text-[3.25rem] sm:text-[4.25rem] lg:text-[5rem]';
  if (digits <= 7) return 'text-[2.5rem] sm:text-[3.25rem] lg:text-[4rem]';
  return 'text-[2rem] sm:text-[2.75rem] lg:text-[3.25rem]';
}

function getPhraseFontClass(phrase: string): string {
  const len = phrase.length;
  if (len <= 45) return 'text-2xl sm:text-3xl lg:text-4xl';
  if (len <= 110) return 'text-xl sm:text-2xl lg:text-3xl';
  return 'text-lg sm:text-xl lg:text-2xl';
}

export function CounterView({
  items,
  activeItem,
  onSelectPhrase,
  onTap,
  onTogglePause,
  onRestartActive,
  onRestartAll,
  onEditSetup,
}: CounterViewProps) {
  const [pulseKey, setPulseKey] = useState(0);

  const isCompleted = activeItem.status === 'completed' || activeItem.remaining === 0;
  const isPaused = activeItem.status === 'paused';
  const isRunning = activeItem.status === 'running' && activeItem.remaining > 0;

  const completedPhrasesCount = items.filter(
    (item) => item.status === 'completed' || item.remaining === 0,
  ).length;
  const allCompleted = completedPhrasesCount === items.length;
  const activeIndex = items.findIndex((item) => item.id === activeItem.id);
  const nextIncompleteItem =
    items.find((item, idx) => idx > activeIndex && item.remaining > 0) ??
    items.find((item) => item.id !== activeItem.id && item.remaining > 0) ??
    null;

  const progressRatio = activeItem.total > 0 ? activeItem.completed / activeItem.total : 0;
  const ringRadius = 112;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeOffset = ringCircumference * (1 - Math.min(1, Math.max(0, progressRatio)));

  const handleMainButtonClick = () => {
    if (!isRunning) return;
    setPulseKey((k) => k + 1);
    onTap();
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-between gap-3 sm:gap-5">
      {/* Top: Multi-Phrase Switcher (when > 1 phrase) + Active Phrase Display */}
      <div className="space-y-2.5">
        {items.length > 1 && (
          <nav aria-label="انتخاب عبارت" className="w-full overflow-x-auto pb-0.5">
            <div
              role="tablist"
              aria-label="فهرست عبارت‌ها"
              className="flex items-center gap-1.5 rounded-2xl border border-stone-300/70 bg-stone-200/60 p-1 dark:border-slate-800 dark:bg-[#10181C]"
            >
              {items.map((item, idx) => {
                const isActive = item.id === activeItem.id;
                const itemDone = item.status === 'completed' || item.remaining === 0;

                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onSelectPhrase(item.id)}
                    className={`tap-target flex min-h-[44px] min-w-[96px] flex-1 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-teal-700 sm:text-sm ${
                      isActive
                        ? 'bg-[#FFFEFB] text-zinc-900 shadow-xs dark:bg-[#172329] dark:text-zinc-100'
                        : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                    }`}
                  >
                    <span className="max-w-[96px] truncate sm:max-w-[120px]">
                      {item.phrase.trim() || `عبارت ${formatFaNumber(idx + 1)}`}
                    </span>
                    {itemDone ? (
                      <Check
                        className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <span
                        className={`tabular-nums-fa shrink-0 text-[11px] font-bold ${
                          isActive
                            ? 'text-teal-800 dark:text-amber-400'
                            : 'text-zinc-500 dark:text-zinc-500'
                        }`}
                      >
                        {formatFaNumber(item.remaining)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </nav>
        )}

        <section
          aria-label="عبارت در حال تکرار"
          className="relative w-full overflow-hidden rounded-3xl border border-stone-300/70 bg-[#FFFEFB] px-6 py-4 text-center shadow-xs sm:px-10 sm:py-5 dark:border-slate-800 dark:bg-[#121B1F]"
        >
          <GirihCorner className="pointer-events-none absolute right-2.5 top-2.5 h-5 w-5 rotate-90 text-amber-700/50 dark:text-amber-400/40" />
          <GirihCorner className="pointer-events-none absolute left-2.5 top-2.5 h-5 w-5 text-amber-700/50 dark:text-amber-400/40" />
          <GirihCorner className="pointer-events-none absolute bottom-2.5 right-2.5 h-5 w-5 rotate-180 text-amber-700/50 dark:text-amber-400/40" />
          <GirihCorner className="pointer-events-none absolute bottom-2.5 left-2.5 h-5 w-5 -rotate-90 text-amber-700/50 dark:text-amber-400/40" />

          <div className="max-h-[17vh] overflow-y-auto px-2">
            <p
              className={`font-phrase font-bold leading-relaxed break-words text-zinc-900 dark:text-zinc-100 ${getPhraseFontClass(
                activeItem.phrase,
              )}`}
              style={{ textWrap: 'balance' }}
            >
              {activeItem.phrase}
            </p>
          </div>
        </section>
      </div>

      {/* Center: Dedicated Remaining Counter & Islamic Geometric Ring */}
      <section
        aria-label="وضعیت شمارنده"
        className="flex flex-1 flex-col items-center justify-center py-1"
      >
        <div className="relative flex items-center justify-center">
          <GirihCounterHalo className="pointer-events-none absolute h-52 w-52 text-amber-700/30 sm:h-72 sm:w-72 lg:h-80 lg:w-80 dark:text-amber-400/25" />

          <svg
            className="relative h-44 w-44 -rotate-90 sm:h-60 sm:w-60 lg:h-68 lg:w-68"
            viewBox="0 0 248 248"
            aria-hidden="true"
          >
            <circle
              cx="124"
              cy="124"
              r={ringRadius}
              fill="none"
              strokeWidth="8"
              className="stroke-stone-200/90 dark:stroke-slate-800"
            />
            <circle
              cx="124"
              cy="124"
              r={ringRadius}
              fill="none"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={ringCircumference}
              strokeDashoffset={strokeOffset}
              className={`transition-[stroke-dashoffset] duration-150 ease-out ${
                isCompleted
                  ? 'stroke-emerald-600 dark:stroke-emerald-400'
                  : isPaused
                    ? 'stroke-zinc-400 dark:stroke-zinc-500'
                    : 'stroke-[#0E6B66] dark:stroke-teal-400'
              }`}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
            <motion.span
              key={`${activeItem.id}-${activeItem.remaining}`}
              initial={{ opacity: 0.45, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
              className={`tabular-nums-fa font-extrabold leading-none tracking-tight ${
                isCompleted
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : isPaused
                    ? 'text-zinc-500 dark:text-zinc-400'
                    : 'text-zinc-900 dark:text-zinc-50'
              } ${getRemainingFontClass(activeItem.remaining)}`}
            >
              {formatFaNumber(activeItem.remaining)}
            </motion.span>
            <span className="mt-2 text-xs font-medium text-zinc-500 sm:text-sm dark:text-zinc-400">
              باقی‌مانده
            </span>
          </div>
        </div>

        {/* Simultaneous unboxed count metrics with subtle Rub el Hizb separators */}
        <div className="tabular-nums-fa mt-3 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-sm text-zinc-600 sm:text-base dark:text-zinc-300">
          <span>
            انجام‌شده:{' '}
            <strong className="font-bold text-zinc-900 dark:text-zinc-100">
              {formatFaNumber(activeItem.completed)}
            </strong>
          </span>
          <RubElHizbIcon className="h-3 w-3 text-amber-700/65 dark:text-amber-400/65" />
          <span>
            باقی‌مانده:{' '}
            <strong className="font-bold text-zinc-900 dark:text-zinc-100">
              {formatFaNumber(activeItem.remaining)}
            </strong>
          </span>
          <RubElHizbIcon className="h-3 w-3 text-amber-700/65 dark:text-amber-400/65" />
          <span>
            کل:{' '}
            <strong className="font-semibold text-zinc-700 dark:text-zinc-200">
              {formatFaNumber(activeItem.total)}
            </strong>
          </span>
        </div>

        {items.length > 1 && (
          <p className="tabular-nums-fa mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            عبارت {formatFaNumber(activeIndex + 1)} از {formatFaNumber(items.length)}
            <span aria-hidden="true"> · </span>
            {formatFaNumber(completedPhrasesCount)} عبارت تکمیل‌شده
          </p>
        )}

        {/* Completion Message */}
        {isCompleted && (
          <motion.div
            role="status"
            aria-live="assertive"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mt-3 flex flex-wrap items-center justify-center gap-2.5"
          >
            <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-900 sm:text-base dark:border-emerald-800/70 dark:bg-emerald-950/40 dark:text-emerald-200">
              <CheckCircle2
                className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
              <span>تعداد تکرارها به پایان رسید</span>
            </div>

            {nextIncompleteItem && (
              <button
                type="button"
                onClick={() => onSelectPhrase(nextIncompleteItem.id)}
                className="tap-target flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-[#0E6B66] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#0B5955] focus-visible:outline-2 focus-visible:outline-teal-700 sm:text-sm dark:bg-teal-600 dark:hover:bg-teal-500"
              >
                <span>عبارت بعدی</span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </motion.div>
        )}
      </section>

      {/* Bottom Zone: Secondary Controls clearly separated above Giant Tap Button */}
      <section aria-label="کنترل‌های شمارش" className="w-full space-y-2.5 pb-1">
        <div className="grid grid-cols-2 gap-2.5">
          {!allCompleted ? (
            <button
              type="button"
              onClick={onTogglePause}
              disabled={isCompleted}
              className={`tap-target flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-teal-700 ${
                isCompleted
                  ? 'cursor-not-allowed border-stone-200/70 bg-stone-100 text-zinc-400 dark:border-slate-800/70 dark:bg-slate-900/40 dark:text-zinc-600'
                  : 'border-stone-300/70 bg-[#FFFEFB] text-zinc-800 hover:bg-stone-100/80 active:scale-[0.985] dark:border-slate-800 dark:bg-[#121B1F] dark:text-zinc-200 dark:hover:bg-slate-800/70'
              }`}
            >
              {isPaused ? (
                <>
                  <Play className="h-4 w-4 fill-current text-teal-700 dark:text-teal-400" aria-hidden="true" />
                  <span>ادامه</span>
                </>
              ) : (
                <>
                  <Pause className="h-4 w-4 text-zinc-600 dark:text-zinc-300" aria-hidden="true" />
                  <span>توقف موقت</span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={onEditSetup}
              className="tap-target flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-stone-300/70 bg-[#FFFEFB] px-4 py-2.5 text-sm font-semibold text-zinc-800 transition-colors hover:bg-stone-100/80 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-teal-700 dark:border-slate-800 dark:bg-[#121B1F] dark:text-zinc-200 dark:hover:bg-slate-800/70"
            >
              <Edit3 className="h-4 w-4 text-teal-800 dark:text-amber-400" aria-hidden="true" />
              <span>{items.length > 1 ? 'ویرایش عبارت‌ها و تعداد' : 'تغییر عبارت و تعداد'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              const confirmed = window.confirm(
                allCompleted && items.length > 1
                  ? 'همه شمارنده‌ها از ابتدا شروع شوند؟'
                  : `شمارنده «${activeItem.phrase}» از ابتدا شروع شود؟`,
              );
              if (confirmed) onRestartActive();
            }}
            className="tap-target flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-stone-300/70 bg-[#FFFEFB] px-4 py-2.5 text-sm font-semibold text-zinc-800 transition-colors hover:bg-stone-100/80 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-teal-700 dark:border-slate-800 dark:bg-[#121B1F] dark:text-zinc-200 dark:hover:bg-slate-800/70"
          >
            <RotateCcw className="h-4 w-4 text-zinc-600 dark:text-zinc-300" aria-hidden="true" />
            <span>صفر کردن همین شمارنده</span>
          </button>
        </div>

        {/* Giant One-Thumb Main Tap Button */}
        <button
          type="button"
          onClick={handleMainButtonClick}
          disabled={!isRunning}
          aria-label={
            isCompleted
              ? 'تعداد تکرارها به پایان رسید'
              : isPaused
                ? 'شمارش متوقف است'
                : 'لمس برای کاهش یک واحد از شمارنده'
          }
          className={`tap-target relative flex min-h-[120px] w-full flex-col items-center justify-center overflow-hidden rounded-3xl px-6 py-5 text-center transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:min-h-[160px] ${
            isRunning
              ? 'cursor-pointer bg-[#0E6B66] text-white shadow-md shadow-teal-950/15 hover:bg-[#0B5955] active:scale-[0.985] active:bg-[#094A46] dark:bg-teal-600 dark:hover:bg-teal-500 dark:active:bg-teal-700'
              : 'cursor-not-allowed border border-stone-300/70 bg-stone-200/70 text-zinc-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-zinc-500'
          }`}
        >
          {pulseKey > 0 && isRunning && (
            <motion.span
              key={pulseKey}
              initial={{ opacity: 0.35, scale: 0.85 }}
              animate={{ opacity: 0, scale: 1.25 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-3xl bg-white/25"
            />
          )}

          <div className="relative flex items-center gap-2.5">
            <RubElHizbIcon
              className={`h-6 w-6 ${
                isRunning ? 'text-amber-200/90' : 'text-zinc-400 dark:text-zinc-600'
              }`}
            />
            <span className="text-xl font-bold sm:text-2xl">
              {isCompleted
                ? 'پایان شمارش'
                : isPaused
                  ? 'شمارش متوقف شده است'
                  : 'لمس کنید'}
            </span>
          </div>
          <span
            className={`relative mt-1.5 text-xs sm:text-sm ${
              isRunning ? 'text-teal-100' : 'text-zinc-500 dark:text-zinc-500'
            }`}
          >
            {isCompleted
              ? allCompleted && items.length > 1
                ? 'برای تکرار دوباره دکمه «شروع مجدد همه» را بزنید'
                : 'برای تکرار دوباره دکمه «شروع مجدد» را بزنید'
              : isPaused
                ? 'برای شمارش دکمه «ادامه» را لمس کنید'
                : 'با هر لمس یک واحد کم می‌شود'}
          </span>
        </button>
      </section>
    </div>
  );
}
