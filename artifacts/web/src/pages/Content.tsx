import { useState } from 'react';
import { Copy, Check, Trash2, CheckCircle, FileText, Video, Mail, Image, ChevronDown } from 'lucide-react';
import { useApp, type GeneratedContent } from '@/context/AppContext';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger
} from '@/components/ui/alert-dialog';

const PLATFORM_ICONS: Record<string, typeof FileText> = {
  tiktok: Video, instagram: Image, youtube: Video,
  pinterest: Image, blog: FileText, substack: Mail, email: Mail, image_prompt: Image,
};

const PLATFORM_COLOR: Record<string, string> = {
  tiktok: 'text-pink-400', instagram: 'text-purple-400', youtube: 'text-red-400',
  blog: 'text-blue-400', email: 'text-green-400', pinterest: 'text-red-300',
  substack: 'text-orange-400', image_prompt: 'text-yellow-400',
};

const STATUS_STYLE: Record<string, string> = {
  draft: 'bg-muted/40 text-muted-foreground',
  approved: 'bg-success/15 text-success',
  published: 'bg-secondary/15 text-secondary',
};

const PLATFORMS = ['all', 'tiktok', 'instagram', 'youtube', 'blog', 'email', 'substack', 'pinterest', 'image_prompt'];

function ContentCard({ item }: { item: GeneratedContent }) {
  const { updateContent, deleteContent } = useApp();
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const Icon = PLATFORM_ICONS[item.platform] ?? FileText;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(`${item.body}\n\n${item.affiliateLink}\n\n${item.disclosure}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className="bg-card border-border hover:border-border/80 transition-colors" data-testid={`card-content-${item.id}`}>
      <CardContent className="p-5 space-y-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-card-elevated flex items-center justify-center shrink-0">
            <Icon size={16} className={PLATFORM_COLOR[item.platform] ?? 'text-muted-foreground'} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-foreground text-sm truncate">{item.title}</span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLE[item.status] ?? STATUS_STYLE.draft}`}>
                {item.status}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 capitalize">{item.platform.replace('_', ' ')}</p>
          </div>
        </div>

        <p className={`text-sm text-muted-foreground leading-relaxed ${expanded ? '' : 'line-clamp-3'}`}>{item.body}</p>
        {item.body.length > 160 && (
          <button onClick={() => setExpanded(!expanded)} className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors">
            <ChevronDown size={12} className={`transition-transform ${expanded ? 'rotate-180' : ''}`} />
            {expanded ? 'Show less' : 'Show more'}
          </button>
        )}

        <div className="flex items-center gap-2 pt-1 border-t border-border">
          <span className="text-xs text-muted-foreground italic flex-1 truncate">{item.disclosure}</span>
        </div>

        <div className="flex gap-2">
          <Button size="sm" onClick={handleCopy} className="gap-1.5" data-testid={`button-copy-${item.id}`}>
            {copied ? <Check size={13} /> : <Copy size={13} />}
            {copied ? 'Copied' : 'Copy'}
          </Button>
          {item.status === 'draft' && (
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 border-success/40 text-success hover:bg-success/10"
              onClick={() => updateContent(item.id, { status: 'approved' })}
              data-testid={`button-approve-${item.id}`}
            >
              <CheckCircle size={13} /> Approve
            </Button>
          )}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button size="sm" variant="ghost" className="ml-auto text-destructive hover:bg-destructive/10" data-testid={`button-delete-${item.id}`}>
                <Trash2 size={13} />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-card border-border">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-foreground">Delete Content</AlertDialogTitle>
                <AlertDialogDescription className="text-muted-foreground">This action cannot be undone.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => deleteContent(item.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardContent>
    </Card>
  );
}

export function Content() {
  const { content } = useApp();
  const [filter, setFilter] = useState('all');

  const filtered = filter === 'all' ? content : content.filter((c) => c.platform === filter);
  const counts = PLATFORMS.reduce<Record<string, number>>((acc, p) => {
    acc[p] = p === 'all' ? content.length : content.filter((c) => c.platform === p).length;
    return acc;
  }, {});

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Content Library</h1>
          <p className="text-muted-foreground mt-1">{content.length} piece{content.length !== 1 ? 's' : ''} generated</p>
        </div>
        <div className="flex gap-2 text-sm">
          <span className="text-muted-foreground">{content.filter((c) => c.status === 'approved').length} approved</span>
          <span className="text-muted-foreground">·</span>
          <span className="text-muted-foreground">{content.filter((c) => c.status === 'draft').length} drafts</span>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        {PLATFORMS.filter((p) => counts[p] > 0 || p === 'all').map((p) => (
          <button
            key={p}
            onClick={() => setFilter(p)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              filter === p
                ? 'bg-primary text-primary-foreground'
                : 'bg-card border border-border text-muted-foreground hover:text-foreground'
            }`}
            data-testid={`filter-${p}`}
          >
            {p === 'all' ? 'All' : p.replace('_', ' ')} ({counts[p]})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <FileText size={48} className="text-muted-foreground/40 mb-4" />
          <h3 className="text-xl font-semibold text-foreground mb-2">No content{filter !== 'all' ? ` for ${filter}` : ''}</h3>
          <p className="text-muted-foreground">Create a campaign to generate content pieces.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((item) => <ContentCard key={item.id} item={item} />)}
        </div>
      )}
    </div>
  );
}
