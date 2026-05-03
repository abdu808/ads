export const dynamic = 'force-dynamic';
import { generateText } from 'ai';
import { getAIModel } from '@/lib/ai/provider';
import { NextResponse } from 'next/server';

interface AnalysisRequest {
  campaignId: string;
  clicks: number;
  budgetSpent: number;
  targetAmount: number;
  collectedAmount: number;
}

export async function POST(req: Request) {
  try {
    const { campaignId, clicks, budgetSpent, targetAmount, collectedAmount }: AnalysisRequest = await req.json();

    const model = getAIModel((process.env.AI_PROVIDER as 'openai' | 'anthropic' | 'gemini') || 'openai');

    const prompt = `أنت محلل بيانات تسويق خيري. قيم أداء هذه الحملة (ID: ${campaignId}).
النقرات: ${clicks}
المصروف: ${budgetSpent}
المستهدف: ${targetAmount}
المحصل: ${collectedAmount}

قم بتحليل هذه الأرقام، حدد إذا كان هناك هدر في الميزانية، واقترح توصيات لتحسين الأداء (أو إذا كان يجب إيقافها). اعط تقييماً من: (ممتازة، جيدة، تحتاج تحسين، ضعيفة، فاشلة).`;

    const { text } = await generateText({
      model,
      prompt,
    });

    return NextResponse.json({ success: true, analysis: text });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Analysis Agent Error:', error);
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}
