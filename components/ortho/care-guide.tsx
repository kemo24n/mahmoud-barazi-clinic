import { AlertTriangle, Apple, Clock3, Phone, ShieldCheck, Smile, Sparkles, Waves } from 'lucide-react';

const SECTIONS = [
  {
    icon: Clock3,
    title: 'الأيام الأولى وبعد كل جلسة ضبط',
    items: [
      'طبيعي أن تشعر بضغط أو انزعاج في الأسنان لعدة أيام، ثم يخف تدريجياً.',
      'كُل أطعمة طرية في هذه الأيام: شوربة، رز، بيض، لبن، معكرونة.',
      'إذا احتكّت حاصرة بالخد أو الشفة، ضع قطعة صغيرة من شمع التقويم فوقها.',
      'إذا احتجت مسكّناً، اسأل الصيدلي أو الدكتور عن المناسب لك.',
    ],
  },
  {
    icon: Apple,
    title: 'الأكل',
    items: [
      'تجنّب القاسي: المكسرات، البزر، الثلج، العظم، الخبز اليابس.',
      'تجنّب اللزج: العلكة، الكراميل، التوفي، الحلويات المطاطية.',
      'التفاح والجزر وغيرها: قطّعها قطعاً صغيرة بدل القضم بالأسنان الأمامية.',
      'قلّل السكريات والمشروبات الغازية، لأن الحاصرات تحبس بقايا الطعام.',
    ],
  },
  {
    icon: Waves,
    title: 'تنظيف الأسنان',
    items: [
      'فرشِ أسنانك بعد كل وجبة، فوق الحاصرات وتحتها وحول السلك.',
      'استعمل فرشاة ما بين الأسنان للأماكن الضيقة حول الحاصرات.',
      'نظّف بين الأسنان بالخيط يومياً مع أداة إدخال الخيط تحت السلك.',
      'نظافة الفم تُسجَّل في كل جلسة ضبط، وتؤثر على سرعة العلاج وصحة اللثة.',
    ],
  },
  {
    icon: Sparkles,
    title: 'المطاطات',
    items: [
      'البسها كما حدّد الدكتور، وأي انقطاع يؤخر النتيجة.',
      'بدّلها بمطاطات جديدة يومياً أو حسب التعليمات.',
      'احمل معك كيس مطاطات احتياطية.',
      'نوع المطاطات المطلوب حتى جلستك القادمة يظهر في صفحة «تقويمي».',
    ],
  },
  {
    icon: Smile,
    title: 'التقويم الشفاف',
    items: [
      'البس القوالب معظم ساعات اليوم، أو المدة التي حدّدها الدكتور.',
      'انزعها للأكل والمشروبات غير الماء، وفرشِ أسنانك قبل إعادتها.',
      'نظّف القالب بالماء البارد وفرشاة ناعمة، وليس بالماء الساخن.',
      'احتفظ بالقالب السابق في علبته، وبدّل القالب في موعده الظاهر في حسابك.',
    ],
  },
  {
    icon: ShieldCheck,
    title: 'بعد فك التقويم',
    items: [
      'المثبّت يحافظ على النتيجة، فالأسنان تميل للعودة إلى مكانها القديم.',
      'البسه بالمدة التي يحدّدها الدكتور تماماً.',
      'أحضر المثبّت معك إلى مراجعات المتابعة.',
    ],
  },
];

const URGENT = [
  { title: 'سلك يجرح الخد', text: 'ضع شمع التقويم على طرفه، ولا تقصّه بنفسك. اتصل بالعيادة لموعد قريب.' },
  { title: 'حاصرة انفكّت أو تحرّكت', text: 'احتفظ بها إن خرجت، واتصل بالعيادة لترتيب موعد لإعادة تثبيتها.' },
  { title: 'ضربة على الفم، ألم شديد أو تورّم', text: 'اتصل بالعيادة مباشرة.' },
];

export function CareGuide({ phone }: { phone: string }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        {SECTIONS.map((s) => (
          <section key={s.title} className="card p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orchid-50 text-orchid-600">
                <s.icon size={19} />
              </span>
              <h2 className="font-semibold">{s.title}</h2>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm leading-7 text-muted">
              {s.items.map((item) => (
                <li key={item} className="flex gap-2.5">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-champagne-400" />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section className="rounded-2xl border border-[#F4CACC] bg-[#FDF3F3] p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-danger">
            <AlertTriangle size={19} />
          </span>
          <h2 className="font-semibold">حالات تحتاج اتصالاً بالعيادة</h2>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {URGENT.map((u) => (
            <div key={u.title} className="rounded-xl bg-white p-4">
              <p className="text-sm font-semibold">{u.title}</p>
              <p className="mt-1 text-sm leading-7 text-muted">{u.text}</p>
            </div>
          ))}
        </div>
        {phone && (
          <a
            href={`tel:${phone.replace(/[^\d+]/g, '')}`}
            className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-orchid-500 px-5 text-sm font-medium text-white hover:bg-orchid-600"
          >
            <Phone size={17} /> <span dir="ltr">{phone}</span>
          </a>
        )}
      </section>
    </div>
  );
}
