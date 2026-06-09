import { apiFetch } from '@/lib/authToken';
import { useState, useEffect } from 'react';
import { Save, CheckCircle, RefreshCw, Brain, Sliders, CalendarClock, Play } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const API = (p: string) => `/api${p}`;

const AUTOMATION_LEVELS = [
  { value: 'manual', label: 'Manual Only', desc: 'You perform every action. No automation.' },
  { value: 'assisted', label: 'Assisted', desc: 'Agent suggests actions, you confirm each one.' },
  { value: 'semi-autopilot', label: 'Semi-Autopilot', desc: 'Agent executes but requires approval before sending/posting.' },
  { value: 'full-autopilot', label: 'Full Autopilot', desc: 'Agent acts autonomously. Approval still required for publishing.' },
];

const PLATFORMS = ['tiktok', 'instagram', 'youtube', 'pinterest', 'blog', 'substack', 'email', 'facebook', 'twitter', 'linkedin'];

const DEFAULT_SCOUT = {
  productCategories: 'Dog supplies, Pet accessories',
  blockedActions: 'Buy products, Bid on auctions, Message sellers, Change account settings',
  allowedActions: 'Search products, Analyze products, Generate affiliate links, Save results',
  tone: 'Friendly, honest, practical',
  targetAudience: 'Dog owners, pet lovers, budget-conscious shoppers',
  approvalRequired: true,
  automationLevel: 'semi-autopilot',
  extraSettings: JSON.stringify({ minPrice: '', maxPrice: '', minTrendScore: 50, preferredPlatform: 'any', autoGenerateLinks: true, requireApprovalBeforeContentAgent: true }, null, 2),
};

const DEFAULT_PUBLISHER = {
  productCategories: '',
  blockedActions: 'Post without approval, Use raw passwords, Bypass platform rules',
  allowedActions: 'Prepare content, Validate disclosure, Package for export, Publish approved posts',
  tone: 'Friendly, honest, practical',
  targetAudience: '',
  approvalRequired: true,
  automationLevel: 'semi-autopilot',
  extraSettings: JSON.stringify({ dailyPostLimit: 5, preferredPostingTimes: '9am, 12pm, 6pm', hashtagStyle: 'concise', captionTone: 'Friendly', disclosurePlacement: 'end', autoSchedule: false, blockedWords: 'guarantee, earn $$$, get rich' }, null, 2),
};

function AgentForm({ agentName, defaults }: { agentName: string; defaults: typeof DEFAULT_SCOUT }) {
  const [form, setForm] = useState(defaults);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const r = await apiFetch(API(`/agent-training/${encodeURIComponent(agentName)}`));
      if (r.ok) {
        const data = await r.json();
        if (data) {
          setForm({
            productCategories: data.productCategories ?? defaults.productCategories,
            blockedActions: data.blockedActions ?? defaults.blockedActions,
            allowedActions: data.allowedActions ?? defaults.allowedActions,
            tone: data.tone ?? defaults.tone,
            targetAudience: data.targetAudience ?? defaults.targetAudience,
            approvalRequired: data.approvalRequired ?? true,
            automationLevel: data.automationLevel ?? 'semi-autopilot',
            extraSettings: data.extraSettings ?? defaults.extraSettings,
          });
        }
      }
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [agentName]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await apiFetch(API('/agent-training/save'), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentName, ...form }),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally { setSaving(false); }
  };

  const f = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(s => ({ ...s, [field]: e.target.value }));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Automation Level</label>
          <Select value={form.automationLevel} onValueChange={v => setForm(s => ({ ...s, automationLevel: v }))}>
            <SelectTrigger className="bg-background border-border" data-testid={`select-automation-${agentName}`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-card border-border">
              {AUTOMATION_LEVELS.map(l => (
                <SelectItem key={l.value} value={l.value}>
                  <span>{l.label}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">{AUTOMATION_LEVELS.find(l => l.value === form.automationLevel)?.desc}</p>
        </div>

        <div className="flex items-start justify-between bg-background border border-border rounded-lg p-3">
          <div>
            <p className="text-sm font-medium text-foreground">Require Approval</p>
            <p className="text-xs text-muted-foreground mt-0.5">Agent waits for approval before acting</p>
          </div>
          <Switch checked={form.approvalRequired} onCheckedChange={v => setForm(s => ({ ...s, approvalRequired: v }))} data-testid={`switch-approval-${agentName}`} />
        </div>
      </div>

      {[
        { label: 'Allowed Actions', field: 'allowedActions' as const, placeholder: 'What this agent can do...' },
        { label: 'Blocked Actions', field: 'blockedActions' as const, placeholder: 'What this agent must never do...' },
        { label: 'Target Audience', field: 'targetAudience' as const, placeholder: 'Dog owners, pet lovers...' },
        { label: 'Brand Tone', field: 'tone' as const, placeholder: 'Friendly, honest, practical...' },
        { label: 'Product Categories', field: 'productCategories' as const, placeholder: 'Dog supplies, Electronics...' },
      ].map(({ label, field, placeholder }) => (
        <div key={field} className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{label}</label>
          <Input value={String(form[field])} onChange={f(field)} placeholder={placeholder} className="bg-background border-border" data-testid={`input-${field}-${agentName}`} />
        </div>
      ))}

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Advanced Settings (JSON)</label>
        <Textarea value={form.extraSettings} onChange={f('extraSettings')} className="bg-background border-border resize-none font-mono text-xs" rows={8} data-testid={`textarea-settings-${agentName}`} />
        <p className="text-xs text-muted-foreground">Edit the JSON above to customize behavior. Invalid JSON will be ignored.</p>
      </div>

      <Button onClick={handleSave} disabled={saving || loading} className="gap-2 w-full" data-testid={`button-save-training-${agentName}`}>
        {saved ? <CheckCircle size={16} /> : saving ? <RefreshCw size={16} className="animate-spin" /> : <Save size={16} />}
        {saved ? 'Saved!' : saving ? 'Saving...' : `Save ${agentName} Training`}
      </Button>
    </div>
  );
}

type Schedule = {
  enabled: boolean;
  blogsPerDay: number;
  productsPerNiche: number;
  runHourUtc: number;
  lastRunAt: string | null;
  lastRunSummary: string | null;
  running: boolean;
};

function AutomationScheduleCard() {
  const [sched, setSched] = useState<Schedule | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const r = await apiFetch(API('/agents/schedule'));
      if (r.ok) setSched(await r.json());
      else setError('Could not load schedule');
    } catch {
      setError('Could not load schedule');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (patch: Partial<Schedule>) => {
    if (!sched) return;
    setSaving(true);
    setError(null);
    const next = { ...sched, ...patch };
    setSched(next);
    try {
      const r = await apiFetch(API('/agents/schedule'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enabled: next.enabled,
          blogsPerDay: next.blogsPerDay,
          productsPerNiche: next.productsPerNiche,
          runHourUtc: next.runHourUtc,
        }),
      });
      if (r.ok) setSched(await r.json());
      else setError('Could not save schedule');
    } catch {
      setError('Could not save schedule');
    } finally {
      setSaving(false);
    }
  };

  const runNow = async () => {
    setRunning(true);
    setError(null);
    try {
      const r = await apiFetch(API('/agents/schedule/run'), { method: 'POST' });
      if (!r.ok) {
        const data = await r.json().catch(() => ({}));
        setError(data?.error ?? 'Run failed');
      }
      await load();
    } catch {
      setError('Run failed');
    } finally {
      setRunning(false);
    }
  };

  let lastSummary: { blogPostsPublished?: number; productsPublished?: number; socialPostsPublished?: number } | null = null;
  try {
    lastSummary = sched?.lastRunSummary ? JSON.parse(sched.lastRunSummary) : null;
  } catch {
    lastSummary = null;
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="text-base font-semibold text-foreground flex items-center gap-2">
          <CalendarClock size={16} className="text-primary" /> Daily Automation Schedule
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          When enabled, the agents run automatically once per day: Product Scout adds trending products and the Publisher writes blog posts to your blog section.
        </p>
      </CardHeader>
      <CardContent className="space-y-5">
        {error && <div className="rounded-md bg-destructive/10 border border-destructive/30 text-destructive text-xs p-2">{error}</div>}

        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-medium text-foreground">Run agents automatically every day</div>
            <div className="text-xs text-muted-foreground">
              {sched?.enabled ? 'Automation is ON' : 'Automation is OFF'}
              {sched?.running ? ' — a run is in progress…' : ''}
            </div>
          </div>
          <Switch checked={!!sched?.enabled} disabled={loading || saving || !sched} onCheckedChange={(v) => save({ enabled: v })} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Blog posts per day</label>
            <Input
              type="number"
              min={1}
              max={12}
              value={sched?.blogsPerDay ?? 3}
              disabled={loading || !sched}
              onChange={(e) => setSched((s) => (s ? { ...s, blogsPerDay: Number(e.target.value) } : s))}
              onBlur={() => sched && save({ blogsPerDay: Math.min(Math.max(sched.blogsPerDay || 1, 1), 12) })}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Products per niche</label>
            <Input
              type="number"
              min={1}
              max={6}
              value={sched?.productsPerNiche ?? 2}
              disabled={loading || !sched}
              onChange={(e) => setSched((s) => (s ? { ...s, productsPerNiche: Number(e.target.value) } : s))}
              onBlur={() => sched && save({ productsPerNiche: Math.min(Math.max(sched.productsPerNiche || 1, 1), 6) })}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Run hour (UTC)</label>
            <Input
              type="number"
              min={0}
              max={23}
              value={sched?.runHourUtc ?? 9}
              disabled={loading || !sched}
              onChange={(e) => setSched((s) => (s ? { ...s, runHourUtc: Number(e.target.value) } : s))}
              onBlur={() => sched && save({ runHourUtc: Math.min(Math.max(sched.runHourUtc || 0, 0), 23) })}
            />
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-border pt-4">
          <div className="text-xs text-muted-foreground">
            {sched?.lastRunAt ? (
              <>
                Last run: {new Date(sched.lastRunAt).toLocaleString()}
                {lastSummary && (
                  <span className="ml-1">
                    — {lastSummary.blogPostsPublished ?? 0} blogs, {lastSummary.productsPublished ?? 0} products
                  </span>
                )}
              </>
            ) : (
              'Never run yet'
            )}
          </div>
          <Button size="sm" onClick={runNow} disabled={running || !!sched?.running || !sched}>
            {running ? <RefreshCw size={14} className="animate-spin mr-1" /> : <Play size={14} className="mr-1" />}
            {running ? 'Running…' : 'Run now'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function AgentTraining() {
  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
          <Brain size={28} className="text-primary" /> Agent Training
        </h1>
        <p className="text-muted-foreground mt-1">Customize how each AI agent behaves — roles, permissions, and automation levels</p>
      </div>

      <div className="rounded-lg bg-primary/5 border border-primary/20 p-4 text-sm">
        <div className="flex items-center gap-2 text-primary font-medium mb-1"><Sliders size={14} /> Default: Semi-Autopilot with Approval</div>
        <p className="text-xs text-muted-foreground">
          Both agents default to Semi-Autopilot — they execute tasks but always pause for your approval before publishing or sending content anywhere. This can be changed per agent below.
        </p>
      </div>

      <AutomationScheduleCard />

      <Tabs defaultValue="product-scout">
        <TabsList className="bg-card border border-border">
          <TabsTrigger value="product-scout">Product Scout Agent</TabsTrigger>
          <TabsTrigger value="publisher">Publisher Agent</TabsTrigger>
        </TabsList>
        <TabsContent value="product-scout" className="mt-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-base font-semibold text-foreground">Product Scout Agent</CardTitle>
              <p className="text-xs text-muted-foreground">Searches trending products, evaluates affiliate potential, and generates tracking links using your saved program data.</p>
            </CardHeader>
            <CardContent>
              <AgentForm agentName="Product Scout" defaults={DEFAULT_SCOUT} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="publisher" className="mt-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-base font-semibold text-foreground">Publisher Agent</CardTitle>
              <p className="text-xs text-muted-foreground">Prepares, validates, and publishes approved affiliate content. Never posts without your explicit approval.</p>
            </CardHeader>
            <CardContent>
              <AgentForm agentName="Publisher" defaults={DEFAULT_PUBLISHER} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
