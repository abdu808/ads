'use client';
import { useState } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function AnalyzeButton({ campaignId }: { campaignId: string }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/campaigns/${campaignId}/analyze`, { method: 'POST' });
      if (res.ok) {
        router.refresh();
      }
    } catch (error) {
      console.error('Analysis request failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button 
      onClick={handleAnalyze} 
      disabled={loading}
      className="flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl font-bold hover:bg-indigo-100 transition-all disabled:opacity-50 border border-indigo-100 shadow-sm"
    >
      {loading ? (
        <>
            <Loader2 size={18} className="animate-spin" />
            جاري التحليل...
        </>
      ) : (
        <>
            <RefreshCw size={18} />
            تحديث التحليل الذكي
        </>
      )}
    </button>
  );
}
