import { useState, type FormEvent } from 'react';
import { Play, Plus, Trash2 } from 'lucide-react';
import { MAX_PHRASES, type PhraseItem } from '../types/counter';
import { formatFaNumber, parsePositiveInteger } from '../utils/format';
import { createPhraseId } from '../utils/storage';
import { GirihCorner, RubElHizbIcon } from './IslamicMotifs';

interface DraftPhrase {
  id: string;
  phrase: string;
  countInput: string;
  phraseError: string | null;
  countError: string | null;
}

interface SetupViewProps {
  initialItems: PhraseItem[];
  onStart: (items: Array<{ id: string; phrase: string; total: number }>) => void;
}

export function SetupView({ initialItems, onStart }: SetupViewProps) {
  const [drafts, setDrafts] = useState<DraftPhrase[]>(() => {
    const source = initialItems.slice(0, MAX_PHRASES);
    if (source.length === 0) {
      return [
        {
          id: createPhraseId(),
          phrase: '',
          countInput: '33',
          phraseError: null,
          countError: null,
        },
      ];
    }
    return source.map((item) => ({
      id: item.id,
      phrase: item.phrase,
      countInput: String(item.total),
      phraseError: null,
      countError: null,
    }));
  });

  const canAddMore = drafts.length < MAX_PHRASES;

  const handleAddPhrase = () => {
    if (!canAddMore) return;
    setDrafts((prev) => [
      ...prev,
      {
        id: createPhraseId(),
        phrase: '',
        countInput: '33',
        phraseError: null,
        countError: null,
      },
    ]);
  };

  const handleRemovePhrase = (id: string) => {
    if (drafts.length <= 1) return;
    setDrafts((prev) => prev.filter((item) => item.id !== id));
  };

  const handlePhraseChange = (id: string, value: string) => {
    setDrafts((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, phrase: value, phraseError: null } : item,
      ),
    );
  };

  const handleCountChange = (id: string, value: string) => {
    setDrafts((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, countInput: value, countError: null } : item,
      ),
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    let hasError = false;
    const validatedItems: Array<{ id: string; phrase: string; total: number }> = [];

    const nextDrafts = drafts.map((draft) => {
      const trimmedPhrase = draft.phrase.trim();
      const parsedCount = parsePositiveInteger(draft.countInput);

      let phraseError: string | null = null;
      let countError: string | null = null;

      if (!trimmedPhrase) {
        phraseError = 'لطفاً متن عبارت را وارد کنید.';
        hasError = true;
      }

      if (parsedCount.error || parsedCount.value === null) {
        countError = parsedCount.error ?? 'تعداد تکرار نامعتبر است.';
        hasError = true;
      }

      if (!phraseError && !countError && parsedCount.value !== null) {
        validatedItems.push({
          id: draft.id,
          phrase: trimmedPhrase,
          total: parsedCount.value,
        });
      }

      return { ...draft, phraseError, countError };
    });

    setDrafts(nextDrafts);

    if (hasError || validatedItems.length === 0) return;

    onStart(validatedItems);
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-between gap-5 py-2">
      <form onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col justify-between gap-5">
        <div className="relative overflow-hidden rounded-3xl border border-stone-300/70 bg-[#FFFEFB] shadow-xs dark:border-slate-800 dark:bg-[#121B1F]">
          <GirihCorner className="pointer-events-none absolute right-2.5 top-2.5 h-5 w-5 rotate-90 text-amber-700/45 dark:text-amber-400/35" />
          <GirihCorner className="pointer-events-none absolute left-2.5 top-2.5 h-5 w-5 text-amber-700/45 dark:text-amber-400/35" />

          {/* Form Header */}
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-stone-200/80 px-5 py-5 sm:px-8 dark:border-slate-800">
            <div className="space-y-1">
              <h1 className="text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl dark:text-zinc-100">
                تنظیم عبارت‌ها و شمارنده‌ها
              </h1>
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                حداکثر تا ۵ ذکر یا عبارت اضافه کنید؛ هر عبارت شمارنده مستقل خود را خواهد داشت.
              </p>
            </div>
            <span className="tabular-nums-fa text-xs font-medium text-amber-800 dark:text-amber-300/90">
              {formatFaNumber(drafts.length)} از {formatFaNumber(MAX_PHRASES)} عبارت
            </span>
          </div>

          {/* Phrase List separated by clean hairline dividers */}
          <div className="divide-y divide-stone-200/80 dark:divide-slate-800">
            {drafts.map((draft, index) => {
              const parsedPreview = parsePositiveInteger(draft.countInput);
              return (
                <div key={draft.id} className="space-y-4 px-5 py-5 sm:px-8">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <RubElHizbIcon className="h-4 w-4 text-teal-800 dark:text-amber-400/85" />
                      <span className="tabular-nums-fa text-sm font-bold text-zinc-800 dark:text-zinc-200">
                        عبارت {formatFaNumber(index + 1)}
                      </span>
                    </div>
                    {drafts.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemovePhrase(draft.id)}
                        aria-label={`حذف عبارت ${formatFaNumber(index + 1)}`}
                        className="tap-target flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-medium text-zinc-500 transition-colors hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-rose-600 dark:text-zinc-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        <span>حذف</span>
                      </button>
                    )}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-12 sm:items-start">
                    <div className="space-y-1.5 sm:col-span-8">
                      <label
                        htmlFor={`phrase-input-${draft.id}`}
                        className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400"
                      >
                        متن عبارت یا ذکر
                      </label>
                      <textarea
                        id={`phrase-input-${draft.id}`}
                        rows={2}
                        value={draft.phrase}
                        onChange={(e) => handlePhraseChange(draft.id, e.target.value)}
                        placeholder="مثلاً: سبحان الله، الحمدلله، اللهم صل علی محمد و آل محمد..."
                        className="font-phrase w-full resize-none rounded-2xl border border-stone-200 bg-[#F9F7F2] px-4 py-3 text-lg leading-relaxed text-zinc-900 placeholder:font-sans placeholder:text-sm placeholder:text-zinc-400 focus:border-teal-700 focus:bg-white focus:outline-none dark:border-slate-700/80 dark:bg-[#0D1418] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-teal-500 dark:focus:bg-[#10191D]"
                      />
                      {draft.phraseError && (
                        <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                          {draft.phraseError}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5 sm:col-span-4">
                      <div className="flex items-baseline justify-between gap-2">
                        <label
                          htmlFor={`count-input-${draft.id}`}
                          className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400"
                        >
                          تعداد تکرار
                        </label>
                        {parsedPreview.value !== null && (
                          <span className="tabular-nums-fa text-[11px] text-zinc-500 dark:text-zinc-400">
                            {formatFaNumber(parsedPreview.value)} بار
                          </span>
                        )}
                      </div>
                      <input
                        id={`count-input-${draft.id}`}
                        type="text"
                        inputMode="numeric"
                        dir="ltr"
                        value={draft.countInput}
                        onChange={(e) => handleCountChange(draft.id, e.target.value)}
                        placeholder="33"
                        className="tabular-nums-fa min-h-[52px] w-full rounded-2xl border border-stone-200 bg-[#F9F7F2] px-4 py-2.5 text-left text-lg font-bold text-zinc-900 placeholder:text-zinc-400 focus:border-teal-700 focus:bg-white focus:outline-none dark:border-slate-700/80 dark:bg-[#0D1418] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-teal-500 dark:focus:bg-[#10191D]"
                      />
                      {draft.countError && (
                        <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                          {draft.countError}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add Phrase Footer */}
          <div className="border-t border-stone-200/80 px-5 py-4 sm:px-8 dark:border-slate-800">
            {canAddMore ? (
              <button
                type="button"
                onClick={handleAddPhrase}
                className="tap-target flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-stone-300 bg-[#F9F7F2] px-4 py-2.5 text-sm font-semibold text-teal-800 transition-colors hover:border-teal-700 hover:bg-teal-50/60 focus-visible:outline-2 focus-visible:outline-teal-700 dark:border-slate-700 dark:bg-[#0D1418] dark:text-teal-400 dark:hover:border-teal-500 dark:hover:bg-teal-950/30"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>
                  افزودن عبارت جدید ({formatFaNumber(drafts.length)} از {formatFaNumber(MAX_PHRASES)})
                </span>
              </button>
            ) : (
              <p className="text-center text-xs font-medium text-zinc-500 dark:text-zinc-400">
                به حداکثر تعداد مجاز ({formatFaNumber(MAX_PHRASES)} عبارت) رسیده‌اید.
              </p>
            )}
          </div>
        </div>

        <div className="pt-1">
          <button
            type="submit"
            className="tap-target flex min-h-[60px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[#0E6B66] px-6 py-4 text-base font-bold text-white shadow-sm transition-transform duration-150 hover:bg-[#0B5955] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            <Play className="h-5 w-5 fill-current" aria-hidden="true" />
            <span>شروع شمارش</span>
          </button>
        </div>
      </form>
    </div>
  );
}
