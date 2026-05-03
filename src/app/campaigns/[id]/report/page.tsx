import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { BarChart3, Target, MousePointer2, DollarSign, TrendingUp, Heart } from 'lucide-react';
import PrintButton from '@/components/PrintButton';

export const dynamic = 'force-dynamic';

interface LinkWithCount {
  id: string;
  channel: string;
  shortCode: string;
  _count: { clicks: number };
}

export default async function CampaignReportPage({ params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id;

  const campaign = await prisma.campaign.findUnique({
    where: { id },
    include: {
      shortLinks: { include: { _count: { select: { clicks: true } } } },
      contents: { where: { isApproved: true } },
      alerts: { orderBy: { createdAt: 'desc' } },
    }
  });

  if (!campaign) notFound();

  const links = campaign.shortLinks as unknown as LinkWithCount[];
  const totalClicks = links.reduce((a, l) => a + l._count.clicks, 0);
  const goalPct = campaign.targetAmount > 0
    ? ((campaign.collectedAmount / campaign.targetAmount) * 100).toFixed(1) : '0';
  const cpc = totalClicks > 0 ? (campaign.spentBudget / totalClicks).toFixed(2) : '—';
  const estimatedDonors = campaign.collectedAmount > 0 ? Math.round(campaign.collectedAmount / 100) : 0;
  const cpa = estimatedDonors > 0 ? (campaign.spentBudget / estimatedDonors).toFixed(2) : '—';
  const roi = campaign.spentBudget > 0
    ? (((campaign.collectedAmount - campaign.spentBudget) / campaign.spentBudget) * 100).toFixed(1) : '—';
  const sortedLinks = [...links].sort((a, b) => b._count.clicks - a._count.clicks);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Print button - hidden on print */}
      <div className="print:hidden p-6 flex justify-between items-center bg-white border-b border-slate-100">
        <h1 className="text-lg font-black text-slate-800">تقرير الحملة</h1>
        <PrintButton />
      </div>

      <div className="max-w-4xl mx-auto p-8 space-y-10 print:p-4 print:space-y-6">

        {/* Cover */}
        <div className="bg-gradient-to-br from-emerald-600 to-indigo-700 rounded-[2.5rem] p-12 text-white relative overflow-hidden print:rounded-2xl print:p-8">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_80%_20%,white,transparent_60%)]" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <Heart size={32} className="fill-white" />
              <p className="text-sm font-bold opacity-80 uppercase tracking-widest">تقرير إغلاق الحملة</p>
            </div>
            <h1 className="text-4xl font-black mb-3 print:text-3xl">{campaign.name}</h1>
            <p className="text-white/70 text-lg">{campaign.targetAudience}</p>
            <div className="mt-8 flex gap-4 flex-wrap">
              <span className="px-4 py-2 bg-white/20 backdrop-blur rounded-xl text-sm font-bold">
                {new Date(campaign.startDate).toLocaleDateString('ar-SA')} — {new Date(campaign.endDate).toLocaleDateString('ar-SA')}
              </span>
              <span className="px-4 py-2 bg-white/20 backdrop-blur rounded-xl text-sm font-bold capitalize">{campaign.type}</span>
            </div>
          </div>
        </div>

        {/* Goal Achievement */}
        <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm print:shadow-none print:border-slate-200">
          <h2 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-2">
            <Target size={22} className="text-emerald-500" />
            نتيجة الحملة
          </h2>
          <div className="flex items-center gap-6 mb-6">
            <div className="text-6xl font-black text-emerald-600">{goalPct}%</div>
            <div>
              <p className="text-slate-500 font-medium">من الهدف المستهدف</p>
              <p className="text-2xl font-black text-slate-800 mt-1">{campaign.collectedAmount.toLocaleString()} ﷼</p>
              <p className="text-sm text-slate-400">من أصل {campaign.targetAmount.toLocaleString()} ﷼</p>
            </div>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-5 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600 shadow"
              style={{ width: `${Math.min(parseFloat(goalPct), 100)}%` }}
            />
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[
            { label: 'إجمالي النقرات', value: totalClicks.toLocaleString(), icon: MousePointer2, color: 'text-indigo-600 bg-indigo-50' },
            { label: 'تكلفة النقرة CPC', value: `${cpc} ﷼`, icon: DollarSign, color: 'text-amber-600 bg-amber-50' },
            { label: 'تكلفة المتبرع CPA', value: `${cpa} ﷼`, icon: BarChart3, color: 'text-rose-600 bg-rose-50' },
            { label: 'الميزانية المصروفة', value: `${campaign.spentBudget.toLocaleString()} ﷼`, icon: DollarSign, color: 'text-blue-600 bg-blue-50' },
            { label: 'المتبرعون (تقديري)', value: estimatedDonors.toLocaleString(), icon: Target, color: 'text-violet-600 bg-violet-50' },
            { label: 'العائد على الإنفاق ROI', value: `${roi}%`, icon: TrendingUp, color: 'text-emerald-600 bg-emerald-50' },
          ].map(kpi => (
            <div key={kpi.label} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${kpi.color}`}>
                <kpi.icon size={20} />
              </div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">{kpi.label}</p>
              <p className="text-2xl font-black text-slate-900">{kpi.value}</p>
            </div>
          ))}
        </div>

        {/* Channel Performance */}
        {sortedLinks.length > 0 && (
          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm print:shadow-none">
            <h2 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-2">
              <BarChart3 size={22} className="text-indigo-500" />
              أداء القنوات
            </h2>
            <div className="space-y-4">
              {sortedLinks.map((link, i) => {
                const pct = totalClicks > 0 ? (link._count.clicks / totalClicks * 100) : 0;
                return (
                  <div key={link.id}>
                    <div className="flex justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-black text-slate-700 capitalize">{link.channel}</span>
                        {i === 0 && <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">🏆 الأفضل</span>}
                        {i === sortedLinks.length - 1 && sortedLinks.length > 1 && (
                          <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded">يحتاج تحسين</span>
                        )}
                      </div>
                      <span className="text-sm font-bold text-slate-500">{link._count.clicks} نقرة ({pct.toFixed(1)}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${i === 0 ? 'bg-emerald-500' : i === sortedLinks.length - 1 ? 'bg-rose-400' : 'bg-indigo-400'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* AI Evaluation */}
        {campaign.evaluation && (
          <div className="bg-gradient-to-br from-indigo-50 to-violet-50 rounded-3xl p-8 border border-indigo-100 print:shadow-none">
            <h2 className="text-xl font-black text-slate-800 mb-4 flex items-center gap-2">
              🤖 تقييم الذكاء الاصطناعي
            </h2>
            <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{campaign.evaluation}</p>
          </div>
        )}

        {/* Footer */}
        <div className="text-center py-6 text-slate-400 text-sm print:block">
          <p>تم إنشاء هذا التقرير تلقائياً بواسطة نظام تبرع ذكي</p>
          <p className="mt-1">{new Date().toLocaleDateString('ar-SA', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
      </div>
    </div>
  );
}
