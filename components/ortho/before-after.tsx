'use client';

import * as React from 'react';
import { formatShortDate } from '@/lib/utils';

/** مقارنة قبل/بعد بسحب الفاصل. الصور تُقرأ عبر /api/files/[id] (محمية بالصلاحيات). */
export function BeforeAfter({
  before,
  after,
}: {
  before: { id: string; date: string };
  after: { id: string; date: string; isFinal: boolean };
}) {
  const [pos, setPos] = React.useState(50);
  return (
    <div>
      <div className="relative aspect-[4/3] select-none overflow-hidden rounded-2xl bg-orchid-50">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/api/files/${after.id}`} alt="الصورة الأحدث" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
        <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 0 0 ${pos}%)` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/api/files/${before.id}`} alt="صورة قبل التقويم" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
        </div>
        <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_12px_rgba(0,0,0,0.35)]" style={{ left: `${pos}%` }}>
          <span className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-orchid-600 text-xs text-white shadow-lift">
            ⇆
          </span>
        </div>
        <span className="absolute right-3 top-3 rounded-full bg-ink/60 px-2.5 py-1 text-[11px] text-white backdrop-blur">قبل · {formatShortDate(before.date)}</span>
        <span className="absolute left-3 top-3 rounded-full bg-orchid-700/80 px-2.5 py-1 text-[11px] text-white backdrop-blur">
          {after.isFinal ? 'بعد' : 'الآن'} · {formatShortDate(after.date)}
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          dir="ltr"
          aria-label="اسحب للمقارنة بين قبل وبعد"
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
    </div>
  );
}
