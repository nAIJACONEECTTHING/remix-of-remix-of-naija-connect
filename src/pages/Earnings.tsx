import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Coins, TrendingUp, Heart, MessageCircle, Users, Gift, 
  ArrowRight, Clock, Wallet, ChevronLeft, ChevronRight,
  Video, Star, Zap, DollarSign, CreditCard, Building,
  CheckCircle, AlertCircle, Loader2, X, ArrowDownToLine
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";
import { useCredits, useTransactions, useWithdrawals, useRequestWithdrawal, usePendingWithdrawalTotal } from "@/hooks/useEarnings";
import { useToast } from "@/hooks/use-toast";

const CONVERSION_RATE = 0.01; // 1 coin = $0.01 USD
const MIN_WITHDRAWAL = 1000; // Minimum 1000 coins = $10

const earningOpportunities = [
  { icon: Heart, title: "Get Likes", description: "Earn 5 coins per like", coins: 5, color: "text-rose-500", bg: "bg-rose-500/10", route: "/discover" },
  { icon: Users, title: "Match", description: "Earn 20 coins per match", coins: 20, color: "text-green-500", bg: "bg-green-500/10", route: "/discover" },
  { icon: MessageCircle, title: "Messages", description: "Earn 1 coin per message", coins: 1, color: "text-blue-500", bg: "bg-blue-500/10", route: "/messages" },
  { icon: Gift, title: "Receive Gifts", description: "Earn coins from stream gifts", coins: null, color: "text-purple-500", bg: "bg-purple-500/10", route: "/live" },
  { icon: Video, title: "Go Live", description: "Earn 70% of all gifts received", coins: null, color: "text-red-500", bg: "bg-red-500/10", route: "/live" },
  { icon: Star, title: "Daily Streak", description: "Earn bonus for daily logins", coins: 50, color: "text-amber-500", bg: "bg-amber-500/10", route: "/discover" },
];

const paymentMethods = [
  { id: "bank", name: "Bank Transfer", icon: Building, description: "2-3 business days" },
  { id: "paystack", name: "Paystack", icon: CreditCard, description: "Instant withdrawal" },
];

const Earnings = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"overview" | "history" | "withdraw">("overview");
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("paystack");
  const [bankDetails, setBankDetails] = useState({ accountNumber: "", bankName: "", accountName: "" });

  const { data: credits, isLoading: creditsLoading } = useCredits();
  const { data: transactions, isLoading: transactionsLoading } = useTransactions();
  const { data: withdrawals } = useWithdrawals();
  const pendingWithdrawal = usePendingWithdrawalTotal();
  const { mutate: requestWithdrawal, isPending: withdrawing } = useRequestWithdrawal();

  const balance = credits?.balance || 0;
  const lifetimeEarned = credits?.lifetimeEarned || 0;
  const usdBalance = (balance * CONVERSION_RATE).toFixed(2);

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  const handleWithdraw = () => {
    const amount = parseInt(withdrawAmount);
    if (isNaN(amount) || amount < MIN_WITHDRAWAL) {
      toast({
        title: "Invalid amount",
        description: `Minimum withdrawal is ${MIN_WITHDRAWAL} coins ($${(MIN_WITHDRAWAL * CONVERSION_RATE).toFixed(2)})`,
        variant: "destructive",
      });
      return;
    }

    if (amount > balance) {
      toast({
        title: "Insufficient balance",
        description: "You don't have enough coins for this withdrawal",
        variant: "destructive",
      });
      return;
    }

    if (selectedPaymentMethod === "bank" && (!bankDetails.accountNumber || !bankDetails.bankName)) {
      toast({
        title: "Bank details required",
        description: "Please enter your bank account details",
        variant: "destructive",
      });
      return;
    }

    requestWithdrawal({
      amountCents: Math.floor(amount * CONVERSION_RATE * 100),
      paymentMethod: selectedPaymentMethod,
      paymentDetails: selectedPaymentMethod === "bank" ? bankDetails : {},
    }, {
      onSuccess: () => {
        toast({
          title: "Withdrawal requested!",
          description: `Your withdrawal of $${(amount * CONVERSION_RATE).toFixed(2)} is being processed`,
        });
        setShowWithdrawModal(false);
        setWithdrawAmount("");
      },
      onError: (error) => {
        toast({
          title: "Withdrawal failed",
          description: error.message,
          variant: "destructive",
        });
      },
    });
  };

  const isLoading = creditsLoading || transactionsLoading;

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

      {/* Sticky Withdraw Button above nav */}
      <div className="fixed bottom-20 left-0 right-0 z-40 px-4 pb-3" style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 0.75rem)" }}>
        <Button
          className="w-full h-12 shadow-lg"
          style={{ background: "linear-gradient(135deg, hsl(var(--primary)), hsl(var(--secondary)))" }}
          onClick={() => setShowWithdrawModal(true)}
        >
          <Wallet className="h-5 w-5 mr-2 text-white" />
          <span className="text-white font-semibold">Withdraw Earnings</span>
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto pb-40">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* Balance Card */}
            <div className="px-4 py-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 rounded-3xl text-white relative overflow-hidden"
                style={{ background: "linear-gradient(135deg, hsl(var(--primary)), hsl(var(--secondary)))" }}
              >
                <div className="absolute -top-20 -right-20 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-2">
                    <Coins className="h-5 w-5" />
                    <span className="text-sm opacity-90">Available Balance</span>
                  </div>
                  <div className="text-4xl font-bold mb-1">
                    {balance.toLocaleString()}
                  </div>
                  <div className="text-sm opacity-75 flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    ≈ ${usdBalance} USD
                  </div>

                  <div className="flex gap-3 mt-6">
                    <Button 
                      variant="secondary" 
                      className="flex-1 bg-white/20 hover:bg-white/30 text-white border-0"
                      onClick={() => setShowWithdrawModal(true)}
                    >
                      <Wallet className="h-4 w-4 mr-2" />
                      Withdraw
                    </Button>
                    <Button 
                      variant="secondary"
                      className="flex-1 bg-white/20 hover:bg-white/30 text-white border-0"
                      onClick={() => setActiveTab("history")}
                    >
                      <TrendingUp className="h-4 w-4 mr-2" />
                      History
                    </Button>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Stats Row */}
            <div className="px-4 mb-6">
              <div className="grid grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl bg-muted text-center">
                  <TrendingUp className="h-5 w-5 text-success mx-auto mb-1" />
                  <div className="text-lg font-bold text-foreground">{lifetimeEarned.toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">Lifetime</div>
                </div>
                <div className="p-4 rounded-2xl bg-muted text-center">
                  <Clock className="h-5 w-5 text-amber-500 mx-auto mb-1" />
                  <div className="text-lg font-bold text-foreground">{pendingWithdrawal > 0 ? `$${(pendingWithdrawal / 100).toFixed(2)}` : "0"}</div>
                  <div className="text-xs text-muted-foreground">Pending</div>
                </div>
                <div className="p-4 rounded-2xl bg-muted text-center">
                  <Zap className="h-5 w-5 text-primary mx-auto mb-1" />
                  <div className="text-lg font-bold text-foreground">70%</div>
                  <div className="text-xs text-muted-foreground">Share</div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="px-4 mb-4">
              <div className="flex gap-2 p-1 rounded-xl bg-muted">
                {(["overview", "history", "withdraw"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                      activeTab === tab 
                        ? "bg-background text-foreground shadow-sm" 
                        : "text-muted-foreground"
                    }`}
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
              {activeTab === "overview" && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="px-4"
                >
                  <h2 className="text-lg font-semibold text-foreground mb-3">Ways to Earn</h2>
                  <div className="space-y-2">
                    {earningOpportunities.map((opportunity, index) => (
                      <motion.button
                        key={opportunity.title}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        onClick={() => navigate(opportunity.route)}
                        className="w-full flex items-center gap-4 p-4 rounded-2xl bg-muted hover:bg-muted/70 transition-colors text-left"
                      >
                        <div className={`w-12 h-12 rounded-full ${opportunity.bg} flex items-center justify-center ${opportunity.color} shrink-0`}>
                          <opportunity.icon className="h-6 w-6" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-foreground">{opportunity.title}</h3>
                          <p className="text-sm text-muted-foreground">{opportunity.description}</p>
                        </div>
                        {opportunity.coins && (
                          <span className="font-bold text-primary shrink-0">+{opportunity.coins}</span>
                        )}
                        <ArrowRight className="h-5 w-5 text-muted-foreground shrink-0" />
                      </motion.button>
                    ))}
                  </div>

                  {/* Go Live CTA */}
                  <motion.button
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    onClick={() => navigate("/live")}
                    className="w-full mt-6 p-6 rounded-3xl text-white text-left relative overflow-hidden"
                    style={{ background: "var(--gradient-live)" }}
                  >
                    <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
                    <div className="relative z-10">
                      <Video className="h-8 w-8 mb-3" />
                      <h3 className="text-xl font-bold mb-1">Go Live & Earn</h3>
                      <p className="text-sm opacity-90">Receive virtual gifts from fans and earn up to 70% of their value in USD!</p>
                      <div className="flex items-center gap-2 mt-4">
                        <span className="text-sm font-medium">Start streaming now</span>
                        <ChevronRight className="h-4 w-4" />
                      </div>
                    </div>
                  </motion.button>
                </motion.div>
              )}

              {activeTab === "history" && (
                <motion.div
                  key="history"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="px-4"
                >
                  <h2 className="text-lg font-semibold text-foreground mb-3">Recent Activity</h2>
                  {(transactions || []).length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <Coins className="h-12 w-12 mx-auto mb-3 opacity-30" />
                      <p>No transactions yet</p>
                      <p className="text-sm">Start engaging to earn coins!</p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {(transactions || []).map((transaction, index) => (
                        <motion.div
                          key={transaction.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.03 }}
                          className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors"
                        >
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            transaction.amount > 0 ? "bg-success/10" : "bg-destructive/10"
                          }`}>
                            {transaction.amount > 0 ? (
                              <ArrowDownToLine className="h-5 w-5 text-success" />
                            ) : (
                              <Wallet className="h-5 w-5 text-destructive" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">
                              {transaction.description || transaction.type}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatTime(transaction.created_at)}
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
                  )}
                </motion.div>
              )}

              {activeTab === "withdraw" && (
                <motion.div
                  key="withdraw"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="px-4"
                >
                  <h2 className="text-lg font-semibold text-foreground mb-3">Withdrawal History</h2>
                  {(withdrawals || []).length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <Wallet className="h-12 w-12 mx-auto mb-3 opacity-30" />
                      <p>No withdrawals yet</p>
                      <p className="text-sm">Earn at least {MIN_WITHDRAWAL} coins to withdraw</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {(withdrawals || []).map((withdrawal) => (
                        <div 
                          key={withdrawal.id}
                          className="p-4 rounded-2xl bg-muted"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-bold text-foreground">
                              ${(withdrawal.amount_cents / 100).toFixed(2)}
                            </span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              withdrawal.status === "completed" ? "bg-success/10 text-success" :
                              withdrawal.status === "pending" ? "bg-amber-500/10 text-amber-500" :
                              "bg-destructive/10 text-destructive"
                            }`}>
                              {withdrawal.status}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>{withdrawal.payment_method}</span>
                            <span>•</span>
                            <span>{new Date(withdrawal.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </div>

      {/* Withdraw Modal */}
      <AnimatePresence>
        {showWithdrawModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-50"
              onClick={() => setShowWithdrawModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: "100%" }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: "100%" }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-background rounded-t-3xl p-6 max-h-[90vh] overflow-y-auto"
            >
              <div className="w-12 h-1 bg-muted rounded-full mx-auto mb-4" />
              
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-foreground">Withdraw Earnings</h3>
                <Button variant="ghost" size="icon" onClick={() => setShowWithdrawModal(false)}>
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <div className="p-4 rounded-2xl bg-muted mb-6">
                <p className="text-sm text-muted-foreground mb-1">Available Balance</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-foreground">{balance.toLocaleString()}</span>
                  <span className="text-muted-foreground">coins</span>
                  <span className="text-sm text-muted-foreground ml-auto">≈ ${usdBalance}</span>
                </div>
              </div>

              <div className="mb-6">
                <label className="text-sm font-medium text-foreground mb-2 block">Amount (coins)</label>
                <Input
                  type="number"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  placeholder={`Min ${MIN_WITHDRAWAL} coins`}
                  className="h-12"
                />
                {withdrawAmount && (
                  <p className="text-sm text-muted-foreground mt-1">
                    ≈ ${(parseInt(withdrawAmount) * CONVERSION_RATE).toFixed(2)} USD
                  </p>
                )}
              </div>

              <div className="mb-6">
                <label className="text-sm font-medium text-foreground mb-2 block">Payment Method</label>
                <div className="space-y-2">
                  {paymentMethods.map((method) => (
                    <button
                      key={method.id}
                      onClick={() => setSelectedPaymentMethod(method.id)}
                      className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all ${
                        selectedPaymentMethod === method.id
                          ? "border-primary bg-primary/5"
                          : "border-border"
                      }`}
                    >
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                        <method.icon className="h-5 w-5 text-foreground" />
                      </div>
                      <div className="flex-1 text-left">
                        <p className="font-medium text-foreground">{method.name}</p>
                        <p className="text-sm text-muted-foreground">{method.description}</p>
                      </div>
                      {selectedPaymentMethod === method.id && (
                        <CheckCircle className="h-5 w-5 text-primary" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {selectedPaymentMethod === "bank" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="space-y-4 mb-6"
                >
                  <Input
                    placeholder="Bank Name"
                    value={bankDetails.bankName}
                    onChange={(e) => setBankDetails({ ...bankDetails, bankName: e.target.value })}
                  />
                  <Input
                    placeholder="Account Number"
                    value={bankDetails.accountNumber}
                    onChange={(e) => setBankDetails({ ...bankDetails, accountNumber: e.target.value })}
                  />
                  <Input
                    placeholder="Account Name"
                    value={bankDetails.accountName}
                    onChange={(e) => setBankDetails({ ...bankDetails, accountName: e.target.value })}
                  />
                </motion.div>
              )}

              <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-500/10 mb-6">
                <AlertCircle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                <p className="text-sm text-amber-700">
                  Minimum withdrawal is {MIN_WITHDRAWAL} coins (${(MIN_WITHDRAWAL * CONVERSION_RATE).toFixed(2)}). 
                  Processing takes 2-3 business days for bank transfers.
                </p>
              </div>

              <Button
                className="w-full h-12 mb-6"
                onClick={handleWithdraw}
                disabled={withdrawing || !withdrawAmount}
              >
                {withdrawing ? (
                  <Loader2 className="h-5 w-5 animate-spin mr-2" />
                ) : (
                  <Wallet className="h-5 w-5 mr-2" />
                )}
                Withdraw {withdrawAmount && `$${(parseInt(withdrawAmount) * CONVERSION_RATE).toFixed(2)}`}
              </Button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Earnings;
