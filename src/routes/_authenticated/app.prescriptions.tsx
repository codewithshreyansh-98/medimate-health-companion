import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, FileUp, Mic, MicOff, Type, Wand2, CheckCircle2, Trash2, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader, Panel, SafetyNote } from "@/components/medimate/ui";
import { parsePrescriptionText, type ExtractedMedicine } from "@/lib/prescription-parser";
import { useVoiceInput } from "@/hooks/use-voice-input";
import { useServerFn } from '@tanstack/react-start';
import { useQueryClient } from '@tanstack/react-query';
import { readDocument, saveVerifiedPrescription } from '@/lib/intelligence.functions';
import { HealthManager, uploadDocument } from '@/components/medimate/HealthManager';
import { useAuth } from '@/lib/auth-context';
import { validateDocument } from '@/lib/health-schemas';
import { supabase } from '@/integrations/supabase/client';
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/app/prescriptions")({
  head: () => pageHead("Prescription Reader", "Upload, type or dictate a prescription and verify every extracted detail."),
  component: PrescriptionReader,
});

type Field = "name" | "strength" | "frequency" | "duration";

function PrescriptionReader() {
  const [text, setText] = useState("");
  const [file, setFile] = useState<{ name: string; url: string | null; raw: File } | null>(null);
  const [items, setItems] = useState<ExtractedMedicine[]>([]);
  const [verified, setVerified] = useState(false);
  const { user } = useAuth(); const client=useQueryClient();
  const read=useServerFn(readDocument), save=useServerFn(saveVerifiedPrescription);
  const [busy,setBusy]=useState(false),[consent,setConsent]=useState(false),[path,setPath]=useState<string | null>(null),[error,setError]=useState('');
  useEffect(() => () => { if(file?.url) URL.revokeObjectURL(file.url); },[file]);
  async function extractImage() { if(!file || !user || !consent || busy) return; setBusy(true); setError(''); try { const uploaded=path ?? await uploadDocument(file.raw,user.id); setPath(uploaded); const result=await read({ data:{ path:uploaded,kind:'prescription',consent:true } }); if(result.error) throw new Error(result.error); setText(result.text ?? ''); setVerified(false); setItems([]); } catch(e) { setError(e instanceof Error ? e.message : 'Reading failed'); } finally { setBusy(false); } }
  async function persist() { if(!verified || !user || busy) return; setBusy(true); setError(''); try { const uploaded=file ? path ?? await uploadDocument(file.raw,user.id) : null; setPath(uploaded); await save({ data:{ title:file?.name ?? 'Verified prescription',text,path:uploaded,fileName:file?.name ?? null,verified:true,medicines:items.map(x => ({ medicine_name:x.name.value,strength:x.strength.value,dosage:'',frequency:x.frequency.value,instructions:x.source })) } }); await client.invalidateQueries({ queryKey:['health'] }); toast.success('Prescription and medicines saved'); setItems([]);setText('');setFile(null);setPath(null); } catch(e) { setError(e instanceof Error ? e.message : 'Saving failed'); } finally { setBusy(false); } }
  const inputRef = useRef<HTMLInputElement>(null);
  const appendText = useCallback((t: string) => setText((p) => (p ? `${p}\n${t}` : t)), []);
  const voice = useVoiceInput(appendText);

  const extract = () => {
    if (!text.trim()) { toast.error("Add some prescription text first."); return; }
    setItems(parsePrescriptionText(text));
    setVerified(false);
  };

  const update = (id: string, f: Field, value: string) =>
    { setVerified(false); setItems((xs) => xs.map((x) => (x.id === id ? { ...x, [f]: { value, confident: value.trim() !== "" } } : x))); };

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
              <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="hidden" onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) { try { validateDocument(f); if(path) void supabase.storage.from("health-documents").remove([path]); setPath(null);setText("");setItems([]);setVerified(false);setFile({ name:f.name,raw:f,url:URL.createObjectURL(f) }); } catch(e) { toast.error(e instanceof Error ? e.message : "Invalid file"); } }
              }} />
              {file && (
                <div className="space-y-3">
                  {file.url && (file.raw.type === "application/pdf" ? <iframe title="Prescription preview" src={file.url} className="h-64 w-full rounded-lg border border-border" /> : <img src={file.url} alt="Uploaded prescription" className="max-h-56 w-full rounded-lg border border-border object-contain" />)}
                  <p className="truncate text-xs text-muted-foreground">{file.name}</p>
                  <div className="flex gap-2 rounded-lg border border-warning/30 bg-warning/10 p-3 text-xs text-warning">
                    <Info className="size-4 shrink-0" /> AI transcription may misread handwriting. Verify every word against the original, or enter it manually.
                  </div>
                </div>
              )}
              <label className="flex gap-2 text-xs"><Checkbox checked={consent} onCheckedChange={v => setConsent(v===true)} />I consent to sending this document to the AI service for reading. The provider may retain it.</label>
              <Button disabled={!file || !consent || busy} onClick={() => void extractImage()}>{busy ? 'Processing…' : 'Read uploaded document'}</Button>
            </TabsContent>
            <TabsContent value="text" className="mt-4 space-y-3">
              <Textarea value={text} onChange={(e) => { setText(e.target.value);setItems([]);setVerified(false); }} rows={8} placeholder={"One medicine per line, e.g.\nAmoxicillin 500 mg three times daily for 5 days"} />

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
              <Button className="w-full" disabled={!verified || busy || !items.length || items.some(x => !x.name.value.trim())} onClick={() => void persist()}>
                <CheckCircle2 /> Save verified prescription
              </Button>
            </div>
          )}
        </Panel>
      </div>

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <HealthManager table="prescriptions" compact />
    </div>
  );
}
