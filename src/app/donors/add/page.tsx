'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Users, Phone, Mail, DollarSign, Hash, Calendar, Loader2, CheckCircle2 } from 'lucide-react';

export default function AddDonorPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '', phone: '', email: '',
    totalDonated: '', donationCount: '', lastDonation: ''
  });

  const set = (key: string, val: string) => setForm(p => ({ ...p, [key]: val }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name && !form.phone && !form.email) {
      setError('يجب إدخال الاسم أو الهاتف على الأقل');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/donors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(true);
        setTimeout(() => router.push('/donors'), 1500);
      } else {
        setError(data.error || 'حدث خطأ');
      }
    } catch {
      setError('فشل الاتصال');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Users size={32} className="text-indigo-600" />
          </div>
          <h1 className="text-3xl font-black text-slate-900">إضافة متبرع جديد</h1>
          <p className="text-slate-500 mt-1">أضف متبرعاً لقاعدة بيانات CRM</p>
        </div>

        {success ? (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-xl p-12 text-center">
            <CheckCircle2 size={56} className="text-emerald-500 mx-auto mb-4" />
            <h2 className="text-xl font-black text-slate-800">تم الحفظ بنجاح!</h2>
            <p className="text-slate-500 mt-1">يتم التوجيه لقائمة المتبرعين...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-100 shadow-xl p-8 space-y-5">

            {/* Name */}
            <Field label="الاسم الكامل" icon={<Users size={17} />}>
              <input type="text" value={form.name} onChange={e => set('name', e.target.value)}
                placeholder="عبدالله محمد"
                className="w-full pr-10 pl-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-400 font-bold text-slate-800" />
            </Field>

            {/* Phone */}
            <Field label="رقم الجوال" icon={<Phone size={17} />}>
              <input type="tel" value={form.phone} onChange={e => set('phone', e.target.value)}
                placeholder="05XXXXXXXX"
                className="w-full pr-10 pl-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-400 font-bold text-slate-800" />
            </Field>

            {/* Email */}
            <Field label="البريد الإلكتروني (اختياري)" icon={<Mail size={17} />}>
              <input type="email" value={form.email} onChange={e => set('email', e.target.value)}
                placeholder="example@email.com"
                className="w-full pr-10 pl-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-400 font-bold text-slate-800" />
            </Field>

            <div className="grid grid-cols-2 gap-4">
              {/* Total Donated */}
              <Field label="إجمالي التبرعات (ريال)" icon={<DollarSign size={17} />}>
                <input type="number" value={form.totalDonated} onChange={e => set('totalDonated', e.target.value)}
                  placeholder="0"
                  className="w-full pr-10 pl-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-400 font-bold text-slate-800" />
              </Field>

              {/* Donation Count */}
              <Field label="عدد التبرعات" icon={<Hash size={17} />}>
                <input type="number" value={form.donationCount} onChange={e => set('donationCount', e.target.value)}
                  placeholder="0"
                  className="w-full pr-10 pl-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-400 font-bold text-slate-800" />
              </Field>
            </div>

            {/* Last Donation */}
            <Field label="تاريخ آخر تبرع" icon={<Calendar size={17} />}>
              <input type="date" value={form.lastDonation} onChange={e => set('lastDonation', e.target.value)}
                className="w-full pr-10 pl-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-400 font-bold text-slate-800" />
            </Field>

            {error && (
              <div className="bg-rose-50 text-rose-700 text-sm font-bold px-4 py-3 rounded-xl border border-rose-200">
                ⚠️ {error}
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <Link href="/donors"
                className="flex-1 py-3.5 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition text-center">
                إلغاء
              </Link>
              <button type="submit" disabled={loading}
                className="flex-1 py-3.5 bg-indigo-600 text-white rounded-xl font-black hover:bg-indigo-700 transition disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-indigo-200">
                {loading ? <Loader2 size={20} className="animate-spin" /> : <><Users size={20} /> حفظ المتبرع</>}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function Field({ label, icon, children }: { label: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-black text-slate-700 mb-2">{label}</label>
      <div className="relative">
        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">{icon}</div>
        {children}
      </div>
    </div>
  );
}
