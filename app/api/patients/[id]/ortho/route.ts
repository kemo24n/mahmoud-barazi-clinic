import { prisma } from '@/lib/db';
import { guard } from '@/lib/guard';
import { orthoTreatmentSchema } from '@/lib/validation';
import { ERROR_MESSAGES, fail, handleRouteError, ok } from '@/lib/api';
import { audit } from '@/lib/audit';
import { getPatientOrtho, getProgressPhotos } from '@/services/ortho.service';
import { orthoApplianceLabels } from '@/lib/labels';

type Params = { params: Promise<{ id: string }> };

/** GET — ملف التقويم الكامل للمريض (للطبيب فقط). */
export async function GET(_request: Request, props: Params) {
  const params = await props.params;
  try {
    const { response } = await guard('clinical.read');
    if (response) return response;
    const [treatments, photos] = await Promise.all([getPatientOrtho(params.id, true), getProgressPhotos(params.id)]);
    return ok({ treatments, photos });
  } catch (error) {
    return handleRouteError(error);
  }
}

/** POST — فتح ملف تقويم جديد للمريض. */
export async function POST(request: Request, props: Params) {
  const params = await props.params;
  try {
    const { session, response } = await guard('clinical.write');
    if (response) return response;

    const patient = await prisma.patient.findFirst({ where: { id: params.id, deletedAt: null }, select: { id: true } });
    if (!patient) return fail(ERROR_MESSAGES.notFound, 404);

    const body = orthoTreatmentSchema.parse(await request.json());
    const created = await prisma.orthoTreatment.create({ data: { ...body, patientId: patient.id } });

    await audit({
      userId: session.sub,
      action: 'CREATE',
      entity: 'OrthoTreatment',
      entityId: created.id,
      patientId: patient.id,
      description: `فتح ملف تقويم: ${orthoApplianceLabels[created.appliance]}`,
      request,
    });
    return ok({ id: created.id }, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
