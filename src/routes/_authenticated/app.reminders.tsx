import { createFileRoute } from '@tanstack/react-router';
import { HealthManager, HealthState } from '@/components/medimate/HealthManager';
import { Panel } from '@/components/medimate/ui';
import { useHealth } from '@/hooks/use-health';
import { pageHead } from '@/lib/seo';
export const Route=createFileRoute('/_authenticated/app/reminders')({ head:() => pageHead('Reminders','Recurring medicine schedules and private dose history.'),component:Reminders });
function Reminders() { const health=useHealth(); return <div className="space-y-6"><HealthManager table="medicine_reminders"/><HealthState><Panel><h2 className="mb-4 font-semibold">Reminder history</h2>{!health.data?.logs.length && <p className="text-sm text-muted-foreground">No recorded doses yet.</p>}<ol className="divide-y divide-border">{health.data?.logs.map(log => { const r=health.data?.reminders.find(r => r.id===log.reminder_id); const m=health.data?.medications.find(m => m.id===r?.medication_id); return <li key={log.id} className="flex flex-wrap justify-between gap-3 py-3 text-sm"><span>{m?.medicine_name ?? 'Medicine'} · {new Date(log.scheduled_at).toLocaleString()}</span><span className="text-primary">{log.status}</span></li>; })}</ol></Panel></HealthState></div>; }
