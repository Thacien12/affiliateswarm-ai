import { apiFetch } from '@/lib/authToken';
import { useState, useEffect } from 'react';
import { Check, X, RefreshCw, Send, Clock, AlertCircle, CheckCircle, FileText, Search, Copy, Wand2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const API = (p: string) => `/api${p}`;

interface ApprovalPost {
  id: number;
  platform: string;
  caption?: string;
  affiliateUrl?: string;
  disclosure?: string;
  hashtags?: string;
  approvalStatus: string;
  approvedAt?: string;
  scheduledFor?: string;
  publishedAt?: string;
  errorMessage?: string;
  createdAt: string;
}

interface ScoutProduct {
  id: number;
  productTitle: string;
  productCategory?: string;
  price?: string;
  affiliateUrl?: string;
  trendScore?: number;
  status: string;
  createdAt: string;
}

const STATUS_STYLE: Record<string, string> = {
  draft: 'text-muted-foreground bg-muted/30',
  needs_review: 'text-primary bg-primary/10',
  approved: 'text-success bg-success/10',
  scheduled: 'text-secondary bg-secondary/10',
  published: 'text-success bg-success/10',
  manual_export: 'text-primary bg-primary/10',
  rejected: 'text-destructive bg-destructive/10',
  failed: 'text-destructive bg-destructive/10',
};

const PLATFORMS = ['tiktok', 'instagram', 'youtube', 'pinterest', 'facebook', 'twitter', 'linkedin', 'blog', 'substack', 'email'];

function PostCard({ post, onApprove, onReject, onPublish }: {
  post: ApprovalPost;
  onApprove: (id: number) => void;
  onReject: (id: number) => void;
  onPublish: (id: number) => void;
}) {
  const [copied, setCopied] = useState(false);

  const copyAll = async () => {
    const text = [post.caption, post.affiliateUrl, post.hashtags, post.disclosure].filter(Boolean).join('\n\n');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className="bg-card border-border" data-testid={`card-approval-${post.id}`}>
      <CardContent className="p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-primary uppercase tracking-wider">{post.platform}</span>
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLE[post.approvalStatus] ?? STATUS_STYLE.draft}`}>
            {post.approvalStatus.replace('_', ' ')}
          </span>
        </div>

        {post.caption && <p className="text-sm text-foreground leading-relaxed line-clamp-4">{post.caption}</p>}
        {post.hashtags && <p className="text-xs text-secondary">{post.hashtags}</p>}
        {post.affiliateUrl && <p className="text-xs text-muted-foreground truncate">{post.affiliateUrl}</p>}
        {post.disclosure && (
          <p className="text-xs text-muted-foreground italic border-t border-border pt-2">{post.disclosure}</p>
        )}
        {post.errorMessage && (
          <div className="flex items-center gap-1 text-destructive text-xs"><AlertCircle size={11} /> {post.errorMessage}</div>
        )}

        <div className="flex gap-2 flex-wrap pt-1 border-t border-border">
          {(post.approvalStatus === 'draft' || post.approvalStatus === 'needs_review') && (
            <>
              <Button size="sm" onClick={() => onApprove(post.id)} className="gap-1.5 bg-success hover:bg-success/90 text-white" data-testid={`button-approve-post-${post.id}`}>
                <Check size={13} /> Approve
              </Button>
              <Button size="sm" variant="outline" onClick={() => onReject(post.id)} className="gap-1.5 border-destructive/40 text-destructive hover:bg-destructive/10" data-testid={`button-reject-post-${post.id}`}>
                <X size={13} /> Reject
              </Button>
            </>
          )}
          {post.approvalStatus === 'approved' && (
            <Button size="sm" onClick={() => onPublish(post.id)} className="gap-1.5" data-testid={`button-publish-post-${post.id}`}>
              <Send size={13} /> Publish / Export
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={copyAll} className="gap-1.5 text-muted-foreground ml-auto">
            {copied ? <Check size={13} /> : <Copy size={13} />}
            {copied ? 'Copied' : 'Copy All'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function ApprovalCenter() {
  const [posts, setPosts] = useState<ApprovalPost[]>([]);
  const [products, setProducts] = useState<ScoutProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [showGenerate, setShowGenerate] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [publishMsg, setPublishMsg] = useState<string | null>(null);
  const [genForm, setGenForm] = useState({ platform: 'tiktok', productTitle: '', affiliateUrl: '', caption: '', disclosure: '' });
  const [genMode, setGenMode] = useState<'ai' | 'manual'>('ai');

  const load = async () => {
    setLoading(true);
    try {
      const r = await apiFetch(API('/approvals/pending'));
      if (r.ok) {
        const data = await r.json();
        setPosts(data.posts ?? []);
        setProducts(data.products ?? []);
      }
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const approve = async (id: number) => {
    const r = await apiFetch(API('/approvals/approve'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'post', id }) });
    if (r.ok) setPosts(p => p.map(x => x.id === id ? { ...x, approvalStatus: 'approved' } : x));
    else {
      const data = await r.json();
      alert(data.error ?? 'Cannot approve: ' + (data.error));
    }
  };

  const reject = async (id: number) => {
    await apiFetch(API('/approvals/reject'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'post', id }) });
    setPosts(p => p.map(x => x.id === id ? { ...x, approvalStatus: 'rejected' } : x));
  };

  const publish = async (id: number) => {
    const r = await apiFetch(API('/social/publish'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ approvalId: id }) });
    const data = await r.json();
    setPublishMsg(data.message ?? 'Done');
    await load();
    setTimeout(() => setPublishMsg(null), 4000);
  };

  const approveProduct = async (id: number) => {
    await apiFetch(API('/approvals/approve'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'product', id }) });
    setProducts(p => p.map(x => x.id === id ? { ...x, status: 'approved' } : x));
  };

  const rejectProduct = async (id: number) => {
    await apiFetch(API('/approvals/reject'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'product', id }) });
    setProducts(p => p.map(x => x.id === id ? { ...x, status: 'rejected' } : x));
  };

  const generate = async () => {
    setGenerating(true);
    try {
      if (genMode === 'ai') {
        const r = await apiFetch(API('/approvals/generate-content'), {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ platform: genForm.platform, productTitle: genForm.productTitle, affiliateUrl: genForm.affiliateUrl }),
        });
        if (r.ok) { setShowGenerate(false); await load(); }
      } else {
        const r = await apiFetch(API('/approvals/create-post'), {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ platform: genForm.platform, caption: genForm.caption, affiliateUrl: genForm.affiliateUrl, disclosure: genForm.disclosure }),
        });
        if (r.ok) { setShowGenerate(false); await load(); }
      }
    } finally { setGenerating(false); }
  };

  const needsReview = posts.filter(p => p.approvalStatus === 'needs_review' || p.approvalStatus === 'draft');
  const approved = posts.filter(p => p.approvalStatus === 'approved');
  const scheduled = posts.filter(p => p.approvalStatus === 'scheduled');
  const done = posts.filter(p => p.approvalStatus === 'published' || p.approvalStatus === 'manual_export');
  const failed = posts.filter(p => p.approvalStatus === 'rejected' || p.approvalStatus === 'failed');
  const pendingProducts = products.filter(p => p.status === 'pending');

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Approval Center</h1>
          <p className="text-muted-foreground mt-1">{needsReview.length} items need review</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={load} disabled={loading}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </Button>
          <Button onClick={() => setShowGenerate(true)} className="gap-2" data-testid="button-create-post">
            <FileText size={15} /> New Post
          </Button>
        </div>
      </div>

      {publishMsg && (
        <div className="rounded-lg bg-success/10 border border-success/30 p-3 text-sm text-success flex items-center gap-2">
          <CheckCircle size={14} /> {publishMsg}
        </div>
      )}

      <Tabs defaultValue="posts">
        <TabsList className="bg-card border border-border">
          <TabsTrigger value="posts" data-testid="tab-posts">Posts ({posts.length})</TabsTrigger>
          <TabsTrigger value="products" data-testid="tab-products">Products ({pendingProducts.length} pending)</TabsTrigger>
        </TabsList>

        <TabsContent value="posts" className="space-y-6 mt-4">
          {posts.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <CheckCircle size={48} className="text-muted-foreground/40 mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">All clear</h3>
              <p className="text-muted-foreground">No posts waiting for review. Generate content from campaigns or the Product Scout.</p>
            </div>
          )}

          {needsReview.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Needs Review ({needsReview.length})</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {needsReview.map(p => <PostCard key={p.id} post={p} onApprove={approve} onReject={reject} onPublish={publish} />)}
              </div>
            </div>
          )}
          {approved.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Approved — Ready to Publish ({approved.length})</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {approved.map(p => <PostCard key={p.id} post={p} onApprove={approve} onReject={reject} onPublish={publish} />)}
              </div>
            </div>
          )}
          {scheduled.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Scheduled ({scheduled.length})</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {scheduled.map(p => <PostCard key={p.id} post={p} onApprove={approve} onReject={reject} onPublish={publish} />)}
              </div>
            </div>
          )}
          {done.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Published / Exported ({done.length})</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {done.map(p => <PostCard key={p.id} post={p} onApprove={approve} onReject={reject} onPublish={publish} />)}
              </div>
            </div>
          )}
          {failed.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Rejected / Failed ({failed.length})</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {failed.map(p => <PostCard key={p.id} post={p} onApprove={approve} onReject={reject} onPublish={publish} />)}
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="products" className="mt-4">
          {pendingProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <Search size={48} className="text-muted-foreground/40 mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">No products pending</h3>
              <p className="text-muted-foreground">Run the Product Scout Agent to discover products to review.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {pendingProducts.map(product => (
                <Card key={product.id} className="bg-card border-border" data-testid={`card-product-approval-${product.id}`}>
                  <CardContent className="p-5 space-y-3">
                    <h3 className="font-semibold text-foreground">{product.productTitle}</h3>
                    <div className="flex gap-3 text-xs text-muted-foreground">
                      {product.productCategory && <span>{product.productCategory}</span>}
                      {product.price && <span className="text-primary">{product.price}</span>}
                      {product.trendScore && <span className="text-success">Trend: {product.trendScore}/100</span>}
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => approveProduct(product.id)} className="gap-1.5 bg-success hover:bg-success/90 text-white flex-1">
                        <Check size={13} /> Approve
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => rejectProduct(product.id)} className="gap-1.5 border-destructive/40 text-destructive hover:bg-destructive/10">
                        <X size={13} /> Reject
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={showGenerate} onOpenChange={setShowGenerate}>
        <DialogContent className="bg-card border-border max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-foreground">Create Post for Approval</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex gap-2">
              <Button size="sm" onClick={() => setGenMode('ai')} className={genMode === 'ai' ? '' : 'opacity-50'} variant={genMode === 'ai' ? 'default' : 'outline'}>
                <Wand2 size={13} className="mr-1.5" /> AI Generate
              </Button>
              <Button size="sm" onClick={() => setGenMode('manual')} className={genMode === 'manual' ? '' : 'opacity-50'} variant={genMode === 'manual' ? 'default' : 'outline'}>
                <FileText size={13} className="mr-1.5" /> Manual Entry
              </Button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Platform</label>
              <div className="flex flex-wrap gap-2">
                {PLATFORMS.map(p => (
                  <button key={p} onClick={() => setGenForm(s => ({ ...s, platform: p }))}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${genForm.platform === p ? 'bg-primary text-primary-foreground' : 'bg-background border border-border text-muted-foreground hover:text-foreground'}`}>
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {genMode === 'ai' ? (
              <>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Product Title *</label>
                  <Input value={genForm.productTitle} onChange={e => setGenForm(s => ({ ...s, productTitle: e.target.value }))} placeholder="e.g. Orthopedic Dog Bed" className="bg-background border-border" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Affiliate URL</label>
                  <Input value={genForm.affiliateUrl} onChange={e => setGenForm(s => ({ ...s, affiliateUrl: e.target.value }))} placeholder="https://www.ebay.com/..." className="bg-background border-border" />
                </div>
              </>
            ) : (
              <>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Caption *</label>
                  <Textarea value={genForm.caption} onChange={e => setGenForm(s => ({ ...s, caption: e.target.value }))} placeholder="Paste your caption..." className="bg-background border-border resize-none" rows={4} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Affiliate URL</label>
                  <Input value={genForm.affiliateUrl} onChange={e => setGenForm(s => ({ ...s, affiliateUrl: e.target.value }))} placeholder="https://..." className="bg-background border-border" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Disclosure</label>
                  <Input value={genForm.disclosure} onChange={e => setGenForm(s => ({ ...s, disclosure: e.target.value }))} placeholder="As an affiliate, I may earn..." className="bg-background border-border" />
                </div>
              </>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowGenerate(false)}>Cancel</Button>
            <Button onClick={generate} disabled={generating} className="gap-2">
              {generating ? <RefreshCw size={14} className="animate-spin" /> : genMode === 'ai' ? <Wand2 size={14} /> : <FileText size={14} />}
              {generating ? 'Working...' : genMode === 'ai' ? 'Generate with AI' : 'Create Post'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
