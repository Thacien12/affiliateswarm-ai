import { useState } from 'react';
import { useLocation } from 'wouter';
import { ChevronRight, ChevronLeft, Check, Wand2 } from 'lucide-react';
import { useApp, type Campaign, type GeneratedContent } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

const PLATFORMS = ['tiktok', 'instagram', 'youtube', 'pinterest', 'blog', 'substack', 'email'];
const GOALS = ['clicks', 'conversions', 'awareness', 'email signups'];

function uid() { return Date.now().toString() + Math.random().toString(36).slice(2, 9); }

function generateContent(campaign: Campaign, disclosure: string): Omit<GeneratedContent, 'id' | 'createdAt'>[] {
  const items: Omit<GeneratedContent, 'id' | 'createdAt'>[] = [];
  const link = campaign.productUrl || `https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(campaign.productTitle.replace(/\s+/g, '+'))}`;

  const templates: Record<string, (c: Campaign) => string> = {
    tiktok: (c) => `${c.productTitle} — you need to see this! 🙌 I've been recommending this to everyone in my ${c.targetAudience.split(',')[0] ?? 'community'} because ${c.painPoint.slice(0, 80)}... Link in bio!\n\n#${c.productCategory.replace(/\s+/g, '')} #deals #ebay`,
    instagram: (c) => `If you're a ${c.targetAudience.split(',')[0] ?? 'busy person'} and still dealing with ${c.painPoint.slice(0, 60)}...\n\nThis is what finally fixed it for me. I found it on eBay and honestly couldn't be happier with the quality and price.\n\n→ Link in bio\n\n#${c.productCategory.replace(/\s+/g, '')} #honest #review`,
    blog: (c) => `# ${c.productTitle}: Honest Review\n\nIf you've been struggling with ${c.painPoint}, this guide is for you.\n\n## What I Found\nAfter testing multiple options, here's what actually works for ${c.targetAudience.split(',')[0] ?? 'people like you'}.\n\n## Why eBay?\nBetter prices, real buyer reviews, and free returns on most items.\n\n## Bottom Line\nHighly recommended for anyone in the ${c.productCategory} space.\n\n*${disclosure}*`,
    email: (c) => `Subject: The honest truth about ${c.productTitle}\n\nHi [First Name],\n\nI know you're dealing with ${c.painPoint.slice(0, 80)}. Here's what actually helped me.\n\nI spent time researching ${c.productCategory} and found the best value on eBay. I'm sharing my top picks below.\n\n→ [See the full list]\n\nHope this helps,\n[Your Name]\n\n---\n${disclosure}`,
    youtube: (c) => `HONEST ${c.productTitle.toUpperCase()} REVIEW 2024 — Is It Worth It?\n\n[Intro 0:00]\nIf you've been searching for the best ${c.productCategory} and keep running into conflicting reviews, I've done the deep-dive for you.\n\n[Main Review 1:30]\n${c.targetAudience.split(',')[0] ?? 'Customers'} need products that solve ${c.painPoint.slice(0, 60)}...\n\n[Verdict 4:00]\nLink to the best options: [description box]\n\n${disclosure}`,
    pinterest: (c) => `${c.productTitle} | Best ${c.productCategory} on eBay 2024\n\nPerfect for ${c.targetAudience.split(',')[0] ?? 'everyone'} · Affordable · Top-rated · Free returns\n\nSave this pin and shop via link!\n\n${disclosure}`,
    image_prompt: (c) => `Clean product flat-lay photograph: ${c.productCategory} items arranged neatly on a light wooden surface. Natural soft lighting, lifestyle photography aesthetic, high resolution, minimalist composition. No text overlays. Colors: warm neutrals, professional look. Products should look premium and approachable. Perfect for ${c.targetAudience.split(',')[0] ?? 'social media'} content.`,
  };

  for (const platform of campaign.platforms) {
    const generator = templates[platform as keyof typeof templates];
    if (generator) {
      const title = platform === 'image_prompt'
        ? `${campaign.productCategory} product image prompt`
        : platform === 'blog'
        ? `${campaign.productTitle}: Honest Review`
        : `${campaign.productTitle} — ${platform} post`;

      items.push({
        campaignId: campaign.id,
        platform: platform as GeneratedContent['platform'],
        title,
        body: generator(campaign),
        affiliateLink: link,
        disclosure,
        status: 'draft',
      });
    }
  }

  return items;
}

export function CampaignNew() {
  const { programs, settings, addCampaign, addContent } = useApp();
  const [, setLocation] = useLocation();
  const [step, setStep] = useState(0);
  const [generating, setGenerating] = useState(false);

  const [form, setForm] = useState({
    programId: programs[0]?.id ?? '',
    name: '',
    productUrl: '',
    productTitle: '',
    productCategory: '',
    targetAudience: settings.defaultAudience,
    painPoint: '',
    platforms: settings.preferredPlatforms.length ? settings.preferredPlatforms : ['tiktok'],
    numPosts: 6,
    goal: 'clicks',
  });

  const togglePlatform = (p: string) =>
    setForm((s) => ({
      ...s,
      platforms: s.platforms.includes(p) ? s.platforms.filter((x) => x !== p) : [...s.platforms, p],
    }));

  const f = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((s) => ({ ...s, [field]: e.target.value }));

  const canNext = [
    !!form.programId,
    !!form.productTitle.trim(),
    form.platforms.length > 0 && !!form.targetAudience.trim(),
    true,
  ][step];

  const handleFinish = async () => {
    setGenerating(true);
    const selectedProgram = programs.find((p) => p.id === form.programId);
    const campaign: Campaign = {
      id: uid(),
      createdAt: new Date().toISOString(),
      programName: selectedProgram?.name ?? '',
      status: 'active',
      ...form,
    };
    addCampaign(campaign);
    const disclosure = selectedProgram?.disclosure ?? settings.defaultDisclosure;
    const contentItems = generateContent(campaign, disclosure);
    addContent(contentItems.map((item) => ({ ...item, id: uid(), createdAt: new Date().toISOString() })));
    setTimeout(() => {
      setGenerating(false);
      setLocation('/campaigns');
    }, 800);
  };

  const steps = ['Program', 'Product', 'Audience', 'Review'];

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">New Campaign</h1>
        <p className="text-muted-foreground mt-1">Generate AI-powered content for your affiliate campaign</p>
      </div>

      <div className="flex items-center gap-0">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center flex-1 last:flex-none">
            <div className={`flex items-center gap-2 ${i <= step ? 'text-primary' : 'text-muted-foreground'}`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border ${
                i < step ? 'bg-primary border-primary text-primary-foreground' :
                i === step ? 'border-primary text-primary' :
                'border-border text-muted-foreground'
              }`}>
                {i < step ? <Check size={12} /> : i + 1}
              </div>
              <span className="text-xs font-medium hidden sm:block">{s}</span>
            </div>
            {i < steps.length - 1 && <div className={`flex-1 h-px mx-2 ${i < step ? 'bg-primary' : 'bg-border'}`} />}
          </div>
        ))}
      </div>

      <Card className="bg-card border-border">
        <CardContent className="p-6 space-y-5">
          {step === 0 && (
            <>
              <CardTitle className="text-base font-semibold text-foreground mb-4">Select Affiliate Program</CardTitle>
              {programs.length === 0 ? (
                <p className="text-muted-foreground text-sm">No programs configured. Add one in the Programs section first.</p>
              ) : (
                <div className="space-y-3">
                  {programs.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setForm((s) => ({ ...s, programId: p.id }))}
                      className={`w-full text-left p-4 rounded-lg border transition-colors ${form.programId === p.id ? 'border-primary bg-primary/5' : 'border-border bg-background hover:border-primary/30'}`}
                      data-testid={`select-program-${p.id}`}
                    >
                      <div className="font-semibold text-foreground">{p.name}</div>
                      <div className="text-sm text-muted-foreground mt-0.5">{p.network} · {p.commissionRate} commission · {p.cookieDuration} cookie</div>
                    </button>
                  ))}
                </div>
              )}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Campaign Name</label>
                <Input value={form.name} onChange={f('name')} placeholder="e.g. Dog Supplies Q1 2025" className="bg-background border-border" data-testid="input-campaign-name" />
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <CardTitle className="text-base font-semibold text-foreground mb-4">Product Details</CardTitle>
              {[
                { label: 'Product Title *', field: 'productTitle' as const, placeholder: 'e.g. Top-Rated Dog Supplies on eBay' },
                { label: 'Product Category', field: 'productCategory' as const, placeholder: 'e.g. Dog supplies, Electronics' },
                { label: 'Product URL', field: 'productUrl' as const, placeholder: 'https://www.ebay.com/sch/...' },
              ].map(({ label, field, placeholder }) => (
                <div key={field} className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{label}</label>
                  <Input value={String(form[field])} onChange={f(field)} placeholder={placeholder} className="bg-background border-border" data-testid={`input-${field}`} />
                </div>
              ))}
            </>
          )}

          {step === 2 && (
            <>
              <CardTitle className="text-base font-semibold text-foreground mb-4">Audience & Platforms</CardTitle>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Target Audience *</label>
                <Textarea value={form.targetAudience} onChange={f('targetAudience')} placeholder="Who are you writing for?" className="bg-background border-border resize-none" rows={2} data-testid="textarea-audience" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Main Pain Point</label>
                <Textarea value={form.painPoint} onChange={f('painPoint')} placeholder="What problem does this product solve?" className="bg-background border-border resize-none" rows={2} data-testid="textarea-pain-point" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Platforms *</label>
                <div className="flex flex-wrap gap-2">
                  {PLATFORMS.map((p) => (
                    <button
                      key={p}
                      onClick={() => togglePlatform(p)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${form.platforms.includes(p) ? 'bg-primary text-primary-foreground' : 'bg-background border border-border text-muted-foreground hover:text-foreground'}`}
                      data-testid={`toggle-${p}`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Posts per Platform</label>
                  <Input type="number" min={1} max={20} value={form.numPosts} onChange={(e) => setForm((s) => ({ ...s, numPosts: parseInt(e.target.value) || 1 }))} className="bg-background border-border" data-testid="input-num-posts" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Campaign Goal</label>
                  <div className="flex flex-wrap gap-2">
                    {GOALS.map((g) => (
                      <button
                        key={g}
                        onClick={() => setForm((s) => ({ ...s, goal: g }))}
                        className={`px-2 py-1 rounded text-xs font-medium transition-colors ${form.goal === g ? 'bg-primary text-primary-foreground' : 'bg-background border border-border text-muted-foreground hover:text-foreground'}`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <CardTitle className="text-base font-semibold text-foreground mb-4">Review & Generate</CardTitle>
              <div className="space-y-3 text-sm">
                {[
                  { label: 'Program', value: programs.find((p) => p.id === form.programId)?.name ?? '—' },
                  { label: 'Campaign Name', value: form.name || `${form.productTitle} Campaign` },
                  { label: 'Product', value: form.productTitle },
                  { label: 'Category', value: form.productCategory },
                  { label: 'Audience', value: form.targetAudience },
                  { label: 'Platforms', value: form.platforms.join(', ') },
                  { label: 'Goal', value: form.goal },
                ].map(({ label, value }) => (
                  <div key={label} className="flex gap-3">
                    <span className="text-muted-foreground w-28 shrink-0">{label}</span>
                    <span className="text-foreground">{value}</span>
                  </div>
                ))}
              </div>
              <div className="rounded-lg bg-primary/5 border border-primary/20 p-4 mt-4">
                <div className="flex items-center gap-2 text-primary text-sm font-medium">
                  <Wand2 size={15} />
                  Will generate {form.platforms.length} content piece{form.platforms.length !== 1 ? 's' : ''}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  One piece per platform: {form.platforms.join(', ')}
                </p>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button variant="outline" onClick={() => step === 0 ? setLocation('/campaigns') : setStep(step - 1)} className="gap-2">
          <ChevronLeft size={16} /> {step === 0 ? 'Cancel' : 'Back'}
        </Button>
        {step < 3 ? (
          <Button onClick={() => setStep(step + 1)} disabled={!canNext} className="gap-2" data-testid="button-next-step">
            Next <ChevronRight size={16} />
          </Button>
        ) : (
          <Button onClick={handleFinish} disabled={generating} className="gap-2" data-testid="button-create-campaign">
            {generating ? (
              <>Generating...</>
            ) : (
              <><Wand2 size={16} /> Create Campaign</>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
