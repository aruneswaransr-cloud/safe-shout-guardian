import { useEffect, useState } from "react";
import { AlertTriangle, MapPin, Clock } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

const History = () => {
  const { user } = useAuth();
  const [trips, setTrips] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [{ data: t }, { data: a }] = await Promise.all([
        supabase.from("trips").select("*").eq("user_id", user.id).order("started_at", { ascending: false }).limit(20),
        supabase.from("alerts").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(20),
      ]);
      setTrips(t ?? []);
      setAlerts(a ?? []);
    })();
  }, [user]);

  return (
    <AppLayout>
      <div className="animate-fade-in-up space-y-8">
        <div>
          <h1 className="font-heading text-3xl font-bold">History</h1>
          <p className="text-sm text-muted-foreground">Your past trips and triggered alerts.</p>
        </div>

        <section>
          <h2 className="mb-3 font-heading text-xl font-semibold flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-destructive" /> Alerts</h2>
          {alerts.length === 0 ? (
            <p className="rounded-2xl bg-card p-4 text-sm text-muted-foreground">No alerts yet — stay safe!</p>
          ) : (
            <div className="space-y-2">
              {alerts.map((a) => (
                <div key={a.id} className="rounded-2xl border border-border bg-card p-4 shadow-soft">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold capitalize">{a.trigger_type} trigger</p>
                    <p className="text-xs text-muted-foreground"><Clock className="mr-1 inline h-3 w-3" />{new Date(a.created_at).toLocaleString()}</p>
                  </div>
                  {a.latitude && (
                    <a href={`https://maps.google.com/?q=${a.latitude},${a.longitude}`} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs text-primary underline">
                      <MapPin className="h-3 w-3" /> View location
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="mb-3 font-heading text-xl font-semibold">Trips</h2>
          {trips.length === 0 ? (
            <p className="rounded-2xl bg-card p-4 text-sm text-muted-foreground">No trips yet.</p>
          ) : (
            <div className="space-y-2">
              {trips.map((t) => (
                <div key={t.id} className="flex items-center justify-between rounded-2xl border border-border bg-card p-4 shadow-soft">
                  <div>
                    <p className="font-semibold">{t.destination || "Trip"}</p>
                    <p className="text-xs text-muted-foreground">{new Date(t.started_at).toLocaleString()}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${t.status === "active" ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"}`}>
                    {t.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
};

export default History;
