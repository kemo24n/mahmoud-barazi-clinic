import { prisma } from '@/lib/db';

/**
 * ملف التقويم لمريض واحد: المعالجات مع الجلسات، والمبلغ المدفوع منذ بدء كل معالجة.
 * includePrivate=false يحذف ملاحظات الطبيب الخاصة (لبوابة المريض).
 */
export async function getPatientOrtho(patientId: string, includePrivate: boolean) {
  const treatments = await prisma.orthoTreatment.findMany({
    where: { patientId, deletedAt: null },
    orderBy: { createdAt: 'desc' },
    include: { visits: { orderBy: { visitDate: 'desc' } } },
  });

  const payments = await prisma.payment.findMany({
    where: { patientId, deletedAt: null },
    select: { amount: true, paidAt: true },
  });

  return treatments.map((t) => {
    // المدفوع لهذه المعالجة = كل دفعات المريض منذ إنشاء ملف التقويم
    const since = t.startDate && t.startDate < t.createdAt ? t.startDate : t.createdAt;
    const paid = payments
      .filter((p) => p.paidAt >= new Date(since.getTime() - 60 * 24 * 3600 * 1000))
      .reduce((sum, p) => sum + Number(p.amount), 0);
    const totalFee = t.totalFee === null ? null : Number(t.totalFee);

    return {
      id: t.id,
      appliance: t.appliance,
      arch: t.arch,
      status: t.status,
      diagnosis: t.diagnosis,
      startDate: t.startDate?.toISOString() ?? null,
      expectedMonths: t.expectedMonths,
      endDate: t.endDate?.toISOString() ?? null,
      adjustmentWeeks: t.adjustmentWeeks,
      nextVisitAt: t.nextVisitAt?.toISOString() ?? null,
      totalAligners: t.totalAligners,
      alignerDays: t.alignerDays,
      totalFee,
      currency: t.currency,
      paid,
      remaining: totalFee === null ? null : Math.max(0, totalFee - paid),
      patientInstructions: t.patientInstructions,
      notes: includePrivate ? t.notes : null,
      createdAt: t.createdAt.toISOString(),
      visits: t.visits.map((v) => ({
        id: v.id,
        visitDate: v.visitDate.toISOString(),
        upperWire: v.upperWire,
        lowerWire: v.lowerWire,
        elastics: v.elastics,
        alignerNumber: v.alignerNumber,
        hygiene: v.hygiene,
        notes: includePrivate ? v.notes : null,
        patientNote: v.patientNote,
      })),
    };
  });
}

export type OrthoTreatmentView = Awaited<ReturnType<typeof getPatientOrtho>>[number];

/** أول صورة «قبل» وآخر صورة «بعد» (أو آخر صورة سريرية) للمريض — لعرض المقارنة. */
export async function getProgressPhotos(patientId: string) {
  const images = await prisma.patientFile.findMany({
    where: { patientId, deletedAt: null, mimeType: { startsWith: 'image/' }, kind: { in: ['BEFORE', 'AFTER', 'CLINICAL'] } },
    orderBy: { createdAt: 'asc' },
    select: { id: true, kind: true, createdAt: true, takenAt: true },
  });
  const before = images.find((f) => f.kind === 'BEFORE');
  const after = [...images].reverse().find((f) => f.kind === 'AFTER') ?? [...images].reverse().find((f) => f.kind === 'CLINICAL');
  if (!before || !after || before.id === after.id) return null;
  return {
    before: { id: before.id, date: (before.takenAt ?? before.createdAt).toISOString() },
    after: { id: after.id, date: (after.takenAt ?? after.createdAt).toISOString(), isFinal: after.kind === 'AFTER' },
  };
}
