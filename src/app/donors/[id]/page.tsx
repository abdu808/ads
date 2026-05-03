import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { Users, DollarSign, RefreshCw, Star, Calendar, Phone, Mail } from 'lucide-react';
import SubscribeButton from '@/components/SubscribeButton';

export const dynamic = 'force-dynamic';

export default async function DonorDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id;

  const donor = await prisma.donor.findUnique({
    where: { id },
    include: { subscriptions: { orderBy: { createdAt: 'desc' } } }
  });

  if (!donor) notFound();

  const isRepeat = donor.donationCount >= 2;
  const hasActiveSubscription = donor.subscriptions.some(s => s.status === 'active');
  const avgDonation = donor.donationCount > 0
    ? Math.round(donor.totalDonated / donor.donationCount) : 0;

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">

      {/* Header */}
      <header className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8 flex items-start gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-[80px] -mr-32 -mt-32 pointer-events-none" />
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white font-black text-3xl shrink-0 shadow-xl shadow-indigo-200">
          {(donor.name || '?').charAt(0)}
        </div>
        <div className="flex-1 relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-black text-slate-900">{donor.name || 'متبرع مجهول'}</h1>
            {hasActiveSubscription && (
              <span className="px-3 py-1 bg-violet-100 text-violet-700 text-xs font-black rounded-full">⭐ مشترك شهري</span>
            )}
            {isRepeat && !hasActiveSubscription && (
              <span className="px-3 py-1 bg-amber-100 text-amber-700 text-xs font-black rounded-full">🔄 متكرر</span>
            )}
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-slate-500 font-medium">
            {donor.phone && <span className="flex items-center gap-1"><Phone size={15} /> {donor.phone}</span>}
            {donor.email && <span className="flex items-center gap-1"><Mail size={15} /> {donor.email}</span>}
            <span className="flex items-center gap-1"><Calendar size={15} /> عضو منذ {new Date(donor.createdAt).toLocaleDateString('ar-SA')}</span>
          </div>
        </div>
      </header>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'إجمالي التبرعات', value: `${donor.totalDonated.toLocaleString()} ﷼`, icon: DollarSign, color: 'emerald' },
          { label: 'عدد التبرعات', value: `${donor.donationCount}×`, icon: RefreshCw, color: 'amber' },
          { label: 'متوسط التبرع', value: `${avgDonation.toLocaleString()} ﷼`, icon: Users, color: 'indigo' },
          { label: 'الاشتراكات النشطة', value: donor.subscriptions.filter(s => s.status === 'active').length.toString(), icon: Star, color: 'violet' },
        ].map(kpi => {
          const colors: Record<string, string> = {
            emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
            amber: 'bg-amber-50 text-amber-600 border-amber-100',
            indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
            violet: 'bg-violet-50 text-violet-600 border-violet-100',
          };
          return (
            <div key={kpi.label} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 border ${colors[kpi.color]}`}>
                <kpi.icon size={18} />
              </div>
              <p className="text-[10px] font-bold text-slate-400 uppercase">{kpi.label}</p>
              <p className="text-xl font-black text-slate-900">{kpi.value}</p>
            </div>
          );
        })}
      </div>

      {/* Subscription Predictor Card */}
      {isRepeat && !hasActiveSubscription && (
        <div className="bg-gradient-to-r from-amber-400 to-orange-400 rounded-3xl p-8 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_80%_50%,white,transparent_60%)]" />
          <div className="relative z-10 flex items-center gap-6">
            <div className="text-5xl">🤖</div>
            <div className="flex-1">
              <h2 className="text-xl font-black mb-1">Subscription Predictor</h2>
              <p className="text-white/90 font-medium">
                هذا المتبرع تبرع <strong>{donor.donationCount} مرات</strong> بمتوسط{' '}
                <strong>{avgDonation.toLocaleString()} ﷼</strong> — مرشح للاشتراك الشهري!
              </p>
            </div>
            <SubscribeButton donorId={donor.id} suggestedAmount={avgDonation} />
          </div>
        </div>
      )}

      {/* Subscriptions */}
      {donor.subscriptions.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8">
          <h2 className="text-lg font-black text-slate-800 mb-5 flex items-center gap-2">
            <Star size={20} className="text-violet-500" />
            سجل الاشتراكات
          </h2>
          <div className="space-y-3">
            {donor.subscriptions.map(sub => (
              <div key={sub.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${sub.status === 'active' ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                  <div>
                    <p className="font-black text-slate-800">{sub.amount.toLocaleString()} ﷼ / {sub.frequency === 'monthly' ? 'شهر' : 'سنة'}</p>
                    <p className="text-xs text-slate-400">{new Date(sub.createdAt).toLocaleDateString('ar-SA')}</p>
                  </div>
                </div>
                <span className={`px-3 py-1 text-xs font-bold rounded-full ${sub.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                  {sub.status === 'active' ? 'نشط' : 'متوقف'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
