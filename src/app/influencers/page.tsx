import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { Trophy, MousePointer2, DollarSign, Link as LinkIcon } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function InfluencersPage() {
  const influencers = await prisma.influencer.findMany({
    orderBy: { totalClicks: 'desc' }
  });

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <header className="mb-10 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3">
            <Trophy className="text-amber-500" size={36} />
            لوحة صدارة المؤثرين
          </h1>
          <p className="text-slate-500 mt-2 font-medium">تنافس حي لأفضل سفراء حملاتك الخيرية</p>
        </div>
        <Link href="/influencers/add" className="flex items-center gap-2 bg-slate-900 text-white px-5 py-3 rounded-xl font-bold hover:bg-slate-800 transition shadow-lg shadow-slate-900/20">
          + إضافة مؤثر
        </Link>
      </header>

      {influencers.length === 0 ? (
        <div className="py-24 text-center">
          <Trophy size={64} className="mx-auto mb-4 text-slate-200" />
          <p className="text-slate-400 font-bold text-lg">لا يوجد مؤثرون حتى الآن</p>
          <p className="text-slate-400 text-sm mt-1">أضف مؤثراً للبدء في التتبع</p>
        </div>
      ) : (
        <div className="space-y-4">
          {influencers.map((inf, i) => (
            <div
              key={inf.id}
              className={`flex items-center gap-6 p-6 rounded-3xl border shadow-sm transition-all hover:shadow-lg ${
                i === 0 ? 'bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-200' :
                i === 1 ? 'bg-gradient-to-r from-slate-50 to-gray-50 border-slate-200' :
                i === 2 ? 'bg-gradient-to-r from-orange-50 to-amber-50 border-orange-200' :
                'bg-white border-slate-100'
              }`}
            >
              {/* Rank */}
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-black shrink-0 ${
                i === 0 ? 'bg-amber-400 text-white' :
                i === 1 ? 'bg-slate-400 text-white' :
                i === 2 ? 'bg-orange-400 text-white' :
                'bg-slate-100 text-slate-600'
              }`}>
                {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-black text-slate-900 text-lg truncate">{inf.name}</p>
                  <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded capitalize">{inf.platform}</span>
                </div>
                <p className="text-sm text-slate-400 font-medium">@{inf.handle}</p>
                <div className="flex items-center gap-1 mt-2 text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg w-fit">
                  <LinkIcon size={12} />
                  /go/{inf.shortCode}
                </div>
              </div>

              {/* Stats */}
              <div className="flex gap-6 shrink-0">
                <div className="text-center">
                  <div className="flex items-center gap-1 text-indigo-600 justify-center mb-1">
                    <MousePointer2 size={16} />
                  </div>
                  <p className="text-2xl font-black text-slate-900">{inf.totalClicks.toLocaleString()}</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">نقرة</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center gap-1 text-emerald-600 justify-center mb-1">
                    <DollarSign size={16} />
                  </div>
                  <p className="text-2xl font-black text-slate-900">{inf.totalAmount.toLocaleString()}</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">ريال</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

