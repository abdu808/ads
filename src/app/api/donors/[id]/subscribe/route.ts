export const dynamic = 'force-dynamic';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const id = (await params).id;
    const { amount, frequency = 'monthly' } = await req.json();

    const donor = await prisma.donor.findUnique({ where: { id } });
    if (!donor) return NextResponse.json({ error: 'المتبرع غير موجود' }, { status: 404 });

    const subscription = await prisma.subscription.create({
      data: { donorId: id, amount: parseFloat(amount), frequency, status: 'active' }
    });

    return NextResponse.json({ success: true, subscription });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

// GET: check if donor qualifies for subscription (repeat donor = 2+ donations)
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const id = (await params).id;
  const donor = await prisma.donor.findUnique({
    where: { id },
    include: { subscriptions: true }
  });

  if (!donor) return NextResponse.json({ error: 'not found' }, { status: 404 });

  const isRepeat = donor.donationCount >= 2;
  const hasActiveSubscription = donor.subscriptions.some(s => s.status === 'active');
  const suggestedAmount = Math.round(donor.totalDonated / Math.max(donor.donationCount, 1));

  return NextResponse.json({
    isRepeat,
    hasActiveSubscription,
    suggestedAmount,
    donationCount: donor.donationCount,
  });
}
