import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp, Mic, MicOff, Sparkles, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { LogoMark } from "@/components/medimate/Logo";
import { useVoiceInput } from "@/hooks/use-voice-input";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/app/assistant")({
  head: () => pageHead("AI Assistant", "Ask about your medicines and prescriptions."),
  component: Assistant,
});

type Msg = { role: "user" | "assistant"; text: string; demo?: boolean };

const suggestions = ["What is Metformin used for?", "What does “BD” mean on a prescription?", "Can I take Cetirizine with Metformin?", "I missed a dose of Amoxicillin"];

// Scripted demonstration replies. The AI model is not connected in this build.
function demoReply(q: string): string {
  const s = q.toLowerCase();
  if (s.includes("bd") || s.includes("tds") || s.includes("od")) return "On prescriptions, common abbreviations are: OD = once daily, BD = twice daily, TDS = three times daily, QID = four times daily, SOS/PRN = only when needed. If your prescription's handwriting is unclear, please confirm with your pharmacist rather than guessing.";
  if (s.includes("missed")) return "For a missed dose, the right step depends on the medicine and how long ago it was due. Please check the leaflet in the pack or call your pharmacist. Don't take a double dose unless your doctor has told you to.";
  if (s.includes("with") || s.includes("together") || s.includes("interact")) return "I can't confirm interactions in demo mode. Combining medicines should always be checked by your pharmacist or doctor, who can see your full history.";
  if (s.includes("metformin")) return "Metformin is commonly used to help manage blood sugar in type 2 diabetes. It's usually taken with meals. Your dose and timing should always follow your own prescription.";
  return "I'm running in demo mode, so I can only give a few pre-written answers. Once the AI model is connected I'll be able to explain medicines and prescription lines in detail — always as information, never as a replacement for your doctor.";
}

function Assistant() {
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "assistant", text: "Hi Aarav — I can explain medicines, prescription terms and your schedule. I won't prescribe or change doses. What would you like to know?" }]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const onVoice = useCallback((t: string) => setInput((p) => (p ? `${p} ${t}` : t)), []);
  const voice = useVoiceInput(onVoice);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, typing]);

  const send = (text: string) => {
    const q = text.trim();
    if (!q || typing) return;
    setMsgs((m) => [...m, { role: "user", text: q }]);
    setInput(""); setTyping(true);
    setTimeout(() => { setMsgs((m) => [...m, { role: "assistant", text: demoReply(q), demo: true }]); setTyping(false); }, 700);
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col lg:h-[calc(100vh-5rem)]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-bold tracking-tight">AI Assistant</h1><p className="text-sm text-muted-foreground">Information only — not medical advice.</p></div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-warning/30 bg-warning/10 px-3 py-1 text-xs text-warning"><Info className="size-3.5" /> Demo mode: AI not connected</span>
      </div>
      <div className="flex-1 space-y-5 overflow-y-auto rounded-2xl border border-border bg-card/50 p-4 sm:p-6">
        {msgs.map((m, i) => (
          <div key={i} className={cn("flex gap-3", m.role === "user" && "justify-end")}>
            {m.role === "assistant" && <LogoMark className="size-8 shrink-0" />}
            <div className={cn("max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed", m.role === "user" ? "bg-primary text-primary-foreground" : "border border-border bg-surface")}>
              {m.text}
              {m.demo && <p className="mt-2 text-[11px] text-warning">Pre-written demo response</p>}
            </div>
          </div>
        ))}
        {typing && <div className="flex gap-3"><LogoMark className="size-8" /><div className="flex gap-1 rounded-2xl border border-border bg-surface px-4 py-4">{[0, 1, 2].map((d) => <span key={d} className="size-1.5 animate-bounce rounded-full bg-accent" style={{ animationDelay: `${d * 120}ms` }} />)}</div></div>}
        <div ref={endRef} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {suggestions.map((s) => <button key={s} onClick={() => send(s)} className="rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground hover:border-primary/40 hover:text-foreground"><Sparkles className="mr-1 inline size-3 text-primary" />{s}</button>)}
      </div>
      <form className="mt-3 flex items-end gap-2 rounded-2xl border border-border bg-card p-2 focus-within:shadow-glow" onSubmit={(e) => { e.preventDefault(); send(input); }}>
        <Textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }} rows={1} placeholder="Ask about a medicine or prescription…" className="min-h-10 resize-none border-0 bg-transparent shadow-none focus-visible:ring-0" />
        <Button type="button" size="icon" variant="ghost" onClick={voice.toggle} aria-label="Voice input" className={cn(voice.listening && "animate-pulse-ring text-accent")}>{voice.listening ? <MicOff /> : <Mic />}</Button>
        <Button type="submit" size="icon" aria-label="Send" disabled={!input.trim()}><ArrowUp /></Button>
      </form>
    </div>
  );
}
