import { Bell, Check, Clock, LayoutDashboard, Pill, ScanLine, FileText, Sparkles, Activity } from "lucide-react";
import { LogoMark } from "./Logo";

export function DashboardPreview() {
  const nav = [LayoutDashboard, FileText, ScanLine, Pill, Bell, Activity, Sparkles];
  return (
    <div className="relative rounded-2xl border border-border bg-sidebar p-2 shadow-glow-soft">
      <div className="flex overflow-hidden rounded-xl border border-border bg-background">
        <div className="hidden w-14 flex-col items-center gap-4 border-r border-border bg-sidebar py-4 sm:flex">
          <LogoMark className="size-7" />
          {nav.map((I, i) => (
            <I key={i} className={`size-4 ${i === 0 ? "text-primary" : "text-muted-foreground"}`} />
          ))}
        </div>
        <div className="flex-1 p-4 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Saturday, Nov 28</p>
              <p className="text-lg font-semibold">Good morning, Aarav</p>
            </div>
            <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary">Ask MediMate</span>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-3">
            {[["Active", "5"], ["Adherence", "94%"], ["Due today", "4"]].map(([l, v]) => (
              <div key={l} className="rounded-lg border border-border bg-card p-3">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{l}</p>
                <p className="mt-1 text-xl font-bold">{v}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-5">
            <div className="rounded-lg border border-border bg-card p-3 sm:col-span-3">
              <p className="mb-2 text-xs font-medium">Today's reminders</p>
              {[["08:30", "Metformin 500 mg", true], ["14:00", "Amoxicillin 500 mg", false], ["22:00", "Atorvastatin 10 mg", false]].map(([t, n, done]) => (
                <div key={String(t)} className="flex items-center gap-3 border-t border-border py-2 first:border-0">
                  <span className={`grid size-5 place-items-center rounded-full ${done ? "bg-primary text-primary-foreground" : "border border-border"}`}>
                    {done ? <Check className="size-3" /> : <Clock className="size-3 text-muted-foreground" />}
                  </span>
                  <span className="text-xs text-muted-foreground">{t}</span>
                  <span className="text-xs">{n}</span>
                </div>
              ))}
            </div>
            <div className="rounded-lg border border-border bg-card p-3 sm:col-span-2">
              <p className="mb-2 text-xs font-medium">Adherence · 7 days</p>
              <div className="flex h-20 items-end gap-1.5">
                {[70, 85, 100, 90, 100, 80, 95].map((h, i) => (
                  <div key={i} className="flex-1 rounded-sm bg-linear-to-t from-primary/40 to-accent" style={{ height: `${h}%` }} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
