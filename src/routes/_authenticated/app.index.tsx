import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, ArrowRight, Bell, Check, Clock, FileText, Pill, ScanLine, Sparkles, Activity, FolderHeart, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DemoBadge, Panel } from "@/components/medimate/ui";
import { daysUntil, demoActivity, demoMedicines, demoUser, medicineById } from "@/lib/demo-data";
import { reminderStore, useReminders } from "@/lib/reminder-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/app/")({
  head: () => ({
    meta: [
      { title: "Dashboard — MediMate" },
      { name: "description", content: "Your medicines, reminders and health activity at a glance." },
      { property: "og:title", content: "Dashboard — MediMate" },
      { property: "og:description", content: "Your personal health dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

const activityIcon = { dose: Check, prescription: FileText, metric: Activity, document: FolderHeart, scan: ScanLine } as const;

function Dashboard() {
  const reminders = useReminders();
  const taken = reminders.filter((r) => r.status === "taken").length;
  const expiring = demoMedicines.filter((m) => daysUntil(m.expiry) <= 30).sort((a, b) => a.expiry.localeCompare(b.expiry));
  const lowStock = demoMedicines.filter((m) => m.stock <= 6).length;

  const stats = [
    { label: "Active medicines", value: demoMedicines.length, sub: "2 prescribers", icon: Pill },
    { label: "Doses today", value: `${taken}/${reminders.length}`, sub: "taken so far", icon: Bell },
    { label: "7-day adherence", value: "94%", sub: "+3% vs last week", icon: TrendingUp },
    { label: "Needs attention", value: expiring.length + lowStock, sub: "expiry & low stock", icon: AlertTriangle },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">Saturday, November 28 <DemoBadge /></div>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Good morning, {demoUser.firstName}</h1>
          <p className="mt-1 text-sm text-muted-foreground">You have {reminders.filter((r) => r.status === "pending").length} doses left today.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild><Link to="/app/scanner"><ScanLine /> Scan medicine</Link></Button>
          <Button asChild><Link to="/app/prescriptions"><FileText /> Read prescription</Link></Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Panel key={s.label} className="transition-shadow hover:shadow-glow">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">{s.label}</span>
              <s.icon className="size-4 text-primary" />
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight">{s.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{s.sub}</p>
          </Panel>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Today's reminders</h2>
            <Link to="/app/reminders" className="flex items-center gap-1 text-xs text-primary hover:underline">View all <ArrowRight className="size-3" /></Link>
          </div>
          <ul className="divide-y divide-border">
            {reminders.map((r) => {
              const m = medicineById(r.medicineId);
              return (
                <li key={r.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 py-3">
                  <span className={cn("grid size-9 place-items-center rounded-full border", r.status === "taken" ? "border-primary bg-primary text-primary-foreground" : r.status === "skipped" ? "border-destructive/40 text-destructive" : "border-border text-muted-foreground")}>
                    {r.status === "taken" ? <Check className="size-4" /> : <Clock className="size-4" />}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{m?.name} {m?.strength}</p>
                    <p className="text-xs text-muted-foreground">{r.time} · {r.dose}{r.status !== "pending" && ` · ${r.status}`}</p>
                  </div>
                  {r.status === "pending" || r.status === "snoozed" ? (
                    <div className="flex gap-1.5">
                      <Button size="sm" variant="ghost" onClick={() => reminderStore.setStatus(r.id, "skipped")}>Skip</Button>
                      <Button size="sm" onClick={() => reminderStore.setStatus(r.id, "taken")}>Take</Button>
                    </div>
                  ) : (
                    <Button size="sm" variant="ghost" className="text-muted-foreground" onClick={() => reminderStore.setStatus(r.id, "pending")}>Undo</Button>
                  )}
                </li>
              );
            })}
          </ul>
        </Panel>

        <div className="space-y-6">
          <Link to="/app/assistant" className="group block rounded-2xl border border-primary/30 bg-linear-to-br from-primary/15 to-card p-5 shadow-glow transition-transform hover:-translate-y-0.5">
            <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground"><Sparkles className="size-5" /></span>
            <h3 className="mt-4 font-semibold">Ask MediMate</h3>
            <p className="mt-1 text-sm text-muted-foreground">“Can I take Cetirizine with Metformin?”</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm text-primary">Open assistant <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></span>
          </Link>
          <Panel>
            <h2 className="mb-4 font-semibold">Expiry alerts</h2>
            <ul className="space-y-3">
              {expiring.map((m) => {
                const d = daysUntil(m.expiry);
                return (
                  <li key={m.id} className="flex items-center justify-between gap-3">
                    <div className="min-w-0"><p className="truncate text-sm font-medium">{m.name} {m.strength}</p><p className="text-xs text-muted-foreground">{m.expiry}</p></div>
                    <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-xs", d <= 10 ? "bg-destructive/15 text-destructive" : "bg-warning/15 text-warning")}>{d} days</span>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Recent health activity</h2>
            <Link to="/app/records" className="flex items-center gap-1 text-xs text-primary hover:underline">Timeline <ArrowRight className="size-3" /></Link>
          </div>
          <ol className="relative space-y-5 border-l border-border pl-6">
            {demoActivity.map((a) => {
              const I = activityIcon[a.type as keyof typeof activityIcon];
              return (
                <li key={a.id} className="relative">
                  <span className="absolute -left-[37px] grid size-6 place-items-center rounded-full border border-border bg-surface"><I className="size-3 text-primary" /></span>
                  <p className="text-sm">{a.title}</p>
                  <p className="text-xs text-muted-foreground">{a.time}</p>
                </li>
              );
            })}
          </ol>
        </Panel>
        <Panel>
          <h2 className="mb-4 font-semibold">Quick actions</h2>
          <div className="grid grid-cols-2 gap-3">
            {([
              ["/app/prescriptions", FileText, "Add prescription"],
              ["/app/scanner", ScanLine, "Scan medicine"],
              ["/app/reminders", Bell, "New reminder"],
              ["/app/records", Activity, "Log a metric"],
            ] as const).map(([to, I, l]) => (
              <Link key={l} to={to} className="flex flex-col items-start gap-3 rounded-xl border border-border bg-surface/60 p-4 text-sm transition-colors hover:border-primary/40">
                <I className="size-4 text-primary" />{l}
              </Link>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
