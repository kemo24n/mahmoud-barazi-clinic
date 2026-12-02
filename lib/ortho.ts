/**
 * حسابات التقدّم في التقويم — تُستخدم في لوحة التحكم وبوابة المريض.
 * دوال نقية بدون قاعدة بيانات حتى تُختبر بسهولة.
 */

const DAY = 24 * 3600 * 1000;
const MONTH = 30.4375 * DAY;

export type OrthoProgressInput = {
  status: string;
  startDate: Date | string | null;
  expectedMonths: number;
  endDate?: Date | string | null;
  nextVisitAt?: Date | string | null;
};

export type OrthoProgress = {
  started: boolean;
  /** الشهر الحالي من العلاج (يبدأ من 1) */
  month: number;
  totalMonths: number;
  /** نسبة التقدّم 0–100 حسب الوقت */
  percent: number;
  /** الأشهر المتبقية تقريباً (0 إن تجاوزنا المدة) */
  monthsLeft: number;
  /** تجاوز العلاج المدة المتوقعة */
  overrun: boolean;
  /** موعد الضبط القادم فات ولم يُسجَّل */
  visitOverdue: boolean;
  daysToNextVisit: number | null;
};

const toDate = (v: Date | string | null | undefined) => (v ? (typeof v === 'string' ? new Date(v) : v) : null);

export function orthoProgress(t: OrthoProgressInput, now: Date = new Date()): OrthoProgress {
  const start = toDate(t.startDate);
  const end = toDate(t.endDate);
  const next = toDate(t.nextVisitAt);
  const totalMonths = Math.max(1, t.expectedMonths);
  const done = t.status === 'COMPLETED' || t.status === 'RETENTION';

  const daysToNextVisit = next ? Math.ceil((next.getTime() - now.getTime()) / DAY) : null;
  const visitOverdue = !!next && t.status === 'ACTIVE' && next.getTime() < now.getTime() - DAY / 2;

  if (!start || start.getTime() > now.getTime()) {
    return { started: false, month: 0, totalMonths, percent: 0, monthsLeft: totalMonths, overrun: false, visitOverdue, daysToNextVisit };
  }

  const until = done && end ? end : now;
  const elapsedMonths = Math.max(0, (until.getTime() - start.getTime()) / MONTH);
  const month = Math.floor(elapsedMonths) + 1;
  const percent = done ? 100 : Math.min(100, Math.round((elapsedMonths / totalMonths) * 100));
  const monthsLeft = done ? 0 : Math.max(0, Math.ceil(totalMonths - elapsedMonths));
  const overrun = !done && elapsedMonths > totalMonths;

  return { started: true, month, totalMonths, percent, monthsLeft, overrun, visitOverdue, daysToNextVisit };
}

/** موعد الضبط القادم = تاريخ الجلسة + الفاصل بالأسابيع */
export function nextAdjustmentDate(visitDate: Date, adjustmentWeeks: number) {
  return new Date(visitDate.getTime() + adjustmentWeeks * 7 * DAY);
}

/** صياغة عدد الأشهر بالعربية: شهر واحد، شهران، 5 أشهر، 18 شهراً */
export function monthsAr(n: number) {
  if (n === 1) return 'شهر واحد';
  if (n === 2) return 'شهران';
  if (n >= 3 && n <= 10) return `${n} أشهر`;
  return `${n} شهراً`;
}

/** صياغة عدد الأيام بالعربية: يوم واحد، يومان، 5 أيام، 12 يوماً */
export function daysAr(n: number) {
  if (n === 1) return 'يوم واحد';
  if (n === 2) return 'يومان';
  if (n >= 3 && n <= 10) return `${n} أيام`;
  return `${n} يوماً`;
}

/**
 * التقويم الشفاف: القالب الحالي المتوقع وموعد التبديل القادم.
 * يُحسب من آخر رقم قالب سُجّل في جلسة، ومن عدد الأيام لكل قالب.
 */
export function alignerSchedule(
  input: { lastNumber: number; lastDate: Date | string; alignerDays: number; total?: number | null },
  now: Date = new Date(),
) {
  const last = typeof input.lastDate === 'string' ? new Date(input.lastDate) : input.lastDate;
  const days = Math.max(0, Math.floor((now.getTime() - last.getTime()) / DAY));
  const steps = Math.floor(days / input.alignerDays);
  const max = input.total ?? Infinity;
  const current = Math.min(input.lastNumber + steps, max);
  const finished = current >= max && Number.isFinite(max);
  const nextSwitchIn = finished ? null : input.alignerDays - (days % input.alignerDays);
  return { current, nextSwitchIn, finished };
}
