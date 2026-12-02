import { prisma } from '@/lib/db';
import { guard } from '@/lib/guard';
import { handleRouteError, ok } from '@/lib/api';
import { audit } from '@/lib/audit';

type Params = { params: Promise<{ id: string }> };

/** DELETE — حذف جلسة ضبط سُجّلت بالخطأ. */
export async function DELETE(request: Request, props: Params) {
  const params = await props.params;
  try {
    const { session, response } = await guard('clinical.write');
    if (response) return response;
    const visit = await prisma.orthoVisit.delete({ where: { id: params.id }, include: { treatment: { select: { patientId: true } } } });
    await audit({ userId: session.sub, action: 'DELETE', entity: 'OrthoVisit', entityId: visit.id, patientId: visit.treatment.patientId, description: 'حذف جلسة ضبط تقويم', request });
    return ok({ deleted: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
