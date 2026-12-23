import type { SlangItem } from '../data/transitionGuide';

export interface DeadlineCalculation {
  dueDateIso: string;
  daysRemaining: number;
  isOverdue: boolean;
  isUrgent: boolean;
}

export interface ArcFeeResult {
  baseFee: number;
  conversionFee: number;
  replacementFee: number;
  totalFee: number;
}

export interface NhiProgressResult {
  eligibleDateIso: string;
  daysElapsed: number;
  daysRemaining: number;
  pct: number;
  isEligible: boolean;
}

const MS_PER_DAY = 1000 * 60 * 60 * 24;

function parseUtcMidnight(isoDate: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return null;
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== m - 1 ||
    dt.getUTCDate() !== d
  ) {
    return null;
  }
  return dt;
}

function formatUtcIso(dt: Date): string {
  return dt.toISOString().slice(0, 10);
}

export function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function calculateDeadline(
  entryDateIso: string,
  offsetDays: number,
  todayIso: string = getTodayIso()
): DeadlineCalculation | null {
  const entry = parseUtcMidnight(entryDateIso);
  const today = parseUtcMidnight(todayIso);
  if (!entry || !today) return null;

  const due = new Date(entry.getTime() + Math.max(0, offsetDays) * MS_PER_DAY);
  const daysRemaining = Math.round((due.getTime() - today.getTime()) / MS_PER_DAY);
  return {
    dueDateIso: formatUtcIso(due),
    daysRemaining,
    isOverdue: daysRemaining < 0,
    isUrgent: daysRemaining >= 0 && daysRemaining <= 7,
  };
}

export function calculateArcFee(options: {
  years: number;
  fromVisaExemptOrVisitor: boolean;
  isReplacement: boolean;
}): ArcFeeResult {
  if (options.isReplacement) {
    return {
      baseFee: 0,
      conversionFee: 0,
      replacementFee: 500,
      totalFee: 500,
    };
  }
  const safeYears = Math.max(1, Math.min(4, Math.ceil(options.years)));
  const baseFee = safeYears * 1000;
  const conversionFee = options.fromVisaExemptOrVisitor ? 2200 : 0;
  return {
    baseFee,
    conversionFee,
    replacementFee: 0,
    totalFee: baseFee + conversionFee,
  };
}

export function calculateNhiProgress(
  entryDateIso: string,
  todayIso: string = getTodayIso()
): NhiProgressResult | null {
  const entry = parseUtcMidnight(entryDateIso);
  const today = parseUtcMidnight(todayIso);
  if (!entry || !today) return null;

  const eligible = new Date(
    Date.UTC(entry.getUTCFullYear(), entry.getUTCMonth() + 6, entry.getUTCDate())
  );
  const totalDays = Math.max(1, Math.round((eligible.getTime() - entry.getTime()) / MS_PER_DAY));
  const daysElapsed = Math.max(0, Math.round((today.getTime() - entry.getTime()) / MS_PER_DAY));
  const daysRemaining = Math.max(0, Math.round((eligible.getTime() - today.getTime()) / MS_PER_DAY));
  const pct = Math.min(100, Math.max(0, Math.round((daysElapsed / totalDays) * 100)));

  return {
    eligibleDateIso: formatUtcIso(eligible),
    daysElapsed,
    daysRemaining,
    pct,
    isEligible: daysRemaining === 0 && today.getTime() >= eligible.getTime(),
  };
}

export function formatEmergencySpeech(
  service: 'police' | 'ambulance',
  dormAddress: string
): string {
  const cleanedAddress = dormAddress.trim() || '桃園市中壢區中北路200號（中原大學）';
  const need = service === 'police' ? '警察幫忙' : '救護車';
  return `您好，我是泰國學生，我需要${need}，我在${cleanedAddress}，請幫幫我，謝謝。`;
}

export function filterSlang(
  items: SlangItem[],
  tag: 'all' | SlangItem['usage_tag'],
  rawQuery: string
): SlangItem[] {
  const query = rawQuery.trim().toLowerCase();
  return items.filter((item) => {
    if (tag !== 'all' && item.usage_tag !== tag) return false;
    if (!query) return true;
    const haystack = [item.term, item.pronunciation, item.meaning_zh, item.meaning_th, item.example_zh]
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  });
}
