import { cn } from '@/lib/utils';
import { monthsAr, type OrthoProgress } from '@/lib/ortho';

/** شريط تقدّم التقويم: الشهر الحالي من المدة المتوقعة. يُستخدم للطبيب وللمريض. */
export function OrthoProgressBar({
  progress,
  status,
  size = 'md',
}: {
  progress: OrthoProgress;
  status: string;
  size?: 'md' | 'lg';
}) {
  const finished = status === 'RETENTION' || status === 'COMPLETED';
  const label = finished
    ? 'انتهى التقويم الفعّال'
    : !progress.started
      ? 'لم يبدأ التقويم بعد'
      : progress.overrun
        ? `الشهر ${progress.month} — تجاوز المدة المتوقعة (${monthsAr(progress.totalMonths)})`
        : `الشهر ${progress.month} من ${progress.totalMonths}`;

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <p className={cn('font-semibold', size === 'lg' ? 'text-lg' : 'text-sm')}>{label}</p>
        {progress.started && !finished && !progress.overrun && (
          <p className="text-xs text-muted">
            {progress.monthsLeft > 0 ? `بقي تقريباً ${monthsAr(progress.monthsLeft)}` : 'قارب على الانتهاء'}
          </p>
        )}
      </div>
      <div
        className={cn('relative overflow-hidden rounded-full bg-orchid-50', size === 'lg' ? 'h-3.5' : 'h-2.5')}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress.percent}
        aria-label="تقدّم التقويم"
      >
        <div
          className={cn(
            'h-full rounded-full transition-[width] duration-700',
            progress.overrun ? 'bg-champagne-400' : 'bg-gradient-to-l from-orchid-500 to-rose-400',
          )}
          style={{ width: `${Math.max(progress.percent, progress.started ? 3 : 0)}%` }}
        />
      </div>
    </div>
  );
}
