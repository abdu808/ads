export const dynamic = 'force-dynamic';
import { generateObject } from 'ai';
import { getAIModel } from '@/lib/ai/provider';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

interface ContentRequest {
  campaignId: string;
  campaignDetails: {
    name: string;
    type: string;
    targetAmount: number;
  };
  targetAudience: string;
  channel: string;
  version?: string;
}

export async function POST(req: Request) {
  try {
    const { campaignId, campaignDetails, targetAudience, channel, version = 'A' }: ContentRequest = await req.json();

    const model = getAIModel((process.env.AI_PROVIDER as 'openai' | 'anthropic' | 'gemini') || 'openai');

    const prompt = `أنت خبير تسويق خيري ومحلل نفسي. قم بكتابة محتوى لحملة تبرعات بأسلوب (النسخة ${version}).
تفاصيل الحملة: ${JSON.stringify(campaignDetails)}
الجمهور المستهدف: ${targetAudience}
المنصة: ${channel}

المطلوب:
1. كتابة محتوى إبداعي للمنصة المحددة.
2. تقييم النص من حيث:
   - الإلحاح (Urgency): مدى تحفيز المتبرع للتحرك الآن.
   - التعاطف (Empathy): مدى ملامسة مشاعر المتبرع.
   - الوضوح (Clarity): مدى وضوح الرسالة ورابط التبرع.

أرجع النتيجة بتنسيق JSON.`;

    const { object } = await generateObject({
      model,
      schema: z.object({
        content: z.string(),
        emotionalScore: z.object({
          urgency: z.number().min(0).max(100),
          empathy: z.number().min(0).max(100),
          clarity: z.number().min(0).max(100),
        })
      }),
      prompt,
    });

    // Save to DB
    const savedContent = await prisma.campaignContent.create({
      data: {
        campaignId,
        channel,
        content: object.content,
        version,
        emotionalScore: JSON.stringify(object.emotionalScore),
      }
    });

    return NextResponse.json({ success: true, data: savedContent });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Content Agent Error:', error);
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}
