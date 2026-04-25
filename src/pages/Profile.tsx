import { useEffect, useState } from "react";
import { z } from "zod";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const schema = z.object({
  full_name: z.string().trim().min(1, "Name required").max(100),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  blood_group: z.string().trim().max(5).optional().or(z.literal("")),
  home_address: z.string().trim().max(300).optional().or(z.literal("")),
  safe_word: z.string().trim().min(2, "Safe word too short").max(40),
  police_number: z.string().trim().min(3).max(15).regex(/^[+0-9]+$/, "Numbers only"),
});

const Profile = () => {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle().then(({ data }) => setData(data));
  }, [user]);

  if (!data) return <AppLayout><p className="text-muted-foreground">Loading…</p></AppLayout>;

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const parsed = schema.safeParse({
      full_name: fd.get("full_name"),
      phone: fd.get("phone"),
      blood_group: fd.get("blood_group"),
      home_address: fd.get("home_address"),
      safe_word: fd.get("safe_word"),
      police_number: fd.get("police_number"),
    });
    if (!parsed.success) return toast.error(parsed.error.issues[0].message);
    setSaving(true);
    const { error } = await supabase.from("profiles").update({
      ...parsed.data,
      updated_at: new Date().toISOString(),
    }).eq("id", user!.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Saved");
    setData({ ...data, ...parsed.data });
  };

  return (
    <AppLayout>
      <div className="animate-fade-in-up max-w-2xl">
        <h1 className="font-heading text-3xl font-bold">Your profile</h1>
        <p className="text-sm text-muted-foreground">Personal info and emergency settings.</p>

        <form onSubmit={handleSave} className="mt-6 space-y-5 rounded-2xl border border-border bg-card p-6 shadow-soft">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><Label htmlFor="fn">Full name</Label><Input id="fn" name="full_name" defaultValue={data.full_name} required /></div>
            <div><Label htmlFor="ph">Phone</Label><Input id="ph" name="phone" defaultValue={data.phone ?? ""} placeholder="+91…" /></div>
            <div><Label htmlFor="bg">Blood group</Label><Input id="bg" name="blood_group" defaultValue={data.blood_group ?? ""} placeholder="O+" maxLength={5} /></div>
            <div><Label htmlFor="pn">Police number</Label><Input id="pn" name="police_number" defaultValue={data.police_number} required /></div>
          </div>
          <div><Label htmlFor="ad">Home address</Label><Textarea id="ad" name="home_address" defaultValue={data.home_address ?? ""} rows={2} /></div>

          <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
            <Label htmlFor="sw" className="text-primary">Your safe word</Label>
            <Input id="sw" name="safe_word" defaultValue={data.safe_word} required className="mt-1" />
            <p className="mt-2 text-xs text-muted-foreground">When SafeHer hears you say this word during a trip, it will instantly trigger an emergency alert. Pick something distinctive that you wouldn't say casually.</p>
          </div>

          <Button type="submit" disabled={saving} className="w-full">{saving ? "Saving…" : "Save changes"}</Button>
        </form>
      </div>
    </AppLayout>
  );
};

export default Profile;
