import { useState, useEffect } from 'react';
import { Wifi, WifiOff, ExternalLink, RefreshCw, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const API = (p: string) => `${BASE}/api${p}`;

interface SocialAccount {
  id: number;
  platform: string;
  accountName?: string;
  accountHandle?: string;
  connectionStatus: string;
  publishingMode: string;
  createdAt: string;
}

const PLATFORMS = [
  { id: 'facebook', label: 'Facebook Page', oauthAvailable: true, apiNote: 'Connect via Facebook Graph API' },
  { id: 'instagram', label: 'Instagram Business', oauthAvailable: true, apiNote: 'Connect via Instagram Basic Display API' },
  { id: 'pinterest', label: 'Pinterest', oauthAvailable: true, apiNote: 'Connect via Pinterest API v5' },
  { id: 'youtube', label: 'YouTube Shorts', oauthAvailable: true, apiNote: 'Connect via YouTube Data API v3' },
  { id: 'tiktok', label: 'TikTok', oauthAvailable: true, apiNote: 'Connect via TikTok Content Posting API' },
  { id: 'twitter', label: 'X / Twitter', oauthAvailable: true, apiNote: 'Connect via Twitter API v2' },
  { id: 'linkedin', label: 'LinkedIn', oauthAvailable: true, apiNote: 'Connect via LinkedIn Marketing API' },
  { id: 'wordpress', label: 'WordPress', oauthAvailable: false, apiNote: 'Use REST API with Application Password' },
  { id: 'substack', label: 'Substack', oauthAvailable: false, apiNote: 'Manual export only (no official API)' },
];

export function SocialConnections() {
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const [connecting, setConnecting] = useState<string | null>(null);
  const [form, setForm] = useState({ platform: '', accountName: '', accountHandle: '', publishingMode: 'manual' });
  const [showDialog, setShowDialog] = useState(false);
  const [disconnecting, setDisconnecting] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const r = await fetch(API('/social/accounts'));
      if (r.ok) setAccounts(await r.json());
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openConnect = (platformId: string) => {
    setForm({ platform: platformId, accountName: '', accountHandle: '', publishingMode: 'manual' });
    setShowDialog(true);
  };

  const handleConnect = async () => {
    setConnecting(form.platform);
    try {
      const r = await fetch(API('/social/connect'), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (r.ok) { setShowDialog(false); await load(); }
    } finally { setConnecting(null); }
  };

  const handleDisconnect = async (platform: string) => {
    setDisconnecting(platform);
    try {
      await fetch(API('/social/disconnect'), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform }),
      });
      await load();
    } finally { setDisconnecting(null); }
  };

  const getAccount = (platformId: string) => accounts.find(a => a.platform === platformId);

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Social Connections</h1>
          <p className="text-muted-foreground mt-1">Connect platforms for publishing — OAuth or manual export</p>
        </div>
        <Button variant="outline" size="sm" onClick={load} disabled={loading}>
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
        </Button>
      </div>

      <div className="rounded-lg bg-primary/5 border border-primary/20 p-4 text-sm">
        <div className="flex items-center gap-2 text-primary font-medium mb-1"><Info size={14} /> MVP Publishing Model</div>
        <p className="text-xs text-muted-foreground">
          Full OAuth integration requires platform app approval and developer accounts. For MVP, all platforms default to <strong className="text-foreground">Manual Export Mode</strong> — the Publisher Agent packages your content (caption, link, disclosure, hashtags) for copy-paste posting. Platform APIs can be wired up as you obtain developer access.
        </p>
      </div>

      <div className="grid gap-4">
        {PLATFORMS.map(plat => {
          const account = getAccount(plat.id);
          const isConnected = account?.connectionStatus === 'connected';
          return (
            <Card key={plat.id} className={`border ${isConnected ? 'border-success/30 bg-success/5' : 'border-border bg-card'}`} data-testid={`card-social-${plat.id}`}>
              <CardContent className="p-5 flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-semibold text-foreground">{plat.label}</span>
                    {isConnected
                      ? <span className="flex items-center gap-1 text-xs text-success"><CheckCircle size={11} /> Connected</span>
                      : <span className="flex items-center gap-1 text-xs text-muted-foreground"><WifiOff size={11} /> Not connected</span>
                    }
                  </div>
                  <p className="text-xs text-muted-foreground">{plat.apiNote}</p>
                  {isConnected && account && (
                    <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
                      {account.accountHandle && <span>@{account.accountHandle}</span>}
                      <span className="px-1.5 py-0.5 rounded bg-muted/30 text-muted-foreground">
                        {account.publishingMode === 'manual' ? 'Manual Export' : 'API Publishing'}
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex gap-2 shrink-0">
                  {isConnected ? (
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-destructive/30 text-destructive hover:bg-destructive/10"
                      onClick={() => handleDisconnect(plat.id)}
                      disabled={disconnecting === plat.id}
                      data-testid={`button-disconnect-${plat.id}`}
                    >
                      {disconnecting === plat.id ? <RefreshCw size={13} className="animate-spin" /> : <WifiOff size={13} />}
                      Disconnect
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => openConnect(plat.id)}
                      className="gap-1.5"
                      data-testid={`button-connect-${plat.id}`}
                    >
                      <Wifi size={13} /> Connect
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="bg-card border-border max-w-md">
          <DialogHeader>
            <DialogTitle className="text-foreground">
              Connect {PLATFORMS.find(p => p.id === form.platform)?.label}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="rounded-lg bg-card-elevated border border-border p-3 text-xs text-muted-foreground">
              <AlertTriangle size={12} className="inline mr-1 text-primary" />
              {PLATFORMS.find(p => p.id === form.platform)?.oauthAvailable
                ? 'Full OAuth will be available when platform API is configured. For now, this registers your account details for manual export mode.'
                : 'This platform does not offer a public API. Content will be packaged for manual posting.'}
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Account Name</label>
              <Input value={form.accountName} onChange={e => setForm(s => ({ ...s, accountName: e.target.value }))} placeholder="e.g. My Dog Blog Page" className="bg-background border-border" data-testid="input-account-name" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Handle / Username</label>
              <Input value={form.accountHandle} onChange={e => setForm(s => ({ ...s, accountHandle: e.target.value }))} placeholder="e.g. @mydogblog" className="bg-background border-border" data-testid="input-account-handle" />
            </div>
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium text-foreground">Publishing Mode</p>
                <p className="text-xs text-muted-foreground">API publishing requires platform developer credentials</p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className={form.publishingMode === 'manual' ? 'text-primary' : 'text-muted-foreground'}>Manual</span>
                <Switch
                  checked={form.publishingMode === 'api'}
                  onCheckedChange={v => setForm(s => ({ ...s, publishingMode: v ? 'api' : 'manual' }))}
                />
                <span className={form.publishingMode === 'api' ? 'text-primary' : 'text-muted-foreground'}>API</span>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
            <Button onClick={handleConnect} disabled={connecting === form.platform} className="gap-2" data-testid="button-confirm-connect">
              {connecting === form.platform ? <RefreshCw size={14} className="animate-spin" /> : <Wifi size={14} />}
              Save Connection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
