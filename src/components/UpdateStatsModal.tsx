'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { DollarSign, X, Save, Loader2 } from 'lucide-react';

interface Props {
  campaignId: string;
  currentCollected: number;
  currentSpent: number;
}

export default function UpdateStatsModal({ campaignId, currentCollected, currentSpent }: Props) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [collected, setCollected] = useState(currentCollected.toString());
  const [spent, setSpent] = useState(currentSpent.toString());
  const router = useRouter();

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/campaigns/${campaignId}/stats`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ collectedAmount: collected, spentBudget: spent }),
      });
      if (res.ok) {
        setOpen(false);
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-xl font-bold hover:bg-emerald-100 transition-all border border-emerald-100 shadow-sm"
      >
        <DollarSign size={18} />
        تحديث الأرقام
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 animate-in zoom-in-95">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-black text-slate-900">تحديث بيانات الحملة</h2>
              <button onClick={() => setOpen(false)} className="p-2 hover:bg-slate-100 rounded-xl transition">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  المبلغ المحصل (ريال)
                </label>
                <div className="relative">
                  <DollarSign size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="number"
                    value={collected}
                    onChange={e => setCollected(e.target.value)}
                    className="w-full pr-10 pl-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  المصروف التسويقي (ريال)
                </label>
                <div className="relative">
                  <DollarSign size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="number"
                    value={spent}
                    onChange={e => setSpent(e.target.value)}
                    className="w-full pr-10 pl-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-slate-800"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button
                onClick={() => setOpen(false)}
                className="flex-1 py-3 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition"
              >
                إلغاء
              </button>
              <button
                onClick={handleSave}
                disabled={loading}
                className="flex-1 py-3 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                حفظ
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
