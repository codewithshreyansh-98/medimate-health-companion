import { useState, type FormEvent, type ReactNode } from 'react';
import { Plus, Pencil, Trash2, FileText, Search } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { PageHeader, Panel, SafetyNote } from './ui';
import { useHealth, useHealthActions } from '@/hooks/use-health';
import { useAuth } from '@/lib/auth-context';
import { localDate, saveSchema, validateDocument, type HealthTable } from '@/lib/health-schemas';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';
import { zonedDate, nextOccurrence } from '@/lib/reminder-schedule';

type Field = { key: string; label: string; type?: string; required?: boolean; options?: string[] };
const fields: Record<HealthTable, Field[]> = {
  medications: [{ key:'medicine_name',label:'Medicine name',required:true },{ key:'generic_name',label:'Generic name' },{ key:'strength',label:'Strength (as printed)' },{ key:'dosage',label:'Dosage (as prescribed)' },{ key:'frequency',label:'Frequency (as prescribed)' },{ key:'instructions',label:'Instructions',type:'textarea' },{ key:'start_date',label:'Start date',type:'date' },{ key:'end_date',label:'End date',type:'date' },{ key:'expiry_date',label:'Expiry date',type:'date' },{ key:'stock',label:'Stock remaining',type:'number' }],
  medicine_reminders: [{ key:'medication_id',label:'Medicine',type:'medicine',required:true },{ key:'reminder_time',label:'Reminder time',type:'time',required:true },{ key:'dose',label:'Dose (as prescribed)' },{ key:'start_date',label:'Start date',type:'date' },{ key:'end_date',label:'End date',type:'date' },{ key:'timezone',label:'Time zone',required:true }],
  prescriptions: [{ key:'title',label:'Title',required:true },{ key:'extracted_text',label:'Prescription text (copied from original)',type:'textarea' },{ key:'status',label:'Verification status',options:['unverified','verified'] }],
  health_records: [{ key:'title',label:'Title',required:true },{ key:'record_type',label:'Record type',options:['Reading','Report','Document','Other'] },{ key:'description',label:'Reading / description',type:'textarea' },{ key:'record_date',label:'Record date',type:'date',required:true }],
  appointments: [{ key:'title',label:'Title',required:true },{ key:'doctor_name',label:'Doctor name' },{ key:'appointment_date',label:'Appointment date',type:'datetime-local',required:true },{ key:'notes',label:'Notes',type:'textarea' },{ key:'status',label:'Status',options:['scheduled','completed','cancelled'] }],
};
const titles: Record<HealthTable,string> = { medications:'My Medicines', medicine_reminders:'Reminders', prescriptions:'Prescription history', health_records:'Health Records', appointments:'Appointments' };
type Row = Tables<'medications'> | Tables<'medicine_reminders'> | Tables<'prescriptions'> | Tables<'health_records'> | Tables<'appointments'>;
const str = (row: Row, key: string) => { const value = (row as unknown as Record<string,unknown>)[key]; return value === null || value === undefined ? '' : String(value); };

export function HealthState({ children }: { children: ReactNode }) {
  const health = useHealth();
  if (health.isPending) return <p role="status" className="py-12 text-center text-muted-foreground">Loading your records…</p>;
  if (health.error) return <div role="alert" className="space-y-3 py-6"><p className="text-destructive">{health.error.message}</p><Button variant="outline" onClick={() => void health.refetch()}>Try again</Button></div>;
  return children;
}

export async function uploadDocument(file: File, userId: string) {
  validateDocument(file);
  const path = `${userId}/${crypto.randomUUID()}.${file.name.split('.').pop()?.toLowerCase() ?? 'file'}`;
  const { error } = await supabase.storage.from('health-documents').upload(path,file,{ upsert:false });
  if (error) throw error;
  return path;
}
export async function viewDocument(path: string) {
  // Open synchronously to avoid popup blockers while fetching the private signed URL.
  const tab = window.open('about:blank','_blank');
  if (tab) tab.opener = null;
  const { data, error } = await supabase.storage.from('health-documents').createSignedUrl(path,60);
  if (error || !data) { tab?.close(); throw error ?? new Error('Unable to open document'); }
  if (tab) tab.location.href = data.signedUrl;
  else window.location.assign(data.signedUrl);
}

export function HealthManager({ table, compact = false }: { table: HealthTable; compact?: boolean }) {
  const health = useHealth();
  const actions = useHealthActions();
  const { user } = useAuth();
  const [open,setOpen] = useState(false), [editing,setEditing] = useState<Row | null>(null);
  const [values,setValues] = useState<Record<string,string>>({});
  const [days,setDays] = useState<number[]>([0,1,2,3,4,5,6]), [active,setActive] = useState(true);
  const [verified,setVerified] = useState(false);
  const [file,setFile] = useState<File | null>(null), [busy,setBusy] = useState(false), [error,setError] = useState('');
  const [deleting,setDeleting] = useState<Row | null>(null), [q,setQ] = useState(''), [filter,setFilter] = useState('all');
  const [page,setPage] = useState(0);
  const data = health.data;
  const rows: Row[] = !data ? [] : table === 'medications' ? data.medications : table === 'medicine_reminders' ? data.reminders : table === 'prescriptions' ? data.prescriptions : table === 'health_records' ? data.records : data.appointments;
  const total = !data ? 0 : table === 'medications' ? data.counts.medications : table === 'medicine_reminders' ? data.counts.reminders : table === 'prescriptions' ? data.counts.prescriptions : table === 'health_records' ? data.counts.records : data.counts.appointments;
  const name = (r: Row) => table === 'medications' ? str(r,'medicine_name') : table === 'medicine_reminders' ? data?.medications.find(m => m.id === str(r,'medication_id'))?.medicine_name ?? 'Medicine reminder' : str(r,'title');
  const filtered = rows.filter(r => name(r).toLowerCase().includes(q.toLowerCase()) && (filter === 'all' || (table === 'health_records' ? str(r,'record_type') === filter : filter === 'current' ? !str(r,'end_date') || str(r,'end_date') >= localDate() : !!str(r,'end_date') && str(r,'end_date') < localDate())));
  function start(row: Row | null) {
    const next: Record<string,string> = {};
    for (const f of fields[table]) {
      next[f.key] = row ? str(row,f.key) : f.options?.[0] ?? (f.type === 'date' && f.required ? localDate() : '');
      if (!row && f.key === 'timezone') next[f.key] = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const value = next[f.key];
      if (row && f.type === 'datetime-local' && value) { const d = new Date(value); next[f.key] = `${localDate(d)}T${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`; }
    }
    setValues(next); setEditing(row); setFile(null); setError(''); setVerified(false);
    setDays(row && 'reminder_days' in row ? row.reminder_days : [0,1,2,3,4,5,6]); setActive(row && 'is_active' in row ? row.is_active : true); setOpen(true);
  }
  async function save(e: FormEvent) {
    e.preventDefault(); if (!user || busy) return;
    setBusy(true); setError(''); let uploaded: string | null = null;
    try {
      const v: Record<string,unknown> = {};
      for (const f of fields[table]) v[f.key] = values[f.key]?.trim() || null;
      if (table === 'medications') v['stock'] = values['stock'] ? Number(values['stock']) : null;
      if (table === 'appointments') v['appointment_date'] = new Date(values['appointment_date'] ?? '').toISOString();
      if (table === 'medicine_reminders') { v['reminder_days'] = days; v['is_active'] = active; }
      if (table === 'prescriptions' || table === 'health_records') v['file_path'] = editing ? str(editing,'file_path') || null : null;
      if (table === 'prescriptions' && v['status'] === 'verified' && !verified) throw new Error('Please confirm you checked the original prescription.');
      // Validate before uploading so invalid fields cannot leave orphaned files.
      saveSchema.parse({ table, ...(editing ? { id:editing.id } : {}), values:v });
      if (file) { uploaded = await uploadDocument(file,user.id); v['file_path'] = uploaded; }
      await actions.save.mutateAsync(saveSchema.parse({ table, ...(editing ? { id:editing.id } : {}), values:v }));
      setOpen(false); toast.success(editing ? 'Changes saved' : 'Record added');
    } catch (err) {
      if (uploaded) await supabase.storage.from('health-documents').remove([uploaded]);
      setError(err instanceof Error ? err.message : 'Unable to save record');
    } finally { setBusy(false); }
  }
  async function remove() {
    if (!deleting) return;
    try { await actions.remove.mutateAsync({ table,id:deleting.id }); setDeleting(null); toast.success('Record deleted'); } catch { /* mutation shows the error */ }
  }
  const add = <Button onClick={() => start(null)}><Plus />{table === 'medicine_reminders' ? 'New reminder' : table === 'medications' ? 'Add medicine' : table === 'appointments' ? 'New appointment' : 'Add record'}</Button>;
  return <div className="space-y-5">
    {compact ? <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-semibold">{titles[table]}</h2>{add}</div> : <PageHeader title={titles[table]} description={table === 'medications' ? 'Your medicine cabinet, exactly as prescribed.' : 'Your private records, organised.'} actions={add} />}
    {table === 'medicine_reminders' && <SafetyNote>Notifications require permission and an active MediMate tab. Background and email delivery are not configured.</SafetyNote>}
    <HealthState>
      <div className="relative max-w-xs"><Search className="absolute left-3 top-3 size-4 text-muted-foreground" /><Input aria-label={`Search ${titles[table]}`} className="pl-9" placeholder="Search records" value={q} onChange={e => { setQ(e.target.value); setPage(0); }} /></div>
      {(table === 'health_records' || table === 'medications') && <select aria-label="Filter records" className="h-10 rounded-md border border-input bg-background px-3 text-sm" value={filter} onChange={e => { setFilter(e.target.value); setPage(0); }}><option value="all">All records</option>{(table === 'health_records' ? ['Reading','Report','Document','Other'] : ['current','history']).map(v => <option key={v} value={v}>{v}</option>)}</select>}
      {total > rows.length && <p className="text-sm text-warning">Showing the latest {rows.length} of {total} records.</p>}
      {!filtered.length ? <div className="border-y border-border py-12 text-center text-sm text-muted-foreground">{q ? 'No matching records.' : `No ${titles[table].toLowerCase()} yet.`}</div> : <div className={table === 'medications' ? 'grid gap-4 sm:grid-cols-2 xl:grid-cols-3' : 'space-y-3'}>
        {filtered.slice(page*20,(page+1)*20).map(row => <Panel key={row.id}>
          <div className="flex items-start justify-between gap-3"><h3 className="min-w-0 break-words font-semibold">{name(row)}</h3><div className="flex shrink-0 gap-1"><Button variant="ghost" size="icon" aria-label={`Edit ${name(row)}`} onClick={() => start(row)}><Pencil /></Button><Button variant="ghost" size="icon" aria-label={`Delete ${name(row)}`} onClick={() => setDeleting(row)}><Trash2 /></Button></div></div>
          <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">{fields[table].filter(f => f.key !== 'title' && f.key !== 'medicine_name' && f.key !== 'medication_id').map(f => <div key={f.key}><dt className="text-xs text-muted-foreground">{f.label}</dt><dd className="break-words whitespace-pre-wrap">{str(row,f.key) || 'Not recorded'}</dd></div>)}</dl>
          {'file_path' in row && row.file_path && <Button className="mt-3" variant="outline" onClick={() => void viewDocument(row.file_path ?? '').catch(e => toast.error(e.message))}><FileText />View document</Button>}
          {'reminder_days' in row && <div className="mt-3 space-y-3"><p className="text-xs text-muted-foreground">{row.reminder_days.map(d => ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d]).join(', ')} · {row.is_active ? 'Active' : 'Paused'} · {row.status_date === zonedDate(new Date(),row.timezone) ? row.dose_status : 'pending'}{row.snoozed_until && new Date(row.snoozed_until) > new Date() ? ` until ${new Date(row.snoozed_until).toLocaleTimeString()}` : ''}</p><p className="text-xs text-muted-foreground">Next: {nextOccurrence(row) ? new Date(nextOccurrence(row) ?? '').toLocaleString() : 'No upcoming occurrence'}</p><div className="flex flex-wrap gap-2">{(['taken','skipped','snoozed','pending'] as const).map(status => <Button key={status} size="sm" variant="outline" disabled={actions.dose.isPending} onClick={() => actions.dose.mutate({ id:row.id,status,date:zonedDate(new Date(),row.timezone) })}>{status === 'pending' ? 'Undo' : status === 'snoozed' ? 'Snooze 15m' : status === 'taken' ? 'Taken' : 'Skip'}</Button>)}</div></div>}
        </Panel>)}
      </div>}
      {filtered.length > 20 && <div className="flex items-center gap-3"><Button variant="outline" disabled={page === 0} onClick={() => setPage(p => p-1)}>Previous</Button><span className="text-sm">Page {page+1}</span><Button variant="outline" disabled={(page+1)*20 >= filtered.length} onClick={() => setPage(p => p+1)}>Next</Button></div>}
    </HealthState>
    <Dialog open={open} onOpenChange={v => { if (!busy) setOpen(v); }}><DialogContent className="max-h-[90dvh] overflow-y-auto"><DialogHeader><DialogTitle>{editing ? 'Edit' : 'Add'} {table === 'medications' ? 'medicine' : table === 'medicine_reminders' ? 'reminder' : table === 'appointments' ? 'appointment' : 'record'}</DialogTitle><DialogDescription>Only enter information from your own records or prescription.</DialogDescription></DialogHeader>
      <form className="space-y-4" onSubmit={save}>{fields[table].map(f => <div key={f.key} className="space-y-1.5"><Label htmlFor={`field-${f.key}`}>{f.label}</Label>{f.type === 'textarea' ? <Textarea id={`field-${f.key}`} value={values[f.key] ?? ''} onChange={e => setValues(v => ({ ...v,[f.key]:e.target.value }))} /> : f.options || f.type === 'medicine' ? <select id={`field-${f.key}`} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" required={f.required} value={values[f.key] ?? ''} onChange={e => setValues(v => ({ ...v,[f.key]:e.target.value }))}>{f.type === 'medicine' ? <><option value="">Choose medicine</option>{data?.medications.map(m => <option key={m.id} value={m.id}>{m.medicine_name}</option>)}</> : f.options?.map(o => <option key={o}>{o}</option>)}</select> : <Input id={`field-${f.key}`} type={f.type ?? 'text'} min={f.type === 'number' ? 0 : undefined} required={f.required} value={values[f.key] ?? ''} onChange={e => setValues(v => ({ ...v,[f.key]:e.target.value }))} />}</div>)}
        {table === 'medicine_reminders' && <><fieldset className="space-y-2"><legend className="text-sm font-medium">Reminder days</legend><div className="flex flex-wrap gap-3">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d,i) => <label key={d} className="flex items-center gap-1 text-sm"><Checkbox checked={days.includes(i)} onCheckedChange={v => setDays(xs => v ? [...xs,i] : xs.filter(x => x!==i))} />{d}</label>)}</div></fieldset><label className="flex items-center gap-2 text-sm"><Checkbox checked={active} onCheckedChange={v => setActive(v === true)} />Active</label></>}
        {(table === 'prescriptions' || table === 'health_records') && <div className="space-y-2"><Label htmlFor="document">Document (optional)</Label><Input id="document" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" onChange={e => setFile(e.target.files?.[0] ?? null)} /><p className="text-xs text-muted-foreground">Private PDF or image · up to 10 MB</p></div>}
        {table === 'prescriptions' && <label className="flex items-start gap-2 text-sm"><Checkbox checked={verified} onCheckedChange={v => setVerified(v === true)} />I checked the text against my original prescription.</label>}
        {error && <p role="alert" className="break-words text-sm text-destructive">{error}</p>}<Button className="w-full" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save'}</Button>
      </form></DialogContent></Dialog>
    <Dialog open={!!deleting} onOpenChange={v => { if (!v && !actions.remove.isPending) setDeleting(null); }}><DialogContent><DialogHeader><DialogTitle>Delete this record?</DialogTitle><DialogDescription>{deleting && name(deleting)} will be permanently removed.{table === 'medications' && ' Linked reminders will also be removed.'}</DialogDescription></DialogHeader><div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button><Button variant="destructive" disabled={actions.remove.isPending} onClick={() => void remove()}>{actions.remove.isPending ? 'Deleting…' : 'Delete'}</Button></div></DialogContent></Dialog>
  </div>;
}