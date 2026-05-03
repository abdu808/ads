import { prisma } from '@/lib/prisma';
import { Target, BarChart3, AlertTriangle, Link as LinkIcon, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { ar } from 'date-fns/locale/ar';
import type { SystemAlert, Campaign } from '.prisma/client';

export const dynamic = 'force-dynamic';

type AlertWithCampaign = SystemAlert & { campaign: Campaign };

export default async function Home() {
  const [campaignCount, totalDonations, totalClicks, recentAlertsResult] = await Promise.all([
    prisma.campaign.count({ where: { status: 'active' } }),
    prisma.campaign.aggregate({ _sum: { collectedAmount: true } }),
    prisma.clickLog.count(),
    prisma.systemAlert.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: { campaign: true }
    })
  ]);

  const recentAlerts = recentAlertsResult as unknown as AlertWithCampaign[];

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <header className="mb-10 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">الرئيسية</h1>
          <p className="text-slate-500 mt-2">نظرة عامة على أداء نظام التبرعات الذكي</p>
        </div>
        <div className="text-sm font-medium text-emerald-600 bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-100 flex items-center gap-2">
           <TrendingUp size={16} />
           النظام يعمل بكفاءة عالية
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="p-4 bg-emerald-100 text-emerald-600 rounded-2xl">
            <Target size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">الحملات النشطة</p>
            <p className="text-2xl font-bold text-slate-800">{campaignCount}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="p-4 bg-blue-100 text-blue-600 rounded-2xl">
            <BarChart3 size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">إجمالي التبرعات</p>
            <p className="text-2xl font-bold text-slate-800">{(totalDonations._sum.collectedAmount || 0).toLocaleString()} ﷼</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="p-4 bg-purple-100 text-purple-600 rounded-2xl">
            <LinkIcon size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">إجمالي النقرات</p>
            <p className="text-2xl font-bold text-slate-800">{totalClicks.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="p-4 bg-rose-100 text-rose-600 rounded-2xl">
            <AlertTriangle size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">التنبيهات النشطة</p>
            <p className="text-2xl font-bold text-slate-800">{recentAlerts.length}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-xl font-bold text-slate-800">آخر تنبيهات الذكاء الاصطناعي</h2>
            <Link href="/alerts" className="text-sm text-indigo-600 font-bold hover:underline">عرض الكل</Link>
          </div>
          <div className="space-y-4">
            {recentAlerts.map((alert) => (
              <div key={alert.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 group hover:border-indigo-100 transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`w-2 h-2 rounded-full ${
                    alert.severity === 'critical' ? 'bg-rose-500' :
                    alert.severity === 'warning' ? 'bg-amber-500' : 'bg-blue-500'
                  }`}></div>
                  <div>
                    <p className="font-bold text-slate-800 text-sm group-hover:text-indigo-600 transition-colors">{alert.message}</p>
                    <p className="text-xs text-slate-400 mt-1">حملة: {alert.campaign?.name ?? '—'}</p>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 whitespace-nowrap">
                   {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true, locale: ar })}
                </span>
              </div>
            ))}
            {recentAlerts.length === 0 && (
               <p className="text-center py-10 text-slate-400 text-sm italic">لا توجد تنبيهات حديثة</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8">
           <h2 className="text-xl font-bold text-slate-800 mb-8">الوصول السريع</h2>
           <div className="grid grid-cols-2 gap-4">
              <Link href="/campaigns/create" className="p-6 bg-indigo-50 border border-indigo-100 rounded-2xl text-center group hover:bg-indigo-100 transition-all">
                 <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mx-auto mb-3 shadow-sm group-hover:scale-110 transition-transform text-indigo-600">
                    <Target size={24} />
                 </div>
                 <span className="font-bold text-indigo-700 text-sm">حملة جديدة</span>
              </Link>
              <Link href="/campaigns" className="p-6 bg-emerald-50 border border-emerald-100 rounded-2xl text-center group hover:bg-emerald-100 transition-all">
                 <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mx-auto mb-3 shadow-sm group-hover:scale-110 transition-transform text-emerald-600">
                    <BarChart3 size={24} />
                 </div>
                 <span className="font-bold text-emerald-700 text-sm">إدارة الحملات</span>
              </Link>
           </div>
        </div>
      </div>
    </div>
  );
}
