import Link from 'next/link';
import { CalendarClock, MessageCircle, Phone } from 'lucide-react';
import { WA_MESSAGES, whatsappLink } from '@/lib/whatsapp';
import { requireRole } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { PageHeader, StatCard, TableWrap, Td, Th } from '@/components/dashboard/primitives';
import { Card, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/states';
import { orthoApplianceLabels, orthoStatusLabels, orthoStatusTone } from '@/lib/labels';
import { daysAr, orthoProgress } from '@/lib/ortho';
import { cn, formatShortDate } from '@/lib/utils';
import type { OrthoStatus } from '@prisma/client';

export const metadata = { title: 'مرضى التقويم' };
export const dynamic = 'force-dynamic';

const FILTERS: { key: string; label: string; statuses: OrthoStatus[] }[] = [
  { key: 'current', label: 'الحاليون', statuses: ['PLANNING', 'ACTIVE', 'PAUSED'] },
  { key: 'retention', label: 'التثبيت', statuses: ['RETENTION'] },
  { key: 'completed', label: 'المنتهون', statuses: ['COMPLETED'] },
];

export default async function OrthoPage(props: { searchParams: Promise<{ show?: string }> }) {
  await requireRole('ADMIN', 'DENTIST');
  const { show } = await props.searchParams;
  const filter = FILTERS.find((f) => f.key === show) ?? FILTERS[0];

  const [rows, counts] = await Promise.all([
    prisma.orthoTreatment.findMany({
      where: { deletedAt: null, status: { in: filter.statuses }, patient: { deletedAt: null } },
      include: {
        patient: { select: { id: true, code: true, fullName: true, phone: true } },
        _count: { select: { visits: true } },
      },
      orderBy: [{ nextVisitAt: { sort: 'asc', nulls: 'last' } }],
    }),
    prisma.orthoTreatment.groupBy({ by: ['status'], where: { deletedAt: null, patient: { deletedAt: null } }, _count: true }),
  ]);

  const now = new Date();
  const enriched = rows.map((row) => ({ row, progress: orthoProgress(row, now) }));
  const countOf = (s: OrthoStatus) => counts.find((c) => c.status === s)?._count ?? 0;
  const overdue = enriched.filter((e) => e.progress.visitOverdue).length;
  const thisWeek = enriched.filter((e) => e.progress.daysToNextVisit !== null && e.progress.daysToNextVisit >= 0 && e.progress.daysToNextVisit <= 7).length;

  return (
    <div className="animate-rise space-y-6">
      <PageHeader title="مرضى التقويم" description="كل ملفات التقويم مع التقدّم وموعد الضبط القادم. الملفات تُفتح من ملف المريض ← تبويب «التقويم»." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="تقويم فعّال" value={countOf('ACTIVE')} hint={`${countOf('PLANNING')} قيد التخطيط`} tone="orchid" />
        <StatCard label="ضبط هذا الأسبوع" value={thisWeek} tone="rose" hint="خلال 7 أيام" />
        <StatCard label="مراجعات متأخرة" value={overdue} tone={overdue ? 'danger' : 'ok'} hint={overdue ? 'تواصل مع المرضى' : 'لا يوجد تأخير'} />
        <StatCard label="في مرحلة التثبيت" value={countOf('RETENTION')} tone="gold" hint={`${countOf('COMPLETED')} انتهى علاجهم`} />
      </div>

      <Card>
        <CardHeader
          title={`ملفات التقويم — ${filter.label}`}
          action={
            <div className="flex gap-1 rounded-xl bg-orchid-50 p-1 text-sm">
              {FILTERS.map((f) => (
                <Link
                  key={f.key}
                  href={f.key === 'current' ? '/dashboard/ortho' : `/dashboard/ortho?show=${f.key}`}
                  className={cn('rounded-lg px-3 py-1.5', f.key === filter.key ? 'bg-white font-medium text-orchid-700 shadow-soft' : 'text-muted hover:text-ink')}
                >
                  {f.label}
                </Link>
              ))}
            </div>
          }
        />
        {enriched.length === 0 ? (
          <div className="p-5">
            <EmptyState title="لا توجد ملفات هنا" description="افتح ملف تقويم من صفحة المريض ← تبويب «التقويم»." />
          </div>
        ) : (
          <TableWrap>
            <thead>
              <tr>
                <Th>المريض</Th>
                <Th>الجهاز</Th>
                <Th>التقدّم</Th>
                <Th>الجلسات</Th>
                <Th>الضبط القادم</Th>
                <Th>الحالة</Th>
                <Th><span className="sr-only">إجراءات</span></Th>
              </tr>
            </thead>
            <tbody>
              {enriched.map(({ row, progress }) => (
                <tr key={row.id} className="hover:bg-orchid-50/40">
                  <Td>
                    <Link href={`/dashboard/patients/${row.patient.id}`} className="font-medium hover:text-orchid-600">
                      {row.patient.fullName}
                    </Link>
                    <span className="block text-xs text-muted">{row.patient.code}</span>
                  </Td>
                  <Td className="text-muted">{orthoApplianceLabels[row.appliance]}</Td>
                  <Td className="min-w-[180px]">
                    {progress.started ? (
                      <div>
                        <div className="mb-1 flex justify-between text-xs">
                          <span>الشهر {progress.month} / {progress.totalMonths}</span>
                          {progress.overrun && <span className="text-champagne-600">تجاوز المدة</span>}
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-orchid-50">
                          <div
                            className={cn('h-full rounded-full', progress.overrun ? 'bg-champagne-400' : 'bg-orchid-500')}
                            style={{ width: `${Math.max(progress.percent, 3)}%` }}
                          />
                        </div>
                      </div>
                    ) : (
                      <span className="text-xs text-muted">لم يُركَّب بعد</span>
                    )}
                  </Td>
                  <Td className="tabular-nums">{row._count.visits}</Td>
                  <Td className="whitespace-nowrap">
                    {row.nextVisitAt ? (
                      <span className={cn('tabular-nums', progress.visitOverdue && 'font-medium text-danger')}>
                        {formatShortDate(row.nextVisitAt)}
                        {progress.visitOverdue && <span className="block text-xs">متأخر {daysAr(Math.abs(progress.daysToNextVisit ?? 0))}</span>}
                      </span>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </Td>
                  <Td>
                    <Badge className={orthoStatusTone[row.status]}>{orthoStatusLabels[row.status]}</Badge>
                  </Td>
                  <Td>
                    <div className="flex items-center justify-end gap-1">
                      {row.status !== 'COMPLETED' && (
                        <Link
                          href={`/dashboard/patients/${row.patient.id}?tab=ortho&visit=1`}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-orchid-500 px-3 text-xs font-medium text-white hover:bg-orchid-600"
                        >
                          <CalendarClock size={14} /> تسجيل جلسة
                        </Link>
                      )}
                      <a href={`tel:+${row.patient.phone.replace(/[^\d]/g, '')}`} aria-label={`اتصال بـ ${row.patient.fullName}`} className="rounded-lg p-2 text-muted hover:bg-orchid-50 hover:text-orchid-700">
                        <Phone size={15} />
                      </a>
                      <a
                        href={whatsappLink(progress.visitOverdue ? WA_MESSAGES.visitReminder() : WA_MESSAGES.contactPatient(), row.patient.phone)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`واتساب ${row.patient.fullName}`}
                        className={cn('rounded-lg p-2 hover:bg-[#E8F3EC]', progress.visitOverdue ? 'text-[#25A35A]' : 'text-muted hover:text-[#25A35A]')}
                      >
                        <MessageCircle size={15} />
                      </a>
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </Card>
    </div>
  );
}
