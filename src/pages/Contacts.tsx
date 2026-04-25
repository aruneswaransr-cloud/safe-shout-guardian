import { useEffect, useState } from "react";
import { Plus, Trash2, Phone, Users } from "lucide-react";
import { z } from "zod";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const schema = z.object({
  name: z.string().trim().min(1, "Name required").max(80),
  phone: z.string().trim().min(7, "Enter a valid phone").max(20).regex(/^[+0-9\s\-()]+$/, "Only numbers and + allowed"),
  relationship: z.string().trim().max(40).optional().or(z.literal("")),
});

const Contacts = () => {
  const { user } = useAuth();
  const [list, setList] = useState<any[]>([]);
  const [open, setOpen] = useState(false);

  const load = async () => {
    if (!user) return;
    const { data } = await supabase.from("trusted_contacts").select("*").eq("user_id", user.id).order("created_at");
    setList(data ?? []);
  };
  useEffect(() => { load(); }, [user]);

  const handleAdd = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const parsed = schema.safeParse({
      name: fd.get("name"),
      phone: fd.get("phone"),
      relationship: fd.get("relationship"),
    });
    if (!parsed.success) return toast.error(parsed.error.issues[0].message);
    if (list.length >= 5) return toast.error("You can have up to 5 contacts");
    const { error } = await supabase.from("trusted_contacts").insert({
      user_id: user!.id,
      name: parsed.data.name,
      phone: parsed.data.phone,
      relationship: parsed.data.relationship || null,
    });
    if (error) return toast.error(error.message);
    toast.success("Contact added");
    setOpen(false);
    load();
  };

  const handleDelete = async (id: string) => {
    await supabase.from("trusted_contacts").delete().eq("id", id);
    toast.success("Removed");
    load();
  };

  return (
    <AppLayout>
      <div className="animate-fade-in-up">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="font-heading text-3xl font-bold">Trusted contacts</h1>
            <p className="text-sm text-muted-foreground">These people will get an alert when you trigger SafeHer.</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button disabled={list.length >= 5}><Plus className="mr-2 h-4 w-4" />Add</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add a trusted contact</DialogTitle></DialogHeader>
              <form onSubmit={handleAdd} className="space-y-4">
                <div><Label htmlFor="n">Name</Label><Input id="n" name="name" required maxLength={80} /></div>
                <div><Label htmlFor="p">Phone (with country code)</Label><Input id="p" name="phone" required placeholder="+91 9876543210" maxLength={20} /></div>
                <div><Label htmlFor="r">Relationship (optional)</Label><Input id="r" name="relationship" placeholder="Mom, Brother…" maxLength={40} /></div>
                <Button type="submit" className="w-full">Add contact</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {list.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border bg-card/50 p-10 text-center">
            <Users className="mx-auto h-10 w-10 text-muted-foreground" />
            <p className="mt-3 font-heading text-lg font-semibold">No contacts yet</p>
            <p className="text-sm text-muted-foreground">Add up to 5 people who should be alerted in an emergency.</p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {list.map((c) => (
              <div key={c.id} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft">
                <div className="flex h-12 w-12 items-center justify-center rounded-full gradient-primary text-primary-foreground">
                  {c.name[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-heading font-semibold truncate">{c.name}</p>
                  <p className="text-sm text-muted-foreground truncate">{c.phone}{c.relationship ? ` • ${c.relationship}` : ""}</p>
                </div>
                <a href={`tel:${c.phone}`}><Button size="icon" variant="ghost"><Phone className="h-4 w-4" /></Button></a>
                <Button size="icon" variant="ghost" onClick={() => handleDelete(c.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
              </div>
            ))}
          </div>
        )}
        <p className="mt-4 text-xs text-muted-foreground">{list.length}/5 contacts</p>
      </div>
    </AppLayout>
  );
};

export default Contacts;
