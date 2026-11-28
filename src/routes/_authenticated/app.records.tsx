import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { FileText, Image as ImageIcon, Plus, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader, Panel, DemoBadge } from "@/components/medimate/ui";
import { demoActivity, demoDocuments, demoMetrics, demoPrescriptions } from "@/lib/demo-data";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/app/records")({
  head: () => pageHead("Health Records", "Prescriptions, documents, metrics and your health timeline in one place."),
  component: Records,
});

function Sparkline({ data }: { data: number[] }) {
  const min = Math.min(...data), max = Math.max(...data), r = max - min || 1;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * 100},${30 - ((v - min) / r) * 26 - 2}`).join(" ");
  return <svg viewBox="0 0 100 30" className="h-10 w-full" preserveAspectRatio="none"><polyline points={pts} fill="none" stroke="var(--accent)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" /></svg>;
}

function Records() {
  const [docs, setDocs] = useState(demoDocuments);
  const [metrics, setMetrics] = useState(demoMetrics);
  const [metricId, setMetricId] = useState("bp");
  const [val, setVal] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div>
      <PageHeader title="Health Records" description="Your private health history, organised." actions={<DemoBadge />} />
      <Tabs defaultValue="metrics">
        <TabsList className="mb-6 flex-wrap">
          <TabsTrigger value="metrics">Metrics</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="prescriptions">Prescriptions</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
        </TabsList>
        <TabsContent value="metrics" className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {metrics.map((m) => (
              <Panel key={m.id}><p className="text-xs text-muted-foreground">{m.label}</p><p className="mt-2 text-2xl font-bold">{m.value} <span className="text-xs font-normal text-muted-foreground">{m.unit}</span></p><Sparkline data={m.trend} /></Panel>
            ))}
          </div>
          <Panel>
            <h2 className="mb-3 font-semibold">Log a reading</h2>
            <form className="flex flex-wrap gap-3" onSubmit={(e) => {
              e.preventDefault();
              if (!val.trim()) return;
              setMetrics((ms) => ms.map((m) => (m.id === metricId ? { ...m, value: val, trend: [...m.trend.slice(1), parseFloat(val) || (m.trend[m.trend.length - 1] ?? 0)] } : m)));
              toast.success("Reading logged"); setVal("");
            }}>
              <select value={metricId} onChange={(e) => setMetricId(e.target.value)} className="h-9 rounded-md border border-input bg-background px-3 text-sm">
                {metrics.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
              </select>
              <Input className="w-40" value={val} onChange={(e) => setVal(e.target.value)} placeholder="Value" />
              <Button type="submit"><Plus /> Log</Button>
            </form>
          </Panel>
        </TabsContent>
        <TabsContent value="documents">
          <Panel>
            <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Medical documents</h2>
              <Button size="sm" onClick={() => fileRef.current?.click()}><Upload /> Upload</Button>
              <input ref={fileRef} type="file" className="hidden" accept="image/*,application/pdf" onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) { setDocs((d) => [{ id: `u${d.length}`, name: f.name, kind: "Uploaded", date: "Just now", size: `${Math.round(f.size / 1024)} KB` }, ...d]); toast.success("Added for this session (storage not connected yet)"); }
              }} />
            </div>
            <ul className="divide-y divide-border">
              {docs.map((d) => (
                <li key={d.id} className="flex items-center gap-3 py-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface">{d.name.endsWith(".pdf") ? <FileText className="size-4 text-primary" /> : <ImageIcon className="size-4 text-primary" />}</span>
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{d.name}</p><p className="text-xs text-muted-foreground">{d.kind} · {d.size}</p></div>
                  <span className="shrink-0 text-xs text-muted-foreground">{d.date}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </TabsContent>
        <TabsContent value="prescriptions">
          <Panel><ul className="divide-y divide-border">{demoPrescriptions.map((p) => (
            <li key={p.id} className="flex justify-between gap-3 py-3 text-sm"><div className="min-w-0"><p className="truncate font-medium">{p.doctor}</p><p className="truncate text-xs text-muted-foreground">{p.clinic}</p></div><span className="shrink-0 text-xs text-muted-foreground">{p.date}</span></li>
          ))}</ul></Panel>
        </TabsContent>
        <TabsContent value="timeline">
          <Panel><ol className="space-y-5 border-l border-border pl-6">{demoActivity.map((a) => (
            <li key={a.id} className="relative"><span className="absolute -left-[29px] top-1.5 size-2.5 rounded-full bg-primary shadow-glow" /><p className="text-sm">{a.title}</p><p className="text-xs text-muted-foreground">{a.time}</p></li>
          ))}</ol></Panel>
        </TabsContent>
      </Tabs>
    </div>
  );
}
