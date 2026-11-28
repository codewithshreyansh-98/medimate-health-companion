import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, FileUp, Mic, MicOff, Type, Wand2, CheckCircle2, Trash2, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader, Panel, SafetyNote, DemoBadge } from "@/components/medimate/ui";
import { parsePrescriptionText, type ExtractedMedicine } from "@/lib/prescription-parser";
import { useVoiceInput } from "@/hooks/use-voice-input";
import { demoPrescriptions } from "@/lib/demo-data";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/app/prescriptions")({
  head: () => pageHead("Prescription Reader", "Upload, type or dictate a prescription and verify every extracted detail."),
  component: PrescriptionReader,
});

const sample = "Amoxicillin 500 mg three times daily for 5 days\nParacetamol 650mg SOS\nPantoprazole 40 mg once daily before breakfast for 2 weeks\nVit D3 weekly";

type Field = "name" | "strength" | "frequency" | "duration";

function PrescriptionReader() {
  const [text, setText] = useState("");
  const [file, setFile] = useState<{ name: string; url: string | null } | null>(null);
  const [items, setItems] = useState<ExtractedMedicine[]>([]);
  const [verified, setVerified] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const appendText = useCallback((t: string) => setText((p) => (p ? `${p}\n${t}` : t)), []);
  const voice = useVoiceInput(appendText);

  const extract = () => {
    if (!text.trim()) { toast.error("Add some prescription text first."); return; }
    setItems(parsePrescriptionText(text));
    setVerified(false);
  };

  const update = (id: string, f: Field, value: string) =>
    setItems((xs) => xs.map((x) => (x.id === id ? { ...x, [f]: { value, confident: value.trim() !== "" } } : x)));

  const uncertain = items.reduce((n, x) => n + (["name", "strength", "frequency", "duration"] as Field[]).filter((f) => !x[f].confident).length, 0);

  return (
    <div className="space-y-6">
      <PageHeader title="Prescription Reader" description="Add a prescription, review what MediMate finds and confirm before anything is saved." />
      <SafetyNote>MediMate only reads what is written. It never fills in or changes doses. Always check against the original prescription and ask your doctor or pharmacist if anything is unclear.</SafetyNote>

      <div className="grid gap-6 lg:grid-cols-5">
        <Panel className="lg:col-span-2">
          <Tabs defaultValue="text">
            <TabsList className="w-full">
              <TabsTrigger value="upload" className="flex-1"><FileUp /> Upload</TabsTrigger>
              <TabsTrigger value="text" className="flex-1"><Type /> Type</TabsTrigger>
              <TabsTrigger value="voice" className="flex-1"><Mic /> Voice</TabsTrigger>
            </TabsList>
            <TabsContent value="upload" className="mt-4 space-y-4">
              <button
                onClick={() => inputRef.current?.click()}
                className="flex w-full flex-col items-center gap-3 rounded-xl border border-dashed border-primary/30 bg-primary/5 px-4 py-10 text-center transition-colors hover:bg-primary/10"
              >
                <FileUp className="size-6 text-primary" />
                <span className="text-sm font-medium">Drop or choose an image / PDF</span>
                <span className="text-xs text-muted-foreground">JPG, PNG or PDF up to 10 MB</span>
              </button>
              <input ref={inputRef} type="file" accept="image/*,application/pdf" className="hidden" onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setFile({ name: f.name, url: f.type.startsWith("image/") ? URL.createObjectURL(f) : null });
              }} />
              {file && (
                <div className="space-y-3">
                  {file.url && <img src={file.url} alt="Uploaded prescription" className="max-h-56 w-full rounded-lg border border-border object-contain" />}
                  <p className="truncate text-xs text-muted-foreground">{file.name}</p>
                  <div className="flex gap-2 rounded-lg border border-warning/30 bg-warning/10 p-3 text-xs text-warning">
                    <Info className="size-4 shrink-0" /> Automatic image reading (OCR) isn't connected yet. Please type what you see on the prescription in the Type tab.
                  </div>
                </div>
              )}
            </TabsContent>
            <TabsContent value="text" className="mt-4 space-y-3">
              <Textarea value={text} onChange={(e) => setText(e.target.value)} rows={8} placeholder={"One medicine per line, e.g.\nAmoxicillin 500 mg three times daily for 5 days"} />
              <button className="text-xs text-primary hover:underline" onClick={() => setText(sample)}>Use sample prescription text</button>
            </TabsContent>
            <TabsContent value="voice" className="mt-4 flex flex-col items-center gap-4 py-6 text-center">
              <button onClick={voice.toggle} className={cn("grid size-20 place-items-center rounded-full bg-primary text-primary-foreground", voice.listening && "animate-pulse-ring")} aria-label={voice.listening ? "Stop listening" : "Start listening"}>
                {voice.listening ? <MicOff className="size-7" /> : <Mic className="size-7" />}
              </button>
              <p className="text-sm text-muted-foreground">{voice.listening ? "Listening… read one medicine at a time." : "Tap and read the prescription aloud."}</p>
              {text && <p className="w-full rounded-lg bg-surface p-3 text-left text-xs whitespace-pre-line">{text}</p>}
            </TabsContent>
          </Tabs>
          <Button className="mt-4 w-full" onClick={extract}><Wand2 /> Extract details</Button>
        </Panel>

        <Panel className="lg:col-span-3">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-semibold">Review & verify</h2>
            {items.length > 0 && (
              <span className={cn("rounded-full px-2.5 py-0.5 text-xs", uncertain ? "bg-warning/15 text-warning" : "bg-success/15 text-success")}>
                {uncertain ? `${uncertain} fields need checking` : "All fields filled"}
              </span>
            )}
          </div>
          {items.length === 0 ? (
            <div className="grid place-items-center rounded-xl border border-dashed border-border py-16 text-center text-sm text-muted-foreground">
              Extracted medicines will appear here for you to check.
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((x) => (
                <div key={x.id} className="rounded-xl border border-border bg-surface/50 p-4">
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <p className="min-w-0 text-xs text-muted-foreground">Read from: <span className="text-foreground">“{x.source}”</span></p>
                    <button aria-label="Remove" onClick={() => setItems((xs) => xs.filter((i) => i.id !== x.id))} className="text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {(["name", "strength", "frequency", "duration"] as Field[]).map((f) => (
                      <label key={f} className="space-y-1">
                        <span className="flex items-center gap-1 text-xs capitalize text-muted-foreground">
                          {f}{!x[f].confident && <><AlertTriangle className="size-3 text-warning" /><span className="text-warning">not found — please check</span></>}
                        </span>
                        <Input value={x[f].value} onChange={(e) => update(x.id, f, e.target.value)} placeholder="Leave empty if not on prescription" className={cn(!x[f].confident && "border-warning/50 bg-warning/5")} />
                      </label>
                    ))}
                  </div>
                </div>
              ))}
              <label className="flex items-start gap-3 rounded-lg border border-border p-3 text-sm">
                <Checkbox checked={verified} onCheckedChange={(v) => setVerified(v === true)} className="mt-0.5" />
                I have checked every detail against my original prescription.
              </label>
              <Button className="w-full" disabled={!verified} onClick={() => { toast.success(`${items.length} medicines saved to My Medicines (demo).`); setItems([]); setText(""); }}>
                <CheckCircle2 /> Save verified prescription
              </Button>
            </div>
          )}
        </Panel>
      </div>

      <Panel>
        <div className="mb-4 flex items-center gap-2"><h2 className="font-semibold">Prescription history</h2><DemoBadge /></div>
        <ul className="divide-y divide-border">
          {demoPrescriptions.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 py-3 text-sm">
              <div className="min-w-0"><p className="truncate font-medium">{p.doctor}</p><p className="truncate text-xs text-muted-foreground">{p.clinic} · {p.items} medicines</p></div>
              <div className="shrink-0 text-right"><p className="text-xs text-muted-foreground">{p.date}</p><p className="text-xs text-primary">{p.status}</p></div>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
