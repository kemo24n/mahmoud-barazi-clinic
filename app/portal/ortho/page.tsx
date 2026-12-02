import Link from 'next/link';
import { ArrowLeft, CalendarClock, ClipboardList, LifeBuoy, Repeat, Wallet } from 'lucide-react';
import { requireRole } from '@/lib/auth/session';
import { getPatientOrtho, getProgressPhotos } from '@/services/ortho.service';
import { Smile3D } from '@/components/three/smile-3d';
import { BeforeAfter } from '@/components/ortho/before-after';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/states';
import { OrthoProgressBar } from '@/components/ortho/progress';
import { AlignVisual } from '@/components/public/align-visual';
import { orthoApplianceLabels, orthoArchLabels, orthoStatusLabels, orthoStatusTone } from '@/lib/labels';
import { alignerSchedule, daysAr, monthsAr, orthoProgress } from '@/lib/ortho';
import { formatArabicDate, formatMoney, formatShortDate } from '@/lib/utils';

export const metadata = { title: 'تقويمي' };
export const dynamic = 'force-dynamic';

export default async function PortalOrthoPage() {
  const session = await requireRole('PATIENT');
  if (!session.patientId) return <EmptyState title="لا يوجد ملف مريض مرتبط بحسابك" />;

  const [treatments, photos] = await Promise.all([getPatientOrtho(session.patientId, false), getProgressPhotos(session.patientId)]);
  const current = treatments.find((t) => t.status !== 'COMPLETED') ?? treatments[0];

  if (!current) {
    return (
      <div className="animate-rise space-y-6">
        <Card>
          <CardBody className="grid items-center gap-6 py-8 sm:grid-cols-[1fr,280px]">
            <div>
              <h2 className="text-lg font-semibold">لم يُفتح ملف التقويم بعد</h2>
              <p className="mt-2 text-sm leading-7 text-muted">
                بعد الفحص وأخذ السجلات يفتح الدكتور ملف التقويم الخاص بك، وتظهر هنا مدة العلاج، الشهر الذي وصلت إليه، موعد الضبط القادم، والتعليمات.
              </p>
            </div>
            <AlignVisual className="opacity-90" />
          </CardBody>
        </Card>
      </div>
    );
  }

  const progress = orthoProgress(current);
  const lastVisit = current.visits[0];
  const isAligners = current.appliance === 'CLEAR_ALIGNERS';
  const lastAlignerVisit = current.visits.find((v) => v.alignerNumber);
  const schedule =
    isAligners && lastAlignerVisit?.alignerNumber && current.alignerDays && current.status === 'ACTIVE'
      ? alignerSchedule({ lastNumber: lastAlignerVisit.alignerNumber, lastDate: lastAlignerVisit.visitDate, alignerDays: current.alignerDays, total: current.totalAligners })
      : null;
  const currentAligner = schedule?.current ?? lastAlignerVisit?.alignerNumber;
  const days = progress.daysToNextVisit;
  const finished = current.status === 'RETENTION' || current.status === 'COMPLETED';
  const alignment = finished ? 1 : progress.started ? Math.min(0.97, 0.12 + (progress.percent / 100) * 0.85) : 0;

  return (
    <div className="animate-rise space-y-6">
      {/* ——— التقدّم ——— */}
      <Card className="overflow-hidden">
        <div className="grid bg-gradient-to-l from-orchid-50 via-white to-rose-50 lg:grid-cols-[1.15fr,0.85fr]">
        <div className="px-5 py-6 sm:px-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm text-muted">
                {orthoApplianceLabels[current.appliance]} · {orthoArchLabels[current.arch]}
              </p>
              <h2 className="mt-1 text-xl font-semibold sm:text-2xl">رحلة تقويمك</h2>
            </div>
            <Badge className={orthoStatusTone[current.status]}>{orthoStatusLabels[current.status]}</Badge>
          </div>
          <div className="mt-6">
            <OrthoProgressBar progress={progress} status={current.status} size="lg" />
          </div>
          <dl className="mt-6 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
            <div>
              <dt className="text-muted">تاريخ التركيب</dt>
              <dd className="mt-1 font-medium tabular-nums">{current.startDate ? formatShortDate(current.startDate) : '—'}</dd>
            </div>
            <div>
              <dt className="text-muted">المدة المتوقعة</dt>
              <dd className="mt-1 font-medium">{monthsAr(current.expectedMonths)}</dd>
            </div>
            <div>
              <dt className="text-muted">{isAligners ? 'القالب الحالي' : 'جلسات الضبط'}</dt>
              <dd className="mt-1 font-medium tabular-nums">
                {isAligners
                  ? currentAligner
                    ? `${currentAligner}${current.totalAligners ? ` من ${current.totalAligners}` : ''}`
                    : '—'
                  : current.visits.length}
              </dd>
            </div>
            {current.endDate && (
              <div>
                <dt className="text-muted">تاريخ الفك</dt>
                <dd className="mt-1 font-medium tabular-nums">{formatShortDate(current.endDate)}</dd>
              </div>
            )}
          </dl>
        </div>
        <div className="relative border-t border-line lg:border-r lg:border-t-0">
          <Smile3D mode="progress" progress={alignment} className="aspect-[5/4] w-full" />
          <p className="absolute inset-x-0 bottom-3 text-center text-[11px] text-muted">
            {finished ? 'انتهى التقويم الفعّال' : `تمثيل توضيحي لتقدّمك: ${progress.percent}% من المدة`}
          </p>
        </div>
        </div>
      </Card>

      {schedule && (
        <Card>
          <CardBody className="flex flex-wrap items-center gap-5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-700">
              <Repeat size={22} />
            </span>
            <div className="flex-1">
              <p className="text-sm text-muted">القالب الذي يجب أن تلبسه الآن</p>
              <p className="mt-0.5 text-xl font-semibold tabular-nums">
                رقم {schedule.current}
                {current.totalAligners ? <span className="text-base font-normal text-muted"> من {current.totalAligners}</span> : null}
              </p>
            </div>
            <p className="rounded-xl bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
              {schedule.finished
                ? 'هذا آخر قالب. راجع العيادة لتحديد الخطوة التالية.'
                : schedule.nextSwitchIn === 1
                  ? 'بدّل إلى القالب التالي غداً'
                  : `بدّل إلى القالب ${schedule.current + 1} بعد ${daysAr(schedule.nextSwitchIn ?? 0)}`}
            </p>
            <p className="w-full text-xs text-muted">محسوب من آخر رقم قالب سجّله الدكتور، وتبديل كل {daysAr(current.alignerDays ?? 0)}. إن اختلف عندك، اتّبع تعليمات الدكتور.</p>
          </CardBody>
        </Card>
      )}

      {photos && (
        <Card>
          <CardHeader title="قبل / الآن" description="اسحب الفاصل لترى الفرق." />
          <CardBody>
            <div className="mx-auto max-w-2xl">
              <BeforeAfter before={photos.before} after={photos.after} />
            </div>
          </CardBody>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {/* ——— الضبط القادم ——— */}
        <Card>
          <CardHeader title="موعد الضبط القادم" />
          <CardBody>
            {current.nextVisitAt ? (
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orchid-50 text-orchid-600">
                  <CalendarClock size={22} />
                </span>
                <div>
                  <p className="text-lg font-semibold">{formatArabicDate(current.nextVisitAt)}</p>
                  <p className={progress.visitOverdue ? 'mt-1 text-sm text-danger' : 'mt-1 text-sm text-muted'}>
                    {progress.visitOverdue
                      ? 'فات موعد الضبط. تواصل مع العيادة لتحديد موعد جديد.'
                      : days === 0
                        ? 'اليوم'
                        : days === 1
                          ? 'غداً'
                          : `بعد ${daysAr(days ?? 0)}`}
                  </p>
                  <p className="mt-2 text-xs text-muted">الساعة تُحدَّد مع العيادة عند تأكيد الموعد.</p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted">
                {current.status === 'RETENTION' || current.status === 'COMPLETED'
                  ? 'لا توجد جلسات ضبط بعد الفك. التزم بلبس المثبّت كما شرح الدكتور.'
                  : 'سيظهر موعد جلستك القادمة هنا بعد تسجيله.'}
              </p>
            )}
          </CardBody>
        </Card>

        {/* ——— الدفعات ——— */}
        <Card>
          <CardHeader title="دفعات التقويم" />
          <CardBody>
            {current.totalFee !== null ? (
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-champagne-100 text-champagne-600">
                    <Wallet size={22} />
                  </span>
                  <dl className="grid flex-1 grid-cols-3 gap-3 text-sm">
                    <div>
                      <dt className="text-muted">الكلفة</dt>
                      <dd className="mt-1 font-semibold tabular-nums">{formatMoney(current.totalFee, current.currency)}</dd>
                    </div>
                    <div>
                      <dt className="text-muted">المدفوع</dt>
                      <dd className="mt-1 font-semibold tabular-nums text-ok">{formatMoney(current.paid, current.currency)}</dd>
                    </div>
                    <div>
                      <dt className="text-muted">المتبقي</dt>
                      <dd className={`mt-1 font-semibold tabular-nums ${(current.remaining ?? 0) > 0 ? 'text-danger' : 'text-ok'}`}>
                        {formatMoney(current.remaining ?? 0, current.currency)}
                      </dd>
                    </div>
                  </dl>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-champagne-100">
                  <div
                    className="h-full rounded-full bg-champagne-400"
                    style={{ width: `${Math.min(100, current.totalFee ? (current.paid / current.totalFee) * 100 : 0)}%` }}
                  />
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted">تُضاف كلفة التقويم وطريقة الدفع بعد الاتفاق مع الدكتور.</p>
            )}
          </CardBody>
        </Card>
      </div>

      {/* ——— التعليمات ——— */}
      {(current.patientInstructions || lastVisit?.elastics || lastVisit?.patientNote) && (
        <Card>
          <CardHeader title="تعليمات الدكتور" />
          <CardBody className="space-y-4 text-sm leading-7">
            {lastVisit?.elastics && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3">
                <p className="text-xs font-medium text-rose-700">المطاطات حتى الجلسة القادمة</p>
                <p className="mt-1">{lastVisit.elastics}</p>
              </div>
            )}
            {lastVisit?.patientNote && (
              <div className="rounded-xl border border-orchid-200 bg-orchid-50 px-4 py-3">
                <p className="text-xs font-medium text-orchid-700">من آخر جلسة ({formatShortDate(lastVisit.visitDate)})</p>
                <p className="mt-1">{lastVisit.patientNote}</p>
              </div>
            )}
            {current.patientInstructions && <p className="whitespace-pre-line">{current.patientInstructions}</p>}
          </CardBody>
        </Card>
      )}

      {/* ——— سجل الجلسات ——— */}
      <Card>
        <CardHeader title="سجل الجلسات" description="كل جلسات الضبط منذ بداية العلاج." />
        <CardBody>
          {current.visits.length === 0 ? (
            <p className="text-sm text-muted">لم تُسجَّل جلسات بعد.</p>
          ) : (
            <ol className="relative space-y-5 border-r border-line pr-6">
              {current.visits.map((v, i) => (
                <li key={v.id} className="relative">
                  <span className={`absolute -right-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-white ${i === 0 ? 'bg-orchid-500' : 'bg-orchid-200'}`} />
                  <p className="text-sm font-medium">{formatArabicDate(v.visitDate)}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {isAligners && v.alignerNumber ? `القالب رقم ${v.alignerNumber}` : 'جلسة ضبط'}
                    {v.elastics ? ` · ${v.elastics}` : ''}
                  </p>
                  {v.patientNote && <p className="mt-1 text-sm text-ink/80">{v.patientNote}</p>}
                </li>
              ))}
            </ol>
          )}
        </CardBody>
      </Card>

      <Link href="/portal/guide" className="card flex items-center gap-4 p-5 transition-shadow hover:shadow-lift">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-orchid-50 text-orchid-600">
          <LifeBuoy size={20} />
        </span>
        <span className="flex-1">
          <span className="block text-sm font-semibold">دليل مريض التقويم</span>
          <span className="block text-sm text-muted">الأكل، التنظيف، الألم، وماذا تفعل إذا انفكّت حاصرة أو آذاك السلك.</span>
        </span>
        <ArrowLeft size={18} className="text-orchid-600" />
      </Link>

      {treatments.length > 1 && (
        <p className="flex items-center gap-2 text-xs text-muted">
          <ClipboardList size={14} />
          لديك {treatments.length} ملفات تقويم في العيادة. المعروض هو الملف الحالي.
        </p>
      )}
    </div>
  );
}
