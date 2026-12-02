import { requireRole } from '@/lib/auth/session';
import { CareGuide } from '@/components/ortho/care-guide';
import { getClinicSettings } from '@/services/availability.service';

export const metadata = { title: 'دليل التقويم' };
export const dynamic = 'force-dynamic';

export default async function PortalGuidePage() {
  await requireRole('PATIENT');
  const settings = await getClinicSettings();
  return (
    <div className="animate-rise space-y-4">
      <p className="text-sm leading-7 text-muted">نصائح عامة لكل مريض تقويم. تعليمات الدكتور الخاصة بك في صفحة «تقويمي» تأتي أولاً.</p>
      <CareGuide phone={settings.phone} />
    </div>
  );
}
