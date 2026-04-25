import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Shield, Mic, MapPin, Users, AlertTriangle, ArrowRight } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

const Dashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [contactCount, setContactCount] = useState(0);
  const [activeTrip, setActiveTrip] = useState<any>(null);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [{ data: p }, { count }, { data: trips }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
        supabase.from("trusted_contacts").select("*", { count: "exact", head: true }).eq("user_id", user.id),
        supabase.from("trips").select("*").eq("user_id", user.id).eq("status", "active").order("started_at", { ascending: false }).limit(1),
      ]);
      setProfile(p);
      setContactCount(count ?? 0);
      setActiveTrip(trips?.[0] ?? null);
    })();
  }, [user]);

  const ready = (profile?.full_name?.length ?? 0) > 0 && contactCount > 0;

  return (
    <AppLayout>
      <div className="animate-fade-in-up space-y-6">
        <div>
          <p className="text-sm text-muted-foreground">Hello,</p>
          <h1 className="font-heading text-3xl font-bold">{profile?.full_name || "friend"} 💜</h1>
        </div>

        {!ready && (
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5">
            <p className="font-heading text-lg font-semibold">Finish setting up</p>
            <p className="mt-1 text-sm text-muted-foreground">Add your name and at least one trusted contact so SafeHer can protect you.</p>
            <div className="mt-3 flex gap-2">
              <Link to="/profile"><Button size="sm" variant="outline">Update profile</Button></Link>
              <Link to="/contacts"><Button size="sm">Add contacts</Button></Link>
            </div>
          </div>
        )}

        {/* SOS / Going out */}
        <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-soft">
          {activeTrip ? (
            <>
              <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-success/10 px-4 py-1 text-sm font-medium text-success">
                <span className="h-2 w-2 rounded-full bg-success animate-pulse" /> Trip active
              </div>
              <h2 className="font-heading text-2xl font-bold">SafeHer is listening</h2>
              <p className="mt-2 text-sm text-muted-foreground">Shout your safe word "{profile?.safe_word}" to trigger an alert.</p>
              <Link to="/trip">
                <Button size="lg" className="mt-6 rounded-full px-8">Open trip view <ArrowRight className="ml-2 h-4 w-4" /></Button>
              </Link>
            </>
          ) : (
            <>
              <Mic className="mx-auto mb-3 h-12 w-12 text-primary" />
              <h2 className="font-heading text-2xl font-bold">Going out?</h2>
              <p className="mt-2 text-sm text-muted-foreground">Start a trip — SafeHer will listen for your safe word and track your location.</p>
              <Link to="/trip">
                <Button size="lg" className="mt-6 rounded-full px-10 shadow-glow" disabled={!ready}>
                  Start trip
                </Button>
              </Link>
              {!ready && <p className="mt-3 text-xs text-muted-foreground">Complete setup first</p>}
            </>
          )}
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Link to="/contacts" className="rounded-2xl border border-border bg-card p-5 shadow-soft transition-smooth hover:-translate-y-0.5">
            <Users className="h-6 w-6 text-primary" />
            <p className="mt-3 font-heading text-2xl font-bold">{contactCount}</p>
            <p className="text-sm text-muted-foreground">Trusted contacts</p>
          </Link>
          <Link to="/profile" className="rounded-2xl border border-border bg-card p-5 shadow-soft transition-smooth hover:-translate-y-0.5">
            <Shield className="h-6 w-6 text-primary" />
            <p className="mt-3 font-heading text-base font-bold">"{profile?.safe_word || '—'}"</p>
            <p className="text-sm text-muted-foreground">Safe word</p>
          </Link>
          <Link to="/profile" className="rounded-2xl border border-border bg-card p-5 shadow-soft transition-smooth hover:-translate-y-0.5">
            <AlertTriangle className="h-6 w-6 text-destructive" />
            <p className="mt-3 font-heading text-2xl font-bold">{profile?.police_number || "100"}</p>
            <p className="text-sm text-muted-foreground">Police number</p>
          </Link>
        </div>

        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 text-destructive" />
            <div>
              <p className="font-heading font-semibold text-destructive">In immediate danger?</p>
              <p className="mt-1 text-sm text-muted-foreground">You can trigger the panic alert any time from the trip view. Or call <a href="tel:100" className="font-semibold text-destructive underline">100</a> directly.</p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default Dashboard;
