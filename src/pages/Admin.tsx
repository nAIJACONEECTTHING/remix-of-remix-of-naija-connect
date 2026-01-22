import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Users, 
  MessageSquare, 
  Heart, 
  Flag, 
  Shield, 
  TrendingUp,
  Download,
  Search,
  Ban,
  CheckCircle,
  AlertTriangle,
  Eye,
  MoreVertical
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";

type TabType = "overview" | "users" | "reports" | "moderation";

const Admin = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [searchQuery, setSearchQuery] = useState("");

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

  // Fetch users
  const { data: users } = useQuery({
    queryKey: ["admin-users", searchQuery],
    queryFn: async () => {
      let query = supabase
        .from("profiles")
        .select(`
          id,
          user_id,
          display_name,
          is_verified,
          is_active,
          created_at,
          subscription_tier
        `)
        .order("created_at", { ascending: false })
        .limit(50);

      if (searchQuery) {
        query = query.ilike("display_name", `%${searchQuery}%`);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
    enabled: activeTab === "users",
  });

  // Fetch reports
  const { data: reports } = useQuery({
    queryKey: ["admin-reports"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_reports")
        .select(`
          id,
          reason,
          description,
          status,
          created_at,
          reporter_id,
          reported_user_id
        `)
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;
      return data;
    },
    enabled: activeTab === "reports",
  });

  const handleExportData = async () => {
    try {
      const { data: exportData } = await supabase
        .from("profiles")
        .select("display_name, is_verified, subscription_tier, created_at")
        .limit(1000);

      if (exportData) {
        const csv = [
          ["Name", "Verified", "Tier", "Created At"],
          ...exportData.map(u => [u.display_name, u.is_verified, u.subscription_tier, u.created_at])
        ].map(row => row.join(",")).join("\n");

        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `users-export-${format(new Date(), "yyyy-MM-dd")}.csv`;
        a.click();
      }

      toast({ title: "Export complete", description: "Data has been exported to CSV" });
    } catch (error) {
      toast({ title: "Export failed", variant: "destructive" });
    }
  };

  const handleUserAction = async (userId: string, action: "suspend" | "verify" | "unsuspend") => {
    try {
      const updates: Record<string, unknown> = {};
      if (action === "suspend") updates.is_active = false;
      if (action === "unsuspend") updates.is_active = true;
      if (action === "verify") updates.is_verified = true;

      await supabase.from("profiles").update(updates).eq("user_id", userId);
      
      toast({ 
        title: "Action completed", 
        description: `User has been ${action === "suspend" ? "suspended" : action === "verify" ? "verified" : "unsuspended"}` 
      });
    } catch (error) {
      toast({ title: "Action failed", variant: "destructive" });
    }
  };

  const handleReportAction = async (reportId: string, action: "reviewed" | "dismissed" | "resolved") => {
    try {
      await supabase
        .from("user_reports")
        .update({ status: action, reviewed_at: new Date().toISOString() })
        .eq("id", reportId);
      
      toast({ title: "Report updated", description: `Report marked as ${action}` });
    } catch (error) {
      toast({ title: "Update failed", variant: "destructive" });
    }
  };

  const tabs = [
    { id: "overview" as TabType, label: "Overview", icon: TrendingUp },
    { id: "users" as TabType, label: "Users", icon: Users },
    { id: "reports" as TabType, label: "Reports", icon: Flag },
    { id: "moderation" as TabType, label: "Moderation", icon: Shield },
  ];

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
            <p className="text-muted-foreground">Manage users, reports, and moderation</p>
          </div>
          <Button onClick={handleExportData} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Data
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {tabs.map((tab) => (
            <Button
              key={tab.id}
              variant={activeTab === tab.id ? "default" : "outline"}
              onClick={() => setActiveTab(tab.id)}
              className="flex items-center gap-2"
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </Button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            <div className="bg-card border border-border rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Users</p>
                  <p className="text-2xl font-bold text-foreground">{stats?.totalUsers || 0}</p>
                </div>
              </div>
            </div>

            <div className="bg-card border border-border rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-success/20 flex items-center justify-center">
                  <Heart className="h-6 w-6 text-success" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Matches</p>
                  <p className="text-2xl font-bold text-foreground">{stats?.totalMatches || 0}</p>
                </div>
              </div>
            </div>

            <div className="bg-card border border-border rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-tertiary/20 flex items-center justify-center">
                  <MessageSquare className="h-6 w-6 text-tertiary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Messages</p>
                  <p className="text-2xl font-bold text-foreground">{stats?.totalMessages || 0}</p>
                </div>
              </div>
            </div>

            <div className="bg-card border border-border rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-destructive/20 flex items-center justify-center">
                  <Flag className="h-6 w-6 text-destructive" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Pending Reports</p>
                  <p className="text-2xl font-bold text-foreground">{stats?.pendingReports || 0}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Users Tab */}
        {activeTab === "users" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="mb-4">
              <Input
                placeholder="Search users..."
                icon={<Search className="h-5 w-5" />}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="max-w-md"
              />
            </div>

            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">User</th>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">Status</th>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">Tier</th>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">Joined</th>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users?.map((user) => (
                      <tr key={user.id} className="border-t border-border hover:bg-muted/30">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                              <span className="text-primary font-medium">
                                {user.display_name?.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <span className="font-medium text-foreground">{user.display_name}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            {user.is_verified && (
                              <span className="px-2 py-1 bg-success/20 text-success text-xs rounded-full flex items-center gap-1">
                                <CheckCircle className="h-3 w-3" />
                                Verified
                              </span>
                            )}
                            {!user.is_active && (
                              <span className="px-2 py-1 bg-destructive/20 text-destructive text-xs rounded-full flex items-center gap-1">
                                <Ban className="h-3 w-3" />
                                Suspended
                              </span>
                            )}
                            {user.is_active && !user.is_verified && (
                              <span className="px-2 py-1 bg-muted text-muted-foreground text-xs rounded-full">
                                Active
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            user.subscription_tier === "platinum" ? "bg-purple-500/20 text-purple-400" :
                            user.subscription_tier === "gold" ? "bg-gold/20 text-gold" :
                            "bg-muted text-muted-foreground"
                          }`}>
                            {user.subscription_tier || "Free"}
                          </span>
                        </td>
                        <td className="p-4 text-sm text-muted-foreground">
                          {format(new Date(user.created_at), "MMM d, yyyy")}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleUserAction(user.user_id, user.is_active ? "suspend" : "unsuspend")}
                            >
                              {user.is_active ? <Ban className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}
                            </Button>
                            {!user.is_verified && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleUserAction(user.user_id, "verify")}
                              >
                                <Shield className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* Reports Tab */}
        {activeTab === "reports" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">Reason</th>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">Description</th>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">Status</th>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">Date</th>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports?.map((report) => (
                      <tr key={report.id} className="border-t border-border hover:bg-muted/30">
                        <td className="p-4">
                          <span className="px-2 py-1 bg-destructive/20 text-destructive text-xs rounded-full">
                            {report.reason}
                          </span>
                        </td>
                        <td className="p-4 text-sm text-foreground max-w-xs truncate">
                          {report.description || "No description provided"}
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            report.status === "pending" ? "bg-amber-500/20 text-amber-400" :
                            report.status === "reviewed" ? "bg-blue-500/20 text-blue-400" :
                            report.status === "resolved" ? "bg-success/20 text-success" :
                            "bg-muted text-muted-foreground"
                          }`}>
                            {report.status}
                          </span>
                        </td>
                        <td className="p-4 text-sm text-muted-foreground">
                          {format(new Date(report.created_at), "MMM d, yyyy")}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleReportAction(report.id, "reviewed")}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              Review
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleReportAction(report.id, "resolved")}
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Resolve
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {(!reports || reports.length === 0) && (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-muted-foreground">
                          No reports to review
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* Moderation Tab */}
        {activeTab === "moderation" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="bg-card border border-border rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Safety Guidelines</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-success" />
                  All users must be 18+ (enforced at database level)
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-success" />
                  Photo verification available for all profiles
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-success" />
                  Report system with admin review queue
                </li>
                <li className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-400" />
                  AI content moderation: Configure in Settings
                </li>
              </ul>
            </div>

            <div className="bg-card border border-border rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button variant="outline" className="justify-start">
                  <Shield className="h-4 w-4 mr-2" />
                  Review Flagged Content
                </Button>
                <Button variant="outline" className="justify-start">
                  <Users className="h-4 w-4 mr-2" />
                  Bulk Verify Users
                </Button>
                <Button variant="outline" className="justify-start">
                  <Download className="h-4 w-4 mr-2" />
                  Export Audit Logs
                </Button>
                <Button variant="outline" className="justify-start">
                  <Flag className="h-4 w-4 mr-2" />
                  Configure Auto-Moderation
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Admin;
