import { prisma } from '@/lib/prisma';
import { Bell, AlertTriangle, Info, CheckCircle2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ar } from 'date-fns/locale/ar';
import type { SystemAlert, Campaign } from '.prisma/client';

export const dynamic = 'force-dynamic';

type AlertWithCampaign = SystemAlert & { campaign: Campaign };

export default async function AlertsPage() {
  const alerts = await prisma.systemAlert.findMany({
    orderBy: { createdAt: 'desc' },
    include: { campaign: true },
    take: 50
  }) as AlertWithCampaign[];

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <header className="mb-10">
        <h1 className="text-3xl font-bold text-slate-800">التنبيهات الذكية</h1>
        <p className="text-slate-500 mt-2">مراقبة حية لأداء الحملات واكتشاف خلل الميزانية</p>
      </header>

      <div className="space-y-4">
        {alerts.map((alert: AlertWithCampaign) => (
          <div 
            key={alert.id} 
            className={`p-6 rounded-2xl border flex gap-4 items-start transition-all ${
              alert.severity === 'critical' ? 'bg-rose-50 border-rose-200' :
              alert.severity === 'warning' ? 'bg-amber-50 border-amber-200' :
              'bg-blue-50 border-blue-200'
            }`}
          >
            <div className={`p-3 rounded-xl ${
              alert.severity === 'critical' ? 'bg-rose-100 text-rose-600' :
              alert.severity === 'warning' ? 'bg-amber-100 text-amber-600' :
              'bg-blue-100 text-blue-600'
            }`}>
              {alert.severity === 'critical' ? <AlertTriangle size={24} /> : 
               alert.severity === 'warning' ? <Info size={24} /> : 
               <Bell size={24} />}
            </div>
            
            <div className="flex-1">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-slate-800">{alert.message}</h3>
                <span className="text-xs text-slate-400">
                  {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true, locale: ar })}
                </span>
              </div>
              <p className="text-sm text-slate-600 mb-4">حملة: {alert.campaign.name}</p>
              
              <div className="flex gap-2">
                <button className="text-xs font-bold bg-white border border-slate-200 px-4 py-1.5 rounded-lg hover:bg-slate-50 transition">تجاهل</button>
                <button className="text-xs font-bold bg-slate-900 text-white px-4 py-1.5 rounded-lg hover:bg-slate-800 transition">اتخاذ إجراء</button>
              </div>
            </div>
          </div>
        ))}

        {alerts.length === 0 && (
          <div className="py-20 text-center text-slate-400">
             <CheckCircle2 size={48} className="mx-auto mb-4 opacity-20" />
             <p>لا توجد تنبيهات حالياً. جميع الحملات تعمل بشكل جيد!</p>
          </div>
        )}
      </div>
    </div>
  );
}
