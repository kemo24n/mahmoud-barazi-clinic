import { prisma } from '@/lib/db';
import { guard } from '@/lib/guard';
import { orthoVisitSchema } from '@/lib/validation';
import { handleRouteError, ok } from '@/lib/api';
import { audit } from '@/lib/audit';
import { nextAdjustmentDate } from '@/lib/ortho';

type Params = { params: Promise<{ id: string }> };

/** POST — تسجيل جلسة ضبط، وتحديث موعد الضبط القادم تلقائياً. */
export async function POST(request: Request, props: Params) {
  const params = await props.params;
  try {
    const { session, response } = await guard('clinical.write');
    if (response) return response;

    const treatment = await prisma.orthoTreatment.findFirstOrThrow({ where: { id: params.id, deletedAt: null } });
    const { nextVisitAt, ...visit } = orthoVisitSchema.parse(await request.json());

    const next = nextVisitAt ?? nextAdjustmentDate(visit.visitDate, treatment.adjustmentWeeks);

    const [created] = await prisma.$transaction([
      prisma.orthoVisit.create({ data: { ...visit, treatmentId: treatment.id } }),
      prisma.orthoTreatment.update({
        where: { id: treatment.id },
        data: {
          nextVisitAt: treatment.status === 'COMPLETED' ? null : next,
          // أول جلسة على ملف قيد التخطيط تعني أن التقويم رُكِّب
          ...(treatment.status === 'PLANNING' ? { status: 'ACTIVE', startDate: treatment.startDate ?? visit.visitDate } : {}),
        },
      }),
    ]);

    await audit({ userId: session.sub, action: 'CREATE', entity: 'OrthoVisit', entityId: created.id, patientId: treatment.patientId, description: 'تسجيل جلسة ضبط تقويم', request });
    return ok({ id: created.id, nextVisitAt: next.toISOString() }, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
