import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { Plus, Target, Calendar, TrendingUp, ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import type { Campaign } from '.prisma/client';

export const dynamic = 'force-dynamic';

type CampaignWithCount = Campaign & {
  _count: {
    shortLinks: number;
  };
};

export default async function CampaignsPage() {
  const campaigns = await prisma.campaign.findMany({
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { shortLinks: true } } }
  }) as CampaignWithCount[];

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">إدارة الحملات</h1>
          <p className="text-slate-500 mt-2 text-lg">تتبع وأدر جميع حملات التبرع الذكية المدعومة بالذكاء الاصطناعي</p>
        </div>
        <Link href="/campaigns/create" className="bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-4 rounded-2xl font-bold transition-all shadow-xl shadow-emerald-500/20 flex items-center gap-2 group active:scale-95">
          <Plus size={22} className="group-hover:rotate-90 transition-transform duration-300" />
          إنشاء حملة جديدة
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {campaigns.map((campaign: CampaignWithCount) => (
          <Link href={`/campaigns/${campaign.id}`} key={campaign.id} className="group">
            <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 hover:shadow-2xl hover:border-emerald-200 transition-all duration-500 relative overflow-hidden h-full flex flex-col">
              {/* Card Decor */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full blur-3xl -mr-16 -mt-16 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <div className="flex justify-between items-start mb-8 relative z-10">
                <div className="bg-slate-50 text-slate-900 p-4 rounded-2xl group-hover:bg-emerald-500 group-hover:text-white transition-all duration-300 shadow-sm">
                  <Target size={28} />
                </div>
                <div className="flex flex-col items-end gap-2">
                    <span className={`px-4 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider ${
                    campaign.status === 'active' ? 'bg-emerald-100 text-emerald-700' :
                    campaign.status === 'draft' ? 'bg-blue-100 text-blue-700' :
                    'bg-rose-100 text-rose-700'
                    }`}>
                    {campaign.status === 'active' ? 'نشطة' : campaign.status === 'draft' ? 'مسودة' : 'مغلقة'}
                    </span>
                    {campaign.evaluation && (
                        <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-lg border border-indigo-100">
                           {campaign.evaluation.split('\n')[0]}
                        </span>
                    )}
                </div>
              </div>

              <h3 className="text-2xl font-extrabold text-slate-800 mb-3 group-hover:text-emerald-600 transition-colors leading-tight">{campaign.name}</h3>
              <p className="text-slate-500 mb-8 line-clamp-2 text-sm leading-relaxed flex-1">{campaign.targetAudience}</p>
              
              <div className="space-y-4 p-6 bg-slate-50/50 rounded-3xl border border-slate-100 group-hover:border-emerald-100 transition-colors">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 text-xs font-bold uppercase flex items-center gap-2"><TrendingUp size={14}/> المستهدف</span>
                  <span className="font-black text-slate-900 text-lg">{campaign.targetAmount.toLocaleString()} ﷼</span>
                </div>
                
                <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                    <div 
                        className="bg-emerald-500 h-full rounded-full transition-all duration-1000" 
                        style={{ width: `${Math.min((campaign.collectedAmount / campaign.targetAmount) * 100, 100)}%` }}
                    ></div>
                </div>

                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400 font-bold flex items-center gap-2"><Calendar size={14}/> النهاية</span>
                  <span className="font-bold text-slate-700">
                    {new Date(campaign.endDate).toLocaleDateString('ar-SA')}
                  </span>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-50 flex justify-between items-center relative z-10">
                 <div className="flex -space-x-2 rtl:space-x-reverse">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-500 overflow-hidden relative">
                           <Image src={`https://i.pravatar.cc/150?u=${campaign.id}${i}`} alt="user" fill className="object-cover" />
                        </div>
                    ))}
                    <div className="w-8 h-8 rounded-full border-2 border-white bg-emerald-100 flex items-center justify-center text-[10px] font-bold text-emerald-600">
                        +{campaign._count.shortLinks}
                    </div>
                 </div>
                 <div className="flex items-center gap-1 text-emerald-600 font-bold text-sm">
                    عرض التفاصيل
                    <ArrowUpRight size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                 </div>
              </div>
            </div>
          </Link>
        ))}
        {campaigns.length === 0 && (
          <div className="col-span-full py-32 text-center">
            <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Target size={48} className="text-slate-300" />
            </div>
            <h3 className="text-xl font-bold text-slate-800">لا توجد حملات حالياً</h3>
            <p className="text-slate-400 mt-2">ابدأ بإطلاق أول حملة تبرع ذكية بمساعدة الوكلاء</p>
            <Link href="/campaigns/create" className="mt-8 inline-flex items-center gap-2 text-emerald-600 font-bold hover:underline">
                إنشاء حملة الآن &rarr;
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
