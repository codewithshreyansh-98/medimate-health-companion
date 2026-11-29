import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp, Mic, MicOff, Sparkles, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { LogoMark } from "@/components/medimate/Logo";
import { useVoiceInput } from "@/hooks/use-voice-input";
import { pageHead } from "@/lib/seo";
import { useQuery,useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { loadChat,askAssistant,clearChat } from '@/lib/intelligence.functions';
import { useAuth } from '@/lib/auth-context';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/app/assistant")({
  head: () => pageHead("AI Assistant", "Ask about your medicines and prescriptions."),
  component: Assistant,
});

type Msg = { role: "user" | "assistant"; text: string; demo?: boolean };

const suggestions = ["What is Metformin used for?", "What does “BD” mean on a prescription?", "Can I take Cetirizine with Metformin?", "I missed a dose of Amoxicillin"];

function Assistant() {
  const { user }=useAuth(),client=useQueryClient();
  const load=useServerFn(loadChat),ask=useServerFn(askAssistant),clear=useServerFn(clearChat);
  const history=useQuery({ queryKey:['chat',user?.id],queryFn:() => load(),enabled:!!user,retry:false });
  const [consent,setConsent]=useState(false),[includeMedicines,setIncludeMedicines]=useState(false),[error,setError]=useState('');
  const msgs: Msg[]=history.data?.map(m => ({ role:m.role==='user' ? 'user' : 'assistant',text:m.message })) ?? [];
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const onVoice = useCallback((t: string) => setInput((p) => (p ? `${p} ${t}` : t)), []);
  const voice = useVoiceInput(onVoice);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, typing]);

  const send = async (text: string) => {
    const q=text.trim(); if(!q || typing || !consent) return;
    setTyping(true);setError('');
    try { const result=await ask({ data:{ message:q,consent:true,includeMedicines } }); if(result.error) throw new Error(result.error); setInput(''); await client.invalidateQueries({ queryKey:['chat'] }); }
    catch(e) { setInput(q);setError(e instanceof Error ? e.message : 'Request failed'); } finally { setTyping(false); }
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col lg:h-[calc(100vh-5rem)]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-bold tracking-tight">AI Assistant</h1><p className="text-sm text-muted-foreground">Information only — not medical advice.</p></div>
        <Button variant="outline" disabled={typing || !msgs.length} onClick={() => { if(window.confirm("Delete your saved chat history?")) void clear().then(() => client.invalidateQueries({ queryKey:["chat"] })).catch(e => setError(e.message)); }}>Clear history</Button>
      </div>
      <div className="mb-3 space-y-2 text-xs"><label className="flex items-start gap-2"><Checkbox checked={consent} onCheckedChange={v => setConsent(v===true)} />I consent to sending my messages to the AI service, which may retain them.</label><label className="flex items-start gap-2"><Checkbox checked={includeMedicines} onCheckedChange={v => setIncludeMedicines(v===true)} />Include my medicine records in this conversation.</label></div>
      <div className="flex-1 space-y-5 overflow-y-auto rounded-2xl border border-border bg-card/50 p-4 sm:p-6">
        {history.isPending && <p role="status">Loading chat history…</p>}
        {history.error && <Button variant="outline" onClick={() => void history.refetch()}>Retry loading history</Button>}
        {!history.isPending && !msgs.length && <p className="text-sm text-muted-foreground">Ask about a prescription or medicine. For an emergency, contact emergency services immediately.</p>}
        {msgs.map((m, i) => (
          <div key={i} className={cn("flex gap-3", m.role === "user" && "justify-end")}>
            {m.role === "assistant" && <LogoMark className="size-8 shrink-0" />}
            <div className={cn("max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed", m.role === "user" ? "bg-primary text-primary-foreground" : "border border-border bg-surface")}>
              <span className="whitespace-pre-wrap">{m.text}</span>{m.role==="assistant" && <Button size="sm" variant="ghost" aria-label="Read answer aloud" onClick={() => { if("speechSynthesis" in window) { speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(m.text)); } else setError("Text-to-speech is not supported in this browser."); }}>Listen</Button>}
              {m.demo && <p className="mt-2 text-[11px] text-warning">Pre-written demo response</p>}
            </div>
          </div>
        ))}
        {typing && <div className="flex gap-3"><LogoMark className="size-8" /><div className="flex gap-1 rounded-2xl border border-border bg-surface px-4 py-4">{[0, 1, 2].map((d) => <span key={d} className="size-1.5 animate-bounce rounded-full bg-accent" style={{ animationDelay: `${d * 120}ms` }} />)}</div></div>}
        <div ref={endRef} />
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {suggestions.map((s) => <Button key={s} size="sm" variant="outline" disabled={!consent || typing} onClick={() => { setInput(s);void send(s); }}><Sparkles className="mr-1 inline size-3 text-primary" />{s}</Button>)}
      </div>
      <form className="mt-3 flex items-end gap-2 rounded-2xl border border-border bg-card p-2 focus-within:shadow-glow" onSubmit={(e) => { e.preventDefault(); send(input); }}>
        <Textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }} rows={1} placeholder="Ask about a medicine or prescription…" className="min-h-10 resize-none border-0 bg-transparent shadow-none focus-visible:ring-0" />
        <Button type="button" size="icon" variant="ghost" onClick={voice.toggle} aria-label="Voice input" className={cn(voice.listening && "animate-pulse-ring text-accent")}>{voice.listening ? <MicOff /> : <Mic />}</Button>
        <Button type="submit" size="icon" aria-label="Send" disabled={!input.trim() || typing || !consent}><ArrowUp /></Button>
      </form>
    </div>
  );
}
