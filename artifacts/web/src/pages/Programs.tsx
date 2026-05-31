import { useState } from 'react';
import { Plus, Pencil, Trash2, CheckCircle, Circle, Network } from 'lucide-react';
import { useApp, type AffiliateProgram } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger
} from '@/components/ui/alert-dialog';

const EMPTY: Omit<AffiliateProgram, 'id' | 'createdAt'> = {
  name: '', network: '', affiliateId: '', campaignId: '', trackingId: '',
  commissionRate: '', cookieDuration: '', disclosure: '', programRules: '', active: true,
};

export function Programs() {
  const { programs, addProgram, updateProgram, deleteProgram } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<AffiliateProgram | null>(null);
  const [form, setForm] = useState<Omit<AffiliateProgram, 'id' | 'createdAt'>>(EMPTY);

  const openAdd = () => { setEditing(null); setForm(EMPTY); setShowForm(true); };
  const openEdit = (p: AffiliateProgram) => {
    setEditing(p);
    setForm({ name: p.name, network: p.network, affiliateId: p.affiliateId, campaignId: p.campaignId, trackingId: p.trackingId, commissionRate: p.commissionRate, cookieDuration: p.cookieDuration, disclosure: p.disclosure, programRules: p.programRules, active: p.active });
    setShowForm(true);
  };

  const handleSave = () => {
    if (!form.name.trim()) return;
    if (editing) {
      updateProgram(editing.id, form);
    } else {
      addProgram({ ...form, id: Date.now().toString(), createdAt: new Date().toISOString() });
    }
    setShowForm(false);
  };

  const f = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((s) => ({ ...s, [field]: e.target.value }));

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Affiliate Programs</h1>
          <p className="text-muted-foreground mt-1">{programs.length} program{programs.length !== 1 ? 's' : ''} configured</p>
        </div>
        <Button onClick={openAdd} className="gap-2" data-testid="button-add-program">
          <Plus size={16} /> Add Program
        </Button>
      </div>

      {programs.length === 0 ? (
        <Card className="bg-card border-border">
          <CardContent className="flex flex-col items-center justify-center py-24 text-center">
            <Network size={48} className="text-muted-foreground/40 mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">No programs yet</h3>
            <p className="text-muted-foreground mb-6">Add your first affiliate program to start building campaigns.</p>
            <Button onClick={openAdd} className="gap-2"><Plus size={16} /> Add Program</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {programs.map((program) => (
            <Card key={program.id} className="bg-card border-border" data-testid={`card-program-${program.id}`}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div>
                      <CardTitle className="text-lg font-semibold text-foreground">{program.name}</CardTitle>
                      <p className="text-sm text-muted-foreground mt-0.5">{program.network}</p>
                    </div>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${program.active ? 'bg-success/10 text-success' : 'bg-muted/30 text-muted-foreground'}`}>
                      {program.active ? <CheckCircle size={11} /> : <Circle size={11} />}
                      {program.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => openEdit(program)} data-testid={`button-edit-program-${program.id}`}>
                      <Pencil size={14} />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:bg-destructive/10" data-testid={`button-delete-program-${program.id}`}>
                          <Trash2 size={14} />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="bg-card border-border">
                        <AlertDialogHeader>
                          <AlertDialogTitle className="text-foreground">Delete Program</AlertDialogTitle>
                          <AlertDialogDescription className="text-muted-foreground">This will permanently remove {program.name}.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deleteProgram(program.id)} className="bg-destructive text-destructive-foreground">Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  {[
                    { label: 'Commission', value: program.commissionRate },
                    { label: 'Cookie', value: program.cookieDuration },
                    { label: 'Campaign ID', value: program.campaignId },
                    { label: 'Tracking ID', value: program.trackingId },
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <p className="font-medium text-foreground">{value || '—'}</p>
                    </div>
                  ))}
                </div>
                {program.disclosure && (
                  <p className="text-xs text-muted-foreground italic mt-3 pt-3 border-t border-border">{program.disclosure}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="bg-card border-border max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-foreground">{editing ? 'Edit Program' : 'Add Affiliate Program'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {[
              { label: 'Program Name *', field: 'name' as const, placeholder: 'e.g. eBay Partner Network' },
              { label: 'Network', field: 'network' as const, placeholder: 'e.g. eBay, Amazon, ShareASale' },
              { label: 'Affiliate ID', field: 'affiliateId' as const, placeholder: 'Your affiliate account ID' },
              { label: 'Campaign ID', field: 'campaignId' as const, placeholder: 'e.g. 5338940345' },
              { label: 'Tracking ID', field: 'trackingId' as const, placeholder: 'e.g. dog_supplies_v1' },
              { label: 'Commission Rate', field: 'commissionRate' as const, placeholder: 'e.g. 1-4%' },
              { label: 'Cookie Duration', field: 'cookieDuration' as const, placeholder: 'e.g. 24 hours' },
            ].map(({ label, field, placeholder }) => (
              <div key={field} className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{label}</label>
                <Input value={String(form[field])} onChange={f(field)} placeholder={placeholder} className="bg-background border-border" data-testid={`input-${field}`} />
              </div>
            ))}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Disclosure Text</label>
              <Textarea value={form.disclosure} onChange={f('disclosure')} placeholder="FTC disclosure statement..." className="bg-background border-border resize-none" rows={2} />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Program Rules</label>
              <Textarea value={form.programRules} onChange={f('programRules')} placeholder="No incentivized traffic. Disclose relationship clearly..." className="bg-background border-border resize-none" rows={2} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={!form.name.trim()} data-testid="button-save-program">
              {editing ? 'Save Changes' : 'Add Program'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
