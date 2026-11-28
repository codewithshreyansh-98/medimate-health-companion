import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Barcode, Camera, Info, Search, ScanLine, Pill, AlertTriangle, CalendarClock, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader, Panel, SafetyNote, DemoBadge } from "@/components/medimate/ui";
import { demoCatalog, type CatalogEntry } from "@/lib/demo-data";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/app/scanner")({
  head: () => pageHead("Medicine Scanner", "Identify medicines from packaging, barcodes or a manual search."),
  component: Scanner,
});

function Scanner() {
  const [q, setQ] = useState("");
  const [barcode, setBarcode] = useState("");
  const [result, setResult] = useState<CatalogEntry | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const matches = q.trim() ? demoCatalog.filter((c) => `${c.name} ${c.generic}`.toLowerCase().includes(q.toLowerCase())) : [];

  const lookupBarcode = () => {
    const hit = demoCatalog.find((c) => c.barcode === barcode.trim());
    setResult(hit ?? null);
    setNotFound(!hit);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Medicine Scanner" description="Find out what a medicine is, what it's for and what to watch out for." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel>
          <div className="flex items-center gap-2 font-semibold"><Camera className="size-4 text-primary" /> Packaging photo</div>
          <button onClick={() => fileRef.current?.click()} className="mt-4 grid aspect-video w-full place-items-center overflow-hidden rounded-xl border border-dashed border-primary/30 bg-primary/5 hover:bg-primary/10">
            {photo ? <img src={photo} alt="Medicine packaging" className="size-full object-cover" /> : <span className="text-sm text-muted-foreground">Tap to take or upload a photo</span>}
          </button>
          <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) setPhoto(URL.createObjectURL(f)); }} />
          {photo && <p className="mt-3 flex gap-2 text-xs text-warning"><Info className="size-4 shrink-0" /> Image recognition isn't connected yet. Search by the name printed on the box.</p>}
        </Panel>
        <Panel>
          <div className="flex items-center gap-2 font-semibold"><Barcode className="size-4 text-primary" /> Barcode</div>
          <div className="relative mt-4 grid aspect-video place-items-center overflow-hidden rounded-xl border border-border bg-background">
            <div className="absolute inset-6 rounded-lg border-2 border-primary/50" />
            <div className="absolute inset-x-6 top-1/2 h-0.5 bg-accent shadow-glow" />
            <ScanLine className="size-8 text-muted-foreground" />
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Live camera scanning isn't connected yet. Enter the barcode digits:</p>
          <div className="mt-2 flex gap-2">
            <Input value={barcode} onChange={(e) => setBarcode(e.target.value)} placeholder="e.g. 8901234567890" inputMode="numeric" />
            <Button onClick={lookupBarcode}>Look up</Button>
          </div>
        </Panel>
        <Panel>
          <div className="flex items-center gap-2 font-semibold"><Search className="size-4 text-primary" /> Search by name</div>
          <Input className="mt-4" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try “cetirizine” or “paracetamol”" />
          <ul className="mt-3 space-y-1">
            {matches.map((m) => (
              <li key={m.barcode}><button onClick={() => { setResult(m); setNotFound(false); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-surface"><Pill className="size-4 text-primary" />{m.name}</button></li>
            ))}
            {q && matches.length === 0 && <li className="px-3 py-2 text-sm text-muted-foreground">No match in the demo catalogue.</li>}
          </ul>
        </Panel>
      </div>

      {notFound && <SafetyNote>No medicine found for that barcode in the demo catalogue. Check the digits or search by name.</SafetyNote>}

      {result && (
        <Panel className="animate-fade-up">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">{result.name}</h2>
              <p className="text-sm text-muted-foreground">{result.generic} · {result.form}</p>
            </div>
            <DemoBadge label="Demo catalogue — verify with your pharmacist" />
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {[[FlaskConical, "Ingredients", result.ingredients], [Pill, "Common uses", result.uses], [AlertTriangle, "Precautions", result.precautions], [CalendarClock, "Expiry", "Check the date printed on your strip or box. Add it in My Medicines to get alerts."]].map(([I, t, d]) => {
              const Icon = I as typeof Pill;
              return (
                <div key={t as string} className="rounded-xl border border-border bg-surface/50 p-4">
                  <p className="flex items-center gap-2 text-sm font-medium"><Icon className="size-4 text-primary" />{t as string}</p>
                  <p className="mt-2 text-sm text-muted-foreground">{d as string}</p>
                </div>
              );
            })}
          </div>
        </Panel>
      )}
    </div>
  );
}
