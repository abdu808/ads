export const dynamic = 'force-dynamic';
import { prisma } from '@/lib/prisma';
import { generateShortLinksForCampaign } from '@/lib/links';
import { NextResponse } from 'next/server';
import { recordAudit } from '@/lib/audit';

interface CreateCampaignRequest {
  name: string;
  storeUrl: string;
  type: string;
  targetAmount: string;
  marketingBudget: string;
  startDate: string;
  endDate: string;
  targetChannels: string[];
  targetAudience: string;
  manager?: string;
}

export async function POST(req: Request) {
  try {
    const data: CreateCampaignRequest = await req.json();

    const targetAmount = parseFloat(data.targetAmount);
    const marketingBudget = parseFloat(data.marketingBudget);

    if (isNaN(targetAmount) || isNaN(marketingBudget)) {
      return NextResponse.json({ success: false, error: 'المبالغ يجب أن تكون أرقاماً صحيحة' }, { status: 400 });
    }

    // URL validation
    try {
      new URL(data.storeUrl);
    } catch {
      return NextResponse.json({ success: false, error: 'رابط المتجر غير صالح' }, { status: 400 });
    }

    const campaign = await prisma.campaign.create({
      data: {
        name: data.name,
        storeUrl: data.storeUrl,
        type: data.type,
        targetAmount,
        marketingBudget,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        targetChannels: JSON.stringify(data.targetChannels),
        targetAudience: data.targetAudience,
        manager: data.manager || 'System',
        status: 'active',
      }
    });

    // Generate short links automatically
    await generateShortLinksForCampaign(campaign.id);

    // Record audit log
    await recordAudit('create_campaign', campaign.id, { name: campaign.name });

    return NextResponse.json({ success: true, campaignId: campaign.id });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Create Campaign Error:', error);
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const data = await req.json();
    const { id, ...updates } = data;

    if (!id) return NextResponse.json({ success: false, error: 'ID is required' }, { status: 400 });

    const campaign = await prisma.campaign.update({
      where: { id },
      data: updates
    });

    await recordAudit('update_campaign', id, updates);

    return NextResponse.json({ success: true, campaign });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}
