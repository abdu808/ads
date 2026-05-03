import { prisma } from '@/lib/prisma';
import { Shield, User } from 'lucide-react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale/ar';
import type { AuditLog, Campaign } from '.prisma/client';

export const dynamic = 'force-dynamic';

type AuditLogWithCampaign = AuditLog & { campaign: Campaign | null };

export default async function AuditPage() {
  const logs: AuditLogWithCampaign[] = await prisma.auditLog.findMany({
    orderBy: { createdAt: 'desc' },
    include: { campaign: true },
    take: 100
  });

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <header className="mb-10">
        <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
            <Shield className="text-indigo-600" size={32} />
            سجل التدقيق (Audit Log)
        </h1>
        <p className="text-slate-500 mt-2">توثيق جميع الإجراءات المتخذة في النظام لضمان الحوكمة</p>
      </header>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-right border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="p-4 text-sm font-bold text-slate-600">التاريخ</th>
              <th className="p-4 text-sm font-bold text-slate-600">المستخدم</th>
              <th className="p-4 text-sm font-bold text-slate-600">الإجراء</th>
              <th className="p-4 text-sm font-bold text-slate-600">الحملة</th>
              <th className="p-4 text-sm font-bold text-slate-600">التفاصيل</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {logs.map((log) => (
              <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="p-4 text-xs text-slate-500 font-mono">
                    {format(new Date(log.createdAt), 'yyyy/MM/dd HH:mm', { locale: ar })}
                </td>
                <td className="p-4">
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-slate-200 rounded-full flex items-center justify-center text-[10px] text-slate-600">
                            <User size={12} />
                        </div>
                        <span className="text-sm font-medium text-slate-700">{log.userId}</span>
                    </div>
                </td>
                <td className="p-4">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        log.action.includes('create') ? 'bg-emerald-100 text-emerald-700' :
                        log.action.includes('approve') ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-700'
                    }`}>
                        {log.action}
                    </span>
                </td>
                <td className="p-4 text-sm text-slate-600">
                    {log.campaign?.name || '-'}
                </td>
                <td className="p-4 text-xs text-slate-400 max-w-xs truncate">
                    {log.details}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
