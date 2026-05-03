import { prisma } from '@/lib/prisma';
import AgentWorkspace, { CampaignContent } from '@/components/AgentWorkspace';
import {
  Activity, Link as LinkIcon, BrainCircuit, Target, DollarSign,
  MousePointer2, TrendingUp, Calendar, AlertCircle, BarChart3,
  Trophy, FileText, Zap
} from 'lucide-react';
import { notFound } from 'next/navigation';
import AnalyzeButton from '@/components/AnalyzeButton';
import UpdateStatsModal from '@/components/UpdateStatsModal';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

interface LinkWithCount {
  id: string;
  channel: string;
  shortCode: string;
  _count: { clicks: number };
}

export default async function CampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id;

  const campaign = await prisma.campaign.findUnique({
    where: { id },
    include: {
      shortLinks: {
        include: { _count: { select: { clicks: true } } }
      },
      contents: { orderBy: { createdAt: 'desc' } },
      alerts: { orderBy: { createdAt: 'desc' }, take: 3 }
    }
  });

  if (!campaign) notFound();

  const channels = JSON.parse(campaign.targetChannels) as string[];
  const links = campaign.shortLinks as unknown as LinkWithCount[];

  // ── KPI Calculations ─────────────────────────────────────────────
  const totalClicks = links.reduce((a, l) => a + l._count.clicks, 0);
  const goalPct = campaign.targetAmount > 0
    ? ((campaign.collectedAmount / campaign.targetAmount) * 100).toFixed(1)
    : '0';
  const budgetPct = campaign.marketingBudget > 0
    ? ((campaign.spentBudget / campaign.marketingBudget) * 100).toFixed(1)
    : '0';
  const cpc = totalClicks > 0
    ? (campaign.spentBudget / totalClicks).toFixed(2)
    : '—';
  // Assume average donation SAR 100 as a rough CPA denominator
  const estimatedDonors = campaign.collectedAmount > 0 ? Math.round(campaign.collectedAmount / 100) : 0;
  const cpa = estimatedDonors > 0
    ? (campaign.spentBudget / estimatedDonors).toFixed(2)
    : '—';
  const convRate = totalClicks > 0
    ? ((estimatedDonors / totalClicks) * 100).toFixed(2)
    : '0';

  // Best / Worst channels
  const sortedLinks = [...links].sort((a, b) => b._count.clicks - a._count.clicks);
  const bestChannel = sortedLinks[0];
  const worstChannel = sortedLinks[sortedLinks.length - 1];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-10">

      {/* ── Header ── */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-emerald-500/5 rounded-full blur-[100px] -mr-36 -mt-36 pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-3">
            <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-lg ${campaign.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
              {campaign.status === 'active' ? '● نشطة' : '○ متوقفة'}
            </span>
            <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-widest rounded-lg">{campaign.type}</span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-1">{campaign.name}</h1>
          <p className="text-slate-500 font-medium max-w-2xl leading-relaxed">{campaign.targetAudience}</p>
        </div>
        <div className="flex flex-wrap gap-3 relative z-10 shrink-0">
          <UpdateStatsModal campaignId={campaign.id} currentCollected={campaign.collectedAmount} currentSpent={campaign.spentBudget} />
          <AnalyzeButton campaignId={campaign.id} />
          <Link href={`/campaigns/${campaign.id}/report`}
            className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/20">
            <FileText size={18} />
            تقرير الحملة
          </Link>
        </div>
      </header>

      {/* ── Goal Progress ── */}
      <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
            <Target size={20} className="text-emerald-500" />
            التقدم نحو الهدف
          </h2>
          <span className="text-2xl font-black text-emerald-600">{goalPct}%</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600 transition-all duration-700 shadow-md"
            style={{ width: `${Math.min(parseFloat(goalPct), 100)}%` }}
          />
        </div>
        <div className="flex justify-between mt-3 text-sm font-bold">
          <span className="text-slate-500">المحصل: <span className="text-slate-800">{campaign.collectedAmount.toLocaleString()} ﷼</span></span>
          <span className="text-slate-500">الهدف: <span className="text-slate-800">{campaign.targetAmount.toLocaleString()} ﷼</span></span>
        </div>
      </div>

      {/* ── KPIs Grid ── */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <KpiCard label="إجمالي النقرات" value={totalClicks.toLocaleString()} icon={<MousePointer2 size={20} />} color="indigo" />
        <KpiCard label="تكلفة النقرة CPC" value={`${cpc} ﷼`} icon={<Zap size={20} />} color="amber" />
        <KpiCard label="تكلفة المتبرع CPA" value={`${cpa} ﷼`} icon={<DollarSign size={20} />} color="rose" />
        <KpiCard label="معدل التحويل" value={`${convRate}%`} icon={<TrendingUp size={20} />} color="emerald" />
        <KpiCard label="المصروف" value={`${campaign.spentBudget.toLocaleString()} ﷼`} icon={<BarChart3 size={20} />} sub={`${budgetPct}% من الميزانية`} color="blue" />
        <KpiCard label="المتبرعون (تقديري)" value={estimatedDonors.toLocaleString()} icon={<Trophy size={20} />} color="violet" />
      </div>

      {/* ── Channel Performance ── */}
      {links.length > 0 && (
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <h2 className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2">
            <BarChart3 size={20} className="text-indigo-500" />
            أداء القنوات
            {bestChannel && (
              <span className="mr-auto text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-lg">
                🏆 أفضل قناة: {bestChannel.channel} ({bestChannel._count.clicks} نقرة)
              </span>
            )}
          </h2>
          <div className="space-y-3">
            {sortedLinks.map(link => {
              const pct = totalClicks > 0 ? (link._count.clicks / totalClicks * 100) : 0;
              const isWorst = link.id === worstChannel?.id && links.length > 1;
              return (
                <div key={link.id} className="group">
                  <div className="flex justify-between items-center mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black text-slate-700 capitalize">{link.channel}</span>
                      {isWorst && <span className="text-[10px] font-bold text-rose-500 bg-rose-50 px-2 py-0.5 rounded-md">تحتاج تحسين</span>}
                    </div>
                    <span className="text-sm font-bold text-slate-500">{link._count.clicks} نقرة • {pct.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${isWorst ? 'bg-rose-400' : 'bg-indigo-500'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

        {/* ── Main ── */}
        <div className="lg:col-span-2 space-y-10">

          {/* AI Evaluation */}
          <section className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-[2.5rem] p-10 text-white shadow-2xl shadow-indigo-500/20 relative overflow-hidden">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_30%_20%,white,transparent_50%)]" />
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl">
                  <BrainCircuit size={28} />
                </div>
                <h2 className="text-2xl font-black">تحليل الذكاء الاصطناعي</h2>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/10 min-h-[120px]">
                {campaign.evaluation ? (
                  <p className="text-lg leading-relaxed font-medium whitespace-pre-wrap">{campaign.evaluation}</p>
                ) : (
                  <div className="flex flex-col items-center justify-center py-6 opacity-60">
                    <AlertCircle size={40} className="mb-3" />
                    <p className="font-bold text-center">لا يوجد تحليل. اضغط &ldquo;تحديث التحليل الذكي&rdquo; للبدء.</p>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Recent Alerts */}
          {campaign.alerts.length > 0 && (
            <section className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8">
              <h2 className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2">
                <AlertCircle size={20} className="text-rose-500" />
                آخر التنبيهات الذكية
              </h2>
              <div className="space-y-3">
                {campaign.alerts.map(alert => (
                  <div key={alert.id} className={`p-4 rounded-2xl border flex gap-3 items-start ${alert.severity === 'critical' ? 'bg-rose-50 border-rose-200' : alert.severity === 'warning' ? 'bg-amber-50 border-amber-200' : 'bg-blue-50 border-blue-200'}`}>
                    <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${alert.severity === 'critical' ? 'bg-rose-500' : alert.severity === 'warning' ? 'bg-amber-500' : 'bg-blue-500'}`} />
                    <p className="text-sm font-medium text-slate-700">{alert.message}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Agent Workspace */}
          <section className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-xl font-black text-slate-800 flex items-center gap-3">
                <Activity className="text-emerald-500" />
                مساحة وكلاء المحتوى
              </h2>
              <span className="text-xs font-bold text-slate-400 bg-white px-3 py-1 rounded-full border border-slate-100">A/B Testing</span>
            </div>
            <div className="p-8">
              <AgentWorkspace campaign={campaign} channels={channels} initialContents={campaign.contents as unknown as CampaignContent[]} />
            </div>
          </section>
        </div>

        {/* ── Sidebar ── */}
        <div className="space-y-6">

          {/* Tracking Links */}
          <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
            <h3 className="text-base font-black text-slate-800 mb-5 flex items-center gap-2">
              <LinkIcon size={18} className="text-emerald-500" />
              روابط التتبع
            </h3>
            <div className="space-y-3">
              {links.map(link => (
                <div key={link.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 hover:border-emerald-200 transition-all">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] font-black text-slate-400 uppercase">{link.channel}</span>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">{link._count.clicks} نقرة</span>
                  </div>
                  <p className="text-xs font-bold text-slate-600 truncate">/go/{link.shortCode}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Campaign Dates */}
          <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-400 to-indigo-500" />
            <h3 className="text-base font-black text-slate-800 mb-5 flex items-center gap-2 mt-2">
              <Calendar size={18} className="text-slate-400" />
              الفترة الزمنية
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">البداية</span>
                <span className="font-bold text-slate-700">{new Date(campaign.startDate).toLocaleDateString('ar-SA')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">النهاية</span>
                <span className="font-bold text-slate-700">{new Date(campaign.endDate).toLocaleDateString('ar-SA')}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-3">
                <span className="text-slate-400 font-medium">الميزانية</span>
                <span className="font-bold text-slate-700">{campaign.marketingBudget.toLocaleString()} ﷼</span>
              </div>
            </div>
          </div>

          {/* Channels */}
          <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
            <h3 className="text-base font-black text-slate-800 mb-4 flex items-center gap-2">
              <Target size={18} className="text-indigo-500" />
              القنوات المستهدفة
            </h3>
            <div className="flex flex-wrap gap-2">
              {channels.map(ch => (
                <span key={ch} className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-bold border border-indigo-100 capitalize">{ch}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── KPI Card ─────────────────────────────────────────────────────────
function KpiCard({ label, value, icon, color, sub }: { label: string; value: string; icon: React.ReactNode; color: string; sub?: string }) {
  const palette: Record<string, string> = {
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    rose: 'bg-rose-50 text-rose-600 border-rose-100',
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    violet: 'bg-violet-50 text-violet-600 border-violet-100',
  };
  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-lg hover:scale-[1.03] transition-all duration-300 group">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 border ${palette[color]} group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">{label}</p>
      <p className="text-xl font-black text-slate-900">{value}</p>
      {sub && <p className="text-[10px] text-slate-400 font-medium mt-0.5">{sub}</p>}
    </div>
  );
}
