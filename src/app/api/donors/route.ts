export const dynamic = 'force-dynamic';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const search = searchParams.get('q') || '';
  const sort = searchParams.get('sort') || 'totalDonated';

  const donors = await prisma.donor.findMany({
    where: search ? {
      OR: [
        { name: { contains: search } },
        { phone: { contains: search } },
        { email: { contains: search } },
      ]
    } : {},
    include: { subscriptions: true },
    orderBy: sort === 'totalDonated' ? { totalDonated: 'desc' }
      : sort === 'donationCount' ? { donationCount: 'desc' }
      : { createdAt: 'desc' },
  });

  return NextResponse.json(donors);
}

export async function POST(req: Request) {
  try {
    const { name, phone, email, totalDonated, donationCount, lastDonation } = await req.json();

    if (!name && !phone && !email) {
      return NextResponse.json({ error: 'يجب إدخال الاسم أو الهاتف أو الإيميل' }, { status: 400 });
    }

    const donor = await prisma.donor.create({
      data: {
        name,
        phone: phone || null,
        email: email || null,
        totalDonated: parseFloat(totalDonated) || 0,
        donationCount: parseInt(donationCount) || 0,
        lastDonation: lastDonation ? new Date(lastDonation) : null,
      }
    });

    return NextResponse.json({ success: true, donor });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
