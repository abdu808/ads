import { Settings, BrainCircuit, BarChart3, Database, Shield, CheckCircle2, XCircle } from 'lucide-react';

export default function SettingsPage() {
  const aiProvider = process.env.AI_PROVIDER || 'غير محدد';
  const metaPixel = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  const tiktokPixel = process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID;
  const snapPixel = process.env.NEXT_PUBLIC_SNAP_PIXEL_ID;
  const cronSecret = process.env.CRON_SECRET;
  const dbUrl = process.env.DATABASE_URL;

  const Check = ({ val }: { val: string | undefined }) =>
    val ? (
      <div className="flex items-center gap-2">
        <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
        <code className="text-xs bg-slate-50 px-2 py-1 rounded-lg text-slate-600 font-mono truncate max-w-[280px]">
          {val.length > 30 ? val.substring(0, 12) + '...' + val.substring(val.length - 6) : val}
        </code>
      </div>
    ) : (
      <div className="flex items-center gap-2">
        <XCircle size={16} className="text-rose-400 shrink-0" />
        <span className="text-xs text-slate-400 font-medium">غير مضبوط في .env</span>
      </div>
    );

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <header>
        <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3">
          <Settings size={36} className="text-slate-600" />
          إعدادات النظام
        </h1>
        <p className="text-slate-500 mt-2 font-medium">مراجعة إعدادات البيئة والمتغيرات</p>
      </header>

      {/* AI Config */}
      <Section icon={<BrainCircuit size={22} className="text-indigo-600" />} title="إعدادات الذكاء الاصطناعي" color="indigo">
        <Row label="مزود الذكاء الاصطناعي (AI_PROVIDER)">
          <span className={`px-3 py-1 rounded-lg text-sm font-black ${aiProvider !== 'غير محدد' ? 'bg-indigo-50 text-indigo-700' : 'bg-rose-50 text-rose-600'}`}>
            {aiProvider}
          </span>
        </Row>
        <Row label="مفتاح OpenAI">
          <Check val={process.env.OPENAI_API_KEY} />
        </Row>
        <Row label="مفتاح Anthropic">
          <Check val={process.env.ANTHROPIC_API_KEY} />
        </Row>
        <Row label="مفتاح Google Gemini">
          <Check val={process.env.GOOGLE_GENERATIVE_AI_API_KEY} />
        </Row>
      </Section>

      {/* Pixels */}
      <Section icon={<BarChart3 size={22} className="text-emerald-600" />} title="بيكسلات التتبع" color="emerald">
        <Row label="Meta Pixel ID"><Check val={metaPixel} /></Row>
        <Row label="Google Analytics (GA_ID)"><Check val={gaId} /></Row>
        <Row label="TikTok Pixel ID"><Check val={tiktokPixel} /></Row>
        <Row label="Snapchat Pixel ID"><Check val={snapPixel} /></Row>
      </Section>

      {/* Database */}
      <Section icon={<Database size={22} className="text-amber-600" />} title="قاعدة البيانات" color="amber">
        <Row label="DATABASE_URL"><Check val={dbUrl} /></Row>
        <Row label="محرك Prisma">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-emerald-500" />
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg">BetterSQLite3 Driver Adapter</span>
          </div>
        </Row>
      </Section>

      {/* Security */}
      <Section icon={<Shield size={22} className="text-rose-600" />} title="الأمان والـ Cron" color="rose">
        <Row label="CRON_SECRET"><Check val={cronSecret} /></Row>
        <Row label="رابط تشغيل Cron">
          <code className="text-xs bg-slate-50 px-2 py-1 rounded-lg text-slate-600 font-mono">
            /api/cron/evaluate?token=CRON_SECRET
          </code>
        </Row>
      </Section>

      {/* How to configure */}
      <div className="bg-slate-900 text-slate-300 rounded-3xl p-8">
        <h3 className="text-white font-black text-base mb-4">📁 كيفية ضبط الإعدادات</h3>
        <p className="text-sm mb-3">أنشئ ملف <code className="text-emerald-400">.env.local</code> في جذر المشروع وأضف:</p>
        <pre className="text-xs font-mono leading-6 overflow-x-auto whitespace-pre text-slate-400">
{`# AI Provider (openai | anthropic | gemini)
AI_PROVIDER=openai
OPENAI_API_KEY=sk-...

# Tracking Pixels
NEXT_PUBLIC_META_PIXEL_ID=1234567890
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
NEXT_PUBLIC_TIKTOK_PIXEL_ID=CXXXXXX
NEXT_PUBLIC_SNAP_PIXEL_ID=xxxxxxxx-xxxx

# Database
DATABASE_URL=file:./dev.db

# Security
CRON_SECRET=your-secret-token`}
        </pre>
      </div>
    </div>
  );
}

function Section({ icon, title, color, children }: {
  icon: React.ReactNode; title: string; color: string; children: React.ReactNode
}) {
  const borders: Record<string, string> = {
    indigo: 'border-indigo-100', emerald: 'border-emerald-100',
    amber: 'border-amber-100', rose: 'border-rose-100',
  };
  return (
    <div className={`bg-white rounded-3xl border shadow-sm overflow-hidden ${borders[color]}`}>
      <div className="p-6 border-b border-slate-100 flex items-center gap-3">
        {icon}
        <h2 className="text-base font-black text-slate-800">{title}</h2>
      </div>
      <div className="divide-y divide-slate-50">{children}</div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-6 py-4">
      <p className="text-sm font-bold text-slate-600">{label}</p>
      <div>{children}</div>
    </div>
  );
}
