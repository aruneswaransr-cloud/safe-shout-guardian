import { useEffect, useRef, useState } from "react";

// Minimal type for browsers' SpeechRecognition
type AnyRecognition = any;

export function useSafeWord(active: boolean, safeWord: string, onTrigger: () => void) {
  const [supported, setSupported] = useState(true);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const recogRef = useRef<AnyRecognition | null>(null);
  const triggeredRef = useRef(false);

  useEffect(() => {
    const SR =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setSupported(false);
      return;
    }
    if (!active) return;

    triggeredRef.current = false;
    const recog: AnyRecognition = new SR();
    recog.continuous = true;
    recog.interimResults = true;
    recog.lang = "en-IN";

    const target = (safeWord || "help me").toLowerCase().trim();

    recog.onresult = (e: any) => {
      let text = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        text += e.results[i][0].transcript + " ";
      }
      const lower = text.toLowerCase();
      setTranscript(lower);
      if (!triggeredRef.current && lower.includes(target)) {
        triggeredRef.current = true;
        onTrigger();
      }
    };
    recog.onerror = () => {};
    recog.onend = () => {
      // auto-restart while active
      if (active && !triggeredRef.current) {
        try { recog.start(); } catch {}
      } else {
        setListening(false);
      }
    };

    try {
      recog.start();
      setListening(true);
    } catch {}
    recogRef.current = recog;

    return () => {
      try { recog.stop(); } catch {}
      setListening(false);
    };
  }, [active, safeWord, onTrigger]);

  return { supported, listening, transcript };
}
