import { useState } from 'react';
import { Plus, Copy, Check, Trash2, CheckCircle, Clock, Send, AlertCircle } from 'lucide-react';
import { useApp, type PublishingItem } from '@/context/AppContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger
} from '@/components/ui/alert-dialog';

const PLATFORMS = ['tiktok', 'instagram', 'youtube', 'pinterest', 'blog', 'substack', 'email'];

const STATUS_CONFIG = {
  pending: { label: 'Pending', color: 'text-muted-foreground', bg: 'bg-muted/30', icon: Clock },
  scheduled: { label: 'Scheduled', color: 'text-warning', bg: 'bg-warning/10', icon: Clock },
  published: { label: 'Published', color: 'text-success', bg: 'bg-success/10', icon: CheckCircle },
};

export function Publishing() {
  const { publishingQueue, content, settings, addPublishingItem, updatePublishingItem, deletePublishingItem } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [form, setForm] = useState({
    platform: 'tiktok', content: '', affiliateLink: '', scheduledDate: new Date().toISOString().split('T')[0],
  });

  const approvedContent = content.filter((c) => c.status === 'approved');

  const handleCopy = async (item: PublishingItem) => {
    const text = [item.content, item.affiliateLink, item.disclosure].filter(Boolean).join('\n\n');
    await navigator.clipboard.writeText(text);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleAdd = () => {
    if (!form.content.trim()) return;
    addPublishingItem({
      id: Date.now().toString(),
      platform: form.platform,
      content: form.content.trim(),
      affiliateLink: form.affiliateLink.trim(),
      disclosure: settings.defaultDisclosure,
      scheduledDate: form.scheduledDate,
      status: 'pending',
      campaignId: '',
    });
    setForm({ platform: 'tiktok', content: '', affiliateLink: '', scheduledDate: new Date().toISOString().split('T')[0] });
    setShowAdd(false);
  };

  const addFromContent = (c: typeof approvedContent[0]) => {
    setForm({
      platform: c.platform === 'image_prompt' ? 'instagram' : c.platform,
      content: c.body,
      affiliateLink: c.affiliateLink,
      scheduledDate: new Date().toISOString().split('T')[0],
    });
    setShowAdd(true);
  };

  const pending = publishingQueue.filter((p) => p.status === 'pending').length;
  const published = publishingQueue.filter((p) => p.status === 'published').length;

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Publishing Queue</h1>
          <p className="text-muted-foreground mt-1">
            {pending} pending · {published} published
          </p>
        </div>
        <Button onClick={() => setShowAdd(true)} className="gap-2" data-testid="button-add-to-queue">
          <Plus size={16} /> Add to Queue
        </Button>
      </div>

      {approvedContent.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            Ready to Queue — {approvedContent.length} approved
          </h2>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {approvedContent.slice(0, 5).map((c) => (
              <button
                key={c.id}
                onClick={() => addFromContent(c)}
                className="shrink-0 w-44 text-left p-3 rounded-lg bg-card border border-border hover:border-primary/40 transition-colors"
                data-testid={`button-queue-content-${c.id}`}
              >
                <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-1">{c.platform.replace('_', ' ')}</p>
                <p className="text-xs text-foreground font-medium line-clamp-2">{c.title}</p>
                <p className="text-xs text-primary mt-2">+ Add to queue</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {publishingQueue.length === 0 ? (
        <Card className="bg-card border-border">
          <CardContent className="flex flex-col items-center justify-center py-24 text-center">
            <Send size={48} className="text-muted-foreground/40 mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">Queue is empty</h3>
            <p className="text-muted-foreground mb-6">Approve content in a campaign to add it here, or add manually.</p>
            <Button onClick={() => setShowAdd(true)} className="gap-2"><Plus size={16} /> Add to Queue</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {publishingQueue.map((item) => {
            const cfg = STATUS_CONFIG[item.status] ?? STATUS_CONFIG.pending;
            const Icon = cfg.icon;
            return (
              <Card key={item.id} className="bg-card border-border" data-testid={`card-queue-${item.id}`}>
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-primary uppercase tracking-wider">{item.platform}</span>
                      <span className="text-xs text-muted-foreground">{item.scheduledDate}</span>
                    </div>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cfg.bg} ${cfg.color}`}>
                      <Icon size={11} /> {cfg.label}
                    </span>
                  </div>

                  <p className="text-sm text-foreground leading-relaxed line-clamp-3">{item.content}</p>

                  {item.affiliateLink && (
                    <p className="text-xs text-secondary truncate">{item.affiliateLink}</p>
                  )}

                  <div className="flex items-center gap-1.5 pt-1 border-t border-border">
                    <AlertCircle size={10} className="text-muted-foreground shrink-0" />
                    <p className="text-xs text-muted-foreground italic">{item.disclosure}</p>
                  </div>

                  <div className="flex gap-2 flex-wrap">
                    <Button size="sm" onClick={() => handleCopy(item)} className="gap-1.5" data-testid={`button-copy-queue-${item.id}`}>
                      {copiedId === item.id ? <Check size={13} /> : <Copy size={13} />}
                      {copiedId === item.id ? 'Copied' : 'Copy All'}
                    </Button>
                    {item.status !== 'published' && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1.5 border-success/40 text-success hover:bg-success/10"
                        onClick={() => updatePublishingItem(item.id, { status: 'published' })}
                        data-testid={`button-publish-${item.id}`}
                      >
                        <CheckCircle size={13} /> Mark Published
                      </Button>
                    )}
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="sm" variant="ghost" className="ml-auto text-destructive hover:bg-destructive/10" data-testid={`button-remove-queue-${item.id}`}>
                          <Trash2 size={13} />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="bg-card border-border">
                        <AlertDialogHeader>
                          <AlertDialogTitle className="text-foreground">Remove from Queue</AlertDialogTitle>
                          <AlertDialogDescription className="text-muted-foreground">Remove this item from the publishing queue?</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deletePublishingItem(item.id)} className="bg-destructive text-destructive-foreground">Remove</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="bg-card border-border max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-foreground">Add to Queue</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Platform</label>
              <div className="flex flex-wrap gap-2">
                {PLATFORMS.map((p) => (
                  <button
                    key={p}
                    onClick={() => setForm((s) => ({ ...s, platform: p }))}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${form.platform === p ? 'bg-primary text-primary-foreground' : 'bg-background border border-border text-muted-foreground hover:text-foreground'}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Content *</label>
              <Textarea value={form.content} onChange={(e) => setForm((s) => ({ ...s, content: e.target.value }))} placeholder="Paste your caption, post, or excerpt..." className="bg-background border-border resize-none" rows={5} data-testid="textarea-queue-content" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Affiliate Link</label>
              <Input type="url" value={form.affiliateLink} onChange={(e) => setForm((s) => ({ ...s, affiliateLink: e.target.value }))} placeholder="https://www.ebay.com/..." className="bg-background border-border" data-testid="input-queue-link" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Scheduled Date</label>
              <Input type="date" value={form.scheduledDate} onChange={(e) => setForm((s) => ({ ...s, scheduledDate: e.target.value }))} className="bg-background border-border" data-testid="input-queue-date" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button onClick={handleAdd} disabled={!form.content.trim()} data-testid="button-confirm-add-queue">Add to Queue</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
