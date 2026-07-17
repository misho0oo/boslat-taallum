# بوصلة التعلم — أداة تحليل أنماط VARK

أداة ويب متعددة المعلمين (multi-tenant) لتحليل أنماط التعلم لدى الطلاب وفق نموذج VARK. كل معلم يسجّل حسابه الخاص، ويرى فقط بيانات طلابه — العزل بين الحسابات مطبَّق على مستوى قاعدة البيانات عبر Row Level Security، وليس فقط في الواجهة.

## التقنيات المستخدمة

- **Next.js 16** (App Router) + TypeScript
- **Supabase**: المصادقة (Auth) + قاعدة بيانات Postgres + Row Level Security
- **Chart.js** للرسوم البيانية، **jsPDF + html2canvas** لتصدير PDF، **SheetJS (xlsx)** لتصدير Excel، **qrcode** لرمز الاستبيان

## البنية

```
app/
  login/ signup/ forgot-password/ reset-password/   — صفحات المصادقة
  survey/[teacherId]/                                — استبيان الطلاب العام (بلا تسجيل دخول)
  dashboard/                                          — لوحة المعلم (محمية، 10 تبويبات)
  auth/callback/                                      — معالجة روابط تأكيد البريد واستعادة كلمة المرور
proxy.ts                                              — يحمي مسارات /dashboard (اسمها "middleware" سابقًا في Next.js)
lib/
  supabase/        — عملاء Supabase (متصفح/خادم) + منطق الجلسة
  data/             — المحتوى الثابت: الأسئلة، التوصيات، الاستراتيجيات، أدوات التقنية، المراجع
  scoring.ts        — حساب درجات ونمط الاستبيان
  reportHtml.ts     — بناء محتوى التقرير الفردي (يُستخدم للعرض والتصدير)
supabase/schema.sql                                   — مخطط قاعدة البيانات الكامل (جداول + RLS + trigger)
```

## الإعداد المحلي

### 1. المتطلبات
- Node.js 20 أو أحدث
- حساب ومشروع على [supabase.com](https://supabase.com)

### 2. تثبيت الاعتماديات
```bash
npm install
```

### 3. قاعدة البيانات
من لوحة Supabase: **SQL Editor → New query**، الصقي محتوى [`supabase/schema.sql`](supabase/schema.sql) كاملاً واضغطي **Run**.

هذا ينشئ:
- جدول `teachers` (صف تلقائي لكل حساب معلم عبر trigger عند التسجيل)
- جدول `students` (كل صف مرتبط بـ `teacher_id`)
- سياسات RLS تمنع أي معلم من قراءة بيانات معلم آخر، حتى عبر استعلام متلاعب به من الواجهة

### 4. متغيرات البيئة
انسخي [`.env.example`](.env.example) إلى ملف جديد باسم `.env.local` وعبّئي القيم من **Settings → API** في مشروع Supabase:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```
> هذان المفتاحان عموميان بتصميم Supabase (يُستخدمان في المتصفح)، والحماية الفعلية تأتي من RLS على مستوى القاعدة، وليس من إخفاء هذين المفتاحين.

### 5. إعدادات المصادقة في Supabase
من **Authentication → URL Configuration**: اضبطي **Site URL** على رابط بيئة التشغيل (محليًا: `http://localhost:3000`، وبعد النشر: رابط الموقع الفعلي — راجعي قسم النشر أدناه).

خيار **Confirm email** (في **Authentication → Sign In / Providers → Email**) اختياري لك: تفعيله يتطلب من كل معلم تأكيد بريده قبل أول دخول (موصى به للإنتاج)، وتعطيله يسمح بالدخول فور التسجيل مباشرة.

### 6. التشغيل
```bash
npm run dev
```
افتحي [http://localhost:3000](http://localhost:3000).

## النشر على Vercel

1. ادفعي مجلد `boslat-taallum` إلى مستودع Git (GitHub/GitLab/Bitbucket).
2. من [vercel.com](https://vercel.com) → **Add New Project** → اختاري المستودع.
3. إن كان مجلد المشروع (`boslat-taallum`) ليس جذر المستودع، اضبطي **Root Directory** في إعدادات الاستيراد ليشير إليه.
4. Vercel يكتشف Next.js تلقائيًا (Build Command: `next build`، Output: تلقائي) — لا حاجة لأي إعداد إضافي.
5. في **Environment Variables** أضيفي:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

   بنفس القيم من `.env.local`.
6. اضغطي **Deploy**.
7. بعد نجاح النشر، انسخي رابط الموقع (مثل `https://your-app.vercel.app`) وحدّثي **Site URL** في Supabase (**Authentication → URL Configuration**) ليطابقه، وأضيفي نفس الرابط ضمن **Redirect URLs** (لازم لعمل روابط تأكيد البريد واستعادة كلمة المرور بشكل صحيح).
8. أي تحديث لاحق يُدفع على فرع الإنتاج في Git يُعاد نشره تلقائيًا على Vercel.

## ملاحظات أمنية مهمّة

- **لا تُدرجي مطلقًا** مفتاح `service_role` الخاص بـ Supabase في الكود أو في متغيرات البيئة العامة (`NEXT_PUBLIC_*`) — هذا المفتاح يتجاوز RLS بالكامل ومخصص فقط للاستخدام الإداري من طرف خادم موثوق.
- عزل بيانات المعلمين مطبَّق عبر RLS على مستوى Postgres (`supabase/schema.sql`)، وهو ما يمنع أي تسريب حتى لو حصل خطأ في كود الواجهة الأمامية.
- رابط الاستبيان العام (`/survey/[teacherId]`) لا يكشف أي بيانات عن المعلم؛ الإدراج فيه مقيّد بمفتاح خارجي صالح على جدول `teachers`.
