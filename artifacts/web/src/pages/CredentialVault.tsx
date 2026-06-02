import { useState, useEffect } from 'react';
import { Shield, Plus, Trash2, Eye, EyeOff, CheckCircle, AlertCircle, RefreshCw, Lock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const API = (p: string) => `${BASE}/api${p}`;

interface CredStatus {
  id: number;
  platform: string;
  credentialType: string;
  status: string;
  scopes?: string;
  lastUsedAt?: string;
  createdAt: string;
}

const PLATFORM_OPTIONS = ['ebay', 'facebook', 'instagram', 'pinterest', 'tiktok', 'youtube', 'twitter', 'linkedin', 'wordpress', 'openai', 'gemini', 'other'];
const CRED_TYPES = ['campaign_id', 'custom_id', 'api_key', 'client_id', 'client_secret', 'access_token', 'oauth_token', 'tracking_id', 'partner_id', 'other'];

export function CredentialVault() {
  const [creds, setCreds] = useState<CredStatus[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ platform: 'ebay', credentialType: 'campaign_id', credential: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const r = await fetch(API('/credentials/status'));
      if (r.ok) setCreds(await r.json());
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleSave = async () => {
    if (!form.credential.trim()) { setError('Credential value required'); return; }
    setError('');
    setSaving(true);
    try {
      const r = await fetch(API('/credentials/save'), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await r.json();
      if (!r.ok) { setError(data.error ?? 'Save failed'); }
      else { setShowAdd(false); setForm({ platform: 'ebay', credentialType: 'campaign_id', credential: '' }); await load(); }
    } catch { setError('Network error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: number) => {
    await fetch(API(`/credentials/${id}`), { method: 'DELETE' });
    setCreds(c => c.filter(x => x.id !== id));
  };

  const grouped = creds.reduce<Record<string, CredStatus[]>>((acc, c) => {
    if (!acc[c.platform]) acc[c.platform] = [];
    acc[c.platform].push(c);
    return acc;
  }, {});

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <Lock size={28} className="text-primary" /> Credential Vault
          </h1>
          <p className="text-muted-foreground mt-1">Securely manage affiliate and platform credentials — encrypted at rest</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={load} disabled={loading}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </Button>
          <Button onClick={() => setShowAdd(true)} className="gap-2" data-testid="button-add-credential">
            <Plus size={16} /> Add Credential
          </Button>
        </div>
      </div>

      <div className="rounded-lg bg-primary/5 border border-primary/20 p-4 text-sm space-y-1">
        <div className="flex items-center gap-2 text-primary font-medium"><Shield size={14} /> Security Policy</div>
        <ul className="text-muted-foreground space-y-0.5 text-xs ml-4 list-disc">
          <li>All credentials are AES-256 encrypted before storage</li>
          <li>Values are never shown again after saving</li>
          <li>Use official API keys or partner tracking IDs — never your main account password</li>
          <li>Credentials are never sent to AI models directly</li>
          <li>Each entry is tied to your session only</li>
        </ul>
      </div>

      {creds.length === 0 && !loading ? (
        <Card className="bg-card border-border">
          <CardContent className="flex flex-col items-center justify-center py-20 text-center">
            <Lock size={48} className="text-muted-foreground/40 mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">Vault is empty</h3>
            <p className="text-muted-foreground mb-6">Store your affiliate program IDs and API tokens securely.</p>
            <Button onClick={() => setShowAdd(true)} className="gap-2"><Plus size={16} /> Add First Credential</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {Object.entries(grouped).map(([platform, items]) => (
            <Card key={platform} className="bg-card border-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold text-foreground capitalize flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-success" />
                  {platform}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {items.map(cred => (
                  <div key={cred.id} className="flex items-center justify-between p-3 rounded-lg bg-background border border-border" data-testid={`cred-${cred.id}`}>
                    <div className="flex items-center gap-3">
                      <CheckCircle size={14} className="text-success shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-foreground">{cred.credentialType.replace(/_/g, ' ')}</p>
                        <p className="text-xs text-muted-foreground">
                          Saved {new Date(cred.createdAt).toLocaleDateString()}
                          {cred.lastUsedAt && ` · Last used ${new Date(cred.lastUsedAt).toLocaleDateString()}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-muted-foreground bg-background border border-border px-2 py-0.5 rounded">
                        ••••••••
                      </span>
                      <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive hover:bg-destructive/10" onClick={() => handleDelete(cred.id)} data-testid={`button-delete-cred-${cred.id}`}>
                        <Trash2 size={13} />
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="bg-card border-border max-w-md">
          <DialogHeader>
            <DialogTitle className="text-foreground flex items-center gap-2"><Lock size={16} /> Add Credential</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="rounded-lg bg-destructive/5 border border-destructive/20 p-3 text-xs text-muted-foreground">
              <AlertCircle size={12} className="inline mr-1 text-destructive" />
              Use official API keys or partner tracking IDs whenever possible. Do not enter your main account password unless the platform specifically provides app-password support.
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Platform</label>
              <Select value={form.platform} onValueChange={v => setForm(s => ({ ...s, platform: v }))}>
                <SelectTrigger className="bg-background border-border" data-testid="select-cred-platform">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  {PLATFORM_OPTIONS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Credential Type</label>
              <Select value={form.credentialType} onValueChange={v => setForm(s => ({ ...s, credentialType: v }))}>
                <SelectTrigger className="bg-background border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  {CRED_TYPES.map(t => <SelectItem key={t} value={t}>{t.replace(/_/g, ' ')}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Value *</label>
              <Input type="password" value={form.credential} onChange={e => setForm(s => ({ ...s, credential: e.target.value }))} placeholder="Paste your credential here" className="bg-background border-border font-mono" data-testid="input-cred-value" />
              <p className="text-xs text-muted-foreground">This value will be encrypted immediately on save and never shown again.</p>
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving || !form.credential.trim()} className="gap-2" data-testid="button-save-credential">
              <Lock size={14} /> {saving ? 'Encrypting...' : 'Save Securely'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
