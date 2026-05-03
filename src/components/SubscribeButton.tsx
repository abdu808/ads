'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Star } from 'lucide-react';

export default function SubscribeButton({
  donorId,
  suggestedAmount
}: {
  donorId: string;
  suggestedAmount: number;
}) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(suggestedAmount.toString());
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubscribe = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/donors/${donorId}/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, frequency: 'monthly' }),
      });
      const data = await res.json();
      if (data.success) {
        setOpen(false);
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="shrink-0 bg-white text-amber-700 px-5 py-3 rounded-xl font-black hover:bg-amber-50 transition flex items-center gap-2 shadow-md"
      >
        <Star size={18} />
        تحويل لاشتراك شهري
      </button>
    );
  }

  return (
    <div className="flex items-center gap-3 bg-white/20 backdrop-blur rounded-xl p-3">
      <div>
        <p className="text-xs font-bold text-white/80 mb-1">المبلغ الشهري (ريال)</p>
        <input
          type="number"
          value={amount}
          onChange={e => setAmount(e.target.value)}
          className="w-28 px-3 py-2 rounded-lg text-slate-800 font-black text-sm outline-none"
        />
      </div>
      <button
        onClick={handleSubscribe}
        disabled={loading}
        className="bg-white text-amber-700 px-4 py-2 rounded-lg font-black text-sm hover:bg-amber-50 transition disabled:opacity-50 flex items-center gap-1"
      >
        {loading ? <Loader2 size={16} className="animate-spin" /> : '✓ تأكيد'}
      </button>
      <button
        onClick={() => setOpen(false)}
        className="text-white/70 hover:text-white text-sm"
      >
        ✕
      </button>
    </div>
  );
}
