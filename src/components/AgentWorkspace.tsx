'use client';

import { useState } from 'react';
import { Bot, Loader2, Sparkles, Heart, Zap, Eye, ThumbsUp } from 'lucide-react';

export interface CampaignContent {
  id: string;
  campaignId: string;
  channel: string;
  content: string;
  isApproved: boolean;
  emotionalScore: string | null;
  version: string;
}

interface Campaign {
  id: string;
  name: string;
  type: string;
  targetAmount: number;
  targetAudience: string;
}

interface Props {
  campaign: Campaign;
  channels: string[];
  initialContents: CampaignContent[];
}

export default function AgentWorkspace({ campaign, channels, initialContents }: Props) {
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [contents, setContents] = useState<CampaignContent[]>(initialContents);

  const generateContent = async (channel: string, version: string = 'A') => {
    const key = `${channel}-${version}`;
    setLoading(prev => ({ ...prev, [key]: true }));
    try {
      const res = await fetch('/api/agents/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignId: campaign.id,
          campaignDetails: {
            name: campaign.name,
            type: campaign.type,
            targetAmount: campaign.targetAmount,
          },
          targetAudience: campaign.targetAudience,
          channel: channel,
          version: version
        }),
      });
      const result = await res.json();
      if (result.success) {
        setContents(prev => [...prev.filter(c => !(c.channel === channel && c.version === version)), result.data]);
      }
    } catch (error) {
      console.error('Generation Error:', error);
    } finally {
      setLoading(prev => ({ ...prev, [key]: false }));
    }
  };

  const handleApprove = async (contentId: string) => {
     try {
       const res = await fetch(`/api/campaigns/content/${contentId}/approve`, { method: 'POST' });
       if (res.ok) {
         setContents(prev => prev.map(c => c.id === contentId ? { ...c, isApproved: true } : c));
       }
     } catch (error) {
       console.error('Approval Error:', error);
     }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
            <Bot size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">وكيل المحتوى الذكي (AI Content)</h2>
            <p className="text-sm text-slate-500">توليد نصوص عاطفية واختبار A/B أوتوماتيكي</p>
          </div>
        </div>
      </div>

      <div className="divide-y divide-slate-100">
        {channels.map(channel => {
            const channelContents = contents.filter(c => c.channel === channel);
            return (
              <div key={channel} className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <span className="font-bold text-slate-800 capitalize bg-slate-100 px-4 py-1.5 rounded-xl text-sm border border-slate-200">
                    {channel}
                  </span>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => generateContent(channel, 'A')} 
                      disabled={loading[`${channel}-A`]}
                      className="text-indigo-600 text-xs font-bold hover:bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-200 flex items-center gap-1 disabled:opacity-50 transition-colors"
                    >
                      {loading[`${channel}-A`] ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                      توليد نسخة A (عاطفية)
                    </button>
                    <button 
                      onClick={() => generateContent(channel, 'B')} 
                      disabled={loading[`${channel}-B`]}
                      className="text-purple-600 text-xs font-bold hover:bg-purple-50 px-3 py-1.5 rounded-lg border border-purple-200 flex items-center gap-1 disabled:opacity-50 transition-colors"
                    >
                      {loading[`${channel}-B`] ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                      توليد نسخة B (مباشرة)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {channelContents.map(c => {
                    const score = JSON.parse(c.emotionalScore || '{"urgency":0, "empathy":0, "clarity":0}');
                    return (
                      <div key={c.id} className={`p-4 rounded-2xl border ${c.isApproved ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200 bg-white'} relative transition-all`}>
                         <div className="flex justify-between items-center mb-3">
                           <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${c.version === 'A' ? 'bg-indigo-100 text-indigo-600' : 'bg-purple-100 text-purple-600'}`}>
                             النسخة {c.version}
                           </span>
                           {c.isApproved && <span className="text-emerald-600 text-[10px] font-bold flex items-center gap-0.5"><ThumbsUp size={10} /> معتمد للنشر</span>}
                         </div>
                         <p className="text-sm text-slate-700 leading-relaxed mb-4 whitespace-pre-wrap">{c.content}</p>
                         
                         {/* Emotional Scores */}
                         <div className="flex gap-3 pt-4 border-t border-slate-100">
                           <div className="flex items-center gap-1 text-[10px] font-bold text-rose-500">
                             <Heart size={12} /> {score.empathy}% تعاطف
                           </div>
                           <div className="flex items-center gap-1 text-[10px] font-bold text-amber-500">
                             <Zap size={12} /> {score.urgency}% إلحاح
                           </div>
                           <div className="flex items-center gap-1 text-[10px] font-bold text-blue-500">
                             <Eye size={12} /> {score.clarity}% وضوح
                           </div>
                         </div>

                         {!c.isApproved && (
                           <button 
                             onClick={() => handleApprove(c.id)}
                             className="mt-4 w-full py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition shadow-sm"
                           >
                             اعتماد هذا النص للنشر
                           </button>
                         )}
                      </div>
                    )
                  })}
                </div>
                
                {(loading[`${channel}-A`] || loading[`${channel}-B`]) && (
                  <div className="mt-4 bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100 border-dashed flex items-center justify-center gap-3 animate-pulse">
                     <Loader2 size={20} className="animate-spin text-indigo-500" />
                     <p className="text-sm font-medium text-indigo-600">وكيل المحتوى يقوم بتحليل الجمهور وصياغة المحتوى...</p>
                  </div>
                )}
              </div>
            )
        })}
      </div>
    </div>
  );
}
