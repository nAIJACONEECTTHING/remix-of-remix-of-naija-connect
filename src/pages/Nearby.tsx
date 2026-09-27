import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, Briefcase, ChevronDown, LocateFixed, MapPin, MessageCircle, Radar, SlidersHorizontal, Users, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { useDiscoveryProfiles } from "@/hooks/useDiscovery";

type NearbyProfile = {
  id: string; name: string; age: number; image: string; city: string; distance?: number; occupation?: string | null; verified: boolean;
};
const ageFrom = (dob: string) => {
  const birth = new Date(dob), today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  if (today.getMonth() < birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())) age -= 1;
  return age;
};
const positions = ["left-[12%] top-[20%]", "right-[12%] top-[29%]", "left-[24%] top-[52%]", "right-[22%] top-[62%]", "left-[44%] top-[12%]", "right-[39%] top-[47%]"];

export default function Nearby() {
  const navigate = useNavigate();
  const { data, isLoading, refetch } = useDiscoveryProfiles();
  const [selected, setSelected] = useState<NearbyProfile | null>(null);
  const [range, setRange] = useState<"5" | "15" | "50">("15");
  const profiles = useMemo(() => (data || []).map(profile => ({
    id: profile.user_id, name: profile.display_name, age: ageFrom(profile.date_of_birth), image: profile.photos?.[0]?.photo_url || "/placeholder.svg", city: profile.location_city || "Nearby", distance: profile.distance_km, occupation: profile.occupation, verified: profile.is_verified,
  })), [data]);

  return (
    <main className="relative min-h-[100dvh] overflow-hidden bg-background pb-24 lg:mx-auto lg:max-w-lg lg:border-x lg:border-border/50">
      <header className="relative z-30 flex items-center justify-between px-4 pb-3" style={{ paddingTop: "calc(env(safe-area-inset-top) + 14px)" }}>
        <div><p className="text-[10px] font-semibold uppercase text-tertiary">Live proximity</p><h1 className="mt-1 text-2xl font-semibold">Nearby</h1></div>
        <Button variant="glass" size="icon-sm" aria-label="Discovery settings" onClick={() => navigate("/discovery-settings")} className="rounded-full"><SlidersHorizontal strokeWidth={1.5} /></Button>
      </header>

      <div className="relative mx-3 h-[calc(100dvh-180px)] min-h-[510px] overflow-hidden rounded-[24px] border border-border/60 bg-card">
        <div className="absolute inset-0 opacity-70" style={{ backgroundImage: "linear-gradient(30deg, hsl(var(--border)/.35) 1px, transparent 1px), linear-gradient(150deg, hsl(var(--border)/.35) 1px, transparent 1px)", backgroundSize: "42px 24px", transform: "scale(1.6) rotateX(58deg) rotateZ(-2deg)" }} />
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-tertiary/5" />

        <div className="absolute left-1/2 top-[44%] h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full border border-tertiary/15" />
        <div className="absolute left-1/2 top-[44%] h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full border border-tertiary/25" />
        <motion.div animate={{ scale: [1, 1.45], opacity: [.5, 0] }} transition={{ repeat: Infinity, duration: 2.4 }} className="absolute left-1/2 top-[44%] h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full border border-tertiary" />
        <div className="absolute left-1/2 top-[44%] z-10 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-tertiary text-tertiary-foreground shadow-glow-success"><LocateFixed strokeWidth={1.5} /></div>
        <svg aria-hidden="true" className="absolute inset-0 h-full w-full opacity-70" viewBox="0 0 390 620" preserveAspectRatio="none"><path d="M195 272 C 140 232, 106 170, 70 138 S 280 130, 312 205 S 258 350, 291 402" fill="none" stroke="hsl(var(--tertiary))" strokeWidth="2" strokeDasharray="5 9" /></svg>

        {isLoading ? <div className="absolute inset-0 grid place-items-center"><Radar className="h-10 w-10 animate-pulse text-tertiary" strokeWidth={1.5} /></div> : profiles.slice(0, 6).map((profile, index) => (
          <Button key={profile.id} variant="ghost" onClick={() => setSelected(profile)} className={`absolute z-20 h-auto w-auto rounded-full p-0 ${positions[index]}`} aria-label={`View ${profile.name}`}>
            <motion.span animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 2.8, delay: index * .2 }} className="relative block h-14 w-14 rounded-full border-2 border-tertiary bg-card p-0.5 shadow-glow-success">
              <img src={profile.image} alt={profile.name} className="h-full w-full rounded-full object-cover" />
              <span className="absolute -bottom-1 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-tertiary bg-card" />
            </motion.span>
          </Button>
        ))}

        {!isLoading && profiles.length === 0 && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center px-10 text-center">
            <div className="glass mb-5 grid h-20 w-20 place-items-center rounded-full"><Users className="h-8 w-8 text-tertiary" strokeWidth={1.5} /></div>
            <h2 className="text-xl font-semibold">No one in range yet</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Keep location access on. New nearby profiles will appear here automatically.</p>
            <Button variant="glass" className="mt-6 rounded-full" onClick={() => refetch()}>Scan again</Button>
          </div>
        )}

        <div className="absolute inset-x-3 bottom-3 z-30 glass-heavy rounded-2xl p-3">
          <div className="flex items-center justify-between"><div className="flex items-center gap-2"><Radar className="h-4 w-4 text-tertiary" strokeWidth={1.5} /><span className="text-xs font-medium">Discovery radius</span></div><span className="text-[11px] text-muted-foreground">Lagos area</span></div>
          <div className="mt-3 grid grid-cols-3 gap-2">{(["5", "15", "50"] as const).map(value => <Button key={value} variant={range === value ? "success" : "glass"} size="sm" onClick={() => setRange(value)} className="h-9 rounded-xl text-xs">{value} km</Button>)}</div>
        </div>
      </div>

      <AnimatePresence>{selected && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-end justify-center bg-background/70 backdrop-blur-sm" onClick={() => setSelected(null)}>
        <motion.section initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 28, stiffness: 300 }} onClick={event => event.stopPropagation()} className="glass-heavy w-full max-w-lg rounded-t-[28px] px-5 pb-7 pt-3">
          <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-foreground/20" />
          <div className="flex items-center gap-4"><img src={selected.image} alt={selected.name} className="h-20 w-20 rounded-2xl object-cover" /><div className="min-w-0 flex-1"><div className="flex items-center gap-2"><h2 className="truncate text-2xl font-semibold">{selected.name}, {selected.age}</h2>{selected.verified && <BadgeCheck className="h-5 w-5 shrink-0 text-primary" strokeWidth={1.5} />}</div><p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-3.5 w-3.5" strokeWidth={1.5} />{selected.distance ? `${selected.distance} km` : "Nearby"} · {selected.city}</p></div><Button variant="ghost" size="icon-sm" aria-label="Close" className="rounded-full" onClick={() => setSelected(null)}><X strokeWidth={1.5} /></Button></div>
          <div className="mt-5 flex flex-wrap gap-2"><span className="glass rounded-full px-3 py-1.5 text-xs">{selected.distance ? `${selected.distance} KM` : "NEARBY"}</span>{selected.occupation && <span className="glass flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs"><Briefcase className="h-3 w-3" strokeWidth={1.5} />{selected.occupation}</span>}</div>
          <Button className="mt-6 w-full rounded-full" onClick={() => navigate("/messages")}><MessageCircle strokeWidth={1.5} />Message {selected.name}</Button>
        </motion.section>
      </motion.div>}</AnimatePresence>
      <BottomNav />
    </main>
  );
}
