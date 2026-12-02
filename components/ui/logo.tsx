import { useId } from 'react';
import { cn } from '@/lib/utils';
import { BRAND } from '@/lib/brand';

/**
 * شعار عيادة نسق — أربعة أسنان مصفوفة على سلك تقويم واحد.
 * الفكرة من اسم العيادة: «نسق» = الترتيب والانتظام.
 */
export function LogoMark({ size = 38, className }: { size?: number; className?: string }) {
  // معرّف فريد للتدرّج: قد يظهر الشعار أكثر من مرة في الصفحة (وبعضها مخفي)
  const gid = `nasaq-bg-${useId().replace(/:/g, '')}`;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden className={cn('shrink-0', className)}>
      <rect x="1" y="1" width="46" height="46" rx="14" fill={`url(#${gid})`} />
      {[9, 17.5, 26, 34.5].map((x, i) => (
        <rect key={x} x={x} y={i === 1 || i === 2 ? 14 : 15.5} width="6.5" height={i === 1 || i === 2 ? 19 : 17} rx="3.2" fill="#fff" opacity={i === 1 || i === 2 ? 1 : 0.86} />
      ))}
      <path d="M7 24h34" stroke="#C4A77A" strokeWidth="1.6" strokeLinecap="round" />
      {[10.6, 19.1, 27.6, 36.1].map((x) => (
        <rect key={x} x={x} y="22.2" width="3.4" height="3.6" rx="0.8" fill="#C4A77A" />
      ))}
      <defs>
        <linearGradient id={gid} x1="4" y1="2" x2="44" y2="46" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1D7B80" />
          <stop offset="1" stopColor="#0F4144" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function Logo({ className, showWordmark = true }: { className?: string; showWordmark?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark />
      {showWordmark && (
        <span className="leading-tight">
          <span className="block text-[17px] font-bold tracking-tight">
            {BRAND.wordmark}
            <span className="mr-1.5 text-[12px] font-medium text-muted">لتقويم الأسنان</span>
          </span>
          <span className="block text-[11px] text-muted">{BRAND.doctorName}</span>
        </span>
      )}
    </span>
  );
}
