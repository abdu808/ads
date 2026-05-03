export const dynamic = 'force-dynamic';
import { generateObject } from 'ai';
import { getAIModel } from '@/lib/ai/provider';
import { NextResponse } from 'next/server';
import { z } from 'zod';

interface PlanningRequest {
  campaignDetails: Record<string, unknown>;
  generatedContents: Array<Record<string, unknown>>;
  budget: number;
}

export async function POST(req: Request) {
  try {
    const { campaignDetails, generatedContents, budget }: PlanningRequest = await req.json();

    const model = getAIModel((process.env.AI_PROVIDER as 'openai' | 'anthropic' | 'gemini') || 'openai');

    const prompt = `أنت خبير تخطيط حملات إعلانية. قم بتوزيع المحتوى المولد على جدول زمني.
تفاصيل الحملة: ${JSON.stringify(campaignDetails)}
الميزانية التسويقية: ${budget}
المحتوى المتاح: ${JSON.stringify(generatedContents)}

قم بإرجاع خطة النشر في شكل مصفوفة JSON تحتوي على القناة، اليوم، الوقت، ونوع المحتوى.`;

    const { object } = await generateObject({
      model,
      schema: z.object({
        plan: z.array(z.object({
          channel: z.string(),
          date: z.string(),
          time: z.string(),
          contentType: z.string(),
          budgetAllocation: z.number().optional()
        }))
      }),
      prompt,
    });

    return NextResponse.json({ success: true, plan: object.plan });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Planning Agent Error:', error);
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}
