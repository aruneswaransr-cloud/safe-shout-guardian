import { useEffect, useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Mic, MicOff, MapPin, Shield, AlertTriangle, X } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useGeolocation } from "@/hooks/useGeolocation";
import { useSafeWord } from "@/hooks/useSafeWord";
import { toast } from "sonner";
import { mapsLink } from "@/lib/emergency";

const Trip = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [trip, setTrip] = useState<any>(null);
  const [destination, setDestination] = useState("");
  const [countdown, setCountdown] = useState<number | null>(null);
  const cancelledRef = useRef(false);
  const [starting, setStarting] = useState(false);

  const { coords, error: geoError } = useGeolocation(!!trip);

  const fireEmergency = useCallback(async () => {
    // log alert and navigate to emergency screen
    const c = coords;
    if (user) {
      await supabase.from("alerts").insert({
        user_id: user.id,
        trip_id: trip?.id ?? null,
        trigger_type: "voice",
        latitude: c?.latitude ?? null,
        longitude: c?.longitude ?? null,
        message: "Voice safe-word triggered",
      });
    }
    navigate("/emergency", { state: { coords: c, tripId: trip?.id } });
  }, [coords, user, trip, navigate]);

  const triggerWithCountdown = useCallback(() => {
    cancelledRef.current = false;
    setCountdown(10);
  }, []);

  // countdown effect
  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) {
      if (!cancelledRef.current) fireEmergency();
      setCountdown(null);
      return;
    }
    const t = setTimeout(() => setCountdown((c) => (c ?? 1) - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown, fireEmergency]);

  const safeWord = profile?.safe_word ?? "";
  const { supported, listening, transcript } = useSafeWord(!!trip && countdown === null, safeWord, triggerWithCountdown);

  // Load profile + active trip
  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data: p } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
      setProfile(p);
      const { data: trips } = await supabase.from("trips").select("*").eq("user_id", user.id).eq("status", "active").order("started_at", { ascending: false }).limit(1);
      if (trips?.[0]) setTrip(trips[0]);
    })();
  }, [user]);

  const startTrip = async () => {
    if (!user) return;
    setStarting(true);
    // Pre-flight: request mic permission
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
    } catch {
      toast.error("Microphone access is required to listen for your safe word.");
      setStarting(false);
      return;
    }
    const { data, error } = await supabase.from("trips").insert({
      user_id: user.id,
      destination: destination || null,
      status: "active",
    }).select().single();
    setStarting(false);
    if (error) return toast.error(error.message);
    setTrip(data);
    toast.success("Trip started — stay safe");
  };

  const endTrip = async () => {
    if (!trip) return;
    await supabase.from("trips").update({ status: "completed", ended_at: new Date().toISOString() }).eq("id", trip.id);
    setTrip(null);
    toast.success("Trip ended. Glad you're safe! 💜");
  };

  if (!profile) return <AppLayout><p>Loading…</p></AppLayout>;

  // Pre-trip view
  if (!trip) {
    return (
      <AppLayout>
        <div className="animate-fade-in-up max-w-xl">
          <h1 className="font-heading text-3xl font-bold">Going out?</h1>
          <p className="text-sm text-muted-foreground">SafeHer will listen for your safe word and track your live location until you're home.</p>

          <div className="mt-6 space-y-4 rounded-2xl border border-border bg-card p-6 shadow-soft">
            <div>
              <label className="text-sm font-medium">Where are you going? (optional)</label>
              <Input value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="Friend's place, gym…" maxLength={100} />
            </div>
            <div className="rounded-xl bg-secondary/50 p-4 text-sm">
              <p className="font-semibold">Your safe word: <span className="text-primary">"{safeWord}"</span></p>
              <p className="mt-1 text-xs text-muted-foreground">Shout this word loudly if you feel unsafe.</p>
            </div>
            <Button onClick={startTrip} className="w-full" size="lg" disabled={starting}>
              {starting ? "Starting…" : "Start trip & start listening"}
            </Button>
            <p className="text-xs text-muted-foreground">SafeHer will ask for microphone and location permission.</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  // Active trip view
  return (
    <AppLayout>
      <div className="animate-fade-in-up space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-success/10 px-3 py-1 text-xs font-semibold text-success">
              <span className="h-2 w-2 rounded-full bg-success animate-pulse" /> Trip active
            </p>
            <h1 className="mt-2 font-heading text-2xl font-bold">{trip.destination || "On the move"}</h1>
          </div>
          <Button variant="outline" onClick={endTrip}>I'm safe</Button>
        </div>

        {/* Map */}
        <div className="overflow-hidden rounded-2xl border border-border shadow-soft">
          {coords ? (
            <iframe
              title="Live location"
              className="h-72 w-full"
              src={`https://maps.google.com/maps?q=${coords.latitude},${coords.longitude}&z=15&output=embed`}
            />
          ) : (
            <div className="flex h-72 items-center justify-center bg-muted text-muted-foreground">
              <MapPin className="mr-2 h-5 w-5" />
              {geoError ? `Location: ${geoError}` : "Getting your location…"}
            </div>
          )}
        </div>

        {/* Listening status */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <div className="flex items-center gap-3">
            {supported && listening ? (
              <Mic className="h-6 w-6 text-primary animate-pulse-listen" />
            ) : (
              <MicOff className="h-6 w-6 text-muted-foreground" />
            )}
            <div className="flex-1">
              <p className="font-heading font-semibold">
                {!supported ? "Voice not supported on this browser"
                  : listening ? `Listening for "${safeWord}"…`
                  : "Mic paused"}
              </p>
              <p className="text-xs text-muted-foreground">
                {!supported ? "Use the panic button below if you need help."
                  : "Keep this tab open and your phone unlocked."}
              </p>
              {transcript && supported && (
                <p className="mt-1 truncate text-xs text-muted-foreground italic">"{transcript.slice(-80)}"</p>
              )}
            </div>
          </div>
        </div>

        {/* Big panic button */}
        <button
          onClick={() => fireEmergency()}
          className="group flex w-full flex-col items-center justify-center rounded-3xl gradient-emergency py-10 text-destructive-foreground shadow-emergency transition-smooth hover:scale-[1.02]"
        >
          <Shield className="mb-2 h-10 w-10 animate-pulse-emergency" />
          <span className="font-heading text-3xl font-bold">PANIC</span>
          <span className="text-sm opacity-90">Tap to trigger emergency now</span>
        </button>

        <div className="text-center text-xs text-muted-foreground">
          {coords && <>Current location: <a className="underline" href={mapsLink(coords)} target="_blank" rel="noreferrer">Open in Maps</a></>}
        </div>
      </div>

      {/* Countdown overlay */}
      {countdown !== null && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gradient-emergency text-destructive-foreground">
          <AlertTriangle className="h-16 w-16 animate-pulse" />
          <p className="mt-4 font-heading text-2xl font-semibold">Triggering emergency in</p>
          <p className="font-heading text-9xl font-black">{countdown}</p>
          <p className="text-lg">Tap below to cancel if false alarm</p>
          <Button
            size="lg"
            variant="secondary"
            className="mt-6 rounded-full px-10 text-lg"
            onClick={() => { cancelledRef.current = true; setCountdown(null); toast.success("Cancelled"); }}
          >
            <X className="mr-2 h-5 w-5" /> Cancel — false alarm
          </Button>
        </div>
      )}
    </AppLayout>
  );
};

export default Trip;
