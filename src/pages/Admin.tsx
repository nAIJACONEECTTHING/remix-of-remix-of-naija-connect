import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Users, MessageSquare, Heart, Flag, Shield, TrendingUp, Download, Search,
  Ban, CheckCircle, AlertTriangle, Eye, DollarSign, Coins, Video, Crown,
  XCircle, Camera, Megaphone, BarChart3, Plus, Trash2, ToggleLeft, ToggleRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { useAuth } from "@/hooks/useAuth";

type TabType = "overview" | "users" | "reports" | "moderation" | "revenue" | "verification" | "streams" | "announcements" | "analytics" | "bugs";

const Admin = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [newAnnouncementTitle, setNewAnnouncementTitle] = useState("");
  const [newAnnouncementContent, setNewAnnouncementContent] = useState("");
  const [newAnnouncementType, setNewAnnouncementType] = useState("info");

  // Fetch KPIs
  const { data: stats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [profilesRes, matchesRes, messagesRes, reportsRes] = await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("matches").select("id", { count: "exact", head: true }),
        supabase.from("messages").select("id", { count: "exact", head: true }),
        supabase.from("user_reports").select("id", { count: "exact", head: true }).eq("status", "pending"),
      ]);
      return {
        totalUsers: profilesRes.count || 0,
        totalMatches: matchesRes.count || 0,
        totalMessages: messagesRes.count || 0,
        pendingReports: reportsRes.count || 0,
      };
    },
  });

  const { data: users } = useQuery({
    queryKey: ["admin-users", searchQuery],
    queryFn: async () => {
      let query = supabase.from("profiles").select("id, user_id, display_name, is_verified, is_active, created_at, subscription_tier").order("created_at", { ascending: false }).limit(50);
      if (searchQuery) query = query.ilike("display_name", `%${searchQuery}%`);
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
    enabled: activeTab === "users",
  });

  const { data: reports } = useQuery({
    queryKey: ["admin-reports"],
    queryFn: async () => {
      const { data, error } = await supabase.from("user_reports").select("id, reason, description, status, created_at, reporter_id, reported_user_id").order("created_at", { ascending: false }).limit(50);
      if (error) throw error;
      return data;
    },
    enabled: activeTab === "reports" || activeTab === "moderation",
  });

  const { data: revenueData } = useQuery({
    queryKey: ["admin-revenue"],
    queryFn: async () => {
      const [transactionsRes, withdrawalsRes, goldRes, platRes] = await Promise.all([
        supabase.from("credit_transactions").select("amount, created_at, type").eq("type", "purchase").order("created_at", { ascending: false }).limit(500),
        supabase.from("withdrawal_requests").select("*").order("created_at", { ascending: false }).limit(50),
        supabase.from("profiles").select("id", { count: "exact", head: true }).eq("subscription_tier", "gold"),
        supabase.from("profiles").select("id", { count: "exact", head: true }).eq("subscription_tier", "platinum"),
      ]);
      const totalCoins = (transactionsRes.data || []).reduce((sum, t) => sum + (t.amount || 0), 0);
      const dailyMap = new Map<string, number>();
      (transactionsRes.data || []).forEach(t => {
        const day = format(new Date(t.created_at || ""), "MMM d");
        dailyMap.set(day, (dailyMap.get(day) || 0) + (t.amount || 0));
      });
      const chartData = Array.from(dailyMap.entries()).slice(0, 14).reverse().map(([name, coins]) => ({ name, coins }));
      return { totalCoinsPurchased: totalCoins, withdrawals: withdrawalsRes.data || [], goldSubscribers: goldRes.count || 0, platinumSubscribers: platRes.count || 0, chartData };
    },
    enabled: activeTab === "revenue",
  });

  const { data: verificationRequests } = useQuery({
    queryKey: ["admin-verifications"],
    queryFn: async () => {
      const { data, error } = await supabase.from("verification_requests").select("*").order("created_at", { ascending: false }).limit(50);
      if (error) throw error;
      return data;
    },
    enabled: activeTab === "verification",
  });

  const { data: liveStreams } = useQuery({
    queryKey: ["admin-streams"],
    queryFn: async () => {
      const { data, error } = await supabase.from("live_streams").select("*").eq("status", "live").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: activeTab === "streams",
  });

  const { data: flaggedUsers } = useQuery({
    queryKey: ["admin-flagged"],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("id, user_id, display_name, estimated_age, age_flagged, created_at").eq("age_flagged", true).limit(50);
      if (error) throw error;
      return data;
    },
    enabled: activeTab === "moderation",
  });

  // Announcements
  const { data: announcements } = useQuery({
    queryKey: ["admin-announcements"],
    queryFn: async () => {
      const { data, error } = await supabase.from("announcements").select("*").order("created_at", { ascending: false }).limit(50);
      if (error) throw error;
      return data;
    },
    enabled: activeTab === "announcements",
  });

  // Bug reports
  const { data: bugReports } = useQuery({
    queryKey: ["admin-bugs"],
    queryFn: async () => {
      const { data, error } = await supabase.from("bug_reports" as any).select("*").order("created_at", { ascending: false }).limit(100);
      if (error) throw error;
      return data as any[];
    },
    enabled: activeTab === "bugs",
  });

  const handleBugAction = async (id: string, status: string) => {
    await supabase.from("bug_reports" as any).update({ status } as any).eq("id", id);
    queryClient.invalidateQueries({ queryKey: ["admin-bugs"] });
    toast({ title: `Bug marked as ${status}` });
  };

  // Analytics
  const { data: analyticsData } = useQuery({
    queryKey: ["admin-analytics"],
    queryFn: async () => {
      const { data: profiles } = await supabase.from("profiles").select("created_at").order("created_at", { ascending: true }).limit(1000);
      const dailyMap = new Map<string, number>();
      let cumulative = 0;
      (profiles || []).forEach(p => {
        const day = format(new Date(p.created_at), "MMM d");
        cumulative++;
        dailyMap.set(day, cumulative);
      });
      const growthData = Array.from(dailyMap.entries()).slice(-30).map(([name, users]) => ({ name, users }));

      const [streamsCount, giftsCount, matchesCount] = await Promise.all([
        supabase.from("live_streams").select("id", { count: "exact", head: true }),
        supabase.from("stream_gifts").select("id", { count: "exact", head: true }),
        supabase.from("matches").select("id", { count: "exact", head: true }),
      ]);

      return {
        growthData,
        totalStreams: streamsCount.count || 0,
        totalGifts: giftsCount.count || 0,
        totalMatches: matchesCount.count || 0,
      };
    },
    enabled: activeTab === "analytics",
  });

  // Actions
  const handleExportData = async () => {
    try {
      const { data: exportData } = await supabase.from("profiles").select("display_name, is_verified, subscription_tier, created_at").limit(1000);
      if (exportData) {
        const csv = [["Name", "Verified", "Tier", "Created At"], ...exportData.map(u => [u.display_name, u.is_verified, u.subscription_tier, u.created_at])].map(row => row.join(",")).join("\n");
        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a"); a.href = url; a.download = `users-export-${format(new Date(), "yyyy-MM-dd")}.csv`; a.click();
      }
      toast({ title: "Export complete" });
    } catch { toast({ title: "Export failed", variant: "destructive" }); }
  };

  const handleExportAuditLogs = async () => {
    try {
      const { data } = await supabase.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(1000);
      if (data && data.length > 0) {
        const csv = [["ID", "Action", "Entity Type", "Entity ID", "User ID", "Created At"], ...data.map(l => [l.id, l.action, l.entity_type, l.entity_id, l.user_id, l.created_at])].map(row => row.join(",")).join("\n");
        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a"); a.href = url; a.download = `audit-logs-${format(new Date(), "yyyy-MM-dd")}.csv`; a.click();
        toast({ title: "Audit logs exported" });
      } else { toast({ title: "No audit logs found" }); }
    } catch { toast({ title: "Export failed", variant: "destructive" }); }
  };

  const handleUserAction = async (userId: string, action: "suspend" | "verify" | "unsuspend") => {
    try {
      const updates: Record<string, unknown> = {};
      if (action === "suspend") updates.is_active = false;
      if (action === "unsuspend") updates.is_active = true;
      if (action === "verify") updates.is_verified = true;
      await supabase.from("profiles").update(updates).eq("user_id", userId);
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast({ title: `User ${action === "suspend" ? "suspended" : action === "verify" ? "verified" : "unsuspended"}` });
    } catch { toast({ title: "Action failed", variant: "destructive" }); }
  };

  const handleReportAction = async (reportId: string, action: "reviewed" | "dismissed" | "resolved") => {
    try {
      await supabase.from("user_reports").update({ status: action, reviewed_at: new Date().toISOString() }).eq("id", reportId);
      queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
      toast({ title: `Report ${action}` });
    } catch { toast({ title: "Update failed", variant: "destructive" }); }
  };

  const handleVerificationAction = async (requestId: string, userId: string, action: "verified" | "rejected") => {
    try {
      await supabase.from("verification_requests").update({ status: action, reviewed_at: new Date().toISOString() }).eq("id", requestId);
      if (action === "verified") await supabase.from("profiles").update({ is_verified: true, verification_status: "verified" }).eq("user_id", userId);
      queryClient.invalidateQueries({ queryKey: ["admin-verifications"] });
      toast({ title: `Verification ${action}` });
    } catch { toast({ title: "Action failed", variant: "destructive" }); }
  };

  const handleEndStream = async (streamId: string) => {
    try {
      await supabase.from("live_streams").update({ status: "ended", ended_at: new Date().toISOString() }).eq("id", streamId);
      queryClient.invalidateQueries({ queryKey: ["admin-streams"] });
      toast({ title: "Stream ended by admin" });
    } catch { toast({ title: "Failed to end stream", variant: "destructive" }); }
  };

  const handleWithdrawalAction = async (id: string, action: "approved" | "rejected") => {
    try {
      await supabase.from("withdrawal_requests").update({ status: action, processed_at: new Date().toISOString() }).eq("id", id);
      queryClient.invalidateQueries({ queryKey: ["admin-revenue"] });
      toast({ title: `Withdrawal ${action}` });
    } catch { toast({ title: "Action failed", variant: "destructive" }); }
  };

  const handleCreateAnnouncement = async () => {
    if (!newAnnouncementTitle.trim() || !newAnnouncementContent.trim() || !user) return;
    try {
      await supabase.from("announcements").insert({
        title: newAnnouncementTitle,
        content: newAnnouncementContent,
        type: newAnnouncementType,
        created_by: user.id,
      });
      setNewAnnouncementTitle("");
      setNewAnnouncementContent("");
      queryClient.invalidateQueries({ queryKey: ["admin-announcements"] });
      toast({ title: "Announcement created" });
    } catch { toast({ title: "Failed to create announcement", variant: "destructive" }); }
  };

  const handleToggleAnnouncement = async (id: string, isActive: boolean) => {
    await supabase.from("announcements").update({ is_active: !isActive }).eq("id", id);
    queryClient.invalidateQueries({ queryKey: ["admin-announcements"] });
  };

  const tabs = [
    { id: "overview" as TabType, label: "Overview", icon: TrendingUp },
    { id: "users" as TabType, label: "Users", icon: Users },
    { id: "reports" as TabType, label: "Reports", icon: Flag },
    { id: "revenue" as TabType, label: "Revenue", icon: DollarSign },
    { id: "verification" as TabType, label: "Verification", icon: Camera },
    { id: "streams" as TabType, label: "Streams", icon: Video },
    { id: "moderation" as TabType, label: "Moderation", icon: Shield },
    { id: "announcements" as TabType, label: "Announcements", icon: Megaphone },
    { id: "analytics" as TabType, label: "Analytics", icon: BarChart3 },
    { id: "bugs" as TabType, label: "Bugs", icon: AlertTriangle },
  ];

  return (
    <div className="min-h-screen bg-background p-4 md:p-8 pb-24">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
            <p className="text-muted-foreground">Meet&Fvck Administration</p>
          </div>
          <Button onClick={handleExportData} variant="outline"><Download className="h-4 w-4 mr-2" />Export Data</Button>
        </div>

        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {tabs.map((tab) => (
            <Button key={tab.id} variant={activeTab === tab.id ? "default" : "outline"} onClick={() => setActiveTab(tab.id)} className="flex items-center gap-2 whitespace-nowrap" size="sm">
              <tab.icon className="h-4 w-4" />{tab.label}
            </Button>
          ))}
        </div>

        {/* Overview */}
        {activeTab === "overview" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: Users, label: "Total Users", value: stats?.totalUsers || 0, color: "primary" },
              { icon: Heart, label: "Total Matches", value: stats?.totalMatches || 0, color: "success" },
              { icon: MessageSquare, label: "Total Messages", value: stats?.totalMessages || 0, color: "tertiary" },
              { icon: Flag, label: "Pending Reports", value: stats?.pendingReports || 0, color: "destructive" },
            ].map((card) => (
              <div key={card.label} className="bg-card border border-border rounded-2xl p-6">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl bg-${card.color}/20 flex items-center justify-center`}><card.icon className={`h-6 w-6 text-${card.color}`} /></div>
                  <div><p className="text-sm text-muted-foreground">{card.label}</p><p className="text-2xl font-bold text-foreground">{card.value}</p></div>
                </div>
              </div>
            ))}
          </motion.div>
        )}

        {/* Users */}
        {activeTab === "users" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="mb-4"><Input placeholder="Search users..." icon={<Search className="h-5 w-5" />} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="max-w-md" /></div>
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50"><tr><th className="text-left p-4 text-sm font-medium text-muted-foreground">User</th><th className="text-left p-4 text-sm font-medium text-muted-foreground">Status</th><th className="text-left p-4 text-sm font-medium text-muted-foreground">Tier</th><th className="text-left p-4 text-sm font-medium text-muted-foreground">Joined</th><th className="text-left p-4 text-sm font-medium text-muted-foreground">Actions</th></tr></thead>
                  <tbody>
                    {users?.map((u) => (
                      <tr key={u.id} className="border-t border-border hover:bg-muted/30">
                        <td className="p-4"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center"><span className="text-primary font-medium">{u.display_name?.charAt(0).toUpperCase()}</span></div><span className="font-medium text-foreground">{u.display_name}</span></div></td>
                        <td className="p-4">
                          {u.is_verified && <span className="px-2 py-1 bg-success/20 text-success text-xs rounded-full">Verified</span>}
                          {!u.is_active && <span className="px-2 py-1 bg-destructive/20 text-destructive text-xs rounded-full ml-1">Suspended</span>}
                          {u.is_active && !u.is_verified && <span className="px-2 py-1 bg-muted text-muted-foreground text-xs rounded-full">Active</span>}
                        </td>
                        <td className="p-4"><span className={`px-2 py-1 rounded-full text-xs ${u.subscription_tier === "platinum" ? "bg-purple-500/20 text-purple-400" : u.subscription_tier === "gold" ? "bg-amber-500/20 text-amber-400" : "bg-muted text-muted-foreground"}`}>{u.subscription_tier || "Free"}</span></td>
                        <td className="p-4 text-sm text-muted-foreground">{format(new Date(u.created_at), "MMM d, yyyy")}</td>
                        <td className="p-4"><div className="flex items-center gap-2"><Button variant="ghost" size="icon" onClick={() => handleUserAction(u.user_id, u.is_active ? "suspend" : "unsuspend")}>{u.is_active ? <Ban className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}</Button>{!u.is_verified && <Button variant="ghost" size="icon" onClick={() => handleUserAction(u.user_id, "verify")}><Shield className="h-4 w-4" /></Button>}</div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* Reports */}
        {activeTab === "reports" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50"><tr><th className="text-left p-4 text-sm font-medium text-muted-foreground">Reason</th><th className="text-left p-4 text-sm font-medium text-muted-foreground">Description</th><th className="text-left p-4 text-sm font-medium text-muted-foreground">Status</th><th className="text-left p-4 text-sm font-medium text-muted-foreground">Date</th><th className="text-left p-4 text-sm font-medium text-muted-foreground">Actions</th></tr></thead>
                  <tbody>
                    {reports?.map((report) => (
                      <tr key={report.id} className="border-t border-border hover:bg-muted/30">
                        <td className="p-4"><span className="px-2 py-1 bg-destructive/20 text-destructive text-xs rounded-full">{report.reason}</span></td>
                        <td className="p-4 text-sm text-foreground max-w-xs truncate">{report.description || "No description"}</td>
                        <td className="p-4"><span className={`px-2 py-1 rounded-full text-xs ${report.status === "pending" ? "bg-amber-500/20 text-amber-400" : report.status === "resolved" ? "bg-success/20 text-success" : "bg-muted text-muted-foreground"}`}>{report.status}</span></td>
                        <td className="p-4 text-sm text-muted-foreground">{format(new Date(report.created_at), "MMM d, yyyy")}</td>
                        <td className="p-4"><div className="flex items-center gap-2"><Button variant="ghost" size="sm" onClick={() => handleReportAction(report.id, "reviewed")}><Eye className="h-4 w-4 mr-1" />Review</Button><Button variant="ghost" size="sm" onClick={() => handleReportAction(report.id, "resolved")}><CheckCircle className="h-4 w-4 mr-1" />Resolve</Button></div></td>
                      </tr>
                    ))}
                    {(!reports || reports.length === 0) && <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">No reports to review</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* Revenue */}
        {activeTab === "revenue" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-card border border-border rounded-2xl p-6"><div className="flex items-center gap-3 mb-2"><Coins className="h-6 w-6 text-amber-500" /><span className="text-sm text-muted-foreground">Total Coins Purchased</span></div><p className="text-3xl font-bold text-foreground">{(revenueData?.totalCoinsPurchased || 0).toLocaleString()}</p></div>
              <div className="bg-card border border-border rounded-2xl p-6"><div className="flex items-center gap-3 mb-2"><Crown className="h-6 w-6 text-amber-500" /><span className="text-sm text-muted-foreground">Gold Subscribers</span></div><p className="text-3xl font-bold text-foreground">{revenueData?.goldSubscribers || 0}</p></div>
              <div className="bg-card border border-border rounded-2xl p-6"><div className="flex items-center gap-3 mb-2"><Crown className="h-6 w-6 text-purple-400" /><span className="text-sm text-muted-foreground">Platinum Subscribers</span></div><p className="text-3xl font-bold text-foreground">{revenueData?.platinumSubscribers || 0}</p></div>
            </div>
            {revenueData?.chartData && revenueData.chartData.length > 0 && (
              <div className="bg-card border border-border rounded-2xl p-6">
                <h3 className="font-semibold text-foreground mb-4">Coin Purchases (Last 14 Days)</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={revenueData.chartData}><CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" /><XAxis dataKey="name" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} /><YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} /><Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} /><Bar dataKey="coins" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} /></BarChart>
                </ResponsiveContainer>
              </div>
            )}
            <div className="bg-card border border-border rounded-2xl p-6">
              <h3 className="font-semibold text-foreground mb-4">Withdrawal Requests</h3>
              {revenueData?.withdrawals && revenueData.withdrawals.length > 0 ? (
                <div className="space-y-3">
                  {revenueData.withdrawals.map((w: any) => (
                    <div key={w.id} className="flex items-center justify-between p-3 rounded-xl bg-muted/50">
                      <div><p className="font-medium text-foreground">₦{(w.amount_cents / 100).toLocaleString()}</p><p className="text-xs text-muted-foreground">{w.payment_method} · {format(new Date(w.created_at), "MMM d, yyyy")}</p></div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 rounded-full text-xs ${w.status === "pending" ? "bg-amber-500/20 text-amber-400" : w.status === "approved" ? "bg-success/20 text-success" : "bg-destructive/20 text-destructive"}`}>{w.status}</span>
                        {w.status === "pending" && (<><Button size="sm" variant="ghost" onClick={() => handleWithdrawalAction(w.id, "approved")}><CheckCircle className="h-4 w-4 text-success" /></Button><Button size="sm" variant="ghost" onClick={() => handleWithdrawalAction(w.id, "rejected")}><XCircle className="h-4 w-4 text-destructive" /></Button></>)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : <p className="text-muted-foreground text-center py-4">No withdrawal requests</p>}
            </div>
          </motion.div>
        )}

        {/* Verification */}
        {activeTab === "verification" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="space-y-4">
              {verificationRequests && verificationRequests.length > 0 ? verificationRequests.map((req: any) => (
                <div key={req.id} className="bg-card border border-border rounded-2xl p-4">
                  <div className="flex items-start gap-4">
                    <div className="flex gap-2">
                      {req.selfie_url && <img src={req.selfie_url} alt="Selfie" className="w-20 h-20 rounded-xl object-cover" />}
                      {req.id_document_url && <img src={req.id_document_url} alt="ID" className="w-20 h-20 rounded-xl object-cover" />}
                      {!req.selfie_url && !req.id_document_url && <div className="w-20 h-20 rounded-xl bg-muted flex items-center justify-center"><Camera className="h-8 w-8 text-muted-foreground" /></div>}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-foreground">User: {req.user_id.slice(0, 8)}...</p>
                      <p className="text-xs text-muted-foreground">{format(new Date(req.created_at), "MMM d, yyyy")}</p>
                      <span className={`mt-1 inline-block px-2 py-1 rounded-full text-xs ${req.status === "pending" ? "bg-amber-500/20 text-amber-400" : req.status === "verified" ? "bg-success/20 text-success" : "bg-destructive/20 text-destructive"}`}>{req.status}</span>
                    </div>
                    {req.status === "pending" && (
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleVerificationAction(req.id, req.user_id, "verified")} className="bg-success hover:bg-success/80"><CheckCircle className="h-4 w-4 mr-1" />Approve</Button>
                        <Button size="sm" variant="destructive" onClick={() => handleVerificationAction(req.id, req.user_id, "rejected")}><XCircle className="h-4 w-4 mr-1" />Reject</Button>
                      </div>
                    )}
                  </div>
                </div>
              )) : <div className="text-center py-12 text-muted-foreground">No verification requests</div>}
            </div>
          </motion.div>
        )}

        {/* Streams */}
        {activeTab === "streams" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="space-y-4">
              {liveStreams && liveStreams.length > 0 ? liveStreams.map((stream: any) => (
                <div key={stream.id} className="bg-card border border-border rounded-2xl p-4 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-foreground">{stream.title || "Untitled"}</p>
                    <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1"><Users className="h-4 w-4" />{stream.viewer_count} viewers</span>
                      <span className="flex items-center gap-1"><Coins className="h-4 w-4 text-amber-500" />{stream.total_gifts_received} coins</span>
                    </div>
                  </div>
                  <Button variant="destructive" size="sm" onClick={() => handleEndStream(stream.id)}>End Stream</Button>
                </div>
              )) : <div className="text-center py-12 text-muted-foreground">No active live streams</div>}
            </div>
          </motion.div>
        )}

        {/* Moderation */}
        {activeTab === "moderation" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="bg-card border border-border rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Safety Guidelines</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-success" />All users must be 18+ (enforced at database level)</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-success" />Photo verification available for all profiles</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-success" />Report system with admin review queue</li>
                <li className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-amber-400" />AI content moderation: Configure in Settings</li>
              </ul>
            </div>
            <div className="bg-card border border-border rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button variant="outline" className="justify-start" onClick={() => setActiveTab("reports")}><Shield className="h-4 w-4 mr-2" />Review Flagged Content ({reports?.filter(r => r.status === "pending").length || 0} pending)</Button>
                <Button variant="outline" className="justify-start" onClick={() => setActiveTab("verification")}><Users className="h-4 w-4 mr-2" />Review Verifications</Button>
                <Button variant="outline" className="justify-start" onClick={handleExportAuditLogs}><Download className="h-4 w-4 mr-2" />Export Audit Logs</Button>
                <Button variant="outline" className="justify-start" onClick={() => setActiveTab("streams")}><Video className="h-4 w-4 mr-2" />Monitor Live Streams</Button>
              </div>
            </div>
            {flaggedUsers && flaggedUsers.length > 0 && (
              <div className="bg-card border border-destructive/30 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-destructive mb-4 flex items-center gap-2"><AlertTriangle className="h-5 w-5" />Age-Flagged Users</h3>
                <div className="space-y-3">
                  {flaggedUsers.map((u: any) => (
                    <div key={u.id} className="flex items-center justify-between p-3 rounded-xl bg-destructive/5">
                      <div><p className="font-medium text-foreground">{u.display_name}</p><p className="text-xs text-muted-foreground">Estimated age: {u.estimated_age || "Unknown"}</p></div>
                      <Button size="sm" variant="destructive" onClick={() => handleUserAction(u.user_id, "suspend")}><Ban className="h-4 w-4 mr-1" />Suspend</Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Announcements */}
        {activeTab === "announcements" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="bg-card border border-border rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Create Announcement</h3>
              <div className="space-y-3">
                <Input placeholder="Title" value={newAnnouncementTitle} onChange={e => setNewAnnouncementTitle(e.target.value)} />
                <textarea placeholder="Content..." value={newAnnouncementContent} onChange={e => setNewAnnouncementContent(e.target.value)}
                  className="w-full p-3 rounded-xl bg-muted/20 border border-border text-foreground text-sm resize-none h-24 outline-none focus:ring-2 focus:ring-primary/20" />
                <div className="flex gap-2">
                  {["info", "warning", "urgent"].map(t => (
                    <button key={t} onClick={() => setNewAnnouncementType(t)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border ${newAnnouncementType === t ? "bg-primary/15 border-primary/30 text-primary" : "border-border/10 text-muted-foreground"}`}>{t}</button>
                  ))}
                </div>
                <Button onClick={handleCreateAnnouncement} disabled={!newAnnouncementTitle.trim() || !newAnnouncementContent.trim()}>
                  <Plus className="h-4 w-4 mr-2" />Create Announcement
                </Button>
              </div>
            </div>
            <div className="space-y-3">
              {announcements?.map((a: any) => (
                <div key={a.id} className={`bg-card border rounded-2xl p-4 flex items-start justify-between ${a.is_active ? "border-border" : "border-border/30 opacity-60"}`}>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-foreground">{a.title}</h4>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${a.type === "urgent" ? "bg-destructive/20 text-destructive" : a.type === "warning" ? "bg-amber-500/20 text-amber-400" : "bg-primary/15 text-primary"}`}>{a.type}</span>
                      {!a.is_active && <span className="px-2 py-0.5 rounded-full text-[10px] bg-muted text-muted-foreground">Inactive</span>}
                    </div>
                    <p className="text-sm text-muted-foreground">{a.content}</p>
                    <p className="text-xs text-muted-foreground/50 mt-1">{format(new Date(a.created_at), "MMM d, yyyy HH:mm")}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" onClick={() => handleToggleAnnouncement(a.id, a.is_active)}>
                      {a.is_active ? <ToggleRight className="h-5 w-5 text-primary" /> : <ToggleLeft className="h-5 w-5 text-muted-foreground" />}
                    </Button>
                  </div>
                </div>
              ))}
              {(!announcements || announcements.length === 0) && <p className="text-center py-8 text-muted-foreground">No announcements yet</p>}
            </div>
          </motion.div>
        )}

        {/* Bug Reports */}
        {activeTab === "bugs" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50"><tr><th className="text-left p-4 text-sm font-medium text-muted-foreground">Description</th><th className="text-left p-4 text-sm font-medium text-muted-foreground">Page</th><th className="text-left p-4 text-sm font-medium text-muted-foreground">Severity</th><th className="text-left p-4 text-sm font-medium text-muted-foreground">Status</th><th className="text-left p-4 text-sm font-medium text-muted-foreground">Actions</th></tr></thead>
                  <tbody>
                    {bugReports?.map((bug: any) => (
                      <tr key={bug.id} className="border-t border-border hover:bg-muted/30">
                        <td className="p-4 text-sm text-foreground max-w-xs truncate">{bug.description}</td>
                        <td className="p-4 text-sm text-muted-foreground">{bug.page_url}</td>
                        <td className="p-4"><span className={`px-2 py-1 rounded-full text-xs ${bug.severity === "high" ? "bg-destructive/20 text-destructive" : bug.severity === "medium" ? "bg-amber-500/20 text-amber-400" : "bg-blue-500/20 text-blue-400"}`}>{bug.severity}</span></td>
                        <td className="p-4"><span className={`px-2 py-1 rounded-full text-xs ${bug.status === "open" ? "bg-amber-500/20 text-amber-400" : bug.status === "fixed" ? "bg-success/20 text-success" : "bg-muted text-muted-foreground"}`}>{bug.status}</span></td>
                        <td className="p-4"><div className="flex items-center gap-2">
                          {bug.status === "open" && <><Button variant="ghost" size="sm" onClick={() => handleBugAction(bug.id, "in_progress")}><Eye className="h-4 w-4 mr-1" />Review</Button><Button variant="ghost" size="sm" onClick={() => handleBugAction(bug.id, "fixed")}><CheckCircle className="h-4 w-4 mr-1" />Fixed</Button></>}
                        </div></td>
                      </tr>
                    ))}
                    {(!bugReports || bugReports.length === 0) && <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">No bug reports</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* Analytics */}
        {activeTab === "analytics" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-card border border-border rounded-2xl p-6"><div className="flex items-center gap-3 mb-2"><Video className="h-6 w-6 text-primary" /><span className="text-sm text-muted-foreground">Total Streams</span></div><p className="text-3xl font-bold text-foreground">{analyticsData?.totalStreams || 0}</p></div>
              <div className="bg-card border border-border rounded-2xl p-6"><div className="flex items-center gap-3 mb-2"><Coins className="h-6 w-6 text-amber-500" /><span className="text-sm text-muted-foreground">Total Gifts Sent</span></div><p className="text-3xl font-bold text-foreground">{analyticsData?.totalGifts || 0}</p></div>
              <div className="bg-card border border-border rounded-2xl p-6"><div className="flex items-center gap-3 mb-2"><Heart className="h-6 w-6 text-secondary" /><span className="text-sm text-muted-foreground">Total Matches</span></div><p className="text-3xl font-bold text-foreground">{analyticsData?.totalMatches || 0}</p></div>
            </div>
            {analyticsData?.growthData && analyticsData.growthData.length > 0 && (
              <div className="bg-card border border-border rounded-2xl p-6">
                <h3 className="font-semibold text-foreground mb-4">User Growth (Cumulative)</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={analyticsData.growthData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                    <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                    <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                    <Line type="monotone" dataKey="users" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Admin;
