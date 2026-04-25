import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Phone, MessageCircle, Send, Shield, Volume2, VolumeX, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useSiren } from "@/hooks/useSiren";
import { buildEmergencyMessage, mapsLink, smsLink, telLink, whatsappLink, type Coords } from "@/lib/emergency";

const Emergency = () => {
  const { user } = useAuth();
  const { state } = useLocation() as { state?: { coords?: Coords; tripId?: string } };
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [contacts, setContacts] = useState<any[]>([]);
  const [muted, setMuted] = useState(false);

  const coords = state?.coords ?? null;
  useSiren(!muted);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [{ data: p }, { data: cs }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
        supabase.from("trusted_contacts").select("*").eq("user_id", user.id),
      ]);
      setProfile(p);
      setContacts(cs ?? []);
    })();
  }, [user]);

  if (!profile) {
    return <div className="flex min-h-screen items-center justify-center bg-destructive text-destructive-foreground">Loading…</div>;
  }

  const message = buildEmergencyMessage(profile.full_name, coords);
  const allPhones = contacts.map((c) => c.phone);
  const policeNum = profile.police_number || "100";

  return (
    <div className="min-h-screen bg-destructive/5">
      {/* Header bar */}
      <div className="gradient-emergency px-4 py-6 text-destructive-foreground">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <Shield className="h-7 w-7 animate-pulse-emergency" />
          <h1 className="font-heading text-2xl font-bold">EMERGENCY ACTIVE</h1>
          <Button size="icon" variant="ghost" className="text-destructive-foreground hover:bg-white/10" onClick={() => setMuted((m) => !m)}>
            {muted ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6 animate-pulse" />}
          </Button>
        </div>
        <p className="mx-auto mt-2 max-w-2xl text-center text-sm opacity-90">Siren is sounding. Tap any button below to call or message — your location is pre-filled.</p>
      </div>

      <div className="mx-auto max-w-2xl space-y-4 px-4 py-6">
        {/* Location summary */}
        <div className="rounded-2xl border border-border bg-card p-4 shadow-soft">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Your live location</p>
          {coords ? (
            <a href={mapsLink(coords)} target="_blank" rel="noreferrer" className="font-heading text-lg font-semibold text-primary underline break-all">
              {mapsLink(coords)}
            </a>
          ) : (
            <p className="text-sm text-destructive">Location not available — please share manually.</p>
          )}
        </div>

        {/* Police call — most prominent */}
        <a href={telLink(policeNum)}>
          <button className="w-full rounded-3xl bg-destructive py-8 text-destructive-foreground shadow-emergency transition-smooth hover:scale-[1.02]">
            <Phone className="mx-auto mb-2 h-10 w-10" />
            <p className="font-heading text-3xl font-bold">CALL POLICE</p>
            <p className="text-base opacity-90">{policeNum}</p>
          </button>
        </a>

        {/* Send SMS to all contacts */}
        {allPhones.length > 0 && (
          <a href={smsLink(allPhones, message)}>
            <button className="w-full rounded-2xl bg-primary py-5 text-primary-foreground shadow-glow transition-smooth hover:scale-[1.01]">
              <Send className="mx-auto mb-1 h-7 w-7" />
              <p className="font-heading text-xl font-bold">SEND SMS TO ALL CONTACTS</p>
              <p className="text-xs opacity-90">{contacts.length} {contacts.length === 1 ? "contact" : "contacts"} • Tap your messaging app's send button</p>
            </button>
          </a>
        )}

        {/* Per-contact call & WhatsApp */}
        <div className="space-y-2">
          <p className="text-sm font-semibold">Trusted contacts</p>
          {contacts.length === 0 ? (
            <p className="rounded-2xl bg-card p-4 text-sm text-muted-foreground">No contacts saved. Add some after this.</p>
          ) : (
            contacts.map((c) => (
              <div key={c.id} className="flex items-center gap-2 rounded-2xl border border-border bg-card p-3 shadow-soft">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full gradient-primary text-primary-foreground">
                  {c.name[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="truncate font-semibold">{c.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{c.phone}</p>
                </div>
                <a href={telLink(c.phone)}>
                  <Button size="sm" className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    <Phone className="mr-1 h-4 w-4" /> Call
                  </Button>
                </a>
                <a href={whatsappLink(c.phone, message)} target="_blank" rel="noreferrer">
                  <Button size="sm" variant="outline">
                    <MessageCircle className="h-4 w-4" />
                  </Button>
                </a>
              </div>
            ))
          )}
        </div>

        {/* Message preview */}
        <details className="rounded-2xl border border-border bg-card p-4 text-sm">
          <summary className="cursor-pointer font-semibold">Message being sent</summary>
          <p className="mt-2 whitespace-pre-wrap text-muted-foreground">{message}</p>
        </details>

        <Button variant="ghost" className="w-full" onClick={() => navigate("/trip")}>
          <ArrowLeft className="mr-2 h-4 w-4" /> I'm safe — close emergency
        </Button>
      </div>
    </div>
  );
};

export default Emergency;
