import Link from 'next/link';
import { AlertTriangle, ArrowLeft, CalendarClock } from 'lucide-react';
import { prisma } from '@/lib/db';
import { Card, CardHeader } from '@/components/ui/card';
import { orthoApplianceLabels } from '@/lib/labels';
import { daysAr, orthoProgress } from '@/lib/ortho';
import { formatShortDate } from '@/lib/utils';

/** بطاقة لوحة التحكم: جلسات الضبط المستحقة هذا الأسبوع، والمتأخرون. */
export async function OrthoToday() {
  const now = new Date();
  const weekEnd = new Date(now.getTime() + 7 * 86400000);
  const rows = await prisma.orthoTreatment.findMany({
    where: { deletedAt: null, status: { in: ['ACTIVE', 'PLANNING'] }, nextVisitAt: { lte: weekEnd }, patient: { deletedAt: null } },
    include: { patient: { select: { id: true, fullName: true } } },
    orderBy: { nextVisitAt: 'asc' },
    take: 40,
  });
  const items = rows.map((row) => ({ row, p: orthoProgress(row, now) }));
  const overdue = items.filter((i) => i.p.visitOverdue);
  const upcoming = items.filter((i) => !i.p.visitOverdue);

  return (
    <Card>
      <CardHeader
        title="التقويم هذا الأسبوع"
        description={`مستحقة خلال 7 أيام: ${upcoming.length} · متأخرة: ${overdue.length}`}
        action={
          <Link href="/dashboard/ortho" className="inline-flex items-center gap-1 text-sm text-orchid-600 hover:underline">
            كل مرضى التقويم <ArrowLeft size={14} />
          </Link>
        }
      />
      {items.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-muted">لا توجد جلسات ضبط مستحقة خلال 7 أيام.</p>
      ) : (
        <ul className="divide-y divide-line">
          {[...overdue, ...upcoming].slice(0, 8).map(({ row, p }) => (
            <li key={row.id} className="flex items-center gap-3 px-5 py-3">
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${p.visitOverdue ? 'bg-[#FDEEEE] text-danger' : 'bg-orchid-50 text-orchid-600'}`}>
                {p.visitOverdue ? <AlertTriangle size={16} /> : <CalendarClock size={16} />}
              </span>
              <div className="min-w-0 flex-1">
                <Link href={`/dashboard/patients/${row.patient.id}?tab=ortho`} className="block truncate text-sm font-medium hover:text-orchid-600">
                  {row.patient.fullName}
                </Link>
                <p className="text-xs text-muted">
                  {orthoApplianceLabels[row.appliance]}
                  {p.started ? ` · الشهر ${p.month} من ${p.totalMonths}` : ' · قبل التركيب'}
                </p>
              </div>
              <div className="text-left text-xs">
                <p className={p.visitOverdue ? 'font-medium text-danger' : 'text-ink'}>
                  {p.visitOverdue
                    ? `متأخر ${daysAr(Math.abs(p.daysToNextVisit ?? 0))}`
                    : p.daysToNextVisit === 0
                      ? 'اليوم'
                      : formatShortDate(row.nextVisitAt!)}
                </p>
              </div>
              <Link
                href={`/dashboard/patients/${row.patient.id}?tab=ortho&visit=1`}
                className="hidden h-8 items-center rounded-lg border border-orchid-200 px-3 text-xs text-orchid-700 hover:bg-orchid-50 sm:inline-flex"
              >
                تسجيل جلسة
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
