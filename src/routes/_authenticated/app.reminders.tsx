import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AlarmClock, Check, Plus, SkipForward, Trash2, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { PageHeader, Panel, DemoBadge } from "@/components/medimate/ui";
import { daysUntil, demoMedicines, medicineById } from "@/lib/demo-data";
import { reminderStore, useReminders } from "@/lib/reminder-store";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/app/reminders")({
  head: () => pageHead("Reminders", "Recurring medicine reminders with taken, skipped and snoozed tracking."),
  component: Reminders,
});

const statusStyle = { pending: "text-muted-foreground", taken: "text-success", skipped: "text-destructive", snoozed: "text-warning" } as const;

function Reminders() {
  const reminders = useReminders();
  const [open, setOpen] = useState(false);
  const [med, setMed] = useState(demoMedicines[0]?.id ?? "");
  const [time, setTime] = useState("09:00");
  const [dose, setDose] = useState("");
  const [repeat, setRepeat] = useState("Daily");
  const counts = { taken: 0, skipped: 0, snoozed: 0, pending: 0 };
  reminders.forEach((r) => counts[r.status]++);

  const save = () => {
    if (!dose.trim()) { toast.error("Enter the dose exactly as prescribed."); return; }
    reminderStore.add({ id: `r${reminders.length + 1}-${time}`, medicineId: med, time, dose, repeat, status: "pending" });
    setOpen(false); setDose("");
    toast.success("Reminder added");
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Reminders" description="Stay on schedule — exactly as your doctor prescribed."
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button><Plus /> New reminder</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>New reminder</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2"><Label>Medicine</Label>
                  <Select value={med} onValueChange={setMed}><SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>{demoMedicines.map((m) => <SelectItem key={m.id} value={m.id}>{m.name} {m.strength}</SelectItem>)}</SelectContent></Select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2"><Label htmlFor="t">Time</Label><Input id="t" type="time" value={time} onChange={(e) => setTime(e.target.value)} /></div>
                  <div className="space-y-2"><Label>Repeat</Label>
                    <Select value={repeat} onValueChange={setRepeat}><SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent>{["Daily", "Weekdays", "Weekly", "Every 8 hours", "One time"].map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent></Select>
                  </div>
                </div>
                <div className="space-y-2"><Label htmlFor="d">Dose (as written on your prescription)</Label><Input id="d" value={dose} onChange={(e) => setDose(e.target.value)} placeholder="e.g. 1 tablet" /></div>
              </div>
              <DialogFooter><Button onClick={save}>Save reminder</Button></DialogFooter>
            </DialogContent>
          </Dialog>
        } />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {(["taken", "pending", "snoozed", "skipped"] as const).map((k) => (
          <Panel key={k}><p className="text-xs capitalize text-muted-foreground">{k}</p><p className={cn("mt-2 text-3xl font-bold", statusStyle[k])}>{counts[k]}</p></Panel>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <div className="mb-4 flex items-center gap-2"><h2 className="font-semibold">Today</h2><DemoBadge /></div>
          <ul className="space-y-2">
            {reminders.map((r) => {
              const m = medicineById(r.medicineId);
              return (
                <li key={r.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-xl border border-border bg-surface/40 p-3 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
                  <span className="w-14 text-lg font-semibold tabular-nums">{r.time}</span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{m?.name} {m?.strength}</p>
                    <p className="text-xs text-muted-foreground">{r.dose} · {r.repeat} · <span className={cn("capitalize", statusStyle[r.status])}>{r.status}</span></p>
                  </div>
                  <div className="col-span-2 flex flex-wrap justify-end gap-1 sm:col-span-1">
                    {r.status === "taken" || r.status === "skipped" ? (
                      <Button size="sm" variant="ghost" onClick={() => reminderStore.setStatus(r.id, "pending")}><Undo2 /> Undo</Button>
                    ) : (
                      <>
                        <Button size="sm" variant="ghost" onClick={() => { reminderStore.setStatus(r.id, "snoozed"); toast("Snoozed for 15 minutes"); }}><AlarmClock /> Snooze</Button>
                        <Button size="sm" variant="ghost" onClick={() => reminderStore.setStatus(r.id, "skipped")}><SkipForward /> Skip</Button>
                        <Button size="sm" onClick={() => reminderStore.setStatus(r.id, "taken")}><Check /> Taken</Button>
                      </>
                    )}
                    <Button size="icon" variant="ghost" aria-label="Delete reminder" onClick={() => reminderStore.remove(r.id)}><Trash2 /></Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>
        <Panel>
          <h2 className="mb-4 font-semibold">Expiry tracker</h2>
          <ul className="space-y-4">
            {[...demoMedicines].sort((a, b) => a.expiry.localeCompare(b.expiry)).map((m) => {
              const d = daysUntil(m.expiry);
              const pct = Math.max(4, Math.min(100, (d / 365) * 100));
              return (
                <li key={m.id}>
                  <div className="flex justify-between text-sm"><span className="truncate">{m.name}</span><span className="shrink-0 text-xs text-muted-foreground">{d} days</span></div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-surface"><div className={cn("h-full rounded-full", d <= 10 ? "bg-destructive" : d <= 30 ? "bg-warning" : "bg-primary")} style={{ width: `${pct}%` }} /></div>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
