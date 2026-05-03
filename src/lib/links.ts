import { prisma } from './prisma';

export async function generateShortLinksForCampaign(campaignId: string) {
  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId }
  });

  if (!campaign) throw new Error("Campaign not found");

  const channels = JSON.parse(campaign.targetChannels) as string[];
  
  const shortLinks = [];

  for (const channel of channels) {
    // Generate a unique 6-character short code
    let shortCode = '';
    let isUnique = false;
    while (!isUnique) {
        shortCode = Math.random().toString(36).substring(2, 8);
        const existing = await prisma.shortLink.findUnique({ where: { shortCode } });
        if (!existing) isUnique = true;
    }
    
    const link = await prisma.shortLink.create({
      data: {
        campaignId: campaign.id,
        channel: channel,
        shortCode: shortCode,
        utmSource: channel,
        utmMedium: 'social',
        utmCampaign: campaign.name.replace(/\s+/g, '_').toLowerCase(),
      }
    });

    shortLinks.push(link);
  }

  return shortLinks;
}
