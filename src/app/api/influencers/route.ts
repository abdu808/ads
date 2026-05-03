export const dynamic = 'force-dynamic';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { name, handle, platform } = await req.json();

    if (!name || !handle || !platform) {
      return NextResponse.json({ error: 'جميع الحقول مطلوبة' }, { status: 400 });
    }

    // Generate unique short code
    let shortCode = '';
    let isUnique = false;
    while (!isUnique) {
      shortCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      const existing = await prisma.influencer.findUnique({ where: { shortCode } });
      if (!existing) isUnique = true;
    }

    const influencer = await prisma.influencer.create({
      data: { name, handle, platform, shortCode }
    });

    return NextResponse.json({ success: true, influencer });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function GET() {
  const influencers = await prisma.influencer.findMany({
    orderBy: { totalClicks: 'desc' }
  });
  return NextResponse.json(influencers);
}
