'use client';

import { useEffect, useState } from 'react';
import Script from 'next/script';
import { Heart, ShieldCheck, Zap, ArrowRight } from 'lucide-react';
import SocialProof from '@/components/SocialProof';

interface Campaign {
  id: string;
  name: string;
  targetAudience: string;
}

interface Pixels {
  meta?: string;
  tiktok?: string;
  snap?: string;
  ga?: string;
}

interface Props {
  destination: string;
  pixels: Pixels;
  campaign: Campaign;
  channel: string;
}

export default function MobileLandingPage({ destination, pixels, campaign }: Props) {
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          window.location.href = destination;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [destination]);

  return (
    <div className="min-h-screen bg-slate-900 text-white font-sans overflow-hidden flex flex-col">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
         <div className="absolute top-[-10%] right-[-10%] w-[300px] h-[300px] bg-emerald-500 rounded-full blur-[100px]"></div>
         <div className="absolute bottom-[-10%] left-[-10%] w-[300px] h-[300px] bg-blue-500 rounded-full blur-[100px]"></div>
      </div>

      <main className="relative z-10 flex-1 flex flex-col p-8 pt-20">
         <div className="flex justify-center mb-10">
            <div className="p-4 bg-white/10 backdrop-blur-xl rounded-3xl border border-white/20">
               <Heart className="text-rose-500 fill-rose-500 animate-pulse" size={48} />
            </div>
         </div>

         <div className="text-center space-y-4 mb-12">
            <h1 className="text-3xl font-extrabold leading-tight">{campaign.name}</h1>
            <p className="text-slate-300 text-lg leading-relaxed">{campaign.targetAudience}</p>
         </div>

         <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-6 border border-white/20 space-y-6 mb-12">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-500/20 text-emerald-400 rounded-2xl flex items-center justify-center">
                    <ShieldCheck size={24} />
                </div>
                <div>
                    <p className="text-sm font-bold">تبرع آمن ومعتمد</p>
                    <p className="text-xs text-slate-400">جمعية مرخصة رسمياً</p>
                </div>
            </div>
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-amber-500/20 text-amber-400 rounded-2xl flex items-center justify-center">
                    <Zap size={24} />
                </div>
                <div>
                    <p className="text-sm font-bold">أثر فوري</p>
                    <p className="text-xs text-slate-400">مساهمتك تصل للمستفيدين مباشرة</p>
                </div>
            </div>
         </div>

         <div className="mt-auto">
            <a 
              href={destination}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-white py-5 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-all active:scale-95 shadow-xl shadow-emerald-500/20"
            >
                انتقل للتبرع الآن
                <ArrowRight size={20} />
            </a>
            <p className="text-center text-slate-500 text-xs mt-4">
                سيتم توجيهك تلقائياً خلال {countdown} ثوانٍ...
            </p>
         </div>
      </main>

      <SocialProof />

      {/* Pixels */}
      {pixels.meta && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`fbq('init', '${pixels.meta}'); fbq('track', 'PageView');`}
        </Script>
      )}
      {pixels.ga && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${pixels.ga}`} strategy="afterInteractive" />
          <Script id="ga-pixel" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${pixels.ga}');`}
          </Script>
        </>
      )}
    </div>
  );
}
