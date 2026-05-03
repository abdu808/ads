export const dynamic = 'force-dynamic';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { recordAudit } from '@/lib/audit';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const id = (await params).id;
    const { collectedAmount, spentBudget } = await req.json();

    if (collectedAmount === undefined && spentBudget === undefined) {
      return NextResponse.json({ success: false, error: 'No data to update' }, { status: 400 });
    }

    const campaign = await prisma.campaign.update({
      where: { id },
      data: {
        ...(collectedAmount !== undefined && { collectedAmount: parseFloat(collectedAmount) }),
        ...(spentBudget !== undefined && { spentBudget: parseFloat(spentBudget) }),
      }
    });

    await recordAudit('update_campaign_stats', id, { collectedAmount, spentBudget });

    return NextResponse.json({ success: true, campaign });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
