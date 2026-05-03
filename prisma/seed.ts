/**
 * prisma/seed.ts
 * بيانات تجريبية شاملة لنظام إدارة حملات التبرعات الذكي
 * تشغيل: npm run db:seed
 */

import { PrismaClient } from '../node_modules/.prisma/client';

const prisma = new PrismaClient();

function randomCode(len = 6) {
  return Math.random().toString(36).substring(2, 2 + len).toUpperCase();
}

async function main() {
  console.log('🌱 بدء زرع البيانات التجريبية...');

  // ═══════════════════════════════════════════
  // 1. الحملات
  // ═══════════════════════════════════════════
  const campaign1 = await prisma.campaign.create({
    data: {
      name: 'سقيا الماء لقرى نائية',
      storeUrl: 'https://store.example.com/project/water',
      type: 'sadaqah',
      targetAmount: 200000,
      collectedAmount: 142500,
      marketingBudget: 8000,
      spentBudget: 5200,
      startDate: new Date('2026-03-01'),
      endDate: new Date('2026-06-18'),
      targetChannels: JSON.stringify(['snapchat', 'instagram', 'whatsapp']),
      targetAudience: 'رجال ونساء من 30-55 سنة، مهتمون بالعمل الخيري، منطقة الرياض',
      manager: 'محمد العتيبي',
      status: 'active',
      evaluation: 'أداء ممتاز - تجاوزت 70% من الهدف',
    },
  });

  const campaign2 = await prisma.campaign.create({
    data: {
      name: 'كفالة أسر محتاجة - رمضان',
      storeUrl: 'https://store.example.com/project/ramadan',
      type: 'seasonal',
      targetAmount: 500000,
      collectedAmount: 89000,
      marketingBudget: 15000,
      spentBudget: 12800,
      startDate: new Date('2026-02-15'),
      endDate: new Date('2026-04-15'),
      targetChannels: JSON.stringify(['snapchat', 'tiktok', 'x', 'facebook']),
      targetAudience: 'جميع الفئات، مع التركيز على الشباب 20-40، المناطق الحضرية',
      manager: 'سارة الدوسري',
      status: 'active',
      evaluation: null,
    },
  });

  const campaign3 = await prisma.campaign.create({
    data: {
      name: 'وقف تعليمي للطلاب المتميزين',
      storeUrl: 'https://store.example.com/project/education',
      type: 'waqf',
      targetAmount: 1000000,
      collectedAmount: 320000,
      marketingBudget: 20000,
      spentBudget: 8500,
      startDate: new Date('2026-01-01'),
      endDate: new Date('2026-12-31'),
      targetChannels: JSON.stringify(['instagram', 'x', 'companies']),
      targetAudience: 'رجال أعمال وشركات، مهتمون بالتعليم، دخل مرتفع',
      manager: 'خالد الشمري',
      status: 'active',
      evaluation: 'أداء جيد في قناة الشركات',
    },
  });

  console.log('✅ الحملات: تم إنشاء 3 حملات');

  // ═══════════════════════════════════════════
  // 2. الروابط القصيرة (ShortLinks)
  // ═══════════════════════════════════════════
  const channels1 = ['snapchat', 'instagram', 'whatsapp'];
  for (const ch of channels1) {
    await prisma.shortLink.create({
      data: {
        campaignId: campaign1.id,
        channel: ch,
        shortCode: randomCode(),
        utmSource: ch,
        utmMedium: 'social',
        utmCampaign: 'water_project',
        isActive: true,
      },
    });
  }

  const channels2 = ['snapchat', 'tiktok', 'x'];
  for (const ch of channels2) {
    await prisma.shortLink.create({
      data: {
        campaignId: campaign2.id,
        channel: ch,
        shortCode: randomCode(),
        utmSource: ch,
        utmMedium: 'social',
        utmCampaign: 'ramadan_families',
        isActive: true,
      },
    });
  }

  await prisma.shortLink.create({
    data: {
      campaignId: campaign3.id,
      channel: 'companies',
      shortCode: randomCode(),
      utmSource: 'companies',
      utmMedium: 'email',
      utmCampaign: 'waqf_education',
      isActive: true,
    },
  });

  console.log('✅ الروابط: تم إنشاء روابط التتبع');

  // ═══════════════════════════════════════════
  // 3. سجلات النقرات (ClickLog)
  // ═══════════════════════════════════════════
  const links = await prisma.shortLink.findMany({ where: { campaignId: campaign1.id } });
  const clickCounts = [432, 187, 95];
  for (let i = 0; i < links.length; i++) {
    const count = clickCounts[i] || 50;
    const batchData = Array.from({ length: Math.min(count, 50) }, (_, j) => ({
      shortLinkId: links[i].id,
      ipAddress: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)',
      referer: `https://${links[i].channel}.com`,
    }));
    await prisma.clickLog.createMany({ data: batchData });
  }

  console.log('✅ النقرات: تم إنشاء سجلات النقرات');

  // ═══════════════════════════════════════════
  // 4. التنبيهات
  // ═══════════════════════════════════════════
  await prisma.systemAlert.createMany({
    data: [
      {
        campaignId: campaign2.id,
        type: 'budget_waste',
        message: 'تجاوز الإنفاق الإعلاني 85% من الميزانية مع تحقيق 17% فقط من الهدف — مراجعة عاجلة مطلوبة',
        severity: 'critical',
        status: 'unread',
      },
      {
        campaignId: campaign1.id,
        type: 'excellent_performance',
        message: 'أداء ممتاز! تجاوزت الحملة 70% من هدف التبرعات بتكلفة نقرة 12 ريال',
        severity: 'info',
        status: 'unread',
      },
      {
        campaignId: campaign3.id,
        type: 'low_engagement',
        message: 'انخفاض حاد في نسبة النقرات على قناة X — يُنصح بمراجعة المحتوى',
        severity: 'warning',
        status: 'unread',
      },
      {
        campaignId: campaign2.id,
        type: 'no_traffic',
        message: 'لم تسجَّل أي نقرات على رابط TikTok خلال 48 ساعة — تحقق من الرابط',
        severity: 'warning',
        status: 'resolved',
      },
    ],
  });

  console.log('✅ التنبيهات: تم إنشاء 4 تنبيهات');

  // ═══════════════════════════════════════════
  // 5. سجل التدقيق (AuditLog)
  // ═══════════════════════════════════════════
  await prisma.auditLog.createMany({
    data: [
      {
        campaignId: campaign1.id,
        userId: 'محمد العتيبي',
        action: 'create_campaign',
        details: JSON.stringify({ name: 'سقيا الماء لقرى نائية', targetAmount: 200000 }),
      },
      {
        campaignId: campaign1.id,
        userId: 'محمد العتيبي',
        action: 'update_stats',
        details: JSON.stringify({ collectedAmount: 142500, spentBudget: 5200 }),
      },
      {
        campaignId: campaign2.id,
        userId: 'سارة الدوسري',
        action: 'create_campaign',
        details: JSON.stringify({ name: 'كفالة أسر محتاجة', targetAmount: 500000 }),
      },
      {
        campaignId: campaign3.id,
        userId: 'خالد الشمري',
        action: 'approve_content',
        details: JSON.stringify({ channel: 'instagram', version: 'A' }),
      },
    ],
  });

  console.log('✅ التدقيق: تم إنشاء سجلات التدقيق');

  // ═══════════════════════════════════════════
  // 6. المتبرعون (Donors CRM)
  // ═══════════════════════════════════════════
  const donor1 = await prisma.donor.create({
    data: {
      name: 'عبدالله المطيري',
      phone: '0501234567',
      email: 'abdullahm@email.com',
      totalDonated: 8500,
      donationCount: 4,
      lastDonation: new Date('2026-04-15'),
    },
  });

  const donor2 = await prisma.donor.create({
    data: {
      name: 'فاطمة الشهري',
      phone: '0559876543',
      email: 'fatima.s@email.com',
      totalDonated: 15000,
      donationCount: 7,
      lastDonation: new Date('2026-04-28'),
    },
  });

  await prisma.donor.create({
    data: {
      name: 'سعد القحطاني',
      phone: '0531112222',
      email: null,
      totalDonated: 500,
      donationCount: 1,
      lastDonation: new Date('2026-03-10'),
    },
  });

  await prisma.donor.create({
    data: {
      name: 'نورة العنزي',
      phone: '0567778888',
      email: 'noura@email.com',
      totalDonated: 3200,
      donationCount: 2,
      lastDonation: new Date('2026-04-01'),
    },
  });

  await prisma.donor.create({
    data: {
      name: 'أحمد الغامدي',
      phone: '0543334444',
      email: null,
      totalDonated: 22000,
      donationCount: 9,
      lastDonation: new Date('2026-04-30'),
    },
  });

  console.log('✅ المتبرعون: تم إنشاء 5 متبرعين');

  // ═══════════════════════════════════════════
  // 7. الاشتراكات الشهرية
  // ═══════════════════════════════════════════
  await prisma.subscription.create({
    data: {
      donorId: donor2.id,
      amount: 1000,
      frequency: 'monthly',
      status: 'active',
    },
  });

  await prisma.subscription.create({
    data: {
      donorId: donor1.id,
      amount: 500,
      frequency: 'monthly',
      status: 'active',
    },
  });

  console.log('✅ الاشتراكات: تم إنشاء 2 اشتراك شهري');

  // ═══════════════════════════════════════════
  // 8. المؤثرون
  // ═══════════════════════════════════════════
  await prisma.influencer.createMany({
    data: [
      {
        name: 'محمد الغامدي',
        handle: 'm_alghamdi',
        platform: 'snapchat',
        shortCode: randomCode(),
        totalClicks: 1243,
        totalAmount: 18500,
      },
      {
        name: 'ريم الحربي',
        handle: 'reem_h',
        platform: 'instagram',
        shortCode: randomCode(),
        totalClicks: 876,
        totalAmount: 12000,
      },
      {
        name: 'بندر العصيمي',
        handle: 'bandar_asemi',
        platform: 'tiktok',
        shortCode: randomCode(),
        totalClicks: 2150,
        totalAmount: 31000,
      },
      {
        name: 'لمياء السالم',
        handle: 'lamya_s',
        platform: 'x',
        shortCode: randomCode(),
        totalClicks: 430,
        totalAmount: 6200,
      },
    ],
  });

  console.log('✅ المؤثرون: تم إنشاء 4 مؤثرين');

  // ═══════════════════════════════════════════
  // 9. محتوى الحملات
  // ═══════════════════════════════════════════
  await prisma.campaignContent.createMany({
    data: [
      {
        campaignId: campaign1.id,
        channel: 'snapchat',
        content: '💧 كل 100 ريال تبرعها تكفي أسرة بأكملها لشهر من الماء النظيف!\n\nحملة #سقيا_الماء - ساهم الآن ولا تتأخر، كل ثانية مهمة',
        isApproved: true,
        emotionalScore: JSON.stringify({ urgency: 8, empathy: 9, clarity: 7 }),
        version: 'A',
      },
      {
        campaignId: campaign1.id,
        channel: 'instagram',
        content: 'شارك في بناء محطات مياه نقية لقرى تعاني العطش 🌊\n\n💛 تبرعك اليوم = حياة أفضل غداً\n\n#سقيا_الماء #جمعية_البر #خير',
        isApproved: true,
        emotionalScore: JSON.stringify({ urgency: 7, empathy: 9, clarity: 8 }),
        version: 'A',
      },
      {
        campaignId: campaign2.id,
        channel: 'snapchat',
        content: '🌙 رمضان فرصة للخير - كفّل أسرة محتاجة في هذا الشهر الكريم\n\nمن 500 ريال فقط تضمن سلة غذائية كاملة لأسرة لمدة شهر',
        isApproved: false,
        emotionalScore: JSON.stringify({ urgency: 9, empathy: 10, clarity: 8 }),
        version: 'B',
      },
    ],
  });

  console.log('✅ المحتوى: تم إنشاء محتوى الحملات');

  console.log('\n🎉 اكتملت عملية زرع البيانات بنجاح!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📊 الملخص:');
  console.log('   • 3 حملات نشطة');
  console.log('   • 7 روابط تتبع قصيرة');
  console.log('   • 4 تنبيهات ذكية');
  console.log('   • 5 متبرعون (2 مشتركون شهرياً)');
  console.log('   • 4 مؤثرون');
  console.log('   • 3 محتويات للحملات');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
}

main()
  .catch(e => { console.error('❌ خطأ في الـ seed:', e); process.exit(1); })
  .finally(() => prisma.$disconnect());
