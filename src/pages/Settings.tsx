import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Bell,
  Shield,
  Eye,
  HelpCircle,
  FileText,
  Trash2,
  LogOut,
  Crown,
  User,
  MapPin,
  Lock,
  Smartphone,
  Loader2,
  Sparkles,
  Brain,
  BrainCircuit,
  UserX,
  Palette,
  Moon,
  Languages,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/hooks/useAuth";
import { useProfile, useUpdateProfile } from "@/hooks/useProfile";
import { useToast } from "@/hooks/use-toast";
import { useAIPreferences, AIPreferenceLevel } from "@/hooks/useAIPreferences";
import { useBlockedUsers, useUnblockUser } from "@/hooks/useBlocking";
import { supabase } from "@/integrations/supabase/client";

interface SettingItemProps {
  icon: any;
  label: string;
  description?: string;
  onClick?: () => void;
  hasSwitch?: boolean;
  switchValue?: boolean;
  onSwitchChange?: (value: boolean) => void;
  isPremium?: boolean;
  danger?: boolean;
  children?: React.ReactNode;
  disabled?: boolean;
}

const SettingItem = ({
  icon: Icon,
  label,
  description,
  onClick,
  hasSwitch,
  switchValue,
  onSwitchChange,
  isPremium,
  danger,
  children,
  disabled,
}: SettingItemProps) => {
  const content = (
    <>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
        danger ? "bg-destructive/10" : isPremium ? "bg-secondary/10" : "bg-muted"
      }`}>
        <Icon className={`h-5 w-5 ${
          danger ? "text-destructive" : isPremium ? "text-secondary" : "text-muted-foreground"
        }`} />
      </div>
      <div className="flex-1 text-left">
        <div className="flex items-center gap-2">
          <span className={`font-medium ${danger ? "text-destructive" : "text-foreground"}`}>
            {label}
          </span>
          {isPremium && <span className="px-2 py-0.5 text-[10px] font-bold bg-secondary/20 text-secondary rounded-full">Premium</span>}
        </div>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
        {children && <div className="mt-2">{children}</div>}
      </div>
      {!children && (
        hasSwitch ? (
          <Switch checked={switchValue} onCheckedChange={onSwitchChange} disabled={disabled} />
        ) : (
          <ChevronRight className="h-5 w-5 text-muted-foreground" />
        )
      )}
    </>
  );

  if (children) {
    return (
      <div className={`w-full flex items-start gap-4 p-4 rounded-2xl transition-colors ${
        danger ? "hover:bg-destructive/10" : "hover:bg-muted/50"
      }`}>
        {content}
      </div>
    );
  }

  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      disabled={disabled}
      className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-colors ${
        danger ? "hover:bg-destructive/10" : "hover:bg-muted/50"
      } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
    >
      {content}
    </motion.button>
  );
};

// AI Preference Level Selector
const AILevelSelector = ({ value, onChange }: { value: AIPreferenceLevel; onChange: (v: AIPreferenceLevel) => void }) => {
  const levels: { value: AIPreferenceLevel; label: string; icon: any; description: string }[] = [
    { value: "active", label: "Active", icon: BrainCircuit, description: "AI always suggests" },
    { value: "normal", label: "Normal", icon: Brain, description: "On-demand AI help" },
    { value: "off", label: "Off", icon: Sparkles, description: "No AI features" },
  ];

  return (
    <div className="flex gap-2 mt-2">
      {levels.map((level) => (
        <button
          key={level.value}
          onClick={() => onChange(level.value)}
          className={`flex-1 p-2 rounded-xl border text-center transition-all ${
            value === level.value
              ? "border-primary bg-primary/10 text-primary"
              : "border-border bg-muted/50 text-muted-foreground"
          }`}
        >
          <level.icon className="h-4 w-4 mx-auto mb-1" />
          <span className="text-xs font-medium block">{level.label}</span>
        </button>
      ))}
    </div>
  );
};

const Settings = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { signOut, user } = useAuth();
  const { data: profile } = useProfile();
  const { mutate: updateProfile, isPending: updatingProfile } = useUpdateProfile();
  const { level: aiLevel, setLevel: setAILevel } = useAIPreferences();
  const { data: blockedUsers, isLoading: blockedLoading } = useBlockedUsers();
  const { mutate: unblockUser } = useUnblockUser();
  
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [showBlockedModal, setShowBlockedModal] = useState(false);
  const [notifications, setNotifications] = useState({
    matches: true,
    messages: true,
    likes: true,
    promotions: false,
  });

  // Privacy settings from profile
  const handlePrivacyChange = async (key: string, value: boolean) => {
    if (!user) return;

    try {
      if (key === "showOnlineStatus") {
        // Update last_active_at to null to hide online status
        await supabase
          .from("profiles")
          .update({ last_active_at: value ? new Date().toISOString() : null })
          .eq("user_id", user.id);
      } else if (key === "isActive") {
        updateProfile({ is_active: value });
      }
      
      toast({
        title: "Setting updated",
        description: "Your privacy settings have been saved",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Could not update setting",
        variant: "destructive",
      });
    }
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut();
      navigate("/");
    } catch (error) {
      toast({
        title: "Error signing out",
        variant: "destructive",
      });
    } finally {
      setIsSigningOut(false);
    }
  };

  const handleDeleteAccount = () => {
    toast({
      title: "Delete Account",
      description: "Please contact support to delete your account.",
    });
  };

  const handleUnblock = (blockedId: string, name: string) => {
    unblockUser(blockedId, {
      onSuccess: () => {
        toast({
          title: "User unblocked",
          description: `${name} has been unblocked`,
        });
      },
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background pb-32">
      {/* Header */}
      <header className="px-4 py-4 pt-safe flex items-center gap-4 border-b border-border">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <h1 className="font-display text-lg font-bold text-foreground">Settings</h1>
      </header>

      <div className="flex-1 overflow-y-auto">
        {/* Account Section */}
        <section className="p-4">
          <h2 className="text-sm font-medium text-muted-foreground mb-2 px-4">Account</h2>
          <div className="space-y-1">
            <SettingItem
              icon={User}
              label="Edit Profile"
              description="Update your photos, bio, and interests"
              onClick={() => navigate("/profile")}
            />
            <SettingItem
              icon={MapPin}
              label="Discovery Settings"
              description="Location, age range, and preferences"
              onClick={() => navigate("/discovery-settings")}
            />
            <SettingItem
              icon={Shield}
              label="Verification"
              description={profile?.is_verified ? "Verified ✓" : "Get verified badge"}
              onClick={() => navigate("/verification")}
            />
            <SettingItem
              icon={Crown}
              label="Meet&Fvck Premium"
              description={profile?.subscription_tier === "free" ? "Upgrade now" : `${profile?.subscription_tier} member`}
              onClick={() => navigate("/premium")}
              isPremium
            />
          </div>
        </section>

        {/* Notifications Section */}
        <section className="p-4">
          <h2 className="text-sm font-medium text-muted-foreground mb-2 px-4">Notifications</h2>
          <div className="space-y-1">
            <SettingItem
              icon={Bell}
              label="New Matches"
              hasSwitch
              switchValue={notifications.matches}
              onSwitchChange={(value) => setNotifications({ ...notifications, matches: value })}
            />
            <SettingItem
              icon={Bell}
              label="Messages"
              hasSwitch
              switchValue={notifications.messages}
              onSwitchChange={(value) => setNotifications({ ...notifications, messages: value })}
            />
            <SettingItem
              icon={Bell}
              label="Likes"
              hasSwitch
              switchValue={notifications.likes}
              onSwitchChange={(value) => setNotifications({ ...notifications, likes: value })}
            />
            <SettingItem
              icon={Bell}
              label="Promotions & Tips"
              hasSwitch
              switchValue={notifications.promotions}
              onSwitchChange={(value) => setNotifications({ ...notifications, promotions: value })}
            />
          </div>
        </section>

        {/* AI Assistant Section */}
        <section className="p-4">
          <h2 className="text-sm font-medium text-muted-foreground mb-2 px-4">AI Assistant</h2>
          <div className="space-y-1">
            <SettingItem
              icon={Sparkles}
              label="AI Assistance Level"
              description="Control how AI helps you"
            >
              <AILevelSelector value={aiLevel} onChange={setAILevel} />
            </SettingItem>
            <SettingItem
              icon={Brain}
              label="AI Chat Assistant"
              description="Profile tips, image styles, match analysis"
              onClick={() => navigate("/ai-assistant")}
            />
          </div>
        </section>

        {/* Privacy Section */}
        <section className="p-4">
          <h2 className="text-sm font-medium text-muted-foreground mb-2 px-4">Privacy</h2>
          <div className="space-y-1">
            <SettingItem
              icon={Eye}
              label="Show Online Status"
              description="Let others see when you're active"
              hasSwitch
              switchValue={profile?.last_active_at !== null}
              onSwitchChange={(value) => handlePrivacyChange("showOnlineStatus", value)}
            />
            <SettingItem
              icon={MapPin}
              label="Show in Discovery"
              description="Appear in other users' swipe deck"
              hasSwitch
              switchValue={profile?.is_active !== false}
              onSwitchChange={(value) => handlePrivacyChange("isActive", value)}
            />
            <SettingItem
              icon={Lock}
              label="Incognito Mode"
              description="Browse without being seen"
              hasSwitch
              switchValue={false}
              onSwitchChange={() => navigate("/premium")}
              isPremium
            />
            <SettingItem
              icon={UserX}
              label="Blocked Users"
              description={`${blockedUsers?.length || 0} users blocked`}
              onClick={() => setShowBlockedModal(true)}
            />
          </div>
        </section>

        {/* Appearance Section */}
        <section className="p-4">
          <h2 className="text-sm font-medium text-muted-foreground mb-2 px-4">Appearance</h2>
          <div className="space-y-1">
            <SettingItem
              icon={Palette}
              label="Theme"
              description="System default"
              onClick={() => navigate("/appearance-settings")}
            />
            <SettingItem
              icon={Languages}
              label="Language"
              description="English"
              onClick={() => navigate("/appearance-settings")}
            />
          </div>
        </section>

        {/* Support Section */}
        <section className="p-4">
          <h2 className="text-sm font-medium text-muted-foreground mb-2 px-4">Support</h2>
          <div className="space-y-1">
            <SettingItem
              icon={Shield}
              label="Safety Center"
              description="Tips, emergency contacts, quick exit"
              onClick={() => navigate("/safety")}
            />
            <SettingItem
              icon={HelpCircle}
              label="Help & Support"
              description="FAQs, contact us, submit ticket"
              onClick={() => navigate("/support")}
            />
            <SettingItem
              icon={FileText}
              label="Terms of Service"
              onClick={() => navigate("/terms")}
            />
            <SettingItem
              icon={Shield}
              label="Privacy Policy"
              description="NDPA Compliant"
              onClick={() => navigate("/privacy")}
            />
            <SettingItem
              icon={Smartphone}
              label="App Version"
              description="2.0.0"
            />
          </div>
        </section>

        {/* Danger Zone */}
        <section className="p-4">
          <h2 className="text-sm font-medium text-destructive mb-2 px-4">Danger Zone</h2>
          <div className="space-y-1">
            <SettingItem
              icon={LogOut}
              label="Sign Out"
              onClick={handleSignOut}
              danger
            />
            <SettingItem
              icon={Trash2}
              label="Delete Account"
              description="Permanently delete your data"
              onClick={handleDeleteAccount}
              danger
            />
          </div>
        </section>
      </div>

      {/* Blocked Users Modal */}
      <AnimatePresence>
        {showBlockedModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-50"
              onClick={() => setShowBlockedModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: "100%" }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: "100%" }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-background rounded-t-3xl p-6 max-h-[70vh] overflow-y-auto"
            >
              <div className="w-12 h-1 bg-muted rounded-full mx-auto mb-4" />
              <h3 className="text-xl font-bold text-foreground mb-4">Blocked Users</h3>
              
              {blockedLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : (blockedUsers || []).length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <UserX className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p>No blocked users</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {(blockedUsers || []).map((blocked) => (
                    <div 
                      key={blocked.id}
                      className="flex items-center gap-3 p-3 rounded-xl bg-muted"
                    >
                      <img
                        src={blocked.profile?.photo_url || "/placeholder.svg"}
                        alt={blocked.profile?.display_name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <div className="flex-1">
                        <p className="font-medium text-foreground">{blocked.profile?.display_name}</p>
                        <p className="text-xs text-muted-foreground">
                          Blocked on {new Date(blocked.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleUnblock(blocked.blocked_id, blocked.profile?.display_name || "User")}
                      >
                        Unblock
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              <Button
                variant="outline"
                className="w-full mt-4"
                onClick={() => setShowBlockedModal(false)}
              >
                Close
              </Button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Loading overlay for sign out */}
      {isSigningOut && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}
    </div>
  );
};

export default Settings;
