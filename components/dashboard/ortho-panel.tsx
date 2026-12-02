'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, CalendarClock, Pencil, Plus, Smile } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input, Label, Select, Textarea } from '@/components/ui/field';
import { Modal } from '@/components/ui/modal';
import { EmptyState, ErrorNote } from '@/components/ui/states';
import { useToast } from '@/components/ui/toast';
import { DeleteButton } from '@/components/dashboard/delete-button';
import { TableWrap, Td, Th } from '@/components/dashboard/primitives';
import { OrthoProgressBar } from '@/components/ortho/progress';
import { BeforeAfter } from '@/components/ortho/before-after';
import {
  hygieneLabels,
  orthoApplianceLabels,
  orthoArchLabels,
  orthoStatusLabels,
  orthoStatusTone,
} from '@/lib/labels';
import { monthsAr, orthoProgress } from '@/lib/ortho';
import { cn, formatArabicDate, formatMoney, formatShortDate } from '@/lib/utils';
import type { OrthoTreatmentView } from '@/services/ortho.service';

type Photos = { before: { id: string; date: string }; after: { id: string; date: string; isFinal: boolean } } | null;
import type { OrthoAppliance, OrthoArch, OrthoStatus } from '@prisma/client';

const WIRES = [
  '0.012 NiTi', '0.014 NiTi', '0.016 NiTi', '0.018 NiTi',
  '0.016×0.022 NiTi', '0.017×0.025 NiTi', '0.019×0.025 NiTi',
  '0.016 SS', '0.018 SS', '0.016×0.022 SS', '0.017×0.025 SS', '0.019×0.025 SS',
  '0.017×0.025 TMA', '0.019×0.025 TMA',
];
const ELASTICS = ['مطاطات صنف ثاني', 'مطاطات صنف ثالث', 'مطاطات مربعة (Box)', 'مطاطات مثلثة', 'مطاطات متصالبة (Cross)'];

const dateInput = (iso: string | null) => (iso ? iso.slice(0, 10) : '');
const today = () => new Date().toISOString().slice(0, 10);

type TreatmentForm = {
  appliance: OrthoAppliance;
  arch: OrthoArch;
  status: OrthoStatus;
  diagnosis: string;
  startDate: string;
  expectedMonths: string;
  endDate: string;
  adjustmentWeeks: string;
  nextVisitAt: string;
  totalAligners: string;
  alignerDays: string;
  totalFee: string;
  patientInstructions: string;
  notes: string;
};

const emptyTreatment: TreatmentForm = {
  appliance: 'METAL',
  arch: 'BOTH',
  status: 'PLANNING',
  diagnosis: '',
  startDate: '',
  expectedMonths: '18',
  endDate: '',
  adjustmentWeeks: '5',
  nextVisitAt: '',
  totalAligners: '',
  alignerDays: '14',
  totalFee: '',
  patientInstructions: '',
  notes: '',
};

type VisitForm = {
  visitDate: string;
  upperWire: string;
  lowerWire: string;
  elastics: string;
  alignerNumber: string;
  hygiene: string;
  notes: string;
  patientNote: string;
  nextVisitAt: string;
};

export function OrthoPanel({ patientId, canWrite, openVisit: autoVisit }: { patientId: string; canWrite: boolean; openVisit?: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [items, setItems] = React.useState<OrthoTreatmentView[] | null>(null);
  const [photos, setPhotos] = React.useState<Photos>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [editing, setEditing] = React.useState<{ id: string | null; form: TreatmentForm } | null>(null);
  const [visitFor, setVisitFor] = React.useState<{ treatment: OrthoTreatmentView; form: VisitForm } | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});

  const load = React.useCallback(async () => {
    try {
      const response = await fetch(`/api/patients/${patientId}/ortho`, { cache: 'no-store' });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error);
      setItems(payload.data.treatments);
      setPhotos(payload.data.photos);
      setError(null);
    } catch (e) {
      setError((e as Error).message || 'تعذّر تحميل ملف التقويم.');
    }
  }, [patientId]);

  React.useEffect(() => {
    load();
  }, [load]);

  // فتح نموذج الجلسة مباشرة عند القدوم من «مرضى التقويم» أو «جدول اليوم»
  const autoOpened = React.useRef(false);
  React.useEffect(() => {
    if (!autoVisit || autoOpened.current || !items || !canWrite) return;
    const current = items.find((t) => t.status !== 'COMPLETED');
    if (current) {
      autoOpened.current = true;
      openVisit(current);
    }
  }, [autoVisit, items, canWrite]); // eslint-disable-line react-hooks/exhaustive-deps

  async function send(url: string, method: string, body: unknown, success: string) {
    setBusy(true);
    setFieldErrors({});
    try {
      const response = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (payload.fieldErrors) setFieldErrors(payload.fieldErrors);
        toast.push(payload.error ?? 'تعذّر تنفيذ العملية.', 'error');
        return false;
      }
      toast.push(success);
      await load();
      router.refresh();
      return true;
    } catch {
      toast.push('تعذّر الاتصال بالخادم.', 'error');
      return false;
    } finally {
      setBusy(false);
    }
  }

  function openEdit(t?: OrthoTreatmentView) {
    setFieldErrors({});
    setEditing({
      id: t?.id ?? null,
      form: t
        ? {
            appliance: t.appliance,
            arch: t.arch,
            status: t.status,
            diagnosis: t.diagnosis ?? '',
            startDate: dateInput(t.startDate),
            expectedMonths: String(t.expectedMonths),
            endDate: dateInput(t.endDate),
            adjustmentWeeks: String(t.adjustmentWeeks),
            nextVisitAt: dateInput(t.nextVisitAt),
            totalAligners: t.totalAligners ? String(t.totalAligners) : '',
            alignerDays: t.alignerDays ? String(t.alignerDays) : '14',
            totalFee: t.totalFee !== null ? String(t.totalFee) : '',
            patientInstructions: t.patientInstructions ?? '',
            notes: t.notes ?? '',
          }
        : emptyTreatment,
    });
  }

  function openVisit(t: OrthoTreatmentView) {
    const last = t.visits[0];
    setFieldErrors({});
    setVisitFor({
      treatment: t,
      form: {
        visitDate: today(),
        upperWire: last?.upperWire ?? '',
        lowerWire: last?.lowerWire ?? '',
        elastics: last?.elastics ?? '',
        alignerNumber: last?.alignerNumber ? String(last.alignerNumber + 1) : '',
        hygiene: '',
        notes: '',
        patientNote: '',
        nextVisitAt: '',
      },
    });
  }

  async function saveTreatment() {
    if (!editing) return;
    const done = editing.id
      ? await send(`/api/ortho/${editing.id}`, 'PATCH', editing.form, 'تم حفظ ملف التقويم.')
      : await send(`/api/patients/${patientId}/ortho`, 'POST', editing.form, 'تم فتح ملف التقويم.');
    if (done) setEditing(null);
  }

  async function saveVisit() {
    if (!visitFor) return;
    const done = await send(`/api/ortho/${visitFor.treatment.id}/visits`, 'POST', visitFor.form, 'تم تسجيل جلسة الضبط.');
    if (done) setVisitFor(null);
  }

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!items) return <div className="skeleton h-48" />;

  return (
    <div className="space-y-5">
      {canWrite && (
        <div className="flex justify-end">
          <Button onClick={() => openEdit()} variant={items.length ? 'secondary' : 'primary'}>
            <Plus size={17} />
            {items.length ? 'ملف تقويم جديد' : 'فتح ملف تقويم'}
          </Button>
        </div>
      )}

      {photos && items.length > 0 && (
        <Card>
          <CardHeader title="قبل / الآن" description="أول صورة «قبل» مقابل أحدث صورة. ارفع الصور من تبويب «الأشعة والصور» بنوع «قبل» أو «بعد» أو «سريرية»." />
          <CardBody>
            <div className="mx-auto max-w-2xl">
              <BeforeAfter before={photos.before} after={photos.after} />
            </div>
          </CardBody>
        </Card>
      )}

      {items.length === 0 && (
        <EmptyState
          title="لا يوجد ملف تقويم لهذا المريض"
          description="افتح ملف تقويم لتسجيل نوع الجهاز والمدة المتوقعة وجلسات الضبط، ويرى المريض تقدّمه من حسابه."
        />
      )}

      {items.map((t) => {
        const progress = orthoProgress(t);
        const isAligners = t.appliance === 'CLEAR_ALIGNERS';
        const currentAligner = t.visits.find((v) => v.alignerNumber)?.alignerNumber;
        return (
          <Card key={t.id}>
            <CardHeader
              title={`${orthoApplianceLabels[t.appliance]} — ${orthoArchLabels[t.arch]}`}
              description={t.diagnosis ?? undefined}
              action={
                <div className="flex items-center gap-1.5">
                  <Badge className={orthoStatusTone[t.status]}>{orthoStatusLabels[t.status]}</Badge>
                  {canWrite && (
                    <>
                      <button onClick={() => openEdit(t)} aria-label="تعديل ملف التقويم" className="rounded-lg p-1.5 text-muted hover:bg-orchid-50 hover:text-ink">
                        <Pencil size={16} />
                      </button>
                      <DeleteButton
                        endpoint={`/api/ortho/${t.id}`}
                        title="أرشفة ملف التقويم"
                        message="سيتم إخفاء ملف التقويم وجلساته من ملف المريض ومن حسابه."
                        onDeleted={() => { load(); router.refresh(); }}
                      />
                    </>
                  )}
                </div>
              }
            />
            <CardBody className="space-y-6">
              <OrthoProgressBar progress={progress} status={t.status} />

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <Stat label="تاريخ التركيب" value={t.startDate ? formatShortDate(t.startDate) : 'لم يُركَّب بعد'} />
                <Stat label="المدة المتوقعة" value={monthsAr(t.expectedMonths)} />
                <Stat
                  label="الضبط القادم"
                  value={t.nextVisitAt ? formatShortDate(t.nextVisitAt) : '—'}
                  tone={progress.visitOverdue ? 'danger' : undefined}
                  hint={progress.visitOverdue ? 'متأخر — لم يُسجَّل' : t.nextVisitAt ? `كل ${t.adjustmentWeeks} أسابيع` : undefined}
                />
                {isAligners ? (
                  <Stat label="القالب الحالي" value={currentAligner ? `${currentAligner}${t.totalAligners ? ` من ${t.totalAligners}` : ''}` : '—'} />
                ) : (
                  <Stat label="عدد جلسات الضبط" value={String(t.visits.length)} />
                )}
              </div>

              {t.totalFee !== null && (
                <div className="grid gap-3 sm:grid-cols-3">
                  <Stat label="كلفة التقويم" value={formatMoney(t.totalFee, t.currency)} />
                  <Stat label="المدفوع منذ فتح الملف" value={formatMoney(t.paid, t.currency)} tone="ok" />
                  <Stat label="المتبقي" value={formatMoney(t.remaining ?? 0, t.currency)} tone={(t.remaining ?? 0) > 0 ? 'danger' : 'ok'} />
                </div>
              )}

              {(t.patientInstructions || t.notes) && (
                <div className="grid gap-3 lg:grid-cols-2">
                  {t.patientInstructions && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm leading-7">
                      <p className="mb-1 text-xs font-medium text-rose-700">تعليمات المريض (تظهر في حسابه)</p>
                      {t.patientInstructions}
                    </div>
                  )}
                  {t.notes && (
                    <div className="rounded-xl border border-line bg-canvas p-4 text-sm leading-7">
                      <p className="mb-1 text-xs font-medium text-muted">ملاحظات خاصة</p>
                      {t.notes}
                    </div>
                  )}
                </div>
              )}

              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="text-sm font-semibold">جلسات الضبط</h4>
                  {canWrite && t.status !== 'COMPLETED' && (
                    <Button size="sm" onClick={() => openVisit(t)}>
                      <CalendarClock size={16} />
                      تسجيل جلسة
                    </Button>
                  )}
                </div>
                {t.visits.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
                    لم تُسجَّل أي جلسة بعد. أول جلسة على ملف «قيد التخطيط» تُفعّل التقويم وتعتبر تاريخها تاريخ التركيب.
                  </p>
                ) : (
                  <TableWrap>
                    <thead>
                      <tr>
                        <Th>التاريخ</Th>
                        {isAligners ? <Th>القالب</Th> : <><Th>السلك العلوي</Th><Th>السلك السفلي</Th></>}
                        <Th>المطاطات</Th>
                        <Th>النظافة</Th>
                        <Th>ملاحظات</Th>
                        {canWrite && <Th><span className="sr-only">حذف</span></Th>}
                      </tr>
                    </thead>
                    <tbody>
                      {t.visits.map((v) => (
                        <tr key={v.id}>
                          <Td className="whitespace-nowrap tabular-nums">{formatShortDate(v.visitDate)}</Td>
                          {isAligners ? (
                            <Td>{v.alignerNumber ?? '—'}</Td>
                          ) : (
                            <>
                              <Td dir="ltr" className="text-right">{v.upperWire ?? '—'}</Td>
                              <Td dir="ltr" className="text-right">{v.lowerWire ?? '—'}</Td>
                            </>
                          )}
                          <Td>{v.elastics ?? '—'}</Td>
                          <Td>
                            {v.hygiene ? (
                              <span className={cn('text-xs', v.hygiene === 1 && 'text-danger', v.hygiene === 3 && 'text-ok')}>{hygieneLabels[v.hygiene]}</span>
                            ) : '—'}
                          </Td>
                          <Td className="max-w-[260px] text-muted">
                            {v.notes && <span className="block">{v.notes}</span>}
                            {v.patientNote && <span className="block text-rose-700">للمريض: {v.patientNote}</span>}
                            {!v.notes && !v.patientNote && '—'}
                          </Td>
                          {canWrite && (
                            <Td>
                              <DeleteButton
                                endpoint={`/api/ortho-visits/${v.id}`}
                                title="حذف الجلسة"
                                message={`سيتم حذف جلسة ${formatArabicDate(v.visitDate)}.`}
                                onDeleted={() => { load(); router.refresh(); }}
                              />
                            </Td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </TableWrap>
                )}
              </div>
            </CardBody>
          </Card>
        );
      })}

      {/* ——— نموذج ملف التقويم ——— */}
      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'تعديل ملف التقويم' : 'فتح ملف تقويم'}
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(null)}>إلغاء</Button>
            <Button onClick={saveTreatment} loading={busy}>حفظ</Button>
          </>
        }
      >
        {editing && (
          <TreatmentFields
            form={editing.form}
            errors={fieldErrors}
            onChange={(patch) => setEditing((e) => (e ? { ...e, form: { ...e.form, ...patch } } : e))}
          />
        )}
      </Modal>

      {/* ——— نموذج جلسة الضبط ——— */}
      <Modal
        open={!!visitFor}
        onClose={() => setVisitFor(null)}
        title="تسجيل جلسة ضبط"
        footer={
          <>
            <Button variant="ghost" onClick={() => setVisitFor(null)}>إلغاء</Button>
            <Button onClick={saveVisit} loading={busy}>حفظ الجلسة</Button>
          </>
        }
      >
        {visitFor && (
          <VisitFields
            treatment={visitFor.treatment}
            form={visitFor.form}
            errors={fieldErrors}
            onChange={(patch) => setVisitFor((v) => (v ? { ...v, form: { ...v.form, ...patch } } : v))}
          />
        )}
      </Modal>

      <datalist id="ortho-wires">{WIRES.map((w) => <option key={w} value={w} />)}</datalist>
      <datalist id="ortho-elastics">{ELASTICS.map((w) => <option key={w} value={w} />)}</datalist>
    </div>
  );
}

function Stat({ label, value, hint, tone }: { label: string; value: string; hint?: string; tone?: 'ok' | 'danger' }) {
  return (
    <div className="rounded-xl border border-line bg-canvas px-4 py-3">
      <p className="text-xs text-muted">{label}</p>
      <p className={cn('mt-1 text-[15px] font-semibold tabular-nums', tone === 'ok' && 'text-ok', tone === 'danger' && 'text-danger')}>{value}</p>
      {hint && <p className={cn('mt-0.5 text-xs', tone === 'danger' ? 'text-danger' : 'text-muted')}>{hint}</p>}
    </div>
  );
}

function TreatmentFields({
  form,
  errors,
  onChange,
}: {
  form: TreatmentForm;
  errors: Record<string, string>;
  onChange: (patch: Partial<TreatmentForm>) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <Label htmlFor="o-appliance">نوع الجهاز</Label>
        <Select id="o-appliance" value={form.appliance} onChange={(e) => onChange({ appliance: e.target.value as OrthoAppliance })}>
          {Object.entries(orthoApplianceLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </Select>
      </div>
      <div>
        <Label htmlFor="o-arch">الفك</Label>
        <Select id="o-arch" value={form.arch} onChange={(e) => onChange({ arch: e.target.value as OrthoArch })}>
          {Object.entries(orthoArchLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </Select>
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor="o-diagnosis">التشخيص</Label>
        <Input id="o-diagnosis" placeholder="مثال: صنف ثاني، ازدحام في الفك السفلي" value={form.diagnosis} onChange={(e) => onChange({ diagnosis: e.target.value })} error={errors.diagnosis} />
      </div>
      <div>
        <Label htmlFor="o-status">الحالة</Label>
        <Select id="o-status" value={form.status} onChange={(e) => onChange({ status: e.target.value as OrthoStatus })}>
          {Object.entries(orthoStatusLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </Select>
      </div>
      <div>
        <Label htmlFor="o-start">تاريخ التركيب</Label>
        <Input id="o-start" type="date" value={form.startDate} onChange={(e) => onChange({ startDate: e.target.value })} error={errors.startDate} />
      </div>
      <div>
        <Label htmlFor="o-months" required>المدة المتوقعة (بالأشهر)</Label>
        <Input id="o-months" type="number" min={1} max={72} value={form.expectedMonths} onChange={(e) => onChange({ expectedMonths: e.target.value })} error={errors.expectedMonths} />
      </div>
      <div>
        <Label htmlFor="o-weeks" required>الضبط كل (أسابيع)</Label>
        <Input id="o-weeks" type="number" min={1} max={26} value={form.adjustmentWeeks} onChange={(e) => onChange({ adjustmentWeeks: e.target.value })} error={errors.adjustmentWeeks} />
      </div>
      <div>
        <Label htmlFor="o-next">موعد الضبط القادم</Label>
        <Input id="o-next" type="date" value={form.nextVisitAt} onChange={(e) => onChange({ nextVisitAt: e.target.value })} error={errors.nextVisitAt} />
      </div>
      <div>
        <Label htmlFor="o-end">تاريخ الفك</Label>
        <Input id="o-end" type="date" value={form.endDate} onChange={(e) => onChange({ endDate: e.target.value })} error={errors.endDate} />
      </div>
      {form.appliance === 'CLEAR_ALIGNERS' && (
        <>
          <div>
            <Label htmlFor="o-aligners">عدد القوالب الكلي</Label>
            <Input id="o-aligners" type="number" min={1} value={form.totalAligners} onChange={(e) => onChange({ totalAligners: e.target.value })} error={errors.totalAligners} />
          </div>
          <div>
            <Label htmlFor="o-aligner-days">تبديل القالب كل (يوم)</Label>
            <Input id="o-aligner-days" type="number" min={3} max={60} value={form.alignerDays} onChange={(e) => onChange({ alignerDays: e.target.value })} error={errors.alignerDays} />
          </div>
        </>
      )}
      <div>
        <Label htmlFor="o-fee">كلفة التقويم الإجمالية ($)</Label>
        <Input id="o-fee" type="number" min={0} step="1" value={form.totalFee} onChange={(e) => onChange({ totalFee: e.target.value })} error={errors.totalFee} />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor="o-instructions">تعليمات للمريض</Label>
        <Textarea id="o-instructions" rows={3} placeholder="تظهر في حساب المريض: المطاطات، ساعات لبس القوالب، التنظيف، الأطعمة الممنوعة..." value={form.patientInstructions} onChange={(e) => onChange({ patientInstructions: e.target.value })} />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor="o-notes">ملاحظات خاصة</Label>
        <Textarea id="o-notes" rows={3} placeholder="لا تظهر للمريض" value={form.notes} onChange={(e) => onChange({ notes: e.target.value })} />
      </div>
    </div>
  );
}

function VisitFields({
  treatment,
  form,
  errors,
  onChange,
}: {
  treatment: OrthoTreatmentView;
  form: VisitForm;
  errors: Record<string, string>;
  onChange: (patch: Partial<VisitForm>) => void;
}) {
  const isAligners = treatment.appliance === 'CLEAR_ALIGNERS';
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <Label htmlFor="v-date" required>تاريخ الجلسة</Label>
        <Input id="v-date" type="date" value={form.visitDate} onChange={(e) => onChange({ visitDate: e.target.value })} error={errors.visitDate} />
      </div>
      <div>
        <Label htmlFor="v-hygiene">نظافة الفم</Label>
        <Select id="v-hygiene" value={form.hygiene} onChange={(e) => onChange({ hygiene: e.target.value })}>
          <option value="">—</option>
          <option value="3">جيدة</option>
          <option value="2">مقبولة</option>
          <option value="1">ضعيفة</option>
        </Select>
      </div>
      {isAligners ? (
        <div className="sm:col-span-2">
          <Label htmlFor="v-aligner">رقم القالب الحالي</Label>
          <Input id="v-aligner" type="number" min={1} value={form.alignerNumber} onChange={(e) => onChange({ alignerNumber: e.target.value })} error={errors.alignerNumber} />
        </div>
      ) : (
        <>
          {treatment.arch !== 'LOWER' && (
            <div>
              <Label htmlFor="v-upper">السلك العلوي</Label>
              <Input id="v-upper" dir="ltr" list="ortho-wires" value={form.upperWire} onChange={(e) => onChange({ upperWire: e.target.value })} />
            </div>
          )}
          {treatment.arch !== 'UPPER' && (
            <div>
              <Label htmlFor="v-lower">السلك السفلي</Label>
              <Input id="v-lower" dir="ltr" list="ortho-wires" value={form.lowerWire} onChange={(e) => onChange({ lowerWire: e.target.value })} />
            </div>
          )}
        </>
      )}
      <div className="sm:col-span-2">
        <Label htmlFor="v-elastics">المطاطات حتى الجلسة القادمة</Label>
        <Input id="v-elastics" list="ortho-elastics" value={form.elastics} onChange={(e) => onChange({ elastics: e.target.value })} />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor="v-patient-note">ملاحظة للمريض</Label>
        <Input id="v-patient-note" placeholder="تظهر في حسابه، مثال: الحاصرة على السن 24 انفكت، انتبه للأكل القاسي" value={form.patientNote} onChange={(e) => onChange({ patientNote: e.target.value })} />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor="v-notes">ملاحظات خاصة</Label>
        <Textarea id="v-notes" rows={2} value={form.notes} onChange={(e) => onChange({ notes: e.target.value })} />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor="v-next">موعد الضبط القادم</Label>
        <Input id="v-next" type="date" value={form.nextVisitAt} onChange={(e) => onChange({ nextVisitAt: e.target.value })} error={errors.nextVisitAt} />
        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted">
          {form.nextVisitAt ? <Smile size={13} /> : <AlertTriangle size={13} />}
          {form.nextVisitAt ? 'سيظهر هذا الموعد للمريض في حسابه.' : `إن تُرك فارغاً يُحسب تلقائياً بعد ${treatment.adjustmentWeeks} أسابيع من تاريخ الجلسة.`}
        </p>
      </div>
    </div>
  );
}
