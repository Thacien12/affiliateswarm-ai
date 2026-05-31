import { useState } from 'react';
import { BarChart2, TrendingUp, DollarSign, MousePointer, ShoppingCart, Plus } from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { useApp, type AnalyticsEntry } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

const PLATFORMS = ['tiktok', 'instagram', 'youtube', 'blog', 'email', 'substack', 'pinterest'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg p-3 text-xs shadow-lg">
      <p className="font-medium text-foreground mb-2">{label}</p>
      {payload.map((p: any) => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <span style={{ color: p.color }}>{p.name}:</span>
          <span className="text-foreground">{p.dataKey === 'revenue' ? `$${p.value.toFixed(2)}` : p.value}</span>
        </div>
      ))}
    </div>
  );
};

export function Analytics() {
  const { analytics, campaigns, addAnalytics } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ date: new Date().toISOString().split('T')[0], clicks: '', conversions: '', revenue: '', platform: 'tiktok', campaignId: '' });

  const totalClicks = analytics.reduce((s, a) => s + a.clicks, 0);
  const totalConversions = analytics.reduce((s, a) => s + a.conversions, 0);
  const totalRevenue = analytics.reduce((s, a) => s + a.revenue, 0);

  const sorted = [...analytics].sort((a, b) => a.date.localeCompare(b.date));

  const byPlatform = PLATFORMS.reduce<Record<string, { clicks: number; conversions: number; revenue: number }>>((acc, p) => {
    const entries = analytics.filter((a) => a.platform === p);
    acc[p] = {
      clicks: entries.reduce((s, a) => s + a.clicks, 0),
      conversions: entries.reduce((s, a) => s + a.conversions, 0),
      revenue: entries.reduce((s, a) => s + a.revenue, 0),
    };
    return acc;
  }, {});

  const platformChartData = Object.entries(byPlatform)
    .filter(([, v]) => v.clicks > 0)
    .map(([p, v]) => ({ platform: p, ...v }));

  const handleAdd = () => {
    if (!form.clicks) return;
    const campaign = campaigns.find((c) => c.id === form.campaignId) ?? campaigns[0];
    addAnalytics({
      id: Date.now().toString(),
      campaignId: campaign?.id ?? '',
      campaignName: campaign?.name ?? '',
      date: form.date,
      clicks: parseInt(form.clicks) || 0,
      conversions: parseInt(form.conversions) || 0,
      revenue: parseFloat(form.revenue) || 0,
      platform: form.platform,
    });
    setForm({ date: new Date().toISOString().split('T')[0], clicks: '', conversions: '', revenue: '', platform: 'tiktok', campaignId: '' });
    setShowAdd(false);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Analytics</h1>
          <p className="text-muted-foreground mt-1">Performance across all campaigns</p>
        </div>
        <Button onClick={() => setShowAdd(true)} className="gap-2" data-testid="button-log-entry">
          <Plus size={16} /> Log Entry
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { icon: MousePointer, label: 'Total Clicks', value: totalClicks.toLocaleString(), color: 'text-foreground' },
          { icon: ShoppingCart, label: 'Conversions', value: totalConversions, color: 'text-secondary' },
          { icon: DollarSign, label: 'Est. Revenue', value: `$${totalRevenue.toFixed(2)}`, color: 'text-primary' },
        ].map(({ icon: Icon, label, value, color }) => (
          <Card key={label} className="bg-card border-border">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-card-elevated flex items-center justify-center">
                <Icon size={18} className={color} />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className={`text-2xl font-bold ${color}`}>{value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-foreground flex items-center gap-2">
              <TrendingUp size={16} className="text-primary" /> Clicks Over Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={sorted}>
                <defs>
                  <linearGradient id="clicksGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F4B942" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#F4B942" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E3A6E" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#8B9CC8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#8B9CC8' }} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="clicks" name="Clicks" stroke="#F4B942" fill="url(#clicksGrad)" strokeWidth={2} dot={{ fill: '#F4B942', r: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-foreground flex items-center gap-2">
              <BarChart2 size={16} className="text-secondary" /> Revenue by Platform
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={platformChartData} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E3A6E" />
                <XAxis dataKey="platform" tick={{ fontSize: 11, fill: '#8B9CC8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#8B9CC8' }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="clicks" name="Clicks" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar dataKey="revenue" name="Revenue" fill="#F4B942" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-foreground">Recent Entries</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[...sorted].reverse().slice(0, 10).map((entry) => (
              <div key={entry.id} className="flex items-center gap-4 p-3 rounded-lg bg-background border border-border text-sm">
                <span className="text-muted-foreground w-24 shrink-0">{entry.date}</span>
                <span className="font-medium text-foreground flex-1 truncate">{entry.campaignName}</span>
                <span className="capitalize text-muted-foreground w-20 shrink-0">{entry.platform}</span>
                <span className="text-foreground w-16 text-right">{entry.clicks} clicks</span>
                <span className="text-success w-20 text-right">${entry.revenue.toFixed(2)}</span>
              </div>
            ))}
            {analytics.length === 0 && (
              <p className="text-center text-muted-foreground py-8">No analytics data yet. Log your first entry above.</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">Log Analytics Entry</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Date</label>
                <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="bg-background border-border" data-testid="input-date" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Platform</label>
                <Select value={form.platform} onValueChange={(v) => setForm({ ...form, platform: v })}>
                  <SelectTrigger className="bg-background border-border" data-testid="select-platform">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    {PLATFORMS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Clicks</label>
                <Input type="number" placeholder="0" value={form.clicks} onChange={(e) => setForm({ ...form, clicks: e.target.value })} className="bg-background border-border" data-testid="input-clicks" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Conversions</label>
                <Input type="number" placeholder="0" value={form.conversions} onChange={(e) => setForm({ ...form, conversions: e.target.value })} className="bg-background border-border" data-testid="input-conversions" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Revenue ($)</label>
                <Input type="number" placeholder="0.00" step="0.01" value={form.revenue} onChange={(e) => setForm({ ...form, revenue: e.target.value })} className="bg-background border-border" data-testid="input-revenue" />
              </div>
            </div>
            {campaigns.length > 0 && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Campaign</label>
                <Select value={form.campaignId || campaigns[0]?.id} onValueChange={(v) => setForm({ ...form, campaignId: v })}>
                  <SelectTrigger className="bg-background border-border">
                    <SelectValue placeholder="Select campaign" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    {campaigns.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button onClick={handleAdd} disabled={!form.clicks} data-testid="button-save-entry">Save Entry</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
