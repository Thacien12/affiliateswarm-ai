import { useState, useEffect } from 'react';
import { Save, CheckCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';

const PLATFORMS = ['tiktok', 'instagram', 'youtube', 'pinterest', 'blog', 'substack', 'email'];

export function Settings() {
  const { settings, updateSettings } = useApp();
  const [form, setForm] = useState(settings);
  const [saved, setSaved] = useState(false);

  useEffect(() => { setForm(settings); }, [settings]);

  const handleSave = () => {
    updateSettings(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const togglePlatform = (p: string) => {
    setForm((s) => ({
      ...s,
      preferredPlatforms: s.preferredPlatforms.includes(p)
        ? s.preferredPlatforms.filter((x) => x !== p)
        : [...s.preferredPlatforms, p],
    }));
  };

  const hasChanges = JSON.stringify(form) !== JSON.stringify(settings);

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground mt-1">Global defaults for your affiliate campaigns</p>
        </div>
        <Button
          onClick={handleSave}
          disabled={!hasChanges && !saved}
          className="gap-2"
          data-testid="button-save-settings"
        >
          {saved ? <CheckCircle size={16} /> : <Save size={16} />}
          {saved ? 'Saved' : 'Save Changes'}
        </Button>
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-foreground">Content Defaults</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Default FTC Disclosure</label>
            <Textarea
              value={form.defaultDisclosure}
              onChange={(e) => setForm((s) => ({ ...s, defaultDisclosure: e.target.value }))}
              className="bg-background border-border resize-none"
              rows={2}
              data-testid="textarea-disclosure"
            />
            <p className="text-xs text-muted-foreground">Added automatically to all generated content.</p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Default Campaign ID</label>
            <Input
              value={form.defaultCampaignId}
              onChange={(e) => setForm((s) => ({ ...s, defaultCampaignId: e.target.value }))}
              placeholder="e.g. 5338940345"
              className="bg-background border-border"
              data-testid="input-campaign-id"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Target Audience</label>
            <Textarea
              value={form.defaultAudience}
              onChange={(e) => setForm((s) => ({ ...s, defaultAudience: e.target.value }))}
              className="bg-background border-border resize-none"
              rows={2}
              placeholder="Describe your primary audience..."
              data-testid="textarea-audience"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Brand Tone</label>
            <Input
              value={form.brandTone}
              onChange={(e) => setForm((s) => ({ ...s, brandTone: e.target.value }))}
              placeholder="e.g. Friendly, honest, practical"
              className="bg-background border-border"
              data-testid="input-brand-tone"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-foreground">Preferred Platforms</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {PLATFORMS.map((p) => (
              <button
                key={p}
                onClick={() => togglePlatform(p)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  form.preferredPlatforms.includes(p)
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-background border border-border text-muted-foreground hover:text-foreground'
                }`}
                data-testid={`toggle-platform-${p}`}
              >
                {p}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-3">Selected platforms are pre-checked when creating new campaigns.</p>
        </CardContent>
      </Card>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-foreground">Workflow</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">Require Approval</p>
              <p className="text-xs text-muted-foreground mt-0.5">Content stays in draft status until manually approved.</p>
            </div>
            <Switch
              checked={form.requireApproval}
              onCheckedChange={(v) => setForm((s) => ({ ...s, requireApproval: v }))}
              data-testid="switch-require-approval"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-foreground">AI Integration Keys</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-xs text-muted-foreground">Optional. Leave blank to use template-based content generation.</p>
          {[
            { label: 'OpenAI API Key', field: 'openaiKeyPlaceholder' as const, placeholder: 'sk-...' },
            { label: 'Gemini API Key', field: 'geminiKeyPlaceholder' as const, placeholder: 'AIza...' },
          ].map(({ label, field, placeholder }) => (
            <div key={field} className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{label}</label>
              <Input
                type="password"
                value={form[field]}
                onChange={(e) => setForm((s) => ({ ...s, [field]: e.target.value }))}
                placeholder={placeholder}
                className="bg-background border-border font-mono"
                data-testid={`input-${field}`}
              />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
