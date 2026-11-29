export type Schedule = { reminder_time: string; reminder_days: number[]; is_active: boolean; start_date?: string | null; end_date?: string | null; timezone?: string; status_date?: string | null; dose_status?: string; snoozed_until?: string | null };
export function zonedDate(now: Date, timezone = Intl.DateTimeFormat().resolvedOptions().timeZone) {
  const parts = new Intl.DateTimeFormat('en-CA',{ timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit' }).formatToParts(now);
  const part = (key:string) => parts.find(p => p.type===key)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}
export function scheduledAt(r: Schedule, date: string) {
  const zone = r.timezone || 'UTC'; const target = Date.parse(`${date}T${r.reminder_time.slice(0,5)}:00Z`); let instant = target;
  for (let i=0;i<3;i++) { const parts = new Intl.DateTimeFormat('en-CA',{ timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23' }).formatToParts(new Date(instant)); const p = (k:string) => parts.find(x => x.type===k)?.value ?? ''; const represented = Date.parse(`${p('year')}-${p('month')}-${p('day')}T${p('hour')}:${p('minute')}:${p('second')}Z`); instant += target-represented; }
  return new Date(instant).toISOString();
}
export function isScheduledToday(r: Schedule, now = new Date()) { const date=zonedDate(now,r.timezone || 'UTC'), day=new Date(`${date}T12:00:00Z`).getUTCDay(); return r.is_active && r.reminder_days.includes(day) && (!r.start_date || r.start_date<=date) && (!r.end_date || r.end_date>=date); }
export function nextOccurrence(r: Schedule, now = new Date()) { if (!r.is_active) return null; const date = zonedDate(now,r.timezone || 'UTC'); for(let i=0;i<370;i++) { const d = new Date(`${date}T12:00:00Z`); d.setUTCDate(d.getUTCDate()+i); const candidate=d.toISOString().slice(0,10); if ((!r.start_date || candidate>=r.start_date) && (!r.end_date || candidate<=r.end_date) && r.reminder_days.includes(d.getUTCDay())) { const at=scheduledAt(r,candidate); if (new Date(at)>now) return at; } } return null; }
