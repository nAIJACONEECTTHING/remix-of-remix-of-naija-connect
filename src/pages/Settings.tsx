import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft, ChevronRight, Bell, Shield, Eye, HelpCircle, FileText,
  Trash2, LogOut, Crown, User, MapPin, Lock, Smartphone, Loader2, Sparkles,
  Brain, BrainCircuit, UserX, Palette, Languages,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/hooks/useAuth";
import { useProfile, useUpdateProfile } from "@/hooks/useProfile";
import { useToast } from "@/hooks/use-toast";
import { useAIPreferences, AIPreferenceLevel } from "@/hooks/useAIPreferences";
import { useBlockedUsers, useUnblockUser } from "@/hooks/useBlocking";
import { supabase } from "@/integrations/supabase/client";

interface RowProps {
  icon: any;
  label: string;
  description?: string;
  onClick?: () => void;
  hasSwitch?: boolean;
  switchValue?: boolean;
  onSwitchChange?: (v: boolean) => void;
  isPremium?: boolean;
  danger?: boolean;
  iconColor?: string;
  iconBg?: string;
}

const Row = ({ icon: Icon, label, description, onClick, hasSwitch, switchValue, onSwitchChange, isPremium, danger, iconColor, iconBg }: RowProps) => (
  <motion.div
    whileTap={{ scale: hasSwitch ? 1 : 0.98 }}
    onClick={onClick}
    role={hasSwitch ? undefined : "button"}
    tabIndex={hasSwitch ? undefined : 0}
    onKeyDown={(event) => { if (!hasSwitch && (event.key === "Enter" || event.key === " ")) onClick?.(); }}
    className="w-full flex items-center gap-3.5 px-4 py-3.5 hover:bg-foreground/[0.04] transition-colors"
  >
    <div
      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
      style={{
        background: danger
          ? "hsl(var(--destructive) / 0.15)"
          : iconBg || "hsl(var(--primary) / 0.12)",
      }}
    >
      <Icon className="h-[18px] w-[18px]" strokeWidth={1.5}
        style={{ color: danger ? "hsl(var(--destructive))" : iconColor || "hsl(var(--primary-glow))" }}
      />
    </div>
    <div className="flex-1 text-left min-w-0">
      <div className="flex items-center gap-2">
        <span className={`text-[14px] font-semibold ${danger ? "text-destructive" : "text-foreground"}`}>{label}</span>
        {isPremium && (
          <span className="px-1.5 py-0.5 text-[9px] font-bold rounded-full text-gold-foreground" style={{ background: "var(--gradient-gold)" }}>
            PRO
          </span>
        )}
      </div>
      {description && <p className="text-[12px] text-muted-foreground mt-0.5 truncate">{description}</p>}
    </div>
    {hasSwitch ? (
      <Switch checked={switchValue} onCheckedChange={onSwitchChange} />
    ) : (
      <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" strokeWidth={1.5} />
    )}
  </motion.div>
);

const Group = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="px-5 mb-5">
    <h2 className="text-[11px] font-bold text-muted-foreground uppercase tracking-[0.15em] mb-2.5 px-1">{title}</h2>
    <div className="surface-panel overflow-hidden divide-y divide-border/40">
      {children}
    </div>
  </div>
);

const AILevelSelector = ({ value, onChange }: { value: AIPreferenceLevel; onChange: (v: AIPreferenceLevel) => void }) => {
  const levels: { value: AIPreferenceLevel; label: string; icon: any }[] = [
    { value: "active", label: "Active", icon: BrainCircuit },
    { value: "normal", label: "Normal", icon: Brain },
    { value: "off", label: "Off", icon: Sparkles },
  ];
  return (
      <div className="px-5 mb-5">
      <h2 className="text-[11px] font-bold text-muted-foreground uppercase tracking-[0.15em] mb-2.5 px-1">AI Level</h2>
      <div className="flex gap-2">
        {levels.map(l => {
          const active = value === l.value;
          return (
            <button key={l.value} onClick={() => onChange(l.value)}
              className="flex-1 flex flex-col items-center py-3.5 rounded-2xl"
              style={active
                ? { background: "var(--gradient-primary)", boxShadow: "0 6px 18px hsl(var(--primary) / 0.35)" }
                : { background: "hsl(var(--card) / 0.5)", border: "1px solid hsl(var(--border) / 0.4)" }}
            >
              <l.icon className={`h-4 w-4 mb-1 ${active ? "text-primary-foreground" : "text-muted-foreground"}`} strokeWidth={1.5} />
              <span className={`text-[12px] font-semibold ${active ? "text-primary-foreground" : "text-muted-foreground"}`}>{l.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

const Settings = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { signOut, user } = useAuth();
  const { data: profile } = useProfile();
  const { mutate: updateProfile } = useUpdateProfile();
  const { level: aiLevel, setLevel: setAILevel } = useAIPreferences();
  const { data: blockedUsers, isLoading: blockedLoading } = useBlockedUsers();
  const { mutate: unblockUser } = useUnblockUser();

  const [isSigningOut, setIsSigningOut] = useState(false);
  const [showBlockedModal, setShowBlockedModal] = useState(false);
  const [notifications, setNotifications] = useState({ matches: true, messages: true, likes: true, promotions: false });

  const handlePrivacyChange = async (key: string, value: boolean) => {
    if (!user) return;
    try {
      if (key === "showOnlineStatus") {
        await supabase.from("profiles").update({ last_active_at: value ? new Date().toISOString() : null }).eq("user_id", user.id);
      } else if (key === "isActive") {
        updateProfile({ is_active: value });
      }
      toast({ title: "Setting updated" });
    } catch {
      toast({ title: "Error", variant: "destructive" });
    }
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut();
      navigate("/");
    } catch {
      toast({ title: "Error signing out", variant: "destructive" });
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <div
      className="min-h-screen pb-28 settings-page"
      style={{ background: "var(--gradient-hero)" }}
    >
      {/* Header */}
      <header className="desktop-canvas flex items-center gap-3 px-4 pb-4 lg:px-0 lg:pt-10" style={{ paddingTop: "calc(env(safe-area-inset-top) + 12px)" }}>
          <motion.button whileTap={{ scale: 0.92 }} onClick={() => navigate(-1)} aria-label="Go back"
           className="disc-btn w-10 h-10">
           <ChevronLeft className="h-5 w-5 text-foreground" strokeWidth={1.5} />
        </motion.button>
         <h1 className="text-[20px] font-extrabold text-foreground tracking-tight">Settings</h1>
      </header>

      {/* Profile mini-card */}
       <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={() => navigate("/profile")}
         className="desktop-canvas mx-5 mb-5 w-[calc(100%-2.5rem)] surface-panel flex items-center gap-3.5 p-3.5 lg:mx-auto lg:w-full lg:px-0"
      >
        <div className="w-14 h-14 rounded-full p-[2.5px]" style={{ background: "var(--gradient-ring)" }}>
           <div className="w-full h-full rounded-full p-[2px] bg-background">
            <div className="w-full h-full rounded-full bg-muted overflow-hidden flex items-center justify-center">
              {profile?.display_name ? (
                 <span className="text-lg font-bold text-foreground">{profile.display_name[0]}</span>
              ) : (
                 <User className="h-6 w-6 text-muted-foreground" />
              )}
            </div>
          </div>
        </div>
        <div className="flex-1 text-left min-w-0">
           <p className="text-[15px] font-bold text-foreground truncate">{profile?.display_name || "Your Profile"}</p>
           <p className="text-[12px] text-muted-foreground truncate">{profile?.is_verified ? "Verified" : "Tap to view profile"}</p>
        </div>
         <ChevronRight className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} />
      </motion.button>

       <div className="desktop-canvas lg:grid lg:grid-cols-2 lg:gap-x-5 lg:items-start">
       <div>
       <Group title="Account">
        <Row icon={User} label="Edit Profile" description="Photos, bio, interests" onClick={() => navigate("/edit-profile")} />
        <Row icon={MapPin} label="Discovery" description="Location & preferences" onClick={() => navigate("/discovery-settings")} />
        <Row icon={Shield} label="Verification" description={profile?.is_verified ? "Verified ✓" : "Get verified badge"} onClick={() => navigate("/verification")} />
        <Row icon={Crown} label="Premium" description={profile?.subscription_tier === "free" ? "Upgrade now" : `${profile?.subscription_tier} member`} onClick={() => navigate("/premium")} isPremium />
      </Group>

      <Group title="Notifications">
        <Row icon={Bell} label="New Matches" hasSwitch switchValue={notifications.matches} onSwitchChange={v => setNotifications({ ...notifications, matches: v })} />
        <Row icon={Bell} label="Messages" hasSwitch switchValue={notifications.messages} onSwitchChange={v => setNotifications({ ...notifications, messages: v })} />
        <Row icon={Bell} label="Likes" hasSwitch switchValue={notifications.likes} onSwitchChange={v => setNotifications({ ...notifications, likes: v })} />
        <Row icon={Bell} label="Promotions" hasSwitch switchValue={notifications.promotions} onSwitchChange={v => setNotifications({ ...notifications, promotions: v })} />
      </Group>

      <AILevelSelector value={aiLevel} onChange={setAILevel} />

      <Group title="Privacy">
        <Row icon={Eye} label="Show Online Status" description="Let others see when active"
          hasSwitch switchValue={profile?.last_active_at !== null}
          onSwitchChange={v => handlePrivacyChange("showOnlineStatus", v)} />
        <Row icon={MapPin} label="Show in Discovery" description="Appear in swipe deck"
          hasSwitch switchValue={profile?.is_active !== false}
          onSwitchChange={v => handlePrivacyChange("isActive", v)} />
        <Row icon={Lock} label="Incognito Mode" description="Browse without being seen"
          hasSwitch switchValue={false} onSwitchChange={() => navigate("/premium")} isPremium />
        <Row icon={UserX} label="Blocked Users" description={`${blockedUsers?.length || 0} blocked`} onClick={() => setShowBlockedModal(true)} />
      </Group>
       </div>
       <div>

      <Group title="Appearance">
        <Row icon={Palette} label="Theme" description="System default" onClick={() => navigate("/appearance-settings")} />
        <Row icon={Languages} label="Language" description="English" onClick={() => navigate("/appearance-settings")} />
      </Group>

      <Group title="Support">
        <Row icon={Shield} label="Safety Center" description="Tips & emergency exit" onClick={() => navigate("/safety")} />
        <Row icon={HelpCircle} label="Help & Support" onClick={() => navigate("/support")} />
        <Row icon={FileText} label="Terms of Service" onClick={() => navigate("/terms")} />
        <Row icon={Shield} label="Privacy Policy" onClick={() => navigate("/privacy")} />
        <Row icon={Smartphone} label="App Version" description="2.0.0" />
      </Group>

      <Group title="Account Actions">
        <Row icon={LogOut} label="Sign Out" onClick={handleSignOut} danger />
        <Row icon={Trash2} label="Delete Account" description="Permanently delete data" onClick={() => toast({ title: "Contact support to delete your account" })} danger />
      </Group>
       </div>
       </div>

      {/* Blocked Users Modal */}
      <AnimatePresence>
        {showBlockedModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50" onClick={() => setShowBlockedModal(false)} />
            <motion.div
              initial={{ opacity: 0, y: "100%" }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl p-6 max-h-[70vh] overflow-y-auto border-t border-white/10"
              style={{ background: "var(--gradient-dark)" }}
            >
              <div className="w-12 h-1 bg-border rounded-full mx-auto mb-4" />
              <h3 className="text-lg font-bold text-foreground mb-4">Blocked Users</h3>
              {blockedLoading ? (
                <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
              ) : (blockedUsers || []).length === 0 ? (
                <div className="text-center py-10 text-muted-foreground">
                  <UserX className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p>No blocked users</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {(blockedUsers || []).map(b => (
                    <div key={b.id} className="flex items-center gap-3 p-3 rounded-2xl bg-foreground/[0.04]">
                      <img src={b.profile?.photo_url || "/placeholder.svg"} alt="" className="w-12 h-12 rounded-full object-cover" />
                      <div className="flex-1">
                        <p className="font-semibold text-foreground">{b.profile?.display_name}</p>
                        <p className="text-xs text-muted-foreground">Blocked {new Date(b.created_at).toLocaleDateString()}</p>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => unblockUser(b.blocked_id)}>Unblock</Button>
                    </div>
                  ))}
                </div>
              )}
              <Button variant="outline" className="w-full mt-4" onClick={() => setShowBlockedModal(false)}>Close</Button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      <div className="text-center py-8 pb-28">
        <p className="text-[13px] font-semibold text-muted-foreground">Intimate v1.0</p>
        <p className="text-[11px] text-muted-foreground/70 mt-1">Crafted by Pop Technologies</p>
      </div>
    </div>
  );
};

export default Settings;
