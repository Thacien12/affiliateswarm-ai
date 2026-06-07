import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';
import { Plus, Link as LinkIcon, ListVideo, Send, Zap, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { apiFetch } from '@/lib/authToken';
import { API } from '@/lib/publicApi';

interface RunSummary {
  niches: string[];
  productsDiscovered: number;
  productsPublished: number;
  blogPostsPublished: number;
  socialPostsPublished: number;
  socialPostsExported: number;
  errors: string[];
}

export function Dashboard() {
  const { getDashboardStats, agents } = useApp();
  const stats = getDashboardStats();

  const [running, setRunning] = useState(false);
  const [summary, setSummary] = useState<RunSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runAllAgents = async () => {
    setRunning(true);
    setError(null);
    setSummary(null);
    try {
      const r = await apiFetch(API('/agents/run-all'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productsPerNiche: 4 }),
      });
      const data = await r.json();
      if (r.ok && data.success) {
        setSummary(data.summary as RunSummary);
      } else {
        setError(data.detail || data.error || 'Agent run failed');
        if (data.summary) setSummary(data.summary as RunSummary);
      }
    } catch (e: any) {
      setError(String(e?.message ?? e));
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <div className="flex gap-3">
          <Button onClick={runAllAgents} disabled={running} className="gap-2">
            {running ? <Loader2 size={16} className="animate-spin" /> : <Zap size={16} />}
            {running ? 'Running agents…' : 'Run All Agents'}
          </Button>
          <Link href="/campaigns/new" className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 gap-2">
            <Plus size={16} /> New Campaign
          </Link>
          <Link href="/links" className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 gap-2">
            <LinkIcon size={16} /> Generate Link
          </Link>
        </div>
      </div>

      {running && (
        <Card className="bg-primary/5 border-primary/30">
          <CardContent className="p-4 flex items-center gap-3 text-sm text-foreground">
            <Loader2 size={18} className="animate-spin text-primary" />
            Agents are scouting products, writing blog posts, and publishing to your home page and connected social accounts. This can take up to a minute…
          </CardContent>
        </Card>
      )}

      {summary && (
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <CheckCircle2 size={18} className="text-success" /> Agent run complete
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              <SummaryStat label="Products discovered" value={summary.productsDiscovered} />
              <SummaryStat label="Published to home" value={summary.productsPublished} />
              <SummaryStat label="Blog posts published" value={summary.blogPostsPublished} />
              <SummaryStat label="Social posts published" value={summary.socialPostsPublished} />
              <SummaryStat label="Packaged for export" value={summary.socialPostsExported} />
            </div>
            {summary.niches.length > 0 && (
              <div className="text-sm text-muted-foreground">Niches covered: {summary.niches.join(', ')}</div>
            )}
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/" className="text-sm text-primary hover:underline">View home page →</Link>
              <Link href="/approvals" className="text-sm text-primary hover:underline">Approval Center →</Link>
            </div>
            {summary.errors.length > 0 && (
              <div className="text-xs text-warning flex items-start gap-2 pt-1">
                <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                <div>{summary.errors.length} step(s) had issues: {summary.errors.slice(0, 3).join('; ')}</div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {error && !summary && (
        <Card className="bg-destructive/5 border-destructive/30">
          <CardContent className="p-4 flex items-center gap-2 text-sm text-destructive">
            <AlertTriangle size={16} /> {error}
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">${stats.estimatedRevenue.toFixed(2)}</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Clicks</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stats.estimatedClicks}</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Conversions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stats.estimatedConversions}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-foreground">Recent Agent Activity</h2>
          <div className="space-y-3">
            {agents.slice(0, 5).map(agent => (
              <Card key={agent.id} className="bg-card border-border">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <div className="font-medium text-foreground">{agent.agentName}</div>
                    <div className="text-sm text-muted-foreground mt-1">{agent.lastTask}</div>
                  </div>
                  <div className={`px-2 py-1 rounded-full text-xs font-medium ${agent.status === 'completed' ? 'bg-success/20 text-success' : agent.status === 'running' ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'}`}>
                    {agent.status}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
        
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-foreground">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-4">
            <Link href="/programs" className="flex flex-col items-center justify-center p-6 bg-card border border-border rounded-lg hover:border-primary/50 transition-colors gap-3">
              <ListVideo size={24} className="text-primary" />
              <span className="font-medium">Programs</span>
            </Link>
            <Link href="/publishing" className="flex flex-col items-center justify-center p-6 bg-card border border-border rounded-lg hover:border-primary/50 transition-colors gap-3">
              <Send size={24} className="text-primary" />
              <span className="font-medium">Publishing Queue</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function SummaryStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-border bg-background p-3">
      <div className="text-2xl font-bold text-foreground">{value}</div>
      <div className="text-xs text-muted-foreground mt-1">{label}</div>
    </div>
  );
}