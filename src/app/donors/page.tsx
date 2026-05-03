import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { Users, TrendingUp, Heart, Star, DollarSign, RefreshCw, Plus, type LucideIcon } from 'lucide-react';
import type { Donor, Subscription } from '.prisma/client';

export const dynamic = 'force-dynamic';

type DonorWithSubs = Donor & { subscriptions: Subscription[] };

interface KpiItem {
  label: string;
  value: string;
  icon: LucideIcon;
  color: string;
}

export default async function DonorsPage() {
  const donors = await prisma.donor.findMany({
    include: { subscriptions: true },
    orderBy: { totalDonated: 'desc' },
  }) as DonorWithSubs[];

  const totalDonors = donors.length;
  const totalRaised = donors.reduce((a, d) => a + d.totalDonated, 0);
  const repeatDonors = donors.filter(d => d.donationCount >= 2).length;
  const activeSubscriptions = donors.filter(d =>
    d.subscriptions.some(s => s.status === 'active')
  ).length;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-10">

      {/* Header */}
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3">
            <Users size={36} className="text-indigo-500" />
            إدارة المتبرعين (CRM)
          </h1>
          <p className="text-slate-500 mt-2 font-medium">قاعدة بيانات شاملة لمتبرعي الجمعية</p>
        </div>
        <Link
          href="/donors/add"
          className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-3 rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-200"
        >
          <Plus size={20} />
          إضافة متبرع
        </Link>
      </header>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        {([
          { label: 'إجمالي المتبرعين', value: totalDonors.toLocaleString(), icon: Users, color: 'indigo' },
          { label: 'إجمالي التبرعات', value: `${totalRaised.toLocaleString()} ﷼`, icon: DollarSign, color: 'emerald' },
          { label: 'متبرعون متكررون', value: repeatDonors.toLocaleString(), icon: RefreshCw, color: 'amber' },
          { label: 'اشتراكات شهرية نشطة', value: activeSubscriptions.toLocaleString(), icon: Star, color: 'violet' },
        ] as KpiItem[]).map(kpi => {
          const colors: Record<string, string> = {
            indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
            emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
            amber: 'bg-amber-50 text-amber-600 border-amber-100',
            violet: 'bg-violet-50 text-violet-600 border-violet-100',
          };
          const IconComp = kpi.icon;
          return (
            <div key={kpi.label} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-lg transition-all group">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 border ${colors[kpi.color]} group-hover:scale-110 transition-transform`}>
                <IconComp size={22} />
              </div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{kpi.label}</p>
              <p className="text-2xl font-black text-slate-900">{kpi.value}</p>
            </div>
          );
        })}
      </div>

      {/* Donors Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h2 className="text-lg font-black text-slate-800">قائمة المتبرعين</h2>
          <span className="text-sm font-bold text-slate-400">{totalDonors} متبرع</span>
        </div>

        {donors.length === 0 ? (
          <div className="py-24 text-center">
            <Heart size={64} className="mx-auto mb-4 text-slate-200" />
            <p className="text-slate-400 font-bold text-lg">لا يوجد متبرعون حتى الآن</p>
            <Link href="/donors/add" className="mt-4 inline-flex items-center gap-2 text-indigo-600 font-bold hover:underline">
              <Plus size={18} /> أضف أول متبرع
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase">المتبرع</th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase">التواصل</th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase">إجمالي التبرعات</th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase">عدد التبرعات</th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase">آخر تبرع</th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase">الحالة</th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {donors.map(donor => {
                  const isRepeat = donor.donationCount >= 2;
                  const hasSubscription = donor.subscriptions.some(s => s.status === 'active');
                  const avgDonation = donor.donationCount > 0
                    ? Math.round(donor.totalDonated / donor.donationCount)
                    : 0;
                  return (
                    <tr key={donor.id} className="hover:bg-slate-50/60 transition-colors group">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white font-black text-sm shrink-0">
                            {(donor.name || '?').charAt(0)}
                          </div>
                          <div>
                            <p className="font-black text-slate-800 text-sm">{donor.name || '—'}</p>
                            <p className="text-[10px] text-slate-400">متوسط التبرع: {avgDonation.toLocaleString()} ﷼</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <p className="text-sm text-slate-600 font-medium">{donor.phone || '—'}</p>
                        <p className="text-xs text-slate-400">{donor.email || ''}</p>
                      </td>
                      <td className="p-4">
                        <p className="text-base font-black text-emerald-600">{donor.totalDonated.toLocaleString()} ﷼</p>
                      </td>
                      <td className="p-4 text-center">
                        <span className={`text-sm font-black px-3 py-1 rounded-lg ${isRepeat ? 'bg-amber-50 text-amber-700' : 'bg-slate-50 text-slate-600'}`}>
                          {donor.donationCount}×
                        </span>
                      </td>
                      <td className="p-4 text-sm text-slate-500">
                        {donor.lastDonation
                          ? new Date(donor.lastDonation).toLocaleDateString('ar-SA')
                          : '—'}
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col gap-1">
                          {hasSubscription && (
                            <span className="text-[10px] font-bold text-violet-600 bg-violet-50 px-2 py-0.5 rounded-full w-fit">⭐ مشترك شهري</span>
                          )}
                          {isRepeat && !hasSubscription && (
                            <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full w-fit">🔄 متكرر</span>
                          )}
                          {!isRepeat && !hasSubscription && (
                            <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full w-fit">جديد</span>
                          )}
                        </div>
                      </td>
                      <td className="p-4">
                        <Link
                          href={`/donors/${donor.id}`}
                          className="text-xs font-bold text-indigo-600 hover:underline opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          عرض ←
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Subscription Predictor Alert */}
      {repeatDonors > 0 && (
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-3xl p-6 flex items-center gap-5">
          <div className="w-14 h-14 bg-amber-400 rounded-2xl flex items-center justify-center shrink-0">
            <TrendingUp size={28} className="text-white" />
          </div>
          <div>
            <h3 className="font-black text-slate-800 text-lg">تنبيه Subscription Predictor 🤖</h3>
            <p className="text-slate-600 font-medium mt-1">
              يوجد <span className="text-amber-700 font-black">{repeatDonors} متبرع متكرر</span> لم يشتركوا في الاستقطاع الشهري بعد.
              تحويلهم لاشتراك شهري سيزيد الإيرادات بشكل مستدام.
            </p>
          </div>
          <Link
            href="/donors?filter=repeat"
            className="shrink-0 bg-amber-400 text-slate-900 px-5 py-2.5 rounded-xl font-black hover:bg-amber-500 transition text-sm"
          >
            تحويلهم الآن
          </Link>
        </div>
      )}
    </div>
  );
}
