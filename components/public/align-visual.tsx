import { cn } from '@/lib/utils';

/**
 * الرسم الأساسي لهوية «نسق»: أسنان غير منتظمة تنتظم على سلك التقويم.
 * SVG خالص بدون صور خارجية؛ الحركة تتوقف لمن فعّل «تقليل الحركة».
 */
const TEETH = [
  // x, width, height, from-y, from-rotate
  { x: 18, w: 34, h: 70, y: 10, r: -9 },
  { x: 56, w: 38, h: 80, y: -12, r: 7 },
  { x: 98, w: 40, h: 92, y: 14, r: -12 },
  { x: 142, w: 54, h: 112, y: -8, r: 6 },
  { x: 200, w: 54, h: 112, y: 12, r: -5 },
  { x: 258, w: 40, h: 92, y: -16, r: 11 },
  { x: 302, w: 38, h: 80, y: 9, r: -8 },
  { x: 344, w: 34, h: 70, y: -10, r: 10 },
];

export function AlignVisual({ className, delay = 0 }: { className?: string; delay?: number }) {
  // قوس خفيف: الأطراف أعلى قليلاً من الوسط
  const top = (i: number, h: number) => 40 + Math.abs(i - 3.5) * 2.5 + (112 - h) * 0.15;
  const wireY = (i: number, h: number) => top(i, h) + h * 0.46;

  const points = TEETH.map((t, i) => [t.x + t.w / 2, wireY(i, t.h)] as const);
  const wirePath =
    `M 6 ${points[0][1] + 3} ` + points.map(([x, y]) => `L ${x} ${y}`).join(' ') + ` L 390 ${points[points.length - 1][1] + 3}`;

  return (
    <svg viewBox="0 0 396 200" className={cn('w-full', className)} role="img" aria-label="أسنان تنتظم على سلك التقويم">
      <defs>
        <linearGradient id="tooth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#EAF3F1" />
        </linearGradient>
      </defs>

      {TEETH.map((t, i) => (
        <g
          key={t.x}
          className="motion-safe:animate-align"
          style={
            {
              '--from-y': `${t.y}px`,
              '--from-r': `${t.r}deg`,
              transformBox: 'fill-box',
              transformOrigin: 'center',
              animationDelay: `${delay + i * 0.05}s`,
            } as React.CSSProperties
          }
        >
          <rect
            x={t.x}
            y={top(i, t.h)}
            width={t.w}
            height={t.h}
            rx={t.w * 0.42}
            fill="url(#tooth)"
            stroke="#B5DBDB"
            strokeWidth="1.5"
          />
          {/* حاصرة التقويم */}
          <rect x={t.x + t.w / 2 - 7} y={wireY(i, t.h) - 7} width="14" height="14" rx="3" fill="#C4A77A" />
          <rect x={t.x + t.w / 2 - 3} y={wireY(i, t.h) - 3} width="6" height="6" rx="1.2" fill="#F6F1E8" />
        </g>
      ))}

      {/* سلك التقويم: يمر بمراكز الحاصرات بعد الانتظام */}
      <path
        d={wirePath}
        fill="none"
        stroke="#1D7B80"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="420"
        className="motion-safe:animate-wire"
        style={{ animationDelay: `${delay}s` }}
      />
    </svg>
  );
}
