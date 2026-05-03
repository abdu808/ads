'use client';
import { useState, useEffect } from 'react';
import { User } from 'lucide-react';

const NAMES = ['فاعل خير', 'سارة م.', 'أحمد ع.', 'خالد س.', 'نورة ب.', 'عبدالله ق.'];
const CITIES = ['الرياض', 'جدة', 'الدمام', 'مكة', 'المدينة', 'القصيم'];
const AMOUNTS = [50, 100, 250, 500, 1000];

export default function SocialProof() {
  const [visible, setVisible] = useState(false);
  const [data, setData] = useState({ name: '', city: '', amount: 0 });

  useEffect(() => {
    const show = () => {
      setData({
        name: NAMES[Math.floor(Math.random() * NAMES.length)],
        city: CITIES[Math.floor(Math.random() * CITIES.length)],
        amount: AMOUNTS[Math.floor(Math.random() * AMOUNTS.length)],
      });
      setVisible(true);
      setTimeout(() => setVisible(false), 5000);
    };

    const timer = setInterval(show, 12000);
    setTimeout(show, 3000); // Initial show after 3s

    return () => clearInterval(timer);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed bottom-6 left-6 z-[100] animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white/95 backdrop-blur shadow-2xl rounded-2xl p-4 border border-slate-100 flex items-center gap-4 min-w-[280px]">
        <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center flex-shrink-0">
          <User size={24} />
        </div>
        <div>
          <p className="text-xs font-bold text-slate-800">
            {data.name} من {data.city}
          </p>
          <p className="text-[10px] text-slate-500">تبرع للتو بمبلغ <span className="font-bold text-emerald-600">{data.amount} ﷼</span></p>
        </div>
      </div>
    </div>
  );
}
