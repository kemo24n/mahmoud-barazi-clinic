import Link from 'next/link';
import { ArrowLeft, CalendarClock, CalendarPlus, ClipboardList, MapPin, Phone, Star, Wallet } from 'lucide-react';
import { prisma } from '@/lib/db';
import { getClinicSettings } from '@/services/availability.service';
import { getHoursSummary, getOpeningHoursSpec } from '@/services/hours.service';
import { Section } from '@/components/public/section';
import { Gallery } from '@/components/public/gallery';
import { FaqList } from '@/components/public/faq-list';
import { AlignVisual } from '@/components/public/align-visual';
import { Smile3D } from '@/components/three/smile-3d';
import { GALLERY, MEDIA } from '@/lib/media';
import { BRAND } from '@/lib/brand';
import { hasWhatsapp, whatsappLink, WA_MESSAGES } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';

const JOURNEY = [
  { step: '01', title: 'الفحص والسجلات', text: 'فحص الإطباق، صور وأشعة وطبعات. بعدها يشرح الدكتور الحالة والجهاز المناسب والمدة والكلفة.' },
  { step: '02', title: 'تركيب الجهاز', text: 'تركيب الحاصرات أو تسليم أول القوالب الشفافة، مع شرح التنظيف والأكل في الأيام الأولى.' },
  { step: '03', title: 'جلسات الضبط', text: 'مراجعة قصيرة كل 4 إلى 6 أسابيع لتبديل الأسلاك أو المطاطات ومتابعة حركة الأسنان.' },
  { step: '04', title: 'الفك والمثبّت', text: 'إزالة التقويم وتركيب مثبّت يحافظ على النتيجة، مع مراجعات متباعدة.' },
];

export default async function HomePage() {
  const [settings, categories, testimonials, faqs, dentist, hours, openingHours] = await Promise.all([
    getClinicSettings(),
    prisma.serviceCategory.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      include: { services: { where: { isActive: true }, orderBy: { sortOrder: 'asc' }, take: 3 } },
    }),
    prisma.testimonial.findMany({ where: { isActive: true }, take: 3 }),
    prisma.faq.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' }, take: 5 }),
    prisma.dentist.findFirst({ where: { isActive: true } }),
    getHoursSummary(),
    getOpeningHoursSpec(),
  ]);

  const openDays = hours.filter((h) => !h.closed);
  const mainHours = openDays[0]?.hours;
  const whatsapp = hasWhatsapp(settings.whatsapp);
  const photo = dentist?.photoUrl ?? MEDIA.doctor;

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Dentist',
    name: settings.clinicName,
    image: MEDIA.og,
    telephone: settings.phone,
    ...(settings.email ? { email: settings.email } : {}),
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings.address,
      addressLocality: BRAND.city,
      addressRegion: 'حلب',
      addressCountry: 'SY',
    },
    geo: { '@type': 'GeoCoordinates', latitude: settings.latitude, longitude: settings.longitude },
    openingHours,
    medicalSpecialty: 'Orthodontic',
    foundingDate: String(BRAND.since),
    founder: { '@type': 'Person', name: BRAND.doctorName },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />

      {/* ——— الواجهة الأولى ——— */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,theme(colors.rose.100),transparent_55%),radial-gradient(ellipse_at_bottom_right,theme(colors.orchid.50),transparent_60%)]" />
        <div className="container-page relative grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.05fr,0.95fr]">
          <div className="animate-rise">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-orchid-200 bg-white/70 px-3.5 py-1.5 text-xs text-orchid-700">
              <span className="h-1.5 w-1.5 rounded-full bg-orchid-500" />
              {settings.tagline ?? `عيادة تقويم أسنان — ${BRAND.district}، ${BRAND.city}`}
            </p>
            <h1 className="text-4xl font-bold leading-[1.3] sm:text-[54px]">{settings.heroTitle}</h1>
            <p className="mt-5 max-w-lg text-[15px] leading-8 text-muted">{settings.heroSubtitle}</p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/booking"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-orchid-500 px-7 text-sm font-medium text-white shadow-soft hover:bg-orchid-600"
              >
                احجز استشارة
              </Link>
              {whatsapp ? (
                <a
                  href={whatsappLink(WA_MESSAGES.booking, settings.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center gap-2 rounded-xl border border-orchid-200 bg-white/80 px-7 text-sm font-medium text-orchid-700 hover:bg-orchid-50"
                >
                  الحجز عبر واتساب
                </a>
              ) : (
                <a
                  href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`}
                  className="inline-flex h-12 items-center gap-2 rounded-xl border border-orchid-200 bg-white/80 px-7 text-sm font-medium text-orchid-700 hover:bg-orchid-50"
                >
                  <Phone size={16} /> <span dir="ltr">{settings.phone}</span>
                </a>
              )}
            </div>

            <dl className="mt-12 flex flex-wrap gap-x-10 gap-y-5 border-t border-line pt-7 text-sm">
              <div>
                <dt className="text-muted">منذ</dt>
                <dd className="mt-1 text-2xl font-semibold tabular-nums">{BRAND.since}</dd>
              </div>
              {mainHours && (
                <div>
                  <dt className="text-muted">الدوام</dt>
                  <dd className="mt-1 text-2xl font-semibold">{mainHours}</dd>
                </div>
              )}
              <div>
                <dt className="text-muted">الموقع</dt>
                <dd className="mt-1 text-2xl font-semibold">{BRAND.district}</dd>
              </div>
            </dl>
          </div>

          {/* نموذج ثلاثي الأبعاد: الأسنان تنتظم على السلك + شريط قبل/بعد (يظهر أولاً على الموبايل) */}
          <div className="relative order-first lg:order-none">
            <div className="relative overflow-hidden rounded-[2rem] border border-white/70 bg-gradient-to-b from-white via-white/90 to-orchid-50/80 shadow-lift">
              <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.95),transparent_65%)]" />
              <Smile3D className="aspect-[5/4] w-full" />
            </div>
            <div className="absolute -top-4 right-6 hidden rounded-2xl border border-line bg-white/95 px-4 py-3 shadow-soft backdrop-blur sm:block">
              <p className="text-[11px] text-muted">من حساب المريض · مثال</p>
              <p className="mt-0.5 text-sm font-semibold">الشهر 9 من 18</p>
              <div className="mt-2 h-1.5 w-40 overflow-hidden rounded-full bg-orchid-50">
                <div className="h-full w-1/2 rounded-full bg-gradient-to-l from-orchid-500 to-rose-400" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ——— الخدمات ——— */}
      <Section id="services" title="خدمات التقويم" lead="تقويم الأسنان والفكين للأطفال واليافعين والبالغين.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category, i) => (
            <article key={category.id} className="card group flex flex-col p-5">
              <span className="text-xs font-medium tabular-nums text-champagne-500">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-2 text-[17px] font-semibold">{category.name}</h3>
              <p className="mt-2 text-sm leading-7 text-muted">{category.description}</p>
              <ul className="mt-4 space-y-1.5 text-sm text-muted">
                {category.services.map((service) => (
                  <li key={service.id} className="flex items-center gap-2">
                    <span className="h-1 w-1 rounded-full bg-champagne-400" />
                    {service.name}
                  </li>
                ))}
              </ul>
              <Link href={`/services#${category.slug}`} className="mt-auto inline-flex items-center gap-1 pt-5 text-sm text-orchid-600">
                التفاصيل <ArrowLeft size={15} className="transition-transform group-hover:-translate-x-0.5" />
              </Link>
            </article>
          ))}
        </div>
      </Section>

      {/* ——— رحلة التقويم ——— */}
      <section className="bg-orchid-900 py-16 text-white sm:py-20">
        <div className="container-page">
          <div className="mb-10 max-w-xl">
            <h2 className="text-2xl font-semibold text-white sm:text-[28px]">كيف يسير العلاج؟</h2>
            <p className="mt-3 text-[15px] leading-8 text-white/70">التقويم علاج طويل. هذه مراحله من أول زيارة حتى المثبّت.</p>
          </div>
          <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {JOURNEY.map((item, i) => (
              <li key={item.step} className="relative rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <span className="text-3xl font-bold tabular-nums text-rose-300/90">{item.step}</span>
                <h3 className="mt-3 font-semibold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-7 text-white/70">{item.text}</p>
                {i < JOURNEY.length - 1 && (
                  <span aria-hidden className="absolute -left-3 top-9 hidden h-px w-6 bg-champagne-400/60 lg:block" />
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ——— حساب المريض ——— */}
      <Section>
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-semibold sm:text-[28px]">تقويمك أمامك من موبايلك</h2>
            <p className="mt-4 text-[15px] leading-8 text-muted">
              كل مريض تقويم في العيادة له حساب على الموقع برقم موبايله. يرى فيه الشهر الذي وصل إليه، موعد الضبط القادم،
              المطاطات المطلوبة، والمدفوع والمتبقي من كلفة العلاج.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/register" className="inline-flex h-11 items-center rounded-xl bg-orchid-500 px-6 text-sm font-medium text-white hover:bg-orchid-600">
                إنشاء حساب
              </Link>
              <Link href="/login" className="inline-flex h-11 items-center rounded-xl border border-line bg-white px-6 text-sm hover:bg-orchid-50">
                دخول
              </Link>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: CalendarClock, title: 'موعد الضبط القادم', text: 'يتحدّث تلقائياً بعد كل جلسة.' },
              { icon: ClipboardList, title: 'تعليمات بعد كل جلسة', text: 'المطاطات وأي ملاحظة من الدكتور.' },
              { icon: Wallet, title: 'الدفعات', text: 'الكلفة الكاملة، المدفوع، والمتبقي.' },
              { icon: CalendarPlus, title: 'حجز موعد', text: 'احجز موعداً جديداً من حسابك.' },
            ].map((item) => (
              <div key={item.title} className="card p-5">
                <item.icon size={20} className="text-orchid-500" />
                <h3 className="mt-3 text-sm font-semibold">{item.title}</h3>
                <p className="mt-1 text-sm leading-7 text-muted">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* ——— عن الدكتور ——— */}
      <section className="bg-rose-50/60 py-16 sm:py-20">
        <div className="container-page grid items-center gap-10 lg:grid-cols-[0.8fr,1.2fr]">
          <div className="relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-[2rem] border border-line bg-white">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt={`صورة ${BRAND.doctorName}`} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full flex-col items-center justify-center bg-gradient-to-br from-orchid-600 to-orchid-900 p-8 text-center text-white">
                <span className="text-6xl font-bold">{BRAND.wordmark}</span>
                <span className="mt-3 text-sm text-white/75">{BRAND.clinicName}</span>
                <span className="mt-8 h-px w-16 bg-champagne-400" />
                <span className="mt-4 text-xs tabular-nums text-white/60">حلب · {BRAND.since}</span>
              </div>
            )}
          </div>
          <div>
            <h2 className="text-2xl font-semibold sm:text-[28px]">{dentist?.fullName ?? BRAND.doctorName}</h2>
            <p className="mt-2 text-sm text-champagne-500">{dentist?.title}</p>
            <span className="mt-5 block h-px w-14 bg-champagne-400" />
            <p className="mt-6 text-[15px] leading-8 text-muted">{dentist?.bio}</p>
            {dentist?.philosophy && <p className="mt-4 text-[15px] leading-8 text-muted">{dentist.philosophy}</p>}
            <Link href="/about" className="mt-6 inline-flex items-center gap-1 text-sm text-orchid-600">
              المزيد عن الدكتور <ArrowLeft size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* ——— آراء المرضى: تظهر فقط عند إضافة آراء حقيقية ——— */}
      {testimonials.length > 0 && (
        <Section title="آراء المرضى">
          <div className="grid gap-5 lg:grid-cols-3">
            {testimonials.map((testimonial) => (
              <figure key={testimonial.id} className="card p-6">
                <div className="flex gap-0.5 text-champagne-400" aria-label={`${testimonial.rating} من 5`}>
                  {Array.from({ length: testimonial.rating }).map((_, i) => <Star key={i} size={15} fill="currentColor" />)}
                </div>
                <blockquote className="mt-4 text-sm leading-8 text-ink">{testimonial.text}</blockquote>
                <figcaption className="mt-4 text-sm text-muted">{testimonial.name}</figcaption>
              </figure>
            ))}
          </div>
        </Section>
      )}

      {/* ——— صور العيادة: تظهر عند إضافة صور حقيقية في lib/media.ts ——— */}
      {GALLERY.length > 0 && (
        <Section title="من داخل العيادة">
          <Gallery images={GALLERY} />
        </Section>
      )}

      {/* ——— الأسئلة الشائعة ——— */}
      {faqs.length > 0 && (
        <Section title="أسئلة يسألها المرضى قبل التقويم">
          <FaqList items={faqs} />
          <Link href="/faq" className="mt-6 inline-flex items-center gap-1 text-sm text-orchid-600">
            كل الأسئلة <ArrowLeft size={15} />
          </Link>
        </Section>
      )}

      {/* ——— موقع العيادة ——— */}
      <Section title="موقع العيادة" lead={settings.address}>
        <div className="overflow-hidden rounded-2xl border border-line">
          <iframe
            title="خريطة موقع العيادة"
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${settings.longitude - 0.01}%2C${settings.latitude - 0.008}%2C${settings.longitude + 0.01}%2C${settings.latitude + 0.008}&layer=mapnik&marker=${settings.latitude}%2C${settings.longitude}`}
            className="h-[360px] w-full"
            loading="lazy"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <a
            href={settings.mapUrl ?? `https://maps.google.com/?q=${settings.latitude},${settings.longitude}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-orchid-600"
          >
            <MapPin size={16} /> فتح الموقع على الخرائط
          </a>
          <a href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-2 text-orchid-600">
            <Phone size={16} /> <span dir="ltr">{settings.phone}</span>
          </a>
        </div>
      </Section>

      {/* ——— دعوة للحجز ——— */}
      <section className="container-page pb-20">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-l from-orchid-800 to-orchid-500 px-8 py-12 text-white sm:px-12">
          <div aria-hidden className="pointer-events-none absolute -left-10 bottom-0 hidden w-[420px] opacity-25 md:block">
            <AlignVisual />
          </div>
          <h2 className="relative max-w-lg text-2xl font-semibold leading-relaxed text-white sm:text-3xl">ابدأ باستشارة</h2>
          <p className="relative mt-3 max-w-md text-sm leading-7 text-white/85">
            في الزيارة الأولى تعرف إن كانت أسنانك تحتاج تقويماً، وما الجهاز المناسب، وكم ستستغرق.
          </p>
          {mainHours && (
            <p className="relative mt-2 text-sm text-white/70">
              {openDays[0].days}: {mainHours}
            </p>
          )}
          <div className="relative mt-7 flex flex-wrap gap-3">
            <Link href="/booking" className="inline-flex h-12 items-center rounded-xl bg-white px-7 text-sm font-medium text-orchid-700">
              حجز موعد
            </Link>
            {whatsapp && (
              <a
                href={whatsappLink(WA_MESSAGES.booking, settings.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center rounded-xl border border-white/60 px-7 text-sm font-medium"
              >
                الحجز عبر واتساب
              </a>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
