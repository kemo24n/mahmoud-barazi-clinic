import Link from 'next/link';
import type { Metadata } from 'next';
import { prisma } from '@/lib/db';
import { Section } from '@/components/public/section';
import { AlignVisual } from '@/components/public/align-visual';
import { BRAND } from '@/lib/brand';
import { MEDIA } from '@/lib/media';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'عن الدكتور',
  description: 'الدكتور محمود نصوح البرازي، طبيب تقويم الأسنان ومؤسس عيادة نسق لتقويم الأسنان في حلب منذ 2007.',
};

export default async function AboutPage() {
  const dentist = await prisma.dentist.findFirst({ where: { isActive: true } });
  if (!dentist) {
    return <Section title="عن الدكتور"><p className="text-muted">لم تُضَف بيانات الدكتور بعد.</p></Section>;
  }
  const photo = dentist.photoUrl ?? MEDIA.doctor;

  const blocks = [
    { title: 'الدراسة', items: dentist.education },
    { title: 'الشهادات', items: dentist.certifications },
    { title: 'العلاجات في العيادة', items: dentist.specializations },
    { title: 'اللغات', items: dentist.languages },
    { title: 'العضويات', items: dentist.memberships },
    { title: 'التكريمات', items: dentist.awards },
  ].filter((block) => block.items.length > 0);

  return (
    <>
      <Section>
        <div className="grid items-start gap-10 lg:grid-cols-[0.9fr,1.1fr]">
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-line">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt={`صورة ${dentist.fullName}`} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full flex-col justify-between bg-gradient-to-br from-orchid-600 to-orchid-900 p-8 text-white">
                <div>
                  <span className="text-xs text-white/60">منذ {BRAND.since}</span>
                  <p className="mt-2 text-5xl font-bold">{BRAND.wordmark}</p>
                  <p className="mt-2 text-sm text-white/75">{BRAND.clinicName}</p>
                </div>
                <div className="rounded-2xl bg-white/95 p-5">
                  <AlignVisual />
                </div>
              </div>
            )}
          </div>
          <div>
            <h1 className="text-3xl font-semibold sm:text-4xl">{dentist.fullName}</h1>
            <p className="mt-3 text-sm text-champagne-500">{dentist.title}</p>
            <span className="mt-5 block h-px w-14 bg-champagne-400" />
            <p className="mt-6 text-[15px] leading-8 text-muted">{dentist.bio}</p>
            {dentist.philosophy && (
              <div className="mt-6 rounded-2xl border border-orchid-200 bg-orchid-50/60 p-5">
                <h2 className="text-sm font-semibold">طريقة العمل</h2>
                <p className="mt-2 text-sm leading-8 text-muted">{dentist.philosophy}</p>
              </div>
            )}
            <dl className="mt-8 grid grid-cols-2 gap-4 text-sm sm:max-w-sm">
              <div className="rounded-2xl border border-line bg-white p-4">
                <dt className="text-muted">تأسست العيادة</dt>
                <dd className="mt-1 text-xl font-semibold tabular-nums">{BRAND.since}</dd>
              </div>
              <div className="rounded-2xl border border-line bg-white p-4">
                <dt className="text-muted">الاختصاص</dt>
                <dd className="mt-1 text-xl font-semibold">التقويم</dd>
              </div>
            </dl>
            <Link href="/booking" className="mt-7 inline-flex h-11 items-center rounded-xl bg-orchid-500 px-6 text-sm font-medium text-white hover:bg-orchid-600">
              احجز استشارة
            </Link>
          </div>
        </div>
      </Section>

      {blocks.length > 0 && (
        <Section className="pt-0">
          <div className={blocks.length === 1 ? 'grid gap-5' : 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3'}>
            {blocks.map((block) => (
              <div key={block.title} className="card p-6">
                <h2 className="font-semibold">{block.title}</h2>
                <ul className={blocks.length === 1 ? 'mt-4 grid gap-x-8 gap-y-2 text-sm leading-7 text-muted sm:grid-cols-2 lg:grid-cols-3' : 'mt-3 space-y-2 text-sm leading-7 text-muted'}>
                  {block.items.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-champagne-400" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>
      )}
    </>
  );
}
