import { useEffect, useRef } from "react";

export function useSiren(active: boolean) {
  const ctxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (!active) return;
    const Ctor = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!Ctor) return;
    const ctx: AudioContext = new Ctor();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.value = 800;
    gain.gain.value = 0.4;
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    let high = true;
    intervalRef.current = window.setInterval(() => {
      osc.frequency.setValueAtTime(high ? 500 : 1100, ctx.currentTime);
      high = !high;
    }, 400);
    ctxRef.current = ctx; oscRef.current = osc; gainRef.current = gain;
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      try { osc.stop(); } catch {}
      try { ctx.close(); } catch {}
    };
  }, [active]);
}
