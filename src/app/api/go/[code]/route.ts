import { prisma } from '@/lib/prisma';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const code = (await params).code;

  if (!code) {
    return NextResponse.json({ error: 'Code is required' }, { status: 400 });
  }

  const shortLink = await prisma.shortLink.findUnique({
    where: { shortCode: code },
    include: { campaign: true }
  });

  if (!shortLink || !shortLink.isActive) {
    return NextResponse.json({ error: 'Link not found or inactive' }, { status: 404 });
  }

  // Register the click
  const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip');
  const userAgent = req.headers.get('user-agent');
  const referer = req.headers.get('referer');

  await prisma.clickLog.create({
    data: {
      shortLinkId: shortLink.id,
      ipAddress: ip,
      userAgent: userAgent,
      referer: referer,
    }
  });

  // Construct destination URL with UTMs
  const baseUrl = shortLink.campaign.storeUrl;
  const url = new URL(baseUrl);
  url.searchParams.set('utm_source', shortLink.utmSource);
  url.searchParams.set('utm_medium', shortLink.utmMedium);
  url.searchParams.set('utm_campaign', shortLink.utmCampaign);

  return NextResponse.redirect(url.toString(), 302);
}
