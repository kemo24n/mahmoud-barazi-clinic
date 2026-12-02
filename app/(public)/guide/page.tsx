import type { Metadata } from 'next';
import { Section } from '@/components/public/section';
import { CareGuide } from '@/components/ortho/care-guide';
import { getClinicSettings } from '@/services/availability.service';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'دليل مريض التقويم',
  description: 'نصائح لمرضى التقويم: الأكل، تنظيف الأسنان، المطاطات، التقويم الشفاف، المثبّت، وماذا تفعل إذا انفكّت حاصرة أو آذاك السلك.',
};

export default async function GuidePage() {
  const settings = await getClinicSettings();
  return (
    <Section>
      <h1 className="text-3xl font-semibold sm:text-4xl">دليل مريض التقويم</h1>
      <p className="mt-4 max-w-2xl text-[15px] leading-8 text-muted">
        نصائح عامة لكل مريض تقويم. تعليمات الدكتور الخاصة بحالتك تظهر في حسابك وتأتي قبل أي نصيحة عامة.
      </p>
      <span className="mb-10 mt-5 block h-px w-14 bg-champagne-400" />
      <CareGuide phone={settings.phone} />
    </Section>
  );
}
