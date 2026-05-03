import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(req: Request, { params }: { params: Promise<{ campaignId: string }> }) {
  try {
    const id = (await params).campaignId;
    const campaign = await prisma.campaign.findUnique({
      where: { id },
      select: { name: true, targetAmount: true, collectedAmount: true }
    });

    if (!campaign) return new Response('Campaign Not Found', { status: 404 });

    const percent = Math.min(Math.round((campaign.collectedAmount / campaign.targetAmount) * 100), 100);

    const html = `
      <!DOCTYPE html>
      <html dir="rtl">
      <head>
        <meta charset="UTF-8">
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap" rel="stylesheet">
        <style>
          body { font-family: 'Inter', sans-serif; }
        </style>
      </head>
      <body class="bg-transparent">
        <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
          <div class="flex justify-between items-center mb-4">
            <h3 class="text-sm font-bold text-slate-800">${campaign.name}</h3>
            <span class="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">${percent}%</span>
          </div>
          <div class="w-full bg-slate-100 h-4 rounded-full overflow-hidden mb-3">
            <div class="bg-gradient-to-r from-emerald-500 to-teal-500 h-full transition-all duration-1000" style="width: ${percent}%"></div>
          </div>
          <div class="flex justify-between text-[11px] font-medium text-slate-500">
            <span>تم جمع: ${campaign.collectedAmount.toLocaleString()} ﷼</span>
            <span>المستهدف: ${campaign.targetAmount.toLocaleString()} ﷼</span>
          </div>
        </div>
      </body>
      </html>
    `;

    return new Response(html, {
      headers: { 'Content-Type': 'text/html' }
    });
  } catch {
    return new Response('Error', { status: 500 });
  }
}
