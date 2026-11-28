import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";

type SpeechRec = { lang: string; interimResults: boolean; continuous: boolean; start(): void; stop(): void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null };

// Uses the browser's built-in speech recognition when available (Chrome, Edge, Safari).
export function useVoiceInput(onText: (text: string) => void) {
  const [listening, setListening] = useState(false);
  const recRef = useRef<SpeechRec | null>(null);

  const toggle = useCallback(() => {
    if (listening) { recRef.current?.stop(); return; }
    const w = window as unknown as Record<string, (new () => SpeechRec) | undefined>;
    const Ctor = w["SpeechRecognition"] ?? w["webkitSpeechRecognition"];
    if (!Ctor) { toast.error("Voice input isn't supported in this browser. Try Chrome or Edge, or type instead."); return; }
    const rec = new Ctor();
    rec.lang = "en-US"; rec.interimResults = false; rec.continuous = false;
    rec.onresult = (e) => {
      const t = Array.from(e.results).map((r) => r[0]?.transcript ?? "").join(" ");
      if (t) onText(t);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => { setListening(false); toast.error("Couldn't hear that. Check microphone permission."); };
    recRef.current = rec;
    rec.start();
    setListening(true);
  }, [listening, onText]);

  return { listening, toggle };
}
