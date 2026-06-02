import { useState, useEffect } from 'react';
import { Search, Play, Check, X, Link2, Copy, Wand2, TrendingUp, Users, BarChart2, RefreshCw, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const API = (p: string) => `${BASE}/api${p}`;

const SEARCH_TYPES = ['keyword', 'category', 'url', 'audience'];
const PLATFORMS = ['any', 'tiktok', 'instagram', 'youtube', 'pinterest'];

interface ScoutResult {
  id: number;
  productTitle: string;
  productUrl?: string;
  affiliateUrl?: string;
  productCategory?: string;
  price?: string;
  estimatedCommission?: string;
  trendScore?: number;
  competitionScore?: number;
  audienceFitScore?: number;
  reasonForSelection?: string;
  status: string;
  createdAt: string;
}

function ScoreBar({ value, label, color }: { value?: number; label: string; color: string }) {
  if (value == null) return null;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className={color}>{value}/100</span>
      </div>
      <div className="h-1.5 bg-background rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color.replace('text-', 'bg-')}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function ProductCard({ product, onApprove, onReject, onCopyLink }: {
  product: ScoutResult;
  onApprove: (id: number) => void;
  onReject: (id: number) => void;
  onCopyLink: (url: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const copy = async (url: string) => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    onCopyLink(url);
  };

  const statusColor = product.status === 'approved' ? 'bg-success/10 text-success' :
    product.status === 'rejected' ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary';

  return (
    <Card className="bg-card border-border hover:border-primary/30 transition-colors" data-testid={`card-scout-${product.id}`}>
      <CardContent className="p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-foreground leading-tight">{product.productTitle}</h3>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              {product.productCategory && <span className="text-xs text-muted-foreground">{product.productCategory}</span>}
              {product.price && <span className="text-xs font-medium text-primary">{product.price}</span>}
              {product.estimatedCommission && <span className="text-xs text-success">{product.estimatedCommission} commission</span>}
            </div>
          </div>
          <span className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-medium ${statusColor}`}>
            {product.status}
          </span>
        </div>

        <div className="space-y-2">
          <ScoreBar value={product.trendScore} label="Trend Score" color="text-primary" />
          <ScoreBar value={product.audienceFitScore} label="Audience Fit" color="text-secondary" />
          <ScoreBar value={product.competitionScore ? 100 - product.competitionScore : undefined} label="Low Competition" color="text-success" />
        </div>

        {product.reasonForSelection && (
          <div>
            <button onClick={() => setExpanded(!expanded)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
              Why this product {expanded ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
            </button>
            {expanded && <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{product.reasonForSelection}</p>}
          </div>
        )}

        {product.affiliateUrl && (
          <div className="rounded-lg bg-background border border-border p-2.5">
            <p className="text-xs text-muted-foreground mb-1">Affiliate Link</p>
            <p className="text-xs text-foreground truncate">{product.affiliateUrl}</p>
          </div>
        )}

        <div className="flex gap-2 flex-wrap">
          {product.status === 'pending' && (
            <>
              <Button size="sm" onClick={() => onApprove(product.id)} className="gap-1.5 bg-success hover:bg-success/90 text-white" data-testid={`button-approve-scout-${product.id}`}>
                <Check size={13} /> Approve
              </Button>
              <Button size="sm" variant="outline" onClick={() => onReject(product.id)} className="gap-1.5 border-destructive/40 text-destructive hover:bg-destructive/10" data-testid={`button-reject-scout-${product.id}`}>
                <X size={13} /> Reject
              </Button>
            </>
          )}
          {product.affiliateUrl && (
            <Button size="sm" variant="outline" onClick={() => copy(product.affiliateUrl!)} className="gap-1.5" data-testid={`button-copy-scout-${product.id}`}>
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? 'Copied' : 'Copy Link'}
            </Button>
          )}
          {product.productUrl && (
            <Button size="sm" variant="ghost" asChild className="gap-1.5 text-muted-foreground">
              <a href={product.productUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink size={13} /> View
              </a>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function ProductScout() {
  const { programs, settings } = useApp();
  const [results, setResults] = useState<ScoutResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [running, setRunning] = useState(false);
  const [searchType, setSearchType] = useState('keyword');
  const [query, setQuery] = useState('');
  const [platform, setPlatform] = useState('any');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [error, setError] = useState('');

  const program = programs[0];
  const campaignId = program?.campaignId ?? settings.defaultCampaignId ?? '';
  const trackingId = program?.trackingId ?? 'affiliateswarm';

  const loadResults = async () => {
    setLoading(true);
    try {
      const r = await fetch(API('/agents/product-scout/results'));
      if (r.ok) setResults(await r.json());
    } finally { setLoading(false); }
  };

  useEffect(() => { loadResults(); }, []);

  const runScout = async () => {
    if (!query.trim()) { setError('Enter a search query'); return; }
    setError('');
    setRunning(true);
    try {
      const r = await fetch(API('/agents/product-scout/run'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          searchType, query: query.trim(),
          platform: platform === 'any' ? undefined : platform,
          minPrice: minPrice || undefined, maxPrice: maxPrice || undefined,
          audience: settings.defaultAudience,
          campaignId, customId: trackingId,
        }),
      });
      const data = await r.json();
      if (!r.ok) { setError(data.error ?? 'Agent run failed'); }
      else { await loadResults(); }
    } catch (e: any) {
      setError('Network error. Check API server is running.');
    } finally { setRunning(false); }
  };

  const handleApprove = async (id: number) => {
    await fetch(API('/agents/product-scout/approve-product'), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: 'approved' }),
    });
    setResults(r => r.map(p => p.id === id ? { ...p, status: 'approved' } : p));
  };

  const handleReject = async (id: number) => {
    await fetch(API('/agents/product-scout/approve-product'), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: 'rejected' }),
    });
    setResults(r => r.map(p => p.id === id ? { ...p, status: 'rejected' } : p));
  };

  const pending = results.filter(r => r.status === 'pending');
  const approved = results.filter(r => r.status === 'approved');
  const rejected = results.filter(r => r.status === 'rejected');

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Product Scout</h1>
          <p className="text-muted-foreground mt-1">AI-powered affiliate product discovery</p>
        </div>
        <Button onClick={loadResults} variant="outline" size="sm" className="gap-2" disabled={loading}>
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </Button>
      </div>

      {!campaignId && (
        <div className="rounded-lg bg-destructive/10 border border-destructive/30 p-4 text-sm text-destructive">
          No eBay Campaign ID found. Add your affiliate program in the Programs page first.
        </div>
      )}

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-foreground flex items-center gap-2">
            <Search size={16} className="text-primary" /> Run Product Scout Agent
          </CardTitle>
          {program && (
            <p className="text-xs text-muted-foreground">Using: {program.name} · Campaign {campaignId} · Tracking: {trackingId}</p>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Search Type</label>
              <Select value={searchType} onValueChange={setSearchType}>
                <SelectTrigger className="bg-background border-border" data-testid="select-search-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  {SEARCH_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 col-span-2">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                {searchType === 'url' ? 'Product URL' : searchType === 'category' ? 'Category' : 'Search Query'} *
              </label>
              <Input value={query} onChange={e => setQuery(e.target.value)} placeholder={searchType === 'keyword' ? 'e.g. dog supplies' : searchType === 'category' ? 'e.g. Pet Supplies' : 'https://www.ebay.com/...'} className="bg-background border-border" data-testid="input-scout-query" onKeyDown={e => e.key === 'Enter' && runScout()} />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Trending On</label>
              <Select value={platform} onValueChange={setPlatform}>
                <SelectTrigger className="bg-background border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  {PLATFORMS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Min Price</label>
              <Input value={minPrice} onChange={e => setMinPrice(e.target.value)} placeholder="e.g. 10" className="bg-background border-border" data-testid="input-min-price" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Max Price</label>
              <Input value={maxPrice} onChange={e => setMaxPrice(e.target.value)} placeholder="e.g. 100" className="bg-background border-border" data-testid="input-max-price" />
            </div>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button onClick={runScout} disabled={running || !query.trim()} className="gap-2 w-full" data-testid="button-run-scout">
            {running ? <><RefreshCw size={15} className="animate-spin" /> Searching...</> : <><Play size={15} /> Run Product Scout</>}
          </Button>
        </CardContent>
      </Card>

      <div className="flex gap-4 text-sm border-b border-border pb-4">
        <span className="text-primary font-medium">{pending.length} pending review</span>
        <span className="text-success">{approved.length} approved</span>
        <span className="text-muted-foreground">{rejected.length} rejected</span>
      </div>

      {results.length === 0 && !loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Search size={48} className="text-muted-foreground/40 mb-4" />
          <h3 className="text-xl font-semibold text-foreground mb-2">No products scouted yet</h3>
          <p className="text-muted-foreground">Run the Product Scout Agent above to discover affiliate-ready products.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {pending.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Pending Review ({pending.length})</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {pending.map(p => <ProductCard key={p.id} product={p} onApprove={handleApprove} onReject={handleReject} onCopyLink={() => {}} />)}
              </div>
            </div>
          )}
          {approved.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Approved ({approved.length})</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {approved.map(p => <ProductCard key={p.id} product={p} onApprove={handleApprove} onReject={handleReject} onCopyLink={() => {}} />)}
              </div>
            </div>
          )}
          {rejected.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Rejected ({rejected.length})</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {rejected.map(p => <ProductCard key={p.id} product={p} onApprove={handleApprove} onReject={handleReject} onCopyLink={() => {}} />)}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
