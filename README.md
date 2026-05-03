# 🤖 نظام إدارة حملات التبرعات الذكي

> منصة متكاملة لإدارة الحملات الخيرية بالذكاء الاصطناعي — تتبع الأداء، تحليل KPIs، إدارة المتبرعين، ولوحة صدارة المؤثرين.

## 🛠️ التقنيات المستخدمة

| التقنية | الإصدار | الاستخدام |
|---------|---------|-----------|
| Next.js | 16 | الإطار الرئيسي (App Router) |
| PostgreSQL | - | قاعدة البيانات |
| Prisma | 7 | ORM لقاعدة البيانات |
| Tailwind CSS | 4 | التصميم |
| Vercel AI SDK | 6 | وكلاء الذكاء الاصطناعي |

---

## 🚀 تشغيل المشروع

### 1. استنساخ المستودع
```bash
git clone https://github.com/abdu808/ads.git
cd ads
npm install
```

### 2. ضبط متغيرات البيئة
```bash
cp .env.example .env.local
```
ثم عدّل `.env.local` وأضف رابط قاعدة بياناتك:
```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE"
```

### 3. إعداد قاعدة البيانات
```bash
# إنشاء الجداول
npm run db:push

# زرع البيانات التجريبية
npm run db:seed
```

### 4. تشغيل السيرفر
```bash
npm run dev
```
افتح http://localhost:3000 🎉

---

## 🗄️ خيارات قاعدة البيانات المجانية

### Supabase (موصى به)
1. أنشئ مشروعاً على [supabase.com](https://supabase.com)
2. من **Settings → Database** انسخ **Connection string**
3. ضعه في `DATABASE_URL`

### Neon (بديل ممتاز)
1. أنشئ قاعدة بيانات على [neon.tech](https://neon.tech)
2. انسخ الـ connection string
3. ضعه في `DATABASE_URL`

---

## 📁 هيكل المشروع

```
src/
├── app/
│   ├── page.tsx              # الرئيسية - لوحة KPIs
│   ├── campaigns/            # إدارة الحملات
│   │   ├── [id]/             # تفاصيل الحملة + تقرير
│   │   └── create/           # إنشاء حملة جديدة
│   ├── donors/               # CRM المتبرعين
│   ├── influencers/          # لوحة صدارة المؤثرين
│   ├── alerts/               # التنبيهات الذكية
│   ├── audit/                # سجل التدقيق
│   ├── settings/             # الإعدادات
│   ├── go/[code]/            # نظام الروابط القصيرة
│   └── api/                  # API Routes
│       ├── campaigns/        # CRUD الحملات
│       ├── donors/           # CRM API
│       ├── influencers/      # API المؤثرين
│       ├── cron/evaluate/    # محرك التنبيهات الذكي
│       └── agents/           # وكلاء الذكاء الاصطناعي
├── components/               # مكونات React
└── lib/                      # أدوات مشتركة
    ├── prisma.ts             # اتصال قاعدة البيانات
    ├── links.ts              # توليد الروابط القصيرة
    └── audit.ts              # سجل التدقيق
prisma/
├── schema.prisma             # مخطط قاعدة البيانات
└── seed.ts                   # البيانات التجريبية
```

---

## ✨ الميزات الرئيسية

- **📊 KPIs متقدمة** — CPC، CPA، ROI، معدل التحويل لكل حملة
- **🔗 روابط تتبع ذكية** — `/go/[code]` مع UTM parameters وتتبع النقرات
- **🤖 محرك تنبيهات ذكي** — اكتشاف تلقائي لمشاكل الأداء
- **👥 CRM المتبرعين** — قاعدة بيانات شاملة + Subscription Predictor
- **🏆 لوحة صدارة المؤثرين** — روابط تتبع فريدة لكل مؤثر
- **🛡️ سجل التدقيق** — توثيق كامل لكل إجراء
- **🖨️ تقارير PDF** — تقرير إغلاق حملة قابل للطباعة

---

## ⚙️ أوامر مفيدة

```bash
npm run dev          # تشغيل بيئة التطوير
npm run db:push      # تحديث قاعدة البيانات
npm run db:seed      # زرع البيانات التجريبية
npm run db:studio    # فتح Prisma Studio
npm run build        # بناء الإنتاج
```
