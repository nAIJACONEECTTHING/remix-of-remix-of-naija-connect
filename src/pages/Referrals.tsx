import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, Copy, Share2, Users, Gift, Trophy, Check,
  ChevronRight, Star, TrendingUp, QrCode
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useReferralCode, useReferralStats } from "@/hooks/useReferrals";
import { Skeleton } from "@/components/ui/skeleton";

const CONVERSION_RATE = 1.5;

const MILESTONES = [
  { count: 5, bonus: 10, label: "Rising Star" },
  { count: 10, bonus: 25, label: "Connector" },
  { count: 50, bonus: 150, label: "Ambassador" },
  { count: 100, bonus: 500, label: "Top Referrer" },
];

const Referrals = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: code, isLoading: codeLoading } = useReferralCode();
  const { data: stats, isLoading: statsLoading } = useReferralStats();
  const [copied, setCopied] = useState(false);

  const referralLink = code ? `${window.location.origin}/signup?ref=${code}` : "";

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast({ title: "Copied! 📋", description: "Referral link copied to clipboard" });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: "Copy failed", variant: "destructive" });
    }
  };

  const shareNative = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Join me on Meet&Fvck!",
          text: `Use my referral code ${code} and we both earn coins!`,
          url: referralLink,
        });
      } catch {}
    } else {
      copyToClipboard(referralLink);
    }
  };

  const isLoading = codeLoading || statsLoading;
  const completed = stats?.completed || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[hsl(var(--background))] via-[hsl(260,30%,8%)] to-[hsl(280,30%,6%)] pb-24">
      {/* Header */}
      <div className="sticky top-0 z-10 backdrop-blur-xl bg-background/60 border-b border-white/10">
        <div className="flex items-center gap-3 px-4 py-3">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-xl">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-bold text-foreground">Referral Program</h1>
          <Gift className="h-5 w-5 text-primary ml-auto" />
        </div>
      </div>

      <div className="px-4 py-6 space-y-6 max-w-lg mx-auto">
        {/* Hero Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl p-6"
          style={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            boxShadow: "0 20px 60px rgba(102, 126, 234, 0.3)",
          }}
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-8 translate-x-8" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-6 -translate-x-6" />

          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <Users className="h-5 w-5 text-white/80" />
              <span className="text-white/80 text-sm font-medium">Invite Friends & Earn</span>
            </div>
            <h2 className="text-3xl font-bold text-white mb-1">5 Coins</h2>
            <p className="text-white/70 text-sm">Per successful referral (${(5 * CONVERSION_RATE).toFixed(2)} USD)</p>

            <div className="mt-5 flex gap-3">
              <div className="flex-1 bg-white/10 backdrop-blur-sm rounded-2xl p-3 text-center border border-white/10">
                <p className="text-2xl font-bold text-white">{isLoading ? "—" : completed}</p>
                <p className="text-xs text-white/60">Completed</p>
              </div>
              <div className="flex-1 bg-white/10 backdrop-blur-sm rounded-2xl p-3 text-center border border-white/10">
                <p className="text-2xl font-bold text-white">{isLoading ? "—" : stats?.pending || 0}</p>
                <p className="text-xs text-white/60">Pending</p>
              </div>
              <div className="flex-1 bg-white/10 backdrop-blur-sm rounded-2xl p-3 text-center border border-white/10">
                <p className="text-2xl font-bold text-white">
                  {isLoading ? "—" : `${stats?.totalEarned || 0}`}
                </p>
                <p className="text-xs text-white/60">🪙 Earned</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Referral Code + Share */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-3xl p-5 space-y-4"
          style={{
            background: "rgba(255,255,255,0.05)",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <h3 className="text-foreground font-semibold flex items-center gap-2">
            <QrCode className="h-4 w-4 text-primary" />
            Your Referral Code
          </h3>

          {codeLoading ? (
            <Skeleton className="h-14 rounded-2xl" />
          ) : (
            <div className="flex items-center gap-3">
              <div className="flex-1 bg-background/60 rounded-2xl px-4 py-3 border border-white/10 font-mono text-lg text-foreground tracking-wider text-center">
                {code}
              </div>
              <Button
                size="icon"
                className="rounded-2xl h-12 w-12 shrink-0"
                style={{ background: "linear-gradient(135deg, #667eea, #764ba2)" }}
                onClick={() => copyToClipboard(code || "")}
              >
                {copied ? <Check className="h-5 w-5 text-white" /> : <Copy className="h-5 w-5 text-white" />}
              </Button>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <Button
              className="rounded-2xl h-12 font-medium"
              style={{ background: "linear-gradient(135deg, #667eea, #764ba2)" }}
              onClick={() => copyToClipboard(referralLink)}
            >
              <Copy className="h-4 w-4 mr-2" />
              Copy Link
            </Button>
            <Button
              className="rounded-2xl h-12 font-medium"
              style={{ background: "linear-gradient(135deg, #f093fb, #f5576c)" }}
              onClick={shareNative}
            >
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
          </div>
        </motion.div>

        {/* How It Works */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-3xl p-5 space-y-4"
          style={{
            background: "rgba(255,255,255,0.05)",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <h3 className="text-foreground font-semibold">How It Works</h3>
          {[
            { step: "1", title: "Share your link", desc: "Send your unique referral link to friends" },
            { step: "2", title: "They sign up", desc: "Friend creates an account & uploads a photo" },
            { step: "3", title: "You both earn!", desc: "You get 5 coins ($7.50) instantly" },
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-3">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
                style={{ background: "linear-gradient(135deg, #667eea, #764ba2)" }}
              >
                {item.step}
              </div>
              <div>
                <p className="text-foreground font-medium text-sm">{item.title}</p>
                <p className="text-muted-foreground text-xs">{item.desc}</p>
              </div>
            </div>
          ))}
        </motion.div>

        {/* Milestones */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-3xl p-5 space-y-4"
          style={{
            background: "rgba(255,255,255,0.05)",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <h3 className="text-foreground font-semibold flex items-center gap-2">
            <Trophy className="h-4 w-4 text-yellow-400" />
            Milestone Rewards
          </h3>
          {MILESTONES.map((m, i) => {
            const achieved = completed >= m.count;
            return (
              <div
                key={i}
                className={`flex items-center gap-3 p-3 rounded-2xl transition-all ${
                  achieved ? "bg-primary/10 border border-primary/20" : "bg-white/5 border border-white/5"
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  achieved ? "bg-primary/20" : "bg-white/10"
                }`}>
                  {achieved ? (
                    <Check className="h-5 w-5 text-primary" />
                  ) : (
                    <Star className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1">
                  <p className={`text-sm font-medium ${achieved ? "text-primary" : "text-foreground"}`}>
                    {m.count} Referrals — {m.label}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    +{m.bonus} bonus coins (${(m.bonus * CONVERSION_RATE).toFixed(2)})
                  </p>
                </div>
                {achieved && <span className="text-xs text-primary font-semibold">CLAIMED</span>}
              </div>
            );
          })}
        </motion.div>

        {/* Earnings CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Button
            className="w-full rounded-2xl h-14 text-base font-semibold"
            style={{ background: "linear-gradient(135deg, #11998e, #38ef7d)" }}
            onClick={() => navigate("/earnings")}
          >
            <TrendingUp className="h-5 w-5 mr-2" />
            View Earnings & Withdraw
            <ChevronRight className="h-5 w-5 ml-auto" />
          </Button>
        </motion.div>
      </div>
    </div>
  );
};

export default Referrals;
