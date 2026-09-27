import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, PanInfo, useMotionValue, useTransform } from "framer-motion";
import { BadgeCheck, ChevronDown, ChevronLeft, Heart, MapPin, RotateCcw, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ExpandedSwipeProfile } from "@/components/ExpandedSwipeProfile";
import { MatchModal } from "@/components/MatchModal";
import { useToast } from "@/hooks/use-toast";
import { DiscoveryProfile, useDiscoveryProfiles, useSwipe } from "@/hooks/useDiscovery";

const SWIPE_THRESHOLD = 82;
const VELOCITY_THRESHOLD = 420;
const preloadImage = (src: string) => { const image = new Image(); image.src = src; };
const ageFrom = (dob: string) => {
  const birth = new Date(dob), today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  if (today.getMonth() < birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())) age -= 1;
  return age;
};

export default function Encounters() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: profiles, isLoading, refetch } = useDiscoveryProfiles(false);
  const swipe = useSwipe();
  const [swipedIds, setSwipedIds] = useState<string[]>([]);
  const [lastSwipedId, setLastSwipedId] = useState<string | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [matched, setMatched] = useState<DiscoveryProfile | null>(null);

  const remaining = useMemo(() => (profiles || []).filter(profile => !swipedIds.includes(profile.user_id)), [profiles, swipedIds]);
  const current = remaining[0];

  useEffect(() => {
    remaining.slice(1, 3).forEach(profile => profile.photos?.forEach(photo => preloadImage(photo.photo_url)));
  }, [remaining]);

  const handleSwipe = useCallback(async (direction: "left" | "right" | "up") => {
    const profile = remaining[0];
    if (!profile) return;
    setPhotoIndex(0);
    setSwipedIds(ids => [...ids, profile.user_id]);
    setLastSwipedId(profile.user_id);
    try {
      const result = await swipe.mutateAsync({ targetUserId: profile.user_id, action: direction === "right" ? "like" : direction === "up" ? "super_like" : "pass" });
      if (result.isMatch) setMatched(profile);
    } catch (error: any) {
      setSwipedIds(ids => ids.filter(id => id !== profile.user_id));
      toast({ title: "Action failed", description: error.message || "Please try again", variant: "destructive" });
    }
  }, [remaining, swipe, toast]);

  const undo = () => {
    if (!lastSwipedId) return;
    setSwipedIds(ids => ids.filter(id => id !== lastSwipedId));
    setLastSwipedId(null);
  };

  if (isLoading) return (
    <main className="fixed inset-0 grid place-items-center bg-background">
      <div className="text-center"><div className="mx-auto h-9 w-9 animate-spin rounded-full border border-border border-t-primary" /><p className="mt-4 text-sm text-muted-foreground">Finding people nearby</p></div>
    </main>
  );

  return (
    <main className="fixed inset-0 overflow-hidden bg-background lg:inset-y-4 lg:left-1/2 lg:w-[440px] lg:-translate-x-1/2 lg:rounded-[28px] lg:border lg:border-border/60 lg:shadow-elevated">
      <MatchModal isOpen={Boolean(matched)} onClose={() => setMatched(null)} onSendMessage={() => navigate("/messages")} onKeepSwiping={() => setMatched(null)} currentUserPhoto="/placeholder.svg" matchedUserPhoto={matched?.photos?.[0]?.photo_url || "/placeholder.svg"} matchedUserName={matched?.display_name || "Your match"} />

      <header className="absolute inset-x-0 top-0 z-30 flex items-center justify-between px-4" style={{ paddingTop: "calc(env(safe-area-inset-top) + 12px)" }}>
        <Button variant="glass" size="icon-sm" aria-label="Back" onClick={() => navigate("/discover")} className="rounded-full"><ChevronLeft strokeWidth={1.5} /></Button>
        <div className="glass flex h-10 items-center gap-2 rounded-full px-4">
          <span className="h-1.5 w-1.5 rounded-full bg-success shadow-glow-success" />
          <span className="text-[11px] font-semibold uppercase text-foreground">Intimate</span>
        </div>
        <Button variant="glass" size="icon-sm" aria-label="Discovery settings" onClick={() => navigate("/discovery-settings")} className="rounded-full"><SlidersHorizontal strokeWidth={1.5} /></Button>
      </header>

      <section className="absolute inset-0 p-2.5 pb-[104px] pt-[68px]">
        <AnimatePresence mode="popLayout">
          {!current ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-heavy flex h-full flex-col items-center justify-center rounded-[24px] px-10 text-center">
              <div className="relative mb-6 grid h-24 w-24 place-items-center">
                <div className="absolute inset-0 rounded-full border border-primary/20" />
                <div className="absolute inset-3 rounded-full border border-primary/30" />
                <Heart className="h-8 w-8 text-primary" strokeWidth={1.5} />
              </div>
              <h1 className="text-2xl font-semibold">That’s everyone for now</h1>
              <p className="mt-2 max-w-[250px] text-sm leading-6 text-muted-foreground">Your filters are active. Refresh later or widen your discovery range.</p>
              <Button onClick={() => refetch()} className="mt-7 rounded-full px-8">Refresh discovery</Button>
            </motion.div>
          ) : (
            <>
              {remaining.slice(1, 3).reverse().map((profile, index) => (
                <div key={profile.user_id} className="absolute inset-2.5 bottom-[104px] top-[68px] overflow-hidden rounded-[24px] border border-border/50" style={{ transform: `scale(${0.94 + index * .025}) translateY(${12 - index * 5}px)`, opacity: .4 + index * .22 }}>
                  <img src={profile.photos?.[0]?.photo_url || "/placeholder.svg"} alt="" className="h-full w-full object-cover" />
                </div>
              ))}
              <SwipeCard key={current.user_id} profile={current} photoIndex={photoIndex} setPhotoIndex={setPhotoIndex} onExpand={() => setExpanded(true)} onSwipe={handleSwipe} />
              <ExpandedSwipeProfile profile={current} isExpanded={expanded} onClose={() => setExpanded(false)} onLike={() => { setExpanded(false); handleSwipe("right"); }} onPass={() => { setExpanded(false); handleSwipe("left"); }} onSuperLike={() => { setExpanded(false); handleSwipe("up"); }} calculateAge={ageFrom} />
            </>
          )}
        </AnimatePresence>
      </section>

      <div className="absolute inset-x-0 bottom-0 z-30 flex items-center justify-center gap-5 pb-7 pt-3" style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 22px)" }}>
        <Button variant="glass" size="icon" aria-label="Undo" disabled={!lastSwipedId} onClick={undo} className="rounded-full"><RotateCcw className="text-gold" strokeWidth={1.5} /></Button>
        <Button variant="glass" size="icon-lg" aria-label="Pass" disabled={!current || swipe.isPending} onClick={() => handleSwipe("left")} className="rounded-full border-destructive/25"><X className="h-7 w-7 text-destructive" strokeWidth={1.5} /></Button>
        <Button size="icon-lg" aria-label="Like" disabled={!current || swipe.isPending} onClick={() => handleSwipe("right")} className="rounded-full bg-primary shadow-glow-primary"><Heart className="h-7 w-7 fill-current" strokeWidth={1.5} /></Button>
        <Button variant="glass" size="icon" aria-label="Super like" disabled={!current || swipe.isPending} onClick={() => handleSwipe("up")} className="rounded-full border-tertiary/25"><Sparkles className="text-tertiary" strokeWidth={1.5} /></Button>
      </div>
    </main>
  );
}

interface SwipeCardProps {
  profile: DiscoveryProfile;
  photoIndex: number;
  setPhotoIndex: (value: number) => void;
  onExpand: () => void;
  onSwipe: (direction: "left" | "right" | "up") => void;
}

const SwipeCard = memo(function SwipeCard({ profile, photoIndex, setPhotoIndex, onExpand, onSwipe }: SwipeCardProps) {
  const x = useMotionValue(0), y = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-10, 10]);
  const likeOpacity = useTransform(x, [0, SWIPE_THRESHOLD], [0, 1]);
  const passOpacity = useTransform(x, [-SWIPE_THRESHOLD, 0], [1, 0]);
  const superOpacity = useTransform(y, [-SWIPE_THRESHOLD, 0], [1, 0]);
  const photos = profile.photos || [];
  const count = Math.max(photos.length, 1);
  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x > SWIPE_THRESHOLD || info.velocity.x > VELOCITY_THRESHOLD) onSwipe("right");
    else if (info.offset.x < -SWIPE_THRESHOLD || info.velocity.x < -VELOCITY_THRESHOLD) onSwipe("left");
    else if (info.offset.y < -SWIPE_THRESHOLD || info.velocity.y < -VELOCITY_THRESHOLD) onSwipe("up");
  };
  const handleTap = (event: React.MouseEvent) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const localX = event.clientX - bounds.left;
    if (event.clientY - bounds.top > bounds.height * .73) onExpand();
    else if (localX < bounds.width * .3 && photoIndex > 0) setPhotoIndex(photoIndex - 1);
    else if (localX > bounds.width * .7 && photoIndex < count - 1) setPhotoIndex(photoIndex + 1);
  };

  return (
    <motion.article className="absolute inset-2.5 bottom-[104px] top-[68px] cursor-grab overflow-hidden rounded-[24px] border border-border/60 bg-card shadow-elevated active:cursor-grabbing" style={{ x, y, rotate, zIndex: 12 }} drag dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }} dragElastic={.72} onDragEnd={handleDragEnd} onClick={handleTap} exit={{ scale: .94, opacity: 0 }}>
      <img src={photos[photoIndex]?.photo_url || photos[0]?.photo_url || "/placeholder.svg"} alt={profile.display_name} className="h-full w-full object-cover" draggable={false} />
      <div className="absolute inset-x-0 top-0 z-20 flex gap-1.5 p-3">{Array.from({ length: count }).map((_, index) => <span key={index} className={`h-0.5 flex-1 rounded-full ${index === photoIndex ? "bg-foreground" : "bg-foreground/25"}`} />)}</div>
      <motion.div style={{ opacity: likeOpacity }} className="absolute inset-0 bg-success/15" />
      <motion.div style={{ opacity: passOpacity }} className="absolute inset-0 bg-destructive/15" />
      <motion.div style={{ opacity: superOpacity }} className="absolute inset-0 bg-tertiary/15" />
      <motion.div style={{ opacity: likeOpacity }} className="absolute left-5 top-14 z-20 rotate-[-8deg] rounded border-2 border-success px-4 py-2 text-xl font-bold text-success">LIKE</motion.div>
      <motion.div style={{ opacity: passOpacity }} className="absolute right-5 top-14 z-20 rotate-[8deg] rounded border-2 border-destructive px-4 py-2 text-xl font-bold text-destructive">PASS</motion.div>
      <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-background via-background/75 to-transparent px-5 pb-5 pt-28">
        <div className="flex items-center gap-2"><h1 className="text-[30px] font-semibold leading-none text-foreground">{profile.display_name}, {ageFrom(profile.date_of_birth)}</h1>{profile.is_verified && <BadgeCheck className="h-5 w-5 text-primary" strokeWidth={1.5} />}</div>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-foreground/70"><MapPin className="h-3.5 w-3.5" strokeWidth={1.5} />{profile.location_city || "Nearby"}{profile.distance_km ? ` · ${profile.distance_km} km` : ""}</p>
        {profile.bio && <p className="mt-2 line-clamp-2 text-[13px] leading-5 text-foreground/55">{profile.bio}</p>}
        <button onClick={event => { event.stopPropagation(); onExpand(); }} className="mt-3 flex items-center gap-1 text-[11px] font-medium text-foreground/65"><ChevronDown className="h-3.5 w-3.5" strokeWidth={1.5} />View profile</button>
      </div>
    </motion.article>
  );
});
