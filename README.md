# عيادة نسق لتقويم الأسنان — الموقع ونظام إدارة العيادة

موقع عربي (RTL) مع نظام إدارة كامل لعيادة نسق لتقويم الأسنان، الدكتور محمود نصوح البرازي، الشهباء الجديدة، حلب:

- **الموقع العام:** الرئيسية، عن الدكتور، خدمات التقويم مع مقارنة الأجهزة، الأسئلة الشائعة، التواصل، والحجز الإلكتروني حسب الأوقات المتاحة فعلاً.
- **ملفات التقويم:** لكل مريض ملف تقويم (نوع الجهاز، الفك، التشخيص، تاريخ التركيب، المدة المتوقعة، فاصل جلسات الضبط، الكلفة)، مع سجل جلسات الضبط (الأسلاك، المطاطات، رقم القالب للتقويم الشفاف، نظافة الفم). موعد الضبط القادم يُحسب تلقائياً بعد كل جلسة.
- **صفحة «مرضى التقويم»** في لوحة التحكم: كل المرضى مع الشهر الحالي من العلاج، المراجعات المتأخرة، وضبط هذا الأسبوع.
- **لوحة التحكم** للدكتور (حساب إداري واحد): المواعيد، المرضى، التاريخ الطبي والسني، مخطط الأسنان، الحالات، خطط العلاج، المدفوعات، الملفات والأشعة، الرسائل، حسابات المرضى، التقارير، والإعدادات.
- **بوابة المريض — «تقويمي»:** الشهر الذي وصل إليه من المدة، موعد الضبط القادم، المطاطات وتعليمات الدكتور، الكلفة والمدفوع والمتبقي، وسجل الجلسات.
- **ابتسامة ثلاثية الأبعاد** (three.js، مبنية بالكود بدون ملفات نماذج): أسنان علوية وسفلية بمينا ولثة واقعية وحاصرات وسلك معدني، تنتظم أمام الزائر مع شريط «قبل / بعد». في حساب المريض تعكس درجة الانتظام تقدّم علاجه. على الأجهزة الضعيفة تُخفَّف الإضاءة والظلال، ومن يفعّل «تقليل الحركة» يرى نموذجاً ثابتاً، والأجهزة بدون WebGL ترى رسماً مسطحاً.
- **للمريض أيضاً:** عدّاد القوالب للتقويم الشفاف (أي قالب يلبس الآن ومتى يبدّل)، مقارنة قبل/الآن بالسحب، ودليل مريض التقويم مع الحالات الطارئة.
- **للدكتور أيضاً:** بطاقة «التقويم هذا الأسبوع» في الرئيسية، أزرار اتصال وتذكير واتساب للمتأخرين، وزر «تسجيل جلسة» يفتح نموذج الجلسة مباشرة معبأً بأسلاك الجلسة السابقة.
- **الدخول برقم الموبايل** بصيغة 09XXXXXXXX.

### الحسابات

| الحساب | كيف يُنشأ |
|---|---|
| الدكتور محمود (مدير) | مرة واحدة عند `npm run setup` — رقم الموبايل من `SEED_ADMIN_PHONE` (إلزامي) |
| المرضى | ينشئون حساباتهم من الموقع، أو ينشئها الدكتور من «حسابات المرضى» لمريض مسجّل |

تصميم وتطوير: **Solunera** — Kamel Nassif — [@soluneragency](https://instagram.com/soluneragency)

---

## معلومات العيادة المعتمدة في النظام

| البند | القيمة | المصدر |
|---|---|---|
| العيادة | عيادة نسق لتقويم الأسنان، تأسست في حلب 2007 | صفحة العيادة على فيسبوك |
| العنوان | حلب، الشهباء الجديدة، نزلة الغزالي باتجاه دوار المشفى الطبي العربي، أمام صيدلية خياطة | فيسبوك |
| الهاتف الأرضي | 021 262 2292 | فيسبوك |
| البريد | mahmoud_b79@hotmail.com | فيسبوك |
| واتساب | **غير معروف بعد** — أزرار واتساب مخفية حتى يُضاف الرقم من الإعدادات | — |
| الدوام | **افتراضي (1 – 8 مساءً، العطلة الجمعة)** — يجب تأكيده وتعديله | — |
| موقع الخريطة | **تقريبي** لحي الشهباء الجديدة — يُعدّل بدبوس جوجل الدقيق | — |
| الألوان | أزرق مخضرّ عميق #1D7B80، نعناعي #CFE8E0، رملي #C4A77A | هوية مقترحة |

كل هذه البيانات قابلة للتعديل من **لوحة التحكم ← إعدادات العيادة** و **الخدمات** و **ساعات الدوام**، دون تعديل الكود.
صور العيادة وصورة الدكتور: ضعها في `public/images` وأضفها في `lib/media.ts` (قسم «من داخل العيادة» يظهر تلقائياً).

النظام يبدأ فارغاً: لا مرضى، ولا مواعيد، ولا آراء مرضى وهمية. ما يُدخل مسبقاً هو محتوى الموقع فقط.

---

## النشر المجاني: Netlify + Supabase

- **Supabase** (مجاني): قاعدة البيانات + تخزين خاص لملفات المرضى. أنشئ حاوية Storage خاصة باسم `patient-files`، وأنشئ مفاتيح S3 من Storage ← Settings.
- **Netlify** (مجاني، يسمح بالاستخدام التجاري): اربط مستودع GitHub، والبناء (`netlify.toml`) يُنشئ الجداول وحساب الدكتور تلقائياً.
- المتغيرات على Netlify: `DATABASE_URL` (Session pooler من Supabase + `?connection_limit=1`)، `AUTH_SECRET`، `SEED_ADMIN_PHONE`، `SEED_ADMIN_PASSWORD`، `NEXT_PUBLIC_APP_URL`، `STORAGE_PROVIDER=s3`، `STORAGE_BUCKET`، `STORAGE_REGION`، `STORAGE_ENDPOINT`، `STORAGE_ACCESS_KEY_ID`، `STORAGE_SECRET_ACCESS_KEY`، `MAX_UPLOAD_MB=5`.
- التوقيت مضبوط داخل الكود على Asia/Damascus، فالمواعيد صحيحة حتى على خوادم UTC.

## النشر على Railway (الأسهل — بدون خادم)

1. أنشئ حساباً على https://railway.app
2. من مجلد المشروع في PowerShell:
   ```
   npm i -g @railway/cli
   railway login
   railway init
   railway up
   ```
3. في لوحة Railway: **+ New ← Database ← PostgreSQL**.
4. في خدمة التطبيق ← **Variables** أضف:
   `DATABASE_URL=${{Postgres.DATABASE_URL}}` · `AUTH_SECRET` · `SEED_ADMIN_PASSWORD` · `TZ=Asia/Damascus` · `RAILWAY_RUN_UID=0` · `NEXT_PUBLIC_APP_URL`
5. **Settings ← Networking ← Generate Domain**، ثم ضع الرابط في `NEXT_PUBLIC_APP_URL`.
6. أضف Volume على المسار `/app/storage/uploads` لحفظ ملفات المرضى.

عند كل تشغيل يُحدَّث مخطط قاعدة البيانات تلقائياً، والتهيئة الأولى (حساب الدكتور + محتوى الموقع) تتم مرة واحدة فقط.

## التشغيل على خادم (VPS) — الطريقة الموصى بها

المتطلبات: خادم Linux عليه Docker و nginx، ونطاق (دومين) يشير إلى الخادم.

```bash
# 1) رفع المشروع إلى الخادم ثم:
cd nasaq-ortho-clinic
cp .env.example .env

# 2) تعديل .env — القيم الإلزامية:
#    AUTH_SECRET          ← openssl rand -base64 48
#    POSTGRES_PASSWORD    ← كلمة مرور قوية لقاعدة البيانات
#    NEXT_PUBLIC_APP_URL  ← https://your-domain.com
#    SEED_ADMIN_PHONE     ← رقم موبايل الدكتور للدخول (إلزامي)
nano .env

# 3) البناء والتشغيل
docker compose up -d --build

# 4) أول مرة فقط: إنشاء الجداول وإدخال بيانات العيادة والحسابين
docker compose exec app npm run setup
#    ← يطبع رقم الدخول وكلمة مرور مؤقتة لحساب الدكتور. احفظها.
#    ← عند أول دخول سيُطلب تغيير كلمة المرور إجبارياً.
```

### إعداد nginx مع HTTPS

```nginx
server {
    server_name your-domain.com;
    client_max_body_size 12m;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;          # ضروري لحماية تسجيل الدخول من التخمين
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $host;
    }
}
```

ثم: `sudo certbot --nginx -d your-domain.com` لتفعيل HTTPS.

### النسخ الاحتياطي (مهم — بيانات طبية)

```bash
# نسخة يومية لقاعدة البيانات
docker compose exec -T db pg_dump -U dental nasaq_ortho | gzip > backup-$(date +%F).sql.gz
# الملفات المرفوعة (الأشعة والمستندات) موجودة في المجلد: dental_uploads (Docker volume)
```

يُنصح بجدولة النسخة عبر `cron` وحفظها خارج الخادم.

---

## التشغيل المحلي للتطوير

```bash
npm install
cp .env.example .env          # عدّل DATABASE_URL و AUTH_SECRET
docker compose up -d db       # قاعدة البيانات فقط
npm run setup                 # الجداول + بيانات العيادة
npm run dev                   # http://localhost:3000
```

أوامر أخرى: `npm run typecheck` · `npm run test` · `npm run lint` · `npm run build` · `npm run db:studio`

---

## الأمان

- **الجلسات:** رمز JWT موقّع في كوكي `HttpOnly` + `SameSite` + `Secure` (في الإنتاج). يُتحقق من كل جلسة مقابل قاعدة البيانات في كل طلب، فإيقاف الحساب أو تغيير الدور أو كلمة المرور أو تسجيل الخروج يُبطل الجلسة فوراً على كل الأجهزة.
- **كلمات المرور:** bcrypt (12 جولة). الحسابات الأولى بكلمات عشوائية قوية، مع **إجبار** على تغييرها قبل الوصول لأي بيانات (مطبّق على الخادم وليس في الواجهة فقط).
- **منع التخمين:** حد لمحاولات الدخول لكل عنوان IP ولكل رقم، وزمن استجابة متساوٍ حتى لا يُعرف إن كان الرقم مسجلاً.
- **الصلاحيات:** كل مسار API يتحقق من الدور على الخادم. الدكتور وحدها تدخل لوحة التحكم، والمريض يرى ملفه فقط.
- **حماية السجلات:** إنشاء حساب مريض جديد لا يُربط تلقائياً بملف موجود بنفس رقم الهاتف (كي لا يطّلع أحد على سجل غيره بمجرد معرفة رقمه). الحجز العام لا يكشف اسم صاحب الرقم.
- **CSRF:** رفض أي طلب كتابة قادم من موقع آخر.
- **رفع الملفات:** فحص محتوى الملف الفعلي (JPG/PNG/WEBP/PDF فقط)، أسماء تخزين عشوائية، الملفات خارج المجلد العام، والتنزيل عبر مسار محمي بصلاحيات وبترويسات `sandbox`.
- **ترويسات الأمان:** Content-Security-Policy، HSTS، X-Frame-Options، nosniff، Referrer-Policy، Permissions-Policy. لا تخزين مؤقت لصفحات لوحة التحكم والبوابة.
- **سجل التدقيق:** كل دخول، واطلاع على ملف مريض، وتعديل، وحذف يُسجَّل مع المستخدم والوقت.
- **الاعتماديات:** Next.js 15.5 و React 19 — `npm audit` بدون أي ثغرات معروفة.
- **الخصوصية:** الخط والصور مستضافة محلياً، بدون طلبات لجهات خارجية (باستثناء خريطة OpenStreetMap في صفحتي الرئيسية والتواصل).

---

## ما يمكن إضافته لاحقاً

| البند | طريقة الإضافة |
|---|---|
| صورة شخصية للطبيب | ضعها في `public/images/doctor.jpg` ثم من قاعدة البيانات: حقل `photoUrl` للطبيب = `/images/doctor.jpg` |
| صور قبل/بعد (التبييض والتقويم) | ضع الصور في `public/images/` وأضفها إلى `GALLERY` في `lib/media.ts` |
| الموقع الدقيق على الخريطة | لوحة التحكم ← إعدادات العيادة: خط العرض والطول ورابط خرائط جوجل (حالياً تقريبي على حي الشهباء الجديدة) |
| الأسعار | لوحة التحكم ← الخدمات (تظهر "تبدأ من" تلقائياً عند إدخال سعر) |
| حسابات التواصل الاجتماعي | لوحة التحكم ← إعدادات العيادة |

---

## English summary

Arabic-first (RTL) website + clinic management platform for **Nasaq Orthodontic Clinic — Dr. Mahmoud Nassouh Al-Barazi** (New Shahba, Aleppo), with an orthodontic treatment module (appliance, months progress, adjustment visits, wires/elastics/aligners, fee tracking) and a patient-facing progress page. Next.js 15 · React 19 · TypeScript · Tailwind · PostgreSQL · Prisma.

**Accounts:** one admin (Dr. Mahmoud) + patients. Everyone logs in with a Syrian mobile number (09XXXXXXXX). The system starts empty (no patients, appointments, payments or demo accounts); the doctor can delete any record, and manage/reset/delete patient accounts.

**Deploy:** `cp .env.example .env` → set `AUTH_SECRET`, `POSTGRES_PASSWORD`, `NEXT_PUBLIC_APP_URL`, `SEED_ADMIN_PHONE` → `docker compose up -d --build` → `docker compose exec app npm run setup` (prints a one-time password for the doctor; change forced on first login). Put nginx + certbot in front and forward `X-Real-IP`.

**Security:** DB-validated JWT sessions with server-side revocation (token versioning), forced first-login password change, per-IP and per-account login throttling with constant-time responses, server-enforced roles (admin vs. patient), no auto-linking of self-registered accounts to existing patient records, CSRF origin checks, magic-byte upload validation with sandboxed downloads, strict CSP/HSTS headers, audit log, zero known `npm audit` vulnerabilities.

Designed & developed by **Solunera** — Kamel Nassif — [@soluneragency](https://instagram.com/soluneragency)
