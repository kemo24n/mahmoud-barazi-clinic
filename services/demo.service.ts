/**
 * بيانات تجريبية لعرض النظام على الدكتور: مرضى تقويم بحالات مختلفة، جلسات ضبط، مواعيد، دفعات ورسائل.
 * كل سجل تجريبي معلَّم: رقم المريض يبدأ بـ DEMO- والرسائل بموضوع «تجريبي».
 * تُحمَّل وتُحذف من لوحة التحكم ← إعدادات العيادة، أو تلقائياً عند البناء إن كان SEED_DEMO=true.
 */
import type { PrismaClient, OrthoAppliance, OrthoStatus, AppointmentStatus, Gender, OrthoArch } from '@prisma/client';
import bcrypt from 'bcryptjs';

export const DEMO_PREFIX = 'DEMO-';
export const DEMO_PORTAL = { phone: '0991000001', password: 'Demo-Patient-2026' };

const DAY = 86400000;

type DemoPatient = {
  name: string;
  phone: string;
  gender: Gender;
  age: number;
  ortho?: {
    appliance: OrthoAppliance;
    arch: OrthoArch;
    status: OrthoStatus;
    diagnosis: string;
    monthsAgo: number | null; // تاريخ التركيب
    expectedMonths: number;
    weeks: number;
    fee: number;
    paid: number[];
    nextInDays: number | null;
    visits: number;
    aligners?: { total: number; days: number };
    instructions?: string;
    elastics?: string;
    lastNote?: string;
    endMonthsAgo?: number;
  };
  note?: string;
};

const PATIENTS: DemoPatient[] = [
  {
    name: 'ليان أحمد حلبي', phone: '0991000001', gender: 'FEMALE', age: 15,
    ortho: {
      appliance: 'CERAMIC', arch: 'BOTH', status: 'ACTIVE', diagnosis: 'صنف ثاني، ازدحام في الفك السفلي',
      monthsAgo: 9, expectedMonths: 18, weeks: 5, fee: 900, paid: [300, 100, 100, 100, 100], nextInDays: 3, visits: 7,
      instructions: 'نظّف الأسنان بعد كل وجبة بفرشاة التقويم. تجنّب المكسرات والعلكة والأطعمة القاسية.',
      elastics: 'مطاطات صنف ثاني', lastNote: 'المطاطات طوال اليوم ما عدا وقت الأكل',
    },
  },
  {
    name: 'عمر خالد الشامي', phone: '0991000002', gender: 'MALE', age: 17,
    ortho: {
      appliance: 'METAL', arch: 'BOTH', status: 'ACTIVE', diagnosis: 'عضة عميقة مع فراغات أمامية',
      monthsAgo: 16, expectedMonths: 15, weeks: 4, fee: 700, paid: [250, 100, 100], nextInDays: -6, visits: 13,
      instructions: 'المطاطات حسب التعليمات، والمراجعة في موعدها ضرورية.', lastNote: 'حاصرة السن 24 انفكت وأعيد تثبيتها',
    },
  },
  {
    name: 'سارة محمد قباني', phone: '0991000003', gender: 'FEMALE', age: 26,
    ortho: {
      appliance: 'CLEAR_ALIGNERS', arch: 'BOTH', status: 'ACTIVE', diagnosis: 'ازدحام خفيف في الفكين',
      monthsAgo: 4, expectedMonths: 12, weeks: 6, fee: 1800, paid: [800, 300], nextInDays: 10, visits: 3,
      aligners: { total: 24, days: 14 },
      instructions: 'البسي القوالب 22 ساعة يومياً، وانزعيها فقط للأكل والتنظيف.',
    },
  },
  {
    name: 'يزن عبد الرحمن', phone: '0991000004', gender: 'MALE', age: 9,
    ortho: {
      appliance: 'FUNCTIONAL', arch: 'UPPER', status: 'ACTIVE', diagnosis: 'عضة معكوسة أمامية، تقويم مبكر',
      monthsAgo: 3, expectedMonths: 9, weeks: 6, fee: 400, paid: [200, 100], nextInDays: 0, visits: 2,
      instructions: 'يُلبس الجهاز ليلاً ومعظم ساعات النهار. يُنظَّف بالفرشاة والماء البارد.',
    },
  },
  {
    name: 'ريم سامر الأتاسي', phone: '0991000005', gender: 'FEMALE', age: 22,
    ortho: {
      appliance: 'METAL', arch: 'BOTH', status: 'RETENTION', diagnosis: 'ازدحام شديد مع قلع ضواحك',
      monthsAgo: 24, expectedMonths: 20, weeks: 5, fee: 1000, paid: [400, 200, 200, 200], nextInDays: null, visits: 18,
      endMonthsAgo: 2, instructions: 'المثبّت المتحرك كل ليلة، والمثبّت السلكي ثابت خلف الأسنان الأمامية.',
    },
  },
  {
    name: 'أحمد نزار حداد', phone: '0991000006', gender: 'MALE', age: 14,
    ortho: {
      appliance: 'METAL', arch: 'BOTH', status: 'PLANNING', diagnosis: 'صنف ثاني مع بروز أمامي',
      monthsAgo: null, expectedMonths: 20, weeks: 5, fee: 850, paid: [], nextInDays: 2, visits: 0,
    },
  },
  {
    name: 'نور الهدى كيالي', phone: '0991000007', gender: 'FEMALE', age: 31,
    ortho: {
      appliance: 'CERAMIC', arch: 'BOTH', status: 'COMPLETED', diagnosis: 'فراغات أمامية',
      monthsAgo: 30, expectedMonths: 14, weeks: 5, fee: 750, paid: [300, 150, 150, 150], nextInDays: null, visits: 12, endMonthsAgo: 15,
    },
  },
  { name: 'محمد علي ناصر', phone: '0991000008', gender: 'MALE', age: 12, note: 'استشارة أولى، يحتاج سجلات تقويمية' },
];

const at = (base: Date, days: number, h: number, m = 0) => {
  const d = new Date(base.getTime() + days * DAY);
  d.setHours(h, m, 0, 0);
  return d;
};

/** يتجاوز يوم الجمعة (عطلة العيادة) */
const workday = (d: Date) => (d.getDay() === 5 ? new Date(d.getTime() + DAY) : d);

export async function hasDemoData(prisma: PrismaClient) {
  return (await prisma.patient.count({ where: { code: { startsWith: DEMO_PREFIX } } })) > 0;
}

export async function clearDemoData(prisma: PrismaClient) {
  const patients = await prisma.patient.findMany({ where: { code: { startsWith: DEMO_PREFIX } }, select: { id: true, userId: true } });
  const ids = patients.map((p) => p.id);
  const userIds = patients.map((p) => p.userId).filter((v): v is string => !!v);
  await prisma.$transaction([
    prisma.payment.deleteMany({ where: { patientId: { in: ids } } }),
    prisma.appointment.deleteMany({ where: { patientId: { in: ids } } }),
    prisma.patient.deleteMany({ where: { id: { in: ids } } }),
    prisma.user.deleteMany({ where: { id: { in: userIds }, role: 'PATIENT' } }),
    prisma.contactRequest.deleteMany({ where: { subject: { startsWith: 'تجريبي' } } }),
  ]);
  return { patients: ids.length };
}

export async function loadDemoData(prisma: PrismaClient) {
  if (await hasDemoData(prisma)) return { created: 0, already: true };

  const dentist = await prisma.dentist.findFirst({ where: { isActive: true }, orderBy: { createdAt: 'asc' } });
  if (!dentist) throw new Error('لا يوجد طبيب مسجّل بعد.');
  const services = await prisma.service.findMany();
  const svc = (slug: string) => services.find((s) => s.slug === slug) ?? services[0] ?? null;

  const now = new Date();
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  let apptSeq = 0;
  const usedSlots = new Set(
    (await prisma.appointment.findMany({ where: { startsAt: { gte: new Date(now.getTime() - 400 * DAY) } }, select: { startsAt: true } })).map((a) =>
      a.startsAt.getTime(),
    ),
  );

  async function appointment(patientId: string, start: Date, slug: string, status: AppointmentStatus, reason?: string) {
    let s = workday(start);
    while (usedSlots.has(s.getTime())) s = new Date(s.getTime() + 20 * 60000);
    usedSlots.add(s.getTime());
    const service = svc(slug);
    apptSeq += 1;
    const stamp = `${String(s.getFullYear()).slice(2)}${String(s.getMonth() + 1).padStart(2, '0')}${String(s.getDate()).padStart(2, '0')}`;
    return prisma.appointment.create({
      data: {
        code: `DEMO-${stamp}-${String(apptSeq).padStart(3, '0')}`,
        patientId,
        dentistId: dentist!.id,
        serviceId: service?.id ?? null,
        startsAt: s,
        endsAt: new Date(s.getTime() + (service?.durationMin ?? 20) * 60000),
        status,
        reason: reason ?? null,
      },
    });
  }

  const portalHash = await bcrypt.hash(DEMO_PORTAL.password, 10);
  let todayHour = 13;

  for (const [i, p] of PATIENTS.entries()) {
    const birth = new Date(now.getFullYear() - p.age, (i * 3) % 12, 5 + i);
    const user =
      i === 0
        ? await prisma.user.upsert({
            where: { phone: `963${DEMO_PORTAL.phone.slice(1)}` },
            update: {},
            create: { phone: `963${DEMO_PORTAL.phone.slice(1)}`, passwordHash: portalHash, fullName: p.name, role: 'PATIENT' },
          })
        : null;

    const patient = await prisma.patient.create({
      data: {
        code: `${DEMO_PREFIX}${String(i + 1).padStart(2, '0')}`,
        fullName: p.name,
        phone: `963${p.phone.slice(1)}`,
        gender: p.gender,
        birthDate: birth,
        notes: 'بيانات تجريبية للعرض — تُحذف من إعدادات العيادة',
        userId: user?.id,
        registeredAt: new Date(now.getTime() - ((p.ortho?.monthsAgo ?? 0) + 1) * 30 * DAY),
        medicalHistory: { create: { allergies: i === 2 ? 'حساسية من البنسلين' : null } },
        dentalHistory: { create: { orthodonticHistory: i === 4 ? 'تقويم سابق غير مكتمل بعمر 13' : null } },
      },
    });

    if (!p.ortho) {
      await appointment(patient.id, at(today, 1, 17, 0), 'consultation', 'CONFIRMED', p.note);
      continue;
    }

    const o = p.ortho;
    const start = o.monthsAgo !== null ? new Date(now.getTime() - o.monthsAgo * 30.44 * DAY) : null;
    const end = o.endMonthsAgo !== undefined ? new Date(now.getTime() - o.endMonthsAgo * 30.44 * DAY) : null;
    const next = o.nextInDays !== null ? at(today, o.nextInDays, 0) : null;

    const treatment = await prisma.orthoTreatment.create({
      data: {
        patientId: patient.id,
        appliance: o.appliance,
        arch: o.arch,
        status: o.status,
        diagnosis: o.diagnosis,
        startDate: start,
        expectedMonths: o.expectedMonths,
        endDate: end,
        adjustmentWeeks: o.weeks,
        nextVisitAt: next,
        totalAligners: o.aligners?.total ?? null,
        alignerDays: o.aligners?.days ?? null,
        totalFee: o.fee,
        patientInstructions: o.instructions ?? null,
        notes: i === 1 ? 'يتأخر عن المواعيد، التواصل مع الأهل' : null,
        createdAt: start ? new Date(start.getTime() - 10 * DAY) : now,
      },
    });

    // جلسات الضبط: تتوزع من التركيب حتى آخر جلسة قبل اليوم (أو حتى الفك)
    const wiresU = ['0.014 NiTi', '0.016 NiTi', '0.018 NiTi', '0.016×0.022 NiTi', '0.017×0.025 NiTi', '0.019×0.025 NiTi', '0.019×0.025 SS'];
    const wiresL = ['0.012 NiTi', '0.014 NiTi', '0.016 NiTi', '0.016×0.022 NiTi', '0.017×0.025 NiTi', '0.019×0.025 NiTi', '0.019×0.025 SS'];
    if (start && o.visits > 0) {
      const lastVisit = end ?? (next ? new Date(Math.min(now.getTime() - 5 * DAY, next.getTime() - o.weeks * 7 * DAY)) : new Date(now.getTime() - 20 * DAY));
      const span = Math.max(1, lastVisit.getTime() - start.getTime());
      for (let v = 0; v < o.visits; v++) {
        const date = new Date(start.getTime() + (span * v) / Math.max(1, o.visits - 1));
        date.setHours(14 + (v % 5), 0, 0, 0);
        const stage = Math.min(wiresU.length - 1, Math.floor((v / Math.max(1, o.visits - 1)) * (wiresU.length - 1)));
        const isLast = v === o.visits - 1;
        await prisma.orthoVisit.create({
          data: {
            treatmentId: treatment.id,
            visitDate: date,
            upperWire: o.appliance === 'CLEAR_ALIGNERS' || o.arch === 'LOWER' ? null : wiresU[stage],
            lowerWire: o.appliance === 'CLEAR_ALIGNERS' || o.arch === 'UPPER' || o.appliance === 'FUNCTIONAL' ? null : wiresL[stage],
            alignerNumber: o.aligners ? 1 + Math.round(v * 3) : null,
            elastics: isLast ? o.elastics ?? null : null,
            hygiene: [3, 2, 3, 3, 1, 3, 2][v % 7],
            notes: v === 0 ? (o.appliance === 'CLEAR_ALIGNERS' ? 'تسليم أول القوالب' : 'تركيب الجهاز') : null,
            patientNote: isLast ? o.lastNote ?? null : null,
          },
        });
        await prisma.appointment
          .create({
            data: {
              code: `DEMO-V${String(i + 1).padStart(2, '0')}${String(v + 1).padStart(2, '0')}`,
              patientId: patient.id,
              dentistId: dentist.id,
              serviceId: svc(v === 0 ? (o.appliance === 'CLEAR_ALIGNERS' ? 'clear-aligners' : 'metal-braces') : 'adjustment')?.id ?? null,
              startsAt: date,
              endsAt: new Date(date.getTime() + 20 * 60000),
              status: 'COMPLETED',
            },
          })
          .catch(() => null); // تجاهل تعارض نادر في نفس الوقت
      }
    }

    // الدفعات
    for (const [k, amount] of o.paid.entries()) {
      const paidAt = start ? new Date(start.getTime() + k * 60 * DAY) : new Date(now.getTime() - 3 * DAY);
      await prisma.payment.create({
        data: { patientId: patient.id, amount, method: k % 3 === 2 ? 'TRANSFER' : 'CASH', paidAt: paidAt > now ? now : paidAt, notes: k === 0 ? 'دفعة أولى' : 'قسط شهري' },
      });
    }

    // مواعيد قادمة: الضبط القادم (اليوم أو هذا الأسبوع)
    if (next && o.nextInDays !== null && o.nextInDays >= 0) {
      const hour = o.nextInDays === 0 ? todayHour++ : 15 + (i % 4);
      await appointment(patient.id, at(today, o.nextInDays, hour, o.nextInDays === 0 ? 20 : 0), o.status === 'PLANNING' ? 'metal-braces' : 'adjustment', 'CONFIRMED');
    }
  }

  // موعدان إضافيان اليوم ليمتلئ جدول اليوم
  const first = await prisma.patient.findFirst({ where: { code: `${DEMO_PREFIX}01` } });
  const third = await prisma.patient.findFirst({ where: { code: `${DEMO_PREFIX}03` } });
  if (first) await appointment(first.id, at(today, 0, 16, 0), 'adjustment', 'BOOKED', 'انفكاك حاصرة');
  if (third) await appointment(third.id, at(today, 0, 18, 40), 'clear-aligners', 'CONFIRMED', 'استلام القوالب 7 إلى 9');

  // حالة وملاحظة سريرية لمريضة التثبيت
  const reem = await prisma.patient.findFirst({ where: { code: `${DEMO_PREFIX}05` } });
  if (reem) {
    await prisma.clinicalNote.create({
      data: {
        patientId: reem.id,
        dentistId: dentist.id,
        content: 'فك التقويم وتركيب مثبت سلكي ثابت للأسنان الأمامية السفلية ومثبت شفاف علوي.',
        recommendations: 'المثبت الشفاف كل ليلة، مراجعة بعد 3 أشهر.',
        visibleToPatient: true,
      },
    });
  }

  // رسائل من نموذج التواصل
  await prisma.contactRequest.createMany({
    data: [
      { name: 'أم يزن', phone: '963991000010', subject: 'تجريبي — استفسار', message: 'ابني عمره 8 سنوات وأسنانه الأمامية مائلة، متى نبدأ التقويم؟' },
      { name: 'هبة الصباغ', phone: '963991000011', subject: 'تجريبي — التقويم الشفاف', message: 'هل التقويم الشفاف مناسب للازدحام الخفيف؟ وكم المدة تقريباً؟' },
    ],
  });

  return { created: PATIENTS.length, already: false };
}
