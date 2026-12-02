import { prisma } from '@/lib/db';
import { guard } from '@/lib/guard';
import { handleRouteError, ok } from '@/lib/api';
import { audit } from '@/lib/audit';
import { clearDemoData, DEMO_PORTAL, hasDemoData, loadDemoData } from '@/services/demo.service';

/** GET — هل البيانات التجريبية محمّلة؟ */
export async function GET() {
  try {
    const { response } = await guard('settings.write');
    if (response) return response;
    return ok({ loaded: await hasDemoData(prisma), portal: DEMO_PORTAL });
  } catch (error) {
    return handleRouteError(error);
  }
}

/** POST — تحميل البيانات التجريبية للعرض. */
export async function POST(request: Request) {
  try {
    const { session, response } = await guard('settings.write');
    if (response) return response;
    const result = await loadDemoData(prisma);
    await audit({ userId: session.sub, action: 'CREATE', entity: 'DemoData', description: 'تحميل بيانات تجريبية', request });
    return ok(result, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}

/** DELETE — حذف كل البيانات التجريبية (المرضى DEMO- ومواعيدهم ودفعاتهم وملفات تقويمهم). */
export async function DELETE(request: Request) {
  try {
    const { session, response } = await guard('settings.write');
    if (response) return response;
    const result = await clearDemoData(prisma);
    await audit({ userId: session.sub, action: 'DELETE', entity: 'DemoData', description: 'حذف البيانات التجريبية', request });
    return ok(result);
  } catch (error) {
    return handleRouteError(error);
  }
}
