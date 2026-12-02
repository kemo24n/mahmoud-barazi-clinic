import { prisma } from '@/lib/db';
import { guard } from '@/lib/guard';
import { orthoTreatmentSchema } from '@/lib/validation';
import { handleRouteError, ok } from '@/lib/api';
import { audit } from '@/lib/audit';

type Params = { params: Promise<{ id: string }> };

/** PATCH — تعديل ملف التقويم (الحالة، المدة، الكلفة، التعليمات...). */
export async function PATCH(request: Request, props: Params) {
  const params = await props.params;
  try {
    const { session, response } = await guard('clinical.write');
    if (response) return response;

    const body = orthoTreatmentSchema.partial().parse(await request.json());
    const current = await prisma.orthoTreatment.findFirstOrThrow({ where: { id: params.id, deletedAt: null } });

    // عند الانتقال إلى التثبيت أو الانتهاء بدون تاريخ فك، نعتبر اليوم تاريخ الفك
    const finishing = (body.status === 'RETENTION' || body.status === 'COMPLETED') && !current.endDate && body.endDate === undefined;
    // عند التفعيل بدون تاريخ تركيب، نعتبر اليوم تاريخ التركيب
    const starting = body.status === 'ACTIVE' && !current.startDate && !body.startDate;

    const updated = await prisma.orthoTreatment.update({
      where: { id: current.id },
      data: {
        ...body,
        ...(finishing ? { endDate: new Date(), nextVisitAt: null } : {}),
        ...(starting ? { startDate: new Date() } : {}),
      },
    });

    await audit({ userId: session.sub, action: 'UPDATE', entity: 'OrthoTreatment', entityId: updated.id, patientId: updated.patientId, description: 'تعديل ملف التقويم', request });
    return ok({ id: updated.id });
  } catch (error) {
    return handleRouteError(error);
  }
}

/** DELETE — أرشفة ملف التقويم (حذف ناعم). */
export async function DELETE(request: Request, props: Params) {
  const params = await props.params;
  try {
    const { session, response } = await guard('clinical.write');
    if (response) return response;
    const updated = await prisma.orthoTreatment.update({ where: { id: params.id }, data: { deletedAt: new Date() } });
    await audit({ userId: session.sub, action: 'DELETE', entity: 'OrthoTreatment', entityId: updated.id, patientId: updated.patientId, description: 'أرشفة ملف التقويم', request });
    return ok({ archived: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
