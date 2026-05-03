import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { redirect } from 'next/navigation';
import RedirectManager from './RedirectManager';
import MobileLandingPage from './MobileLandingPage';
import { headers } from 'next/headers';

export const dynamic = 'force-dynamic';

export default async function GoPage({ params }: { params: Promise<{ code: string }> }) {
  const code = (await params).code;
  const headerList = await headers();

  const ip = headerList.get('x-forwarded-for') || headerList.get('x-real-ip');
  const userAgent = headerList.get('user-agent');
  const referer = headerList.get('referer');

  // ── 1. Check campaign ShortLink ────────────────────────────────
  const shortLink = await prisma.shortLink.findUnique({
    where: { shortCode: code },
    include: { campaign: true }
  });

  if (shortLink && shortLink.isActive) {
    // Log the click
    await prisma.clickLog.create({
      data: { shortLinkId: shortLink.id, ipAddress: ip, userAgent, referer }
    });

    // Build destination URL with UTMs
    const baseUrl = shortLink.campaign.storeUrl;
    const url = new URL(baseUrl);
    url.searchParams.set('utm_source', shortLink.utmSource);
    url.searchParams.set('utm_medium', shortLink.utmMedium);
    url.searchParams.set('utm_campaign', shortLink.utmCampaign);

    const pixels = {
      meta: process.env.NEXT_PUBLIC_META_PIXEL_ID,
      tiktok: process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID,
      snap: process.env.NEXT_PUBLIC_SNAP_PIXEL_ID,
      ga: process.env.NEXT_PUBLIC_GA_ID,
    };

    // Dynamic landing page for mobile-first platforms
    const isMobilePlatform = ['snapchat', 'tiktok', 'instagram'].includes(shortLink.channel.toLowerCase());

    if (isMobilePlatform) {
      return (
        <MobileLandingPage
          campaign={shortLink.campaign}
          pixels={pixels}
          destination={url.toString()}
          channel={shortLink.channel}
        />
      );
    }

    return (
      <RedirectManager
        destination={url.toString()}
        pixels={pixels}
        campaignName={shortLink.campaign.name}
        channel={shortLink.channel}
      />
    );
  }

  // ── 2. Check Influencer link ────────────────────────────────────
  const influencer = await prisma.influencer.findUnique({
    where: { shortCode: code }
  });

  if (influencer) {
    // Update click counter
    await prisma.influencer.update({
      where: { id: influencer.id },
      data: { totalClicks: { increment: 1 } }
    });

    // Redirect to campaigns page with influencer ref
    redirect(`/campaigns?ref=${influencer.shortCode}&inf=${encodeURIComponent(influencer.name)}`);
  }

  // ── 3. Not found ────────────────────────────────────────────────
  notFound();
}
