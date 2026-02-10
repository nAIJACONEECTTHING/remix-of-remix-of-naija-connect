import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Coins, TrendingUp, Heart, MessageCircle, Users, Gift, 
  ArrowRight, Clock, CheckCircle, Wallet, ChevronLeft
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

// Demo data for earnings
const demoEarnings = {
  balance: 2450,
  lifetimeEarned: 12750,
  pendingWithdrawal: 0,
  currency: "coins",
  conversionRate: 0.01, // 1 coin = $0.01
};

const demoTransactions = [
  { id: "1", type: "earned", amount: 50, description: "Profile liked by Sarah", timestamp: new Date(Date.now() - 1000 * 60 * 5) },
  { id: "2", type: "earned", amount: 200, description: "New match with Emma", timestamp: new Date(Date.now() - 1000 * 60 * 30) },
  { id: "3", type: "earned", amount: 10, description: "Message received from Mike", timestamp: new Date(Date.now() - 1000 * 60 * 60) },
  { id: "4", type: "earned", amount: 500, description: "Gift received during live stream", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3) },
  { id: "5", type: "earned", amount: 100, description: "Daily login streak (7 days)", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24) },
  { id: "6", type: "spent", amount: -300, description: "Profile boost purchased", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48) },
  { id: "7", type: "earned", amount: 50, description: "Profile liked by Alex", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 72) },
];

const earningOpportunities = [
  { icon: Heart, title: "Get Likes", description: "Earn 5 coins per like", color: "text-rose-500" },
  { icon: Users, title: "Match", description: "Earn 20 coins per match", color: "text-green-500" },
  { icon: MessageCircle, title: "Messages", description: "Earn 1 coin per message", color: "text-blue-500" },
  { icon: Gift, title: "Receive Gifts", description: "Earn coins from stream gifts", color: "text-purple-500" },
];

const Earnings = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"overview" | "history" | "withdraw">("overview");

  const formatTime = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  return (
    <div className="page-container bg-background">
      {/* Header */}
      <header 
        className="flex items-center gap-3 px-4 py-3 border-b border-border"
        style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))" }}
      >
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-bold text-foreground">Earnings</h1>
      </header>

      <div className="flex-1 overflow-y-auto pb-24">
        {/* Balance Card */}
        <div className="px-4 py-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 rounded-3xl bg-gradient-to-br from-primary to-secondary text-primary-foreground"
          >
            <div className="flex items-center gap-2 mb-2">
              <Coins className="h-5 w-5" />
              <span className="text-sm opacity-90">Available Balance</span>
            </div>
            <div className="text-4xl font-bold mb-1">
              {demoEarnings.balance.toLocaleString()}
            </div>
            <div className="text-sm opacity-75">
              ≈ ${(demoEarnings.balance * demoEarnings.conversionRate).toFixed(2)} USD
            </div>

            <div className="flex gap-3 mt-6">
              <Button 
                variant="secondary" 
                className="flex-1 bg-white/20 hover:bg-white/30 text-white border-0"
              >
                <Wallet className="h-4 w-4 mr-2" />
                Withdraw
              </Button>
              <Button 
                variant="secondary"
                className="flex-1 bg-white/20 hover:bg-white/30 text-white border-0"
              >
                <TrendingUp className="h-4 w-4 mr-2" />
                History
              </Button>
            </div>
          </motion.div>
        </div>

        {/* Stats Row */}
        <div className="px-4 mb-6">
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-muted">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-4 w-4 text-success" />
                <span className="text-sm text-muted-foreground">Lifetime Earned</span>
              </div>
              <div className="text-xl font-bold text-foreground">
                {demoEarnings.lifetimeEarned.toLocaleString()}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-muted">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="h-4 w-4 text-amber-500" />
                <span className="text-sm text-muted-foreground">Pending</span>
              </div>
              <div className="text-xl font-bold text-foreground">
                {demoEarnings.pendingWithdrawal.toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        {/* Earning Opportunities */}
        <div className="px-4 mb-6">
          <h2 className="text-lg font-semibold text-foreground mb-3">Ways to Earn</h2>
          <div className="space-y-2">
            {earningOpportunities.map((opportunity, index) => (
              <motion.div
                key={opportunity.title}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center gap-4 p-4 rounded-2xl bg-muted"
              >
                <div className={`w-10 h-10 rounded-full bg-background flex items-center justify-center ${opportunity.color}`}>
                  <opportunity.icon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-foreground">{opportunity.title}</h3>
                  <p className="text-sm text-muted-foreground">{opportunity.description}</p>
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground" />
              </motion.div>
            ))}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="px-4">
          <h2 className="text-lg font-semibold text-foreground mb-3">Recent Activity</h2>
          <div className="space-y-1">
            {demoTransactions.map((transaction, index) => (
              <motion.div
                key={transaction.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors"
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  transaction.type === "earned" ? "bg-success/10" : "bg-destructive/10"
                }`}>
                  {transaction.type === "earned" ? (
                    <Coins className="h-5 w-5 text-success" />
                  ) : (
                    <Wallet className="h-5 w-5 text-destructive" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {transaction.description}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatTime(transaction.timestamp)}
                  </p>
                </div>
                <div className={`font-semibold ${
                  transaction.amount > 0 ? "text-success" : "text-destructive"
                }`}>
                  {transaction.amount > 0 ? "+" : ""}{transaction.amount}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Earnings;
