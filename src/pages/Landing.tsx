import { Link } from "react-router-dom";
import { Shield, Mic, MapPin, PhoneCall, Heart, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

const Landing = () => {
  const { user } = useAuth();
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2 font-heading text-2xl font-bold text-primary">
          <Shield className="h-7 w-7" /> SafeHer
        </div>
        <Link to={user ? "/dashboard" : "/auth"}>
          <Button variant="ghost">{user ? "Open dashboard" : "Sign in"}</Button>
        </Link>
      </header>

      <section className="gradient-hero">
        <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
          <div className="grid items-center gap-10 md:grid-cols-2">
            <div className="animate-fade-in-up">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-card/70 px-4 py-1.5 text-sm font-medium text-primary backdrop-blur">
                <Heart className="h-4 w-4" /> Built for women, by people who care
              </div>
              <h1 className="font-heading text-5xl font-bold leading-tight text-foreground md:text-6xl">
                Your voice is the<br /><span className="text-primary">safest alarm.</span>
              </h1>
              <p className="mt-5 max-w-lg text-lg text-muted-foreground">
                Shout your secret safe word and SafeHer instantly alerts your trusted contacts and the police with your live location — no fumbling for a phone.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to={user ? "/dashboard" : "/auth"}>
                  <Button size="lg" className="rounded-full px-8 text-base shadow-glow">
                    Get protected — it's free
                  </Button>
                </Link>
                <a href="#how">
                  <Button size="lg" variant="outline" className="rounded-full px-8 text-base">
                    How it works
                  </Button>
                </a>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">No paid services. Works on any modern phone browser.</p>
            </div>

            <div className="relative">
              <div className="mx-auto flex aspect-square w-full max-w-md items-center justify-center rounded-full bg-card shadow-soft">
                <div className="flex h-72 w-72 items-center justify-center rounded-full gradient-primary shadow-glow">
                  <div className="flex h-56 w-56 flex-col items-center justify-center rounded-full bg-card/95 text-center">
                    <Mic className="mb-2 h-12 w-12 text-primary animate-pulse-listen" />
                    <p className="font-heading text-lg font-semibold">Listening for</p>
                    <p className="font-heading text-2xl font-bold text-primary">"help me"</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-center font-heading text-4xl font-bold">How SafeHer keeps you safe</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-muted-foreground">
          Four simple steps. Built to work the moment seconds matter.
        </p>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Shield, title: "Set up in 2 minutes", text: "Create an account, add your trusted contacts and pick a safe word only you know." },
            { icon: MapPin, title: "Start a trip", text: "Heading out? Tap 'Going Out' — SafeHer starts listening and tracks your live location." },
            { icon: Mic, title: "Shout your safe word", text: "If you feel unsafe, just say your word out loud. The app hears it and triggers." },
            { icon: PhoneCall, title: "One tap to call & alert", text: "A loud siren sounds and your phone dialer + SMS app open pre-filled with your location." },
          ].map((s, i) => (
            <div key={i} className="rounded-3xl border border-border bg-card p-6 shadow-soft transition-smooth hover:-translate-y-1 hover:shadow-glow">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl gradient-primary text-primary-foreground">
                <s.icon className="h-6 w-6" />
              </div>
              <h3 className="font-heading text-xl font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-secondary/40">
        <div className="mx-auto max-w-4xl px-6 py-16 text-center">
          <AlertTriangle className="mx-auto h-10 w-10 text-primary" />
          <h2 className="mt-4 font-heading text-3xl font-bold">Be ready before you need to be.</h2>
          <p className="mt-3 text-muted-foreground">Set up your safe word and contacts now — so you never have to think when it matters most.</p>
          <Link to={user ? "/dashboard" : "/auth"}>
            <Button size="lg" className="mt-6 rounded-full px-10 text-base shadow-glow">Start now — free</Button>
          </Link>
        </div>
      </section>

      <footer className="border-t border-border bg-background py-8 text-center text-sm text-muted-foreground">
        <p>SafeHer — Your safety, always within reach. Emergency? Call 100.</p>
      </footer>
    </div>
  );
};

export default Landing;
