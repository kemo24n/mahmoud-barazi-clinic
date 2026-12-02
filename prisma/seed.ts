/**
 * التهيئة الأولى لعيادة نسق لتقويم الأسنان (د. محمود نصوح البرازي).
 * Production seed — real clinic info only. NO fake patients, NO fake reviews, NO demo accounts.
 *
 *   npm run seed
 *
 * حساب واحد فقط للإدارة (الدكتور محمود):
 *   - SEED_ADMIN_PHONE     رقم موبايل الدكتور للدخول (إلزامي، مثل 09XXXXXXXX)
 *   - SEED_ADMIN_PASSWORD  (إن تُرك فارغاً تُولَّد كلمة قوية عشوائياً وتُطبع مرة واحدة)
 * يُطلب تغيير كلمة المرور عند أول دخول. لا توجد أي بيانات مرضى أو مواعيد.
 */
import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import { ADULT_TEETH } from '../lib/teeth';
import { SERVICE_IMAGES } from '../lib/media';
import { normalizeSyrianMobile } from '../lib/utils';
import { loadDemoData } from '../services/demo.service';

const prisma = new PrismaClient();
const isProd = process.env.NODE_ENV === 'production';

function strongPassword() {
  // 18 حرفاً من أبجدية لا تحتوي على أحرف متشابهة، مع ضمان وجود رقم ورمز
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const bytes = randomBytes(16);
  let out = '';
  for (const b of bytes) out += alphabet[b % alphabet.length];
  return `${out}#7`;
}

function isWeak(password: string) {
  return (
    password.length < 10 ||
    !/[a-z]/.test(password) ||
    !/[A-Z]/.test(password) ||
    !/\d/.test(password) ||
    ['ChangeMe123!', 'Patient123!', 'Password123!', 'Admin123!'].includes(password)
  );
}


async function main() {
  console.log('⏳ تهيئة بيانات عيادة نسق لتقويم الأسنان...');

  // 1) التحقق من المتغيرات قبل كتابة أي شيء — حتى لا تبقى قاعدة البيانات نصف مهيّأة
  if (!process.env.SEED_ADMIN_PHONE) {
    throw new Error('SEED_ADMIN_PHONE مطلوب: رقم موبايل الدكتور للدخول إلى لوحة التحكم، مثل 09XXXXXXXX');
  }
  const adminPhone = normalizeSyrianMobile(process.env.SEED_ADMIN_PHONE);
  if (!adminPhone) throw new Error('SEED_ADMIN_PHONE يجب أن يكون رقم موبايل سوري مثل 09XXXXXXXX');
  const provided = process.env.SEED_ADMIN_PASSWORD;
  if (provided && isWeak(provided)) {
    if (isProd) throw new Error('SEED_ADMIN_PASSWORD ضعيفة. استخدم 10 أحرف على الأقل مع حرف كبير وصغير ورقم.');
    console.warn('⚠️  SEED_ADMIN_PASSWORD ضعيفة — مقبولة فقط في بيئة التطوير.');
  }
  const adminPassword = provided || strongPassword();


  // 2) التهيئة كاملة مسبقاً؟ لا نعيد أي بيانات عدّلها أو حذفها الدكتور.
  //    إن توقفت تهيئة سابقة في منتصفها، تُستكمل الأجزاء الناقصة فقط.
  const [hasSettings, dentistCount, categoryCount] = await Promise.all([
    prisma.clinicSettings.findUnique({ where: { id: 'singleton' } }),
    prisma.dentist.count(),
    prisma.serviceCategory.count(),
  ]);
  if (hasSettings && dentistCount > 0 && categoryCount > 0) {
    console.log('✅ العيادة مهيّأة مسبقاً — لا تغيير.');
    return;
  }

  // ---------- إعدادات العيادة (من صفحة العيادة على فيسبوك) ----------
  const clinic = {
    clinicName: 'عيادة نسق لتقويم الأسنان',
    dentistName: 'د. محمود نصوح البرازي',
    tagline: 'عيادة تقويم أسنان — الشهباء الجديدة، حلب',
    phone: '021 262 2292',
    // رقم واتساب العيادة يُضاف من لوحة التحكم ← إعدادات العيادة (أزرار واتساب مخفية حتى إضافته)
    whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '',
    email: 'mahmoud_b79@hotmail.com',
    address: 'حلب، الشهباء الجديدة، نزلة الغزالي باتجاه دوار المشفى الطبي العربي، أمام صيدلية خياطة',
    // تقريبي لحي الشهباء الجديدة — يُعدَّل من لوحة التحكم بعد أخذ دبوس خرائط جوجل الدقيق للعيادة
    latitude: 36.229,
    longitude: 37.113,
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent('عيادة نسق لتقويم الأسنان الشهباء الجديدة حلب'),
    instagram: '',
    facebook: 'https://www.facebook.com/people/%D8%B9%D9%8A%D8%A7%D8%AF%D8%A9-%D9%86%D8%B3%D9%82-%D9%84%D8%AA%D9%82%D9%88%D9%8A%D9%85-%D8%A7%D9%84%D8%A3%D8%B3%D9%86%D8%A7%D9%86-%D8%A7%D9%84%D8%AF%D9%83%D8%AA%D9%88%D8%B1-%D9%85%D8%AD%D9%85%D9%88%D8%AF-%D9%86%D8%B5%D9%88%D8%AD-%D8%A7%D9%84%D8%A8%D8%B1%D8%A7%D8%B2%D9%8A/100064130736179/',
    tiktok: '',
    youtube: '',
    logoUrl: null,
    primaryColor: '#1D7B80',
    secondaryColor: '#CFE8E0',
    accentColor: '#C4A77A',
    slotMinutes: 20,
    bufferMinutes: 5,
    maxAdvanceDays: 60,
    cancellationPolicy: 'لتعديل الموعد أو إلغائه يرجى التواصل مع العيادة قبل 24 ساعة على الأقل.',
    heroTitle: 'تقويم الأسنان في حلب منذ 2007',
    heroSubtitle:
      'د. محمود نصوح البرازي، طبيب تقويم الأسنان. تقويم ثابت معدني وخزفي، تقويم شفاف، تقويم الأطفال واليافعين، ومثبتات بعد انتهاء العلاج.',
  };
  await prisma.clinicSettings.upsert({
    where: { id: 'singleton' },
    update: {},
    create: { id: 'singleton', ...clinic },
  });

  // ---------- الأسنان (ترقيم FDI) ----------
  for (const tooth of ADULT_TEETH) {
    await prisma.tooth.upsert({
      where: { number: tooth.number },
      update: { nameAr: tooth.nameAr, quadrant: tooth.quadrant },
      create: { number: tooth.number, quadrant: tooth.quadrant, nameAr: tooth.nameAr, isAdult: true },
    });
  }

  // ---------- الحساب الوحيد للإدارة: الدكتور محمود ----------
  // الدخول برقم الموبايل. المرضى ينشئون حساباتهم بأنفسهم أو ينشئها الدكتور من لوحة التحكم.
  const existingAdmin = await prisma.user.findUnique({ where: { phone: adminPhone } });
  const dentistUser =
    existingAdmin ??
    (await prisma.user.create({
      data: {
        phone: adminPhone,
        passwordHash: await bcrypt.hash(adminPassword, 12),
        fullName: 'د. محمود نصوح البرازي',
        role: Role.ADMIN,
        mustChangePassword: true,
      },
    }));

  // النبذة مكتوبة من المعلومات المؤكدة فقط. الشهادات والدراسة تُضاف من لوحة التحكم.
  const dentistProfile = {
    fullName: 'د. محمود نصوح البرازي',
    title: 'طبيب تقويم الأسنان',
    bio:
      'أسّس الدكتور محمود نصوح البرازي عيادة نسق لتقويم الأسنان في حلب سنة 2007. ' +
      'العيادة متخصصة بتقويم الأسنان والفكين للأطفال واليافعين والبالغين: من الفحص الأول والتشخيص، ' +
      'إلى تركيب الجهاز وجلسات الضبط الدورية، ثم فك التقويم والمثبّت.',
    philosophy: null,
    education: [] as string[],
    certifications: [] as string[],
    specializations: [
      'التقويم الثابت المعدني',
      'التقويم الثابت الخزفي',
      'التقويم الشفاف',
      'تقويم الأطفال والأجهزة الوظيفية',
      'تقويم البالغين',
      'المثبتات بعد التقويم',
    ],
    languages: [] as string[],
    memberships: [] as string[],
    awards: [] as string[],
    yearsExperience: new Date().getFullYear() - 2007,
    photoUrl: null,
  };
  const dentist = await prisma.dentist.upsert({
    where: { userId: dentistUser.id },
    update: {},
    create: { userId: dentistUser.id, ...dentistProfile },
  });

  // ---------- ساعات الدوام (افتراضية — تُعدَّل من لوحة التحكم ← إعدادات العيادة) ----------
  // 0 الأحد ... 6 السبت. العطلة الجمعة.
  for (let weekday = 0; weekday <= 6; weekday++) {
    const closed = weekday === 5;
    const h = { weekday, startTime: '13:00', endTime: '20:00', isClosed: closed, breakStart: null, breakEnd: null };
    await prisma.workingHour.upsert({
      where: { dentistId_weekday: { dentistId: dentist.id, weekday } },
      update: {},
      create: { ...h, dentistId: dentist.id },
    });
  }

  // ---------- الأقسام والخدمات (بدون أسعار — تُضاف من لوحة التحكم عند الرغبة) ----------
  if (categoryCount === 0) {
    const categories = [
      { name: 'الفحص والتشخيص', slug: 'diagnosis', description: 'أول زيارة: فحص الإطباق، الصور والأشعة، وشرح خطة العلاج والمدة والكلفة.', sortOrder: 1 },
      { name: 'التقويم الثابت', slug: 'fixed', description: 'حاصرات معدنية أو خزفية بلون الأسنان مع أسلاك تُضبط دورياً.', sortOrder: 2 },
      { name: 'التقويم الشفاف', slug: 'aligners', description: 'قوالب شفافة متسلسلة تُبدَّل كل فترة، شبه غير مرئية.', sortOrder: 3 },
      { name: 'تقويم الأطفال', slug: 'children', description: 'علاج مبكر لمشاكل نمو الفكين والعادات الفموية في عمر النمو.', sortOrder: 4 },
      { name: 'التثبيت والمتابعة', slug: 'retention', description: 'مثبتات ثابتة أو متحركة بعد فك التقويم للحفاظ على النتيجة.', sortOrder: 5 },
    ];
    const categoryMap: Record<string, string> = {};
    for (const c of categories) {
      const created = await prisma.serviceCategory.upsert({ where: { slug: c.slug }, update: {}, create: c });
      categoryMap[c.slug] = created.id;
    }

    const services = [
      { slug: 'consultation', name: 'استشارة وفحص تقويمي', category: 'diagnosis', durationMin: 30, description: 'فحص الأسنان والإطباق وتحديد إن كانت الحالة تحتاج تقويماً، وأنسب وقت للبدء.' },
      { slug: 'records', name: 'السجلات التقويمية', category: 'diagnosis', durationMin: 30, description: 'طبعات وصور للوجه والأسنان وأشعة، يُبنى عليها التشخيص وخطة العلاج.' },
      { slug: 'metal-braces', name: 'تقويم ثابت معدني', category: 'fixed', durationMin: 60, description: 'الخيار الأكثر استخداماً، مناسب لمعظم الحالات من البسيطة حتى المعقدة.' },
      { slug: 'ceramic-braces', name: 'تقويم ثابت خزفي', category: 'fixed', durationMin: 60, description: 'حاصرات بلون الأسنان، أقل ظهوراً من المعدنية، بنفس طريقة العمل.' },
      { slug: 'adjustment', name: 'جلسة ضبط التقويم', category: 'fixed', durationMin: 20, description: 'مراجعة دورية كل 4 إلى 6 أسابيع لتبديل الأسلاك أو المطاطات ومتابعة التقدّم.' },
      { slug: 'clear-aligners', name: 'تقويم شفاف', category: 'aligners', durationMin: 30, description: 'قوالب شفافة تُلبس معظم ساعات اليوم وتُبدَّل حسب الخطة، يمكن نزعها للأكل والتنظيف.' },
      { slug: 'early-treatment', name: 'التقويم المبكر للأطفال', category: 'children', durationMin: 30, description: 'أجهزة وظيفية أو متحركة لتوجيه نمو الفكين وتصحيح العضة المعكوسة أو الضيق.' },
      { slug: 'habit-appliance', name: 'أجهزة العادات الفموية', category: 'children', durationMin: 30, description: 'للمساعدة على ترك مص الإصبع ودفع اللسان قبل أن تؤثر على شكل الأسنان.' },
      { slug: 'debond', name: 'فك التقويم', category: 'retention', durationMin: 45, description: 'إزالة الحاصرات وتنظيف الأسنان وأخذ طبعات المثبّت.' },
      { slug: 'retainers', name: 'المثبتات', category: 'retention', durationMin: 20, description: 'مثبت سلكي ثابت خلف الأسنان أو مثبت شفاف متحرك، مع مراجعات متباعدة.' },
    ];
    for (const [index, s] of services.entries()) {
      await prisma.service.upsert({
        where: { slug: s.slug },
        update: {},
        create: {
          slug: s.slug,
          name: s.name,
          description: s.description,
          durationMin: s.durationMin,
          startingPrice: null,
          imageUrl: SERVICE_IMAGES[s.slug] ?? null,
          categoryId: categoryMap[s.category],
          sortOrder: index,
        },
      });
    }
  }

  // ---------- الأسئلة الشائعة ----------
  if ((await prisma.faq.count()) === 0) {
    await prisma.faq.createMany({
      data: [
        { sortOrder: 1, question: 'أين تقع العيادة؟', answer: 'في حلب، الشهباء الجديدة، نزلة الغزالي باتجاه دوار المشفى الطبي العربي، أمام صيدلية خياطة.' },
        { sortOrder: 2, question: 'كم تستمر مدة التقويم؟', answer: 'تختلف حسب الحالة، وغالباً بين سنة وسنتين. تُحدَّد المدة المتوقعة بعد الفحص وأخذ السجلات.' },
        { sortOrder: 3, question: 'كل كم أراجع العيادة خلال التقويم؟', answer: 'عادة كل 4 إلى 6 أسابيع لجلسة ضبط قصيرة. موعد المراجعة القادمة يظهر في حسابك على الموقع.' },
        { sortOrder: 4, question: 'ما العمر المناسب لتقويم الأسنان؟', answer: 'لا يوجد عمر محدد. ننصح بفحص أول للطفل بعمر 7 سنوات تقريباً لاكتشاف مشاكل نمو الفكين مبكراً، والبالغون يمكنهم التقويم في أي عمر إذا كانت اللثة سليمة.' },
        { sortOrder: 5, question: 'ما الفرق بين التقويم المعدني والخزفي والشفاف؟', answer: 'المعدني والخزفي ثابتان ويعملان بنفس الطريقة، والخزفي بلون الأسنان فيكون أقل ظهوراً. الشفاف قوالب تُنزع للأكل والتنظيف. يُحدَّد الأنسب لكل حالة بعد الفحص.' },
        { sortOrder: 6, question: 'هل التقويم مؤلم؟', answer: 'يشعر المريض بضغط أو انزعاج خفيف في الأيام الأولى بعد التركيب وبعد كل جلسة ضبط، ثم يخف تدريجياً.' },
        { sortOrder: 7, question: 'كم تكلفة التقويم وهل يمكن التقسيط؟', answer: 'تُحدَّد الكلفة بعد الفحص حسب الحالة ونوع الجهاز، ويُتفق على طريقة الدفع على أشهر العلاج. المبلغ المدفوع والمتبقي يظهران في حسابك.' },
        { sortOrder: 8, question: 'لماذا أحتاج مثبتاً بعد فك التقويم؟', answer: 'الأسنان تميل للعودة إلى مكانها القديم بعد الفك، والمثبّت يحافظ على النتيجة. يشرح الدكتور مدة لبسه عند الفك.' },
        { sortOrder: 9, question: 'كيف أحجز موعداً؟', answer: 'من صفحة «حجز موعد» على الموقع، أو على هاتف العيادة 2622292 021.' },
      ],
    });
  }

  console.log('✅ تمت التهيئة.');
  if (!existingAdmin) {
    console.log('─────────────────────────────────────────────');
    console.log('حساب الدكتور محمود (احفظه — لن يُطبع مرة أخرى):');
    console.log(`  رقم الموبايل : 0${adminPhone.slice(3)}`);
    console.log(`  كلمة المرور  : ${provided ? '(من المتغير SEED_ADMIN_PASSWORD)' : adminPassword}`);
    console.log('سيُطلب تغيير كلمة المرور عند أول تسجيل دخول.');
    console.log('─────────────────────────────────────────────');
  } else {
    console.log('الحساب موجود مسبقاً — لم تتغير كلمة المرور.');
  }
}

async function run() {
  await main();
  // بيانات العرض: SEED_DEMO=true يحمّلها مرة واحدة عند البناء (تُحذف من إعدادات العيادة)
  if (process.env.SEED_DEMO === 'true') {
    const r = await loadDemoData(prisma);
    console.log(r.already ? 'ℹ️  البيانات التجريبية موجودة مسبقاً.' : `✅ تم تحميل ${r.created} مرضى تجريبيين.`);
  }
}

run()
  .catch((error) => {
    console.error('❌ فشلت التهيئة:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
