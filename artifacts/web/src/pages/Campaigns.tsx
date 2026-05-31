import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Plus, ChevronRight, Clock, CheckCircle, Circle, Trash2, FileText } from 'lucide-react';
import { useApp, type Campaign, type GeneratedContent } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';

const STATUS_CONFIG = {
  active: { label: 'Active', icon: CheckCircle, color: 'text-success', bg: 'bg-success/10' },
  draft: { label: 'Draft', icon: Circle, color: 'text-muted-foreground', bg: 'bg-muted/30' },
  completed: { label: 'Completed', icon: Clock, color: 'text-secondary', bg: 'bg-secondary/10' },
};

const PLATFORM_COLORS: Record<string, string> = {
  tiktok: 'bg-pink-500/20 text-pink-400',
  instagram: 'bg-purple-500/20 text-purple-400',
  youtube: 'bg-red-500/20 text-red-400',
  blog: 'bg-blue-500/20 text-blue-400',
  email: 'bg-green-500/20 text-green-400',
  pinterest: 'bg-red-400/20 text-red-300',
  substack: 'bg-orange-500/20 text-orange-400',
};

export function Campaigns() {
  const { campaigns, content } = useApp();
  const [, setLocation] = useLocation();
  const [selected, setSelected] = useState<Campaign | null>(null);

  const getContentForCampaign = (campaignId: string): GeneratedContent[] =>
    content.filter((c) => c.campaignId === campaignId);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Campaigns</h1>
          <p className="text-muted-foreground mt-1">{campaigns.length} campaign{campaigns.length !== 1 ? 's' : ''}</p>
        </div>
        <Button onClick={() => setLocation('/campaigns/new')} className="gap-2" data-testid="button-new-campaign">
          <Plus size={16} /> New Campaign
        </Button>
      </div>

      {campaigns.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <FileText size={48} className="text-muted-foreground/40 mb-4" />
          <h3 className="text-xl font-semibold text-foreground mb-2">No campaigns yet</h3>
          <p className="text-muted-foreground mb-6">Create your first campaign to start generating AI-powered affiliate content.</p>
          <Button onClick={() => setLocation('/campaigns/new')} className="gap-2">
            <Plus size={16} /> New Campaign
          </Button>
        </div>
      ) : (
        <div className="grid gap-4">
          {campaigns.map((campaign) => {
            const cfg = STATUS_CONFIG[campaign.status] ?? STATUS_CONFIG.draft;
            const Icon = cfg.icon;
            const pieces = getContentForCampaign(campaign.id);
            const approved = pieces.filter((c) => c.status === 'approved' || c.status === 'published').length;

            return (
              <Card
                key={campaign.id}
                className="bg-card border-border hover:border-primary/40 transition-colors cursor-pointer"
                onClick={() => setSelected(campaign)}
                data-testid={`card-campaign-${campaign.id}`}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-semibold text-foreground truncate">{campaign.name}</span>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cfg.bg} ${cfg.color}`}>
                          <Icon size={11} />
                          {cfg.label}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{campaign.programName}</p>
                      <p className="text-sm text-muted-foreground mt-1 truncate">{campaign.productTitle}</p>
                    </div>
                    <div className="flex items-center gap-6 shrink-0 text-right">
                      <div>
                        <div className="text-xl font-bold text-foreground">{pieces.length}</div>
                        <div className="text-xs text-muted-foreground">pieces</div>
                      </div>
                      <div>
                        <div className="text-xl font-bold text-success">{approved}</div>
                        <div className="text-xs text-muted-foreground">approved</div>
                      </div>
                      <ChevronRight size={18} className="text-muted-foreground" />
                    </div>
                  </div>
                  {campaign.platforms.length > 0 && (
                    <div className="flex gap-2 mt-3 flex-wrap">
                      {campaign.platforms.map((p) => (
                        <span key={p} className={`px-2 py-0.5 rounded text-xs font-medium ${PLATFORM_COLORS[p] ?? 'bg-muted text-muted-foreground'}`}>
                          {p}
                        </span>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        {selected && (
          <DialogContent className="max-w-2xl bg-card border-border max-h-[80vh] flex flex-col">
            <DialogHeader>
              <DialogTitle className="text-foreground">{selected.name}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-muted-foreground">Program: </span><span className="text-foreground">{selected.programName}</span></div>
                <div><span className="text-muted-foreground">Goal: </span><span className="text-foreground capitalize">{selected.goal}</span></div>
                <div><span className="text-muted-foreground">Category: </span><span className="text-foreground">{selected.productCategory}</span></div>
                <div><span className="text-muted-foreground">Posts target: </span><span className="text-foreground">{selected.numPosts}</span></div>
              </div>
              <div className="text-sm">
                <span className="text-muted-foreground">Audience: </span>
                <span className="text-foreground">{selected.targetAudience}</span>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2">Content Pieces ({getContentForCampaign(selected.id).length})</h4>
                <ScrollArea className="h-64">
                  <div className="space-y-2 pr-2">
                    {getContentForCampaign(selected.id).length === 0 ? (
                      <p className="text-muted-foreground text-sm">No content pieces yet.</p>
                    ) : (
                      getContentForCampaign(selected.id).map((c) => (
                        <div key={c.id} className="flex items-center justify-between p-3 rounded-lg bg-background border border-border">
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-foreground truncate">{c.title}</div>
                            <div className="text-xs text-muted-foreground capitalize">{c.platform.replace('_', ' ')}</div>
                          </div>
                          <Badge variant={c.status === 'approved' ? 'default' : 'secondary'} className="text-xs ml-2 shrink-0">
                            {c.status}
                          </Badge>
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </div>
              <div className="flex gap-2 pt-2">
                <Button asChild variant="outline" className="flex-1">
                  <Link href="/content">View All Content</Link>
                </Button>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
