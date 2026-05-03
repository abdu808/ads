export const dynamic = 'force-dynamic';
import { prisma } from '@/lib/prisma';
import { generateText } from 'ai';
import { getAIModel } from '@/lib/ai/provider';
import { NextResponse } from 'next/server';

interface LinkWithCount {
  id: string;
  channel: string;
  _count: { clicks: number };
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get('token');
    if (process.env.CRON_SECRET && token !== process.env.CRON_SECRET) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const campaigns = await prisma.campaign.findMany({
      where: { status: 'active' },
      include: {
        shortLinks: { include: { _count: { select: { clicks: true } } } }
      }
    });

    const model = getAIModel((process.env.AI_PROVIDER as 'openai' | 'anthropic' | 'gemini') || 'openai');
    let totalAlerts = 0;

    for (const campaign of campaigns) {
      const links = campaign.shortLinks as unknown as LinkWithCount[];
      const totalClicks = links.reduce((a, l) => a + l._count.clicks, 0);
      const budgetPct = campaign.marketingBudget > 0
        ? (campaign.spentBudget / campaign.marketingBudget) * 100 : 0;
      const goalPct = campaign.targetAmount > 0
        ? (campaign.collectedAmount / campaign.targetAmount) * 100 : 0;
      const cpc = totalClicks > 0 ? campaign.spentBudget / totalClicks : 0;

      // ── Rule-based alerts (instant, no AI cost) ──────────────────
      const ruleAlerts: { type: string; message: string; severity: string }[] = [];

      // 1. Budget > 80% but goal < 30%
      if (budgetPct > 80 && goalPct < 30) {
        ruleAlerts.push({
          type: 'budget_waste',
          message: `⚠️ حملة "${campaign.name}": صُرف ${budgetPct.toFixed(0)}% من الميزانية لكن لم يتحقق سوى ${goalPct.toFixed(0)}% من الهدف — مراجعة عاجلة`,
          severity: 'critical'
        });
      }

      // 2. High CPC (above 20 SAR)
      if (cpc > 20 && totalClicks > 10) {
        ruleAlerts.push({
          type: 'high_cpc',
          message: `💸 تكلفة النقرة مرتفعة في حملة "${campaign.name}": ${cpc.toFixed(1)} ﷼ — راجع استهداف الإعلانات`,
          severity: 'warning'
        });
      }

      // 3. Excellent performance
      if (goalPct >= 80 && budgetPct < 60) {
        ruleAlerts.push({
          type: 'excellent_performance',
          message: `🏆 حملة "${campaign.name}" تحقق أداءً ممتازاً (${goalPct.toFixed(0)}% من الهدف). فكر في رفع الميزانية للحد الأقصى.`,
          severity: 'info'
        });
      }

      // 4. Dead/low channel
      if (links.length > 1) {
        const sorted = [...links].sort((a, b) => b._count.clicks - a._count.clicks);
        const worst = sorted[sorted.length - 1];
        if (worst._count.clicks < 5 && totalClicks > 20) {
          ruleAlerts.push({
            type: 'low_engagement',
            message: `📉 قناة "${worst.channel}" في حملة "${campaign.name}" لم تحقق سوى ${worst._count.clicks} نقرات — يُنصح بمراجعة المحتوى أو إيقاف هذه القناة`,
            severity: 'warning'
          });
        }
      }

      // 5. Zero clicks after 3+ days (check by campaign age)
      const daysActive = Math.floor((Date.now() - campaign.createdAt.getTime()) / (1000 * 60 * 60 * 24));
      if (daysActive >= 3 && totalClicks === 0) {
        ruleAlerts.push({
          type: 'no_traffic',
          message: `🚨 حملة "${campaign.name}" مضت عليها ${daysActive} أيام بدون أي نقرة — تأكد من أن الروابط تعمل والمحتوى منشور`,
          severity: 'critical'
        });
      }

      // Save rule-based alerts
      for (const alert of ruleAlerts) {
        await prisma.systemAlert.create({
          data: { campaignId: campaign.id, type: alert.type, message: alert.message, severity: alert.severity }
        });
        totalAlerts++;
      }

      // ── AI deep analysis (only if enough data) ───────────────────
      if (totalClicks > 5) {
        const prompt = `أنت محلل تسويق خيري. راجع هذه الحملة وأضف تنبيهات إضافية غير موجودة في القائمة أدناه:

الحملة: ${campaign.name}
الميزانية: ${campaign.marketingBudget}ريال | المصروف: ${campaign.spentBudget}ريال
النقرات: ${totalClicks} | المحصل: ${campaign.collectedAmount}ريال | الهدف: ${campaign.targetAmount}ريال
القنوات وأداؤها: ${links.map(l => `${l.channel}: ${l._count.clicks} نقرة`).join(', ')}

التنبيهات الموجودة بالفعل: ${ruleAlerts.map(r => r.type).join(', ')}

أرجع مصفوفة JSON (أو [] إن لم يوجد جديد):
[{"type": "...", "message": "...", "severity": "info|warning|critical"}]`;

        try {
          const { text } = await generateText({ model, prompt });
          const clean = text.replace(/```json|```/g, '').trim();
          const aiAlerts = JSON.parse(clean);
          if (Array.isArray(aiAlerts)) {
            for (const a of aiAlerts) {
              if (a.type && a.message) {
                await prisma.systemAlert.create({
                  data: { campaignId: campaign.id, type: a.type, message: a.message, severity: a.severity || 'info' }
                });
                totalAlerts++;
              }
            }
          }
        } catch {
          // AI analysis failed — rule-based alerts already saved
        }
      }
    }

    return NextResponse.json({ success: true, campaigns: campaigns.length, alerts: totalAlerts });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    console.error('Cron Error:', error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
