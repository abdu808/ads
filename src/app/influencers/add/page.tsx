'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trophy, User, AtSign, Globe, Loader2, CheckCircle2, ArrowRight } from 'lucide-react';
import Link from 'next/link';

const PLATFORMS = [
  { id: 'snapchat', label: 'Snapchat', emoji: '👻', color: 'bg-yellow-400' },
  { id: 'instagram', label: 'Instagram', emoji: '📸', color: 'bg-pink-500' },
  { id: 'tiktok', label: 'TikTok', emoji: '🎵', color: 'bg-slate-900' },
  { id: 'twitter', label: 'X (Twitter)', emoji: '𝕏', color: 'bg-slate-800' },
  { id: 'youtube', label: 'YouTube', emoji: '▶️', color: 'bg-red-500' },
  { id: 'facebook', label: 'Facebook', emoji: '📘', color: 'bg-blue-600' },
  { id: 'whatsapp', label: 'WhatsApp', emoji: '💬', color: 'bg-green-500' },
];

export default function AddInfluencerPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<{ name: string; shortCode: string } | null>(null);
  const [form, setForm] = useState({ name: '', handle: '', platform: '' });
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.handle || !form.platform) {
      setError('يرجى ملء جميع الحقول');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/influencers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (data.success) {
        setSuccess({ name: data.influencer.name, shortCode: data.influencer.shortCode });
      } else {
        setError(data.error || 'حدث خطأ');
      }
    } catch {
      setError('فشل الاتصال بالخادم');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl p-12 max-w-md w-full text-center animate-in zoom-in-95">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={40} className="text-emerald-600" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 mb-2">تم إضافة المؤثر! 🎉</h2>
          <p className="text-slate-500 mb-8">تم إنشاء رابط التتبع الخاص بـ <span className="font-bold text-slate-800">{success.name}</span></p>

          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 mb-8">
            <p className="text-xs font-bold text-slate-400 uppercase mb-2">رابط التتبع الفريد</p>
            <p className="text-xl font-black text-indigo-600 font-mono">
              {typeof window !== 'undefined' ? window.location.origin : ''}/go/{success.shortCode}
            </p>
            <button
              onClick={() => navigator.clipboard.writeText(`${window.location.origin}/go/${success.shortCode}`)}
              className="mt-3 text-xs font-bold text-indigo-600 hover:underline"
            >
              📋 نسخ الرابط
            </button>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => { setSuccess(null); setForm({ name: '', handle: '', platform: '' }); }}
              className="flex-1 py-3 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition"
            >
              إضافة مؤثر آخر
            </button>
            <button
              onClick={() => router.push('/influencers')}
              className="flex-1 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition flex items-center justify-center gap-2"
            >
              <ArrowRight size={18} />
              لوحة الصدارة
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="w-full max-w-lg">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Trophy size={32} className="text-amber-500" />
          </div>
          <h1 className="text-3xl font-black text-slate-900">إضافة مؤثر جديد</h1>
          <p className="text-slate-500 mt-2">سيتم توليد رابط تتبع فريد تلقائياً</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl p-10 space-y-6">

          {/* Name */}
          <div>
            <label className="block text-sm font-black text-slate-700 mb-2">الاسم الكامل</label>
            <div className="relative">
              <User size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="أحمد محمد"
                value={form.name}
                onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                className="w-full pr-12 pl-4 py-3.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-amber-400 font-bold text-slate-800 transition"
              />
            </div>
          </div>

          {/* Handle */}
          <div>
            <label className="block text-sm font-black text-slate-700 mb-2">اسم المستخدم (Handle)</label>
            <div className="relative">
              <AtSign size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="ahmed_m"
                value={form.handle}
                onChange={e => setForm(p => ({ ...p, handle: e.target.value.replace('@', '') }))}
                className="w-full pr-12 pl-4 py-3.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-amber-400 font-bold text-slate-800 transition"
              />
            </div>
          </div>

          {/* Platform */}
          <div>
            <label className="block text-sm font-black text-slate-700 mb-3 flex items-center gap-2">
              <Globe size={16} />
              المنصة
            </label>
            <div className="grid grid-cols-2 gap-2">
              {PLATFORMS.map(p => (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => setForm(prev => ({ ...prev, platform: p.id }))}
                  className={`flex items-center gap-3 p-3.5 rounded-xl border-2 transition-all font-bold text-sm ${
                    form.platform === p.id
                      ? 'border-amber-400 bg-amber-50 text-slate-900'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-xl">{p.emoji}</span>
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="bg-rose-50 text-rose-700 text-sm font-bold px-4 py-3 rounded-xl border border-rose-200">
              ⚠️ {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Link
              href="/influencers"
              className="flex-1 py-3.5 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition text-center"
            >
              إلغاء
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3.5 bg-amber-400 text-slate-900 rounded-xl font-black hover:bg-amber-500 transition disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-amber-200"
            >
              {loading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <>
                  <Trophy size={20} />
                  إضافة المؤثر
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
