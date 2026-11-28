import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Bell, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader, Panel, DemoBadge } from "@/components/medimate/ui";
import { daysUntil, demoMedicines } from "@/lib/demo-data";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/app/medicines")({
  head: () => pageHead("My Medicines", "Every medicine you take, with stock and expiry tracking."),
  component: Medicines,
});

function Medicines() {
  const [q, setQ] = useState("");
  const list = demoMedicines.filter((m) => m.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <PageHeader title="My Medicines" description="Your active medicine cabinet, as prescribed." actions={<Button asChild><Link to="/app/prescriptions"><Plus /> Add from prescription</Link></Button>} />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search medicines" /></div>
        <DemoBadge />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((m) => {
          const d = daysUntil(m.expiry);
          return (
            <Panel key={m.id} className="transition-all hover:-translate-y-0.5 hover:shadow-glow">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0"><h3 className="truncate font-semibold">{m.name}</h3><p className="text-sm text-muted-foreground">{m.strength} · {m.form}</p></div>
                <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">{m.purpose.split(" ")[0]}</span>
              </div>
              <p className="mt-4 text-sm">{m.frequency}</p>
              <p className="text-xs text-muted-foreground">Prescribed by {m.prescribedBy}</p>
              <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg bg-surface p-2.5"><p className="text-muted-foreground">Stock</p><p className={cn("mt-0.5 font-semibold", m.stock <= 6 && "text-warning")}>{m.stock} left</p></div>
                <div className="rounded-lg bg-surface p-2.5"><p className="text-muted-foreground">Expires</p><p className={cn("mt-0.5 font-semibold", d <= 10 ? "text-destructive" : d <= 30 && "text-warning")}>{d} days</p></div>
              </div>
              <Button variant="ghost" size="sm" className="mt-3 w-full" asChild><Link to="/app/reminders"><Bell /> Manage reminders</Link></Button>
            </Panel>
          );
        })}
      </div>
    </div>
  );
}
