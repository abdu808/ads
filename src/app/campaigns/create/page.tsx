'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Target, Link as LinkIcon, DollarSign, Users, Rocket } from 'lucide-react';

const CHANNELS = [
  { id: 'whatsapp', label: 'واتساب' },
  { id: 'snapchat', label: 'سناب شات' },
  { id: 'instagram', label: 'إنستغرام' },
  { id: 'tiktok', label: 'تيك توك' },
  { id: 'x', label: 'إكس (تويتر)' },
  { id: 'facebook', label: 'فيسبوك' },
  { id: 'companies', label: 'الشركات' },
];

export default function CreateCampaignPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [selectedChannels, setSelectedChannels] = useState<string[]>([]);
  
  const toggleChannel = (id: string) => {
    setSelectedChannels(prev => 
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get('name') as string,
      storeUrl: formData.get('storeUrl') as string,
      type: formData.get('type') as string,
      targetAmount: formData.get('targetAmount') as string,
      marketingBudget: formData.get('marketingBudget') as string,
      startDate: formData.get('startDate') as string,
      endDate: formData.get('endDate') as string,
      targetAudience: formData.get('targetAudience') as string,
      targetChannels: selectedChannels,
    };

    try {
      const res = await fetch('/api/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await res.json();
      if (result.success) {
        router.push(`/campaigns/${result.campaignId}`);
      } else {
        alert(result.error);
      }
    } catch (error) {
      console.error(error);
      alert('حدث خطأ أثناء إنشاء الحملة');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-slate-800">إنشاء حملة جديدة</h1>
        <p className="text-slate-500 mt-2">أدخل تفاصيل الحملة وسيتولى الذكاء الاصطناعي الباقي</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 space-y-8">
        
        {/* Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">اسم الحملة</label>
            <div className="relative">
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
                <Target size={18} />
              </div>
              <input required name="name" type="text" className="w-full pl-3 pr-10 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition" placeholder="مثال: سقيا الماء لقرى نائية" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">رابط متجر الجمعية</label>
            <div className="relative">
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
                <LinkIcon size={18} />
              </div>
              <input required name="storeUrl" type="url" className="w-full pl-3 pr-10 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition" placeholder="https://store.charity.org/p/123" />
            </div>
          </div>
        </div>

        {/* Financials */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-slate-50 rounded-xl border border-slate-100">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">المبلغ المستهدف (ريال)</label>
            <div className="relative">
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
                <DollarSign size={18} />
              </div>
              <input required name="targetAmount" type="number" min="0" className="w-full pl-3 pr-10 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition bg-white" placeholder="100000" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">الميزانية التسويقية (ريال)</label>
            <div className="relative">
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
                <DollarSign size={18} />
              </div>
              <input required name="marketingBudget" type="number" min="0" className="w-full pl-3 pr-10 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition bg-white" placeholder="5000" />
            </div>
          </div>
        </div>

        {/* Dates & Audience */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">تاريخ البداية</label>
            <input required name="startDate" type="date" className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">تاريخ النهاية</label>
            <input required name="endDate" type="date" className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">نوع الحملة</label>
            <select required name="type" className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition bg-white">
              <option value="zakat">زكاة</option>
              <option value="sadaqah">صدقة عامة</option>
              <option value="waqf">وقف</option>
              <option value="seasonal">موسمية (رمضان، أضاحي)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">الجمهور المستهدف</label>
          <div className="relative">
             <div className="absolute top-3 right-3 pointer-events-none text-slate-400">
                <Users size={18} />
              </div>
            <textarea required name="targetAudience" rows={3} className="w-full pl-3 pr-10 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition" placeholder="مثال: رجال ونساء مهتمين بعمل الخير، فئة عمرية 30-55، منطقة الرياض..."></textarea>
          </div>
        </div>

        {/* Channels Selection */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-4">القنوات المستهدفة (ستيم توليد روابط ومحتوى لها)</label>
          <div className="flex flex-wrap gap-3">
            {CHANNELS.map(channel => (
              <button
                key={channel.id}
                type="button"
                onClick={() => toggleChannel(channel.id)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
                  selectedChannels.includes(channel.id) 
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-sm' 
                  : 'bg-white border-slate-200 text-slate-600 hover:border-emerald-300'
                }`}
              >
                {channel.label}
              </button>
            ))}
          </div>
          {selectedChannels.length === 0 && <p className="text-xs text-rose-500 mt-2">يرجى اختيار قناة واحدة على الأقل</p>}
        </div>

        <div className="pt-6 border-t border-slate-100 flex justify-end">
          <button 
            type="submit" 
            disabled={loading || selectedChannels.length === 0}
            className="bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white px-8 py-3 rounded-xl font-medium transition-all shadow-lg shadow-emerald-500/30 flex items-center gap-2"
          >
            {loading ? 'جاري الإنشاء وتوليد الروابط...' : (
              <>
                <Rocket size={20} />
                إطلاق الحملة
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
