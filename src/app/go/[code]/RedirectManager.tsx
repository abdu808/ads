'use client';

import { useEffect } from 'react';
import Script from 'next/script';
import SocialProof from '@/components/SocialProof';

interface Props {
  destination: string;
  pixels: {
    meta?: string;
    tiktok?: string;
    snap?: string;
    ga?: string;
  };
  campaignName: string;
  channel: string;
}

export default function RedirectManager({ destination, pixels, campaignName, channel }: Props) {
  useEffect(() => {
    // Basic timeout as a fallback to ensure pixels have some time to fire
    const timer = setTimeout(() => {
      window.location.href = destination;
    }, 1500); 

    return () => clearTimeout(timer);
  }, [destination]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white">
      <div className="flex flex-col items-center gap-6">
        <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <div className="text-center">
            <h1 className="text-xl font-bold text-slate-800">جاري توجيهك لمتجر الجمعية...</h1>
            <p className="text-slate-500 mt-2">حملة: {campaignName} ({channel})</p>
        </div>
      </div>

      <SocialProof />

      {/* Meta Pixel */}
      {pixels.meta && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${pixels.meta}');
            fbq('track', 'PageView');
            fbq('trackCustom', 'CampaignRedirect', { campaign: '${campaignName}', channel: '${channel}' });
          `}
        </Script>
      )}

      {/* TikTok Pixel */}
      {pixels.tiktok && (
        <Script id="tiktok-pixel" strategy="afterInteractive">
          {`
            !function (w, d, t) {
              w.ttq = w.ttq || [];
              ttq.load('${pixels.tiktok}');
              ttq.page();
              ttq.track('Click', { contents: [{ content_name: '${campaignName}' }] });
            }(window, document, 'script');
          `}
        </Script>
      )}

      {/* Snapchat Pixel */}
      {pixels.snap && (
        <Script id="snap-pixel" strategy="afterInteractive">
          {`
            (function(e,t,n){if(e.snaptr)return;var a=e.snaptr=function()
            {a.handleRequest?a.handleRequest.apply(a,arguments):a.queue.push(arguments)};
            a.queue=[];var s='script';var r=t.createElement(s);r.async=!0;
            r.src=n;var i=t.getElementsByTagName(s)[0];i.parentNode.insertBefore(r,i)
            })(window,document,'https://sc-static.net/scevent.min.js');
            snaptr('init', '${pixels.snap}');
            snaptr('track', 'PAGE_VIEW');
          `}
        </Script>
      )}

      {/* Google Analytics */}
      {pixels.ga && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${pixels.ga}`} strategy="afterInteractive" />
          <Script id="ga-pixel" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${pixels.ga}');
              gtag('event', 'campaign_click', { 'campaign_name': '${campaignName}', 'channel': '${channel}' });
            `}
          </Script>
        </>
      )}
    </div>
  );
}
