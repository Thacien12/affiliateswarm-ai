import { useState } from 'react';
import { Link2, Copy, Check, Trash2, Plus, AlertCircle } from 'lucide-react';
import { useApp, type AffiliateLink } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger
} from '@/components/ui/alert-dialog';

export function Links() {
  const { programs, links, settings, addLink, deleteLink } = useApp();
  const [productUrl, setProductUrl] = useState('');
  const [productTitle, setProductTitle] = useState('');
  const [category, setCategory] = useState('');
  const [customTracking, setCustomTracking] = useState('');
  const [generated, setGenerated] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const selectedProgram = programs[0];

  const handleGenerate = () => {
    if (!productUrl.trim() && !productTitle.trim()) {
      setError('Enter a product URL or product title.');
      return;
    }
    setError('');
    const campId = selectedProgram?.campaignId ?? settings.defaultCampaignId ?? '5338940345';
    const trackId = customTracking.trim() || category.trim().toLowerCase().replace(/\s+/g, '_') || 'default';

    let url: string;
    if (productUrl.trim()) {
      url = productUrl.includes('?')
        ? `${productUrl.trim()}&campid=${campId}&customid=${trackId}`
        : `${productUrl.trim()}?campid=${campId}&customid=${trackId}`;
    } else {
      const encoded = encodeURIComponent(productTitle.trim().replace(/\s+/g, '+'));
      url = `https://www.ebay.com/sch/i.html?_nkw=${encoded}&campid=${campId}&customid=${trackId}`;
    }
    setGenerated(url);
  };

  const handleCopy = async (url: string, id: string) => {
    await navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSave = () => {
    if (!generated) return;
    const campId = selectedProgram?.campaignId ?? settings.defaultCampaignId ?? '';
    const trackId = customTracking.trim() || category.trim().toLowerCase().replace(/\s+/g, '_') || 'default';
    addLink({
      id: Date.now().toString(),
      productUrl: productUrl.trim(),
      productTitle: productTitle.trim(),
      category: category.trim(),
      campaignId: campId,
      trackingId: trackId,
      generatedUrl: generated,
      createdAt: new Date().toISOString(),
    });
    setProductUrl('');
    setProductTitle('');
    setCategory('');
    setCustomTracking('');
    setGenerated(null);
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Link Generator</h1>
        <p className="text-muted-foreground mt-1">Build tracked affiliate links for any product</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-foreground flex items-center gap-2">
              <Link2 size={16} className="text-primary" /> Build Affiliate Link
            </CardTitle>
            {selectedProgram && (
              <div className="flex items-center gap-1.5 mt-1">
                <span className="w-2 h-2 rounded-full bg-success" />
                <span className="text-xs text-muted-foreground">{selectedProgram.name}</span>
              </div>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { label: 'Product URL', value: productUrl, set: setProductUrl, placeholder: 'https://www.ebay.com/itm/...', type: 'url' },
              { label: 'Product Title', value: productTitle, set: setProductTitle, placeholder: 'e.g. Orthopedic Dog Bed', type: 'text' },
              { label: 'Category', value: category, set: setCategory, placeholder: 'e.g. dog-supplies', type: 'text' },
              { label: 'Custom Tracking ID', value: customTracking, set: setCustomTracking, placeholder: 'optional — e.g. campaign_v1', type: 'text' },
            ].map((f) => (
              <div key={f.label} className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{f.label}</label>
                <Input
                  type={f.type}
                  value={f.value}
                  onChange={(e) => f.set(e.target.value)}
                  placeholder={f.placeholder}
                  className="bg-background border-border"
                  data-testid={`input-${f.label.toLowerCase().replace(/\s+/g, '-')}`}
                />
              </div>
            ))}

            {error && (
              <div className="flex items-center gap-2 text-destructive text-sm">
                <AlertCircle size={14} /> {error}
              </div>
            )}

            <Button onClick={handleGenerate} className="w-full gap-2" data-testid="button-generate-link">
              <Link2 size={14} /> Generate Link
            </Button>

            {generated && (
              <div className="rounded-lg border border-border bg-background overflow-hidden">
                <div className="px-3 py-2 border-b border-border">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Generated Link</span>
                </div>
                <div className="p-3">
                  <p className="text-sm text-foreground break-all leading-relaxed">{generated}</p>
                </div>
                <div className="px-3 py-2 border-t border-border flex items-center gap-1.5">
                  <AlertCircle size={11} className="text-muted-foreground shrink-0" />
                  <p className="text-xs text-muted-foreground italic">{selectedProgram?.disclosure ?? settings.defaultDisclosure}</p>
                </div>
                <div className="p-3 pt-0 flex gap-2">
                  <Button size="sm" onClick={() => handleCopy(generated, 'gen')} className="gap-1.5" data-testid="button-copy-generated">
                    {copiedId === 'gen' ? <Check size={13} /> : <Copy size={13} />}
                    {copiedId === 'gen' ? 'Copied' : 'Copy Link'}
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleSave} className="gap-1.5" data-testid="button-save-link">
                    <Plus size={13} /> Save
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Saved Links ({links.length})</h2>
          </div>

          {links.length === 0 ? (
            <Card className="bg-card border-border">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <Link2 size={36} className="text-muted-foreground/40 mb-3" />
                <p className="text-muted-foreground text-sm">No saved links yet.<br />Generate and save a link to see it here.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {links.map((link: AffiliateLink) => (
                <Card key={link.id} className="bg-card border-border" data-testid={`card-link-${link.id}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {link.productTitle || link.category || 'Untitled Link'}
                        </p>
                        <p className="text-xs text-muted-foreground truncate mt-0.5">{link.generatedUrl}</p>
                        {link.trackingId && (
                          <span className="text-xs text-primary mt-1 inline-block">ID: {link.trackingId}</span>
                        )}
                      </div>
                      <div className="flex gap-1.5 shrink-0">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-primary hover:bg-primary/10"
                          onClick={() => handleCopy(link.generatedUrl, link.id)}
                          data-testid={`button-copy-link-${link.id}`}
                        >
                          {copiedId === link.id ? <Check size={14} /> : <Copy size={14} />}
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:bg-destructive/10" data-testid={`button-delete-link-${link.id}`}>
                              <Trash2 size={14} />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="bg-card border-border">
                            <AlertDialogHeader>
                              <AlertDialogTitle className="text-foreground">Delete Link</AlertDialogTitle>
                              <AlertDialogDescription className="text-muted-foreground">Remove this saved link?</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => deleteLink(link.id)} className="bg-destructive text-destructive-foreground">Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
