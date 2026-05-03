import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const id = (await params).id;

    const content = await prisma.campaignContent.update({
      where: { id },
      data: { isApproved: true }
    });

    // Create an audit log
    await prisma.auditLog.create({
      data: {
        campaignId: content.campaignId,
        userId: 'system_user', 
        action: 'approve_content',
        details: JSON.stringify({ contentId: id, channel: content.channel })
      }
    });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Approve Content Error:', error);
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}
