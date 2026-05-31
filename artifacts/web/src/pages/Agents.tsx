import { useState } from 'react';
import { Play, Eye, CheckCircle, Circle, AlertCircle, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import { useApp, type AgentTask } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const AGENT_DESCRIPTIONS: Record<string, string> = {
  a1: 'Finds high-converting products in your niche by analyzing eBay trending data, reviews, and affiliate commission rates.',
  a2: 'Generates buyer-intent keyword lists for SEO content and paid traffic campaigns.',
  a3: 'Writes platform-specific posts, captions, emails, and blog articles for your affiliate campaigns.',
  a4: 'Creates detailed image prompts optimized for AI image generation tools.',
  a5: 'Reviews content for FTC compliance — checks affiliate disclosures and platform-specific ad rules.',
  a6: 'Ingests click and conversion data to surface performance trends across campaigns.',
  a7: 'Analyzes campaign data and recommends content, timing, and platform optimizations.',
  a8: 'Identifies and drafts outreach messages to brand partners and collaboration opportunities.',
};

const FAKE_OUTPUTS: Record<string, string> = {
  a1: 'Found 12 trending products:\n1. Orthopedic Dog Bed (avg $34, 4.7★, 2,400+ sold)\n2. Slow Feed Bowl ($12, 4.5★, high repeat)\n3. Snuffle Mat ($18, 4.8★, strong search volume)\n...',
  a2: 'Top 15 buyer-intent keywords:\n• "best dog supplies under $30"\n• "affordable orthopedic dog bed"\n• "slow feed bowl for large dogs"\n• "eBay dog toys 2024"\n...',
  a3: 'Generated 6 content pieces across TikTok, Instagram, Blog, Email, and Image Prompt formats for the eBay Dog Supplies campaign.',
  a4: 'Prompt: "Clean flat-lay of 6 dog products on white surface — elevated feeder, slow-feed bowl, snuffle mat, orthopedic bed, slicker brush, reflective collar. Warm lighting, lifestyle photography."',
  a5: 'Compliance check passed — 6/6 pieces include required FTC disclosure. No platform-specific violations detected.',
  a6: 'Last 7 days: 401 clicks, 7 conversions, $15.60 revenue. TikTok: 44% of traffic. Blog: highest conversion rate (3.2%).',
  a7: 'Recommendation: Increase Blog posting frequency. Blog content converts at 3.2% vs 0.8% avg. TikTok drives volume but low conversion — test stronger CTAs.',
  a8: 'Identified 8 micro-influencers in the pet niche with 10K-50K followers and high engagement. Draft outreach ready for review.',
};

function StatusBadge({ status }: { status: AgentTask['status'] }) {
  const configs = {
    idle: { icon: Circle, label: 'Idle', cls: 'text-muted-foreground bg-muted/30' },
    running: { icon: Loader2, label: 'Running', cls: 'text-primary bg-primary/10' },
    completed: { icon: CheckCircle, label: 'Completed', cls: 'text-success bg-success/10' },
    error: { icon: AlertCircle, label: 'Error', cls: 'text-destructive bg-destructive/10' },
  };
  const cfg = configs[status] ?? configs.idle;
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cfg.cls}`}>
      <Icon size={11} className={status === 'running' ? 'animate-spin' : ''} />
      {cfg.label}
    </span>
  );
}

function AgentCard({ agent }: { agent: AgentTask }) {
  const { updateAgentTask } = useApp();
  const [showOutput, setShowOutput] = useState(false);

  const runAgent = () => {
    updateAgentTask(agent.id, { status: 'running', lastTask: 'Processing...' });
    setTimeout(() => {
      updateAgentTask(agent.id, {
        status: 'completed',
        lastTask: FAKE_OUTPUTS[agent.agentId]?.split('\n')[0] ?? 'Task completed.',
        output: FAKE_OUTPUTS[agent.agentId] ?? 'Agent completed successfully.',
      });
    }, 2000);
  };

  return (
    <Card className="bg-card border-border hover:border-primary/30 transition-colors" data-testid={`card-agent-${agent.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base font-semibold text-foreground leading-tight">{agent.agentName}</CardTitle>
          <StatusBadge status={agent.status} />
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">{AGENT_DESCRIPTIONS[agent.agentId] ?? ''}</p>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="text-xs text-muted-foreground bg-background rounded-lg p-2.5 border border-border line-clamp-2">
          {agent.lastTask || 'No recent task'}
        </div>

        <div className="flex gap-2">
          <Button
            size="sm"
            onClick={runAgent}
            disabled={agent.status === 'running'}
            className="gap-1.5 flex-1"
            data-testid={`button-run-${agent.id}`}
          >
            {agent.status === 'running' ? <Loader2 size={13} className="animate-spin" /> : <Play size={13} />}
            {agent.status === 'running' ? 'Running...' : 'Run Agent'}
          </Button>
          {agent.output && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowOutput(!showOutput)}
              className="gap-1.5"
              data-testid={`button-view-output-${agent.id}`}
            >
              <Eye size={13} />
              {showOutput ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </Button>
          )}
        </div>

        {showOutput && agent.output && (
          <div className="text-xs text-muted-foreground bg-background rounded-lg p-3 border border-border whitespace-pre-wrap leading-relaxed">
            {agent.output}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function Agents() {
  const { agents } = useApp();
  const completed = agents.filter((a) => a.status === 'completed').length;
  const running = agents.filter((a) => a.status === 'running').length;
  const idle = agents.filter((a) => a.status === 'idle').length;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">AI Agents</h1>
          <p className="text-muted-foreground mt-1">{agents.length} agents active</p>
        </div>
        <div className="flex gap-4 text-sm">
          <span className="text-success">{completed} completed</span>
          {running > 0 && <span className="text-primary">{running} running</span>}
          <span className="text-muted-foreground">{idle} idle</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {agents.map((agent) => <AgentCard key={agent.id} agent={agent} />)}
      </div>
    </div>
  );
}
