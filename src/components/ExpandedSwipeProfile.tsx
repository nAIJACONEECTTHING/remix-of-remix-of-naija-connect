import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, Briefcase, ChevronDown, Flag, GraduationCap, Heart, MapPin, MessageCircle, Ruler, Share2, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DiscoveryProfile } from "@/hooks/useDiscovery";

interface Props {
  profile: DiscoveryProfile;
  isExpanded: boolean;
  onClose: () => void;
  onLike: () => void;
  onPass: () => void;
  onSuperLike: () => void;
  calculateAge: (dob: string) => number;
}

export function ExpandedSwipeProfile({ profile, isExpanded, onClose, onLike, onPass, onSuperLike, calculateAge }: Props) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const photos = profile.photos || [];
  const distance = profile.distance_km;
  const info = [
    profile.occupation ? { icon: Briefcase, label: profile.occupation } : null,
    profile.education ? { icon: GraduationCap, label: profile.education } : null,
    profile.height_cm ? { icon: Ruler, label: `${profile.height_cm} cm` } : null,
  ].filter(Boolean);

  return <AnimatePresence>{isExpanded && (
    <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 300, damping: 30 }} className="fixed inset-0 z-[80] overflow-y-auto bg-background lg:left-1/2 lg:w-[440px] lg:-translate-x-1/2">
      <div className="relative h-[66dvh] min-h-[430px] overflow-hidden">
        <motion.img key={photoIndex} initial={{ opacity: .65, scale: 1.02 }} animate={{ opacity: 1, scale: 1 }} src={photos[photoIndex]?.photo_url || "/placeholder.svg"} alt={profile.display_name} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/35" />
        <div className="absolute inset-x-0 top-0 flex gap-2 overflow-x-auto px-4 pb-3" style={{ paddingTop: "calc(env(safe-area-inset-top) + 14px)" }}>
          {photos.map((photo, index) => <button key={photo.id} onClick={() => setPhotoIndex(index)} className={`h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 p-0.5 ${index === photoIndex ? "border-primary" : "border-foreground/25"}`}><img src={photo.photo_url} alt="" className="h-full w-full rounded-full object-cover" /></button>)}
        </div>
        <Button variant="glass" size="icon-sm" onClick={onClose} aria-label="Close profile" className="absolute right-4 rounded-full" style={{ top: "calc(env(safe-area-inset-top) + 16px)" }}><ChevronDown strokeWidth={1.5} /></Button>
        <div className="absolute inset-x-0 bottom-0 px-5 pb-6">
          <div className="flex items-center gap-2"><h1 className="text-[34px] font-semibold leading-none">{profile.display_name}, {calculateAge(profile.date_of_birth)}</h1>{profile.is_verified && <BadgeCheck className="h-6 w-6 text-primary" strokeWidth={1.5} />}</div>
          <p className="mt-3 flex items-center gap-1.5 text-sm text-foreground/70"><MapPin className="h-4 w-4" strokeWidth={1.5} />{profile.location_city || "Nearby"}{distance ? ` · ${distance} km away` : ""}</p>
        </div>
      </div>

      <div className="px-5 pb-32">
        {info.length > 0 && <div className="flex flex-wrap gap-2 py-5">{info.map(item => item && <span key={item.label} className="glass flex items-center gap-2 rounded-full px-3 py-2 text-xs text-foreground/75"><item.icon className="h-3.5 w-3.5" strokeWidth={1.5} />{item.label}</span>)}</div>}
        {profile.bio && <section className="border-t border-border/50 py-5"><p className="text-[10px] font-semibold uppercase text-primary">About</p><p className="mt-3 text-[15px] leading-7 text-foreground/75">{profile.bio}</p></section>}
        {profile.interests && profile.interests.length > 0 && <section className="border-t border-border/50 py-5"><p className="text-[10px] font-semibold uppercase text-primary">Interests</p><div className="mt-3 flex flex-wrap gap-2">{profile.interests.map(interest => <span key={interest.id} className="glass rounded-full px-3 py-2 text-xs">{interest.name}</span>)}</div></section>}
        {photos.length > 1 && <section className="border-t border-border/50 py-5"><div className="grid grid-cols-2 gap-2">{photos.slice(1).map((photo, index) => <button key={photo.id} onClick={() => { setPhotoIndex(index + 1); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="aspect-[3/4] overflow-hidden rounded-xl"><img src={photo.photo_url} alt="" className="h-full w-full object-cover" /></button>)}</div></section>}
        <div className="flex items-center justify-center gap-5 border-t border-border/50 py-6"><Button variant="ghost" size="sm"><Share2 strokeWidth={1.5} />Share</Button><Button variant="ghost" size="sm" className="text-destructive"><Flag strokeWidth={1.5} />Report</Button></div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 mx-auto flex max-w-lg items-center justify-center gap-4 bg-gradient-to-t from-background via-background to-transparent px-5 pt-8" style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 18px)" }}>
        <Button variant="glass" size="icon-lg" className="rounded-full border-destructive/25" aria-label="Pass" onClick={onPass}><X className="text-destructive" strokeWidth={1.5} /></Button>
        <Button variant="glass" size="icon" className="rounded-full border-tertiary/25" aria-label="Super like" onClick={onSuperLike}><Sparkles className="text-tertiary" strokeWidth={1.5} /></Button>
        <Button size="icon-lg" className="rounded-full shadow-glow-primary" aria-label="Like" onClick={onLike}><Heart className="fill-current" strokeWidth={1.5} /></Button>
        <Button variant="glass" size="icon" className="rounded-full" aria-label="Message"><MessageCircle strokeWidth={1.5} /></Button>
      </div>
    </motion.div>
  )}</AnimatePresence>;
}
