const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function normalizeDigits(input: string): string {
  let result = input.trim();
  for (let i = 0; i < 10; i++) {
    result = result.replaceAll(PERSIAN_DIGITS[i], String(i));
    result = result.replaceAll(ARABIC_DIGITS[i], String(i));
  }
  return result.replaceAll(',', '').replaceAll('٬', '').replace(/\s+/g, '');
}

export function parsePositiveInteger(input: string): {
  value: number | null;
  error: string | null;
} {
  const normalized = normalizeDigits(input);
  if (!normalized) {
    return { value: null, error: 'لطفاً تعداد کل تکرارها را وارد کنید.' };
  }
  if (!/^\d+$/.test(normalized)) {
    return { value: null, error: 'فقط اعداد صحیح و مثبت مجاز هستند.' };
  }
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || !Number.isSafeInteger(parsed)) {
    return { value: null, error: 'عدد واردشده خارج از محدوده محاسبه دقیق است.' };
  }
  if (parsed < 1) {
    return { value: null, error: 'تعداد تکرارها باید حداقل ۱ باشد.' };
  }
  return { value: parsed, error: null };
}

const faFormatter = new Intl.NumberFormat('fa-IR');

export function formatFaNumber(value: number): string {
  return faFormatter.format(value);
}
