import { useEffect } from 'react';
import { useHealth } from './use-health';
import { isScheduledToday, scheduledAt, zonedDate } from '@/lib/reminder-schedule';
export function useDoseNotifications() {
  const health=useHealth();
  useEffect(() => {
    const check=() => { if(!('Notification' in window) || Notification.permission!=='granted') return; const now=new Date();
      for(const r of health.data?.reminders ?? []) { if(!isScheduledToday(r,now)) continue; const date=zonedDate(now,r.timezone); if(r.status_date===date && ['taken','skipped'].includes(r.dose_status)) continue;
        const due=r.status_date===date && r.dose_status==='snoozed' && r.snoozed_until ? r.snoozed_until : scheduledAt(r,date); const delta=now.getTime()-new Date(due).getTime(); const key=`medimate-notified:${r.id}:${due}`;
        if(delta>=0 && delta<60000 && !sessionStorage.getItem(key)) { const medicine=health.data?.medications.find(m => m.id===r.medication_id); new Notification('MediMate reminder',{ body:`${medicine?.medicine_name ?? 'Medicine'} — follow your prescription.`,tag:key }); sessionStorage.setItem(key,'1'); }
      }
    }; check(); const timer=setInterval(check,15000); return () => clearInterval(timer);
  },[health.data]);
}
