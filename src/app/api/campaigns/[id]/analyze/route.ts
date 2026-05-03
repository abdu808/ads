import { prisma } from '@/lib/prisma';
import { generateText } from 'ai';
import { getAIModel } from '@/lib/ai/provider';
import { NextResponse } from 'next/server';
import { recordAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const id = (await params).id;
    const campaign = await prisma.campaign.findUnique({
      where: { id },
      include: { 
        shortLinks: { 
          include: { 
            _count: { select: { clicks: true } } 
          } 
        } 
      }
    });

    if (!campaign) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const totalClicks = campaign.shortLinks.reduce((acc, link) => acc + (link as unknown as { _count: { clicks: number } })._count.clicks, 0);

    const model = getAIModel((process.env.AI_PROVIDER as 'openai' | 'anthropic' | 'gemini') || 'openai');

    const prompt = `أنت محلل خبير في التسويق الرقمي الخيري. قيم أداء هذه الحملة.
اسم الحملة: ${campaign.name}
الميزانية: ${campaign.marketingBudget} ريال
المصروف: ${campaign.spentBudget} ريال
إجمالي النقرات: ${totalClicks}
إجمالي التبرعات: ${campaign.collectedAmount} ريال

المطلوب:
1. إعطاء تقييم عام من كلمة واحدة: (ممتازة، جيدة، تحتاج تحسين، ضعيفة، فاشلة).
2. تحليل موجز لنقاط القوة والضعف.
3. توصية ذكية للخطوة القادمة.`;

    const { text } = await generateText({ model, prompt });

    // Update campaign evaluation
    await prisma.campaign.update({
      where: { id },
      data: { evaluation: text }
    });

    await recordAudit('analyze_campaign', id, { evaluation: text });

    return NextResponse.json({ success: true, evaluation: text });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Analyze Campaign Error:', error);
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}
