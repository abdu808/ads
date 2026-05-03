'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Target, Settings, Bell, Shield, Heart, Trophy, Users } from 'lucide-react';
import { clsx } from 'clsx';

const NAV_ITEMS = [
  { href: '/', label: 'الرئيسية', icon: Home },
  { href: '/campaigns', label: 'إدارة الحملات', icon: Target },
  { href: '/alerts', label: 'التنبيهات الذكية', icon: Bell },
  { href: '/donors', label: 'المتبرعون (CRM)', icon: Users },
  { href: '/influencers', label: 'المؤثرون', icon: Trophy },
  { href: '/audit', label: 'سجل التدقيق', icon: Shield },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="w-72 bg-slate-900 text-white min-h-screen p-6 flex flex-col border-l border-slate-800 shadow-2xl sticky top-0 h-screen">
      <div className="flex items-center gap-3 mb-10 px-2 py-4 border-b border-slate-800/50">
        <div className="p-2 bg-emerald-500 rounded-xl shadow-lg shadow-emerald-500/20">
            <Heart size={24} className="text-white fill-white" />
        </div>
        <div className="leading-tight">
            <h1 className="text-lg font-bold tracking-tight">تبرع <span className="text-emerald-400">ذكي</span></h1>
            <p className="text-[10px] text-slate-500 font-medium uppercase tracking-widest">Ad Management v2</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1.5">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link 
              key={item.href}
              href={item.href} 
              className={clsx(
                "flex items-center gap-3 p-3.5 rounded-2xl transition-all duration-300 group",
                isActive 
                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.05)]" 
                  : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
              )}
            >
              <item.icon size={20} className={clsx(
                "transition-transform duration-300 group-hover:scale-110",
                isActive ? "text-emerald-400" : "text-slate-500"
              )} />
              <span className="font-bold text-sm">{item.label}</span>
              {isActive && <div className="mr-auto w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"></div>}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto space-y-4">
        <div className="p-4 bg-slate-800/40 rounded-2xl border border-slate-700/50">
            <p className="text-[10px] font-bold text-slate-500 uppercase mb-2">النظام نشط</p>
            <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-xs font-medium text-slate-300">الوكلاء في انتظار المهام</span>
            </div>
        </div>

        <Link href="/settings" className="flex items-center gap-3 p-4 rounded-2xl hover:bg-slate-800 transition-all text-slate-400 hover:text-slate-200">
          <Settings size={20} />
          <span className="font-bold text-sm">الإعدادات</span>
        </Link>
      </div>
    </div>
  );
}
