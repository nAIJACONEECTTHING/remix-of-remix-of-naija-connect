import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { BottomNav } from "@/components/BottomNav";
import { AuthProvider } from "@/hooks/useAuth";
import { ProtectedRoute, AuthRoute } from "@/components/ProtectedRoute";
import { GlobalCallListener } from "@/components/GlobalCallListener";
import { BugReportButton } from "@/components/BugReportButton";
import { usePresence } from "@/hooks/usePresence";
import { useGeolocation } from "@/hooks/useGeolocation";
import { AnimatePresence } from "framer-motion";
import { AnimatedPage } from "@/components/AnimatedPage";

// Pages
import Splash from "./pages/Splash";
import Welcome from "./pages/Welcome";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Onboarding from "./pages/Onboarding";
import Discovery from "./pages/Discovery";
import Encounters from "./pages/Encounters";
import Messages from "./pages/Messages";
import Likes from "./pages/Likes";
import Explore from "./pages/Explore";
import Profile from "./pages/Profile";
import ForgotPassword from "./pages/ForgotPassword";
import Verification from "./pages/Verification";
import DiscoverySettings from "./pages/DiscoverySettings";
import Premium from "./pages/Premium";
import BuyCoins from "./pages/BuyCoins";
import Settings from "./pages/Settings";
import Live from "./pages/Live";
import GoLive from "./pages/GoLive";
import Admin from "./pages/Admin";
import Nearby from "./pages/Nearby";
import SafetyCenter from "./pages/SafetyCenter";
import QuickMatch from "./pages/QuickMatch";
import Earnings from "./pages/Earnings";
import NotFound from "./pages/NotFound";
import TermsOfService from "./pages/TermsOfService";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import Support from "./pages/Support";
import AIAssistant from "./pages/AIAssistant";
import AppearanceSettings from "./pages/AppearanceSettings";
import PaymentCallback from "./pages/PaymentCallback";
import Referrals from "./pages/Referrals";
import EditProfile from "./pages/EditProfile";
import Groups from "./pages/Groups";
import GroupChat from "./pages/GroupChat";
import SwipeHistory from "./pages/SwipeHistory";

const queryClient = new QueryClient();

function PresenceTracker() {
  usePresence();
  useGeolocation();
  return null;
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        {/* Public routes */}
        <Route path="/splash" element={<AnimatedPage><Splash /></AnimatedPage>} />
        <Route path="/" element={<AuthRoute><AnimatedPage><Welcome /></AnimatedPage></AuthRoute>} />
        <Route path="/login" element={<AuthRoute><AnimatedPage><Login /></AnimatedPage></AuthRoute>} />
        <Route path="/signup" element={<AuthRoute><AnimatedPage><Signup /></AnimatedPage></AuthRoute>} />
        <Route path="/forgot-password" element={<AnimatedPage><ForgotPassword /></AnimatedPage>} />
        <Route path="/terms" element={<AnimatedPage><TermsOfService /></AnimatedPage>} />
        <Route path="/privacy" element={<AnimatedPage><PrivacyPolicy /></AnimatedPage>} />
        
        {/* Protected routes */}
        <Route path="/onboarding" element={<ProtectedRoute><AnimatedPage><Onboarding /></AnimatedPage></ProtectedRoute>} />
        <Route path="/verification" element={<ProtectedRoute><AnimatedPage><Verification /></AnimatedPage></ProtectedRoute>} />
        <Route path="/discover" element={<ProtectedRoute><AnimatedPage><Discovery /></AnimatedPage></ProtectedRoute>} />
        <Route path="/encounters" element={<ProtectedRoute><AnimatedPage><Encounters /></AnimatedPage></ProtectedRoute>} />
        <Route path="/quick-match" element={<ProtectedRoute><AnimatedPage><QuickMatch /></AnimatedPage></ProtectedRoute>} />
        <Route path="/discovery-settings" element={<ProtectedRoute><AnimatedPage><DiscoverySettings /></AnimatedPage></ProtectedRoute>} />
        <Route path="/messages" element={<ProtectedRoute><AnimatedPage><Messages /></AnimatedPage></ProtectedRoute>} />
        <Route path="/likes" element={<ProtectedRoute><AnimatedPage><Likes /></AnimatedPage></ProtectedRoute>} />
        <Route path="/explore" element={<ProtectedRoute><AnimatedPage><Explore /></AnimatedPage></ProtectedRoute>} />
        <Route path="/nearby" element={<ProtectedRoute><AnimatedPage><Nearby /></AnimatedPage></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><AnimatedPage><Profile /></AnimatedPage></ProtectedRoute>} />
        <Route path="/premium" element={<ProtectedRoute><AnimatedPage><Premium /></AnimatedPage></ProtectedRoute>} />
        <Route path="/buy-coins" element={<ProtectedRoute><AnimatedPage><BuyCoins /></AnimatedPage></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><AnimatedPage><Settings /></AnimatedPage></ProtectedRoute>} />
        <Route path="/safety" element={<ProtectedRoute><AnimatedPage><SafetyCenter /></AnimatedPage></ProtectedRoute>} />
        <Route path="/live" element={<ProtectedRoute><AnimatedPage><Live /></AnimatedPage></ProtectedRoute>} />
        <Route path="/go-live" element={<ProtectedRoute><AnimatedPage><GoLive /></AnimatedPage></ProtectedRoute>} />
        <Route path="/admin" element={<AnimatedPage><Admin /></AnimatedPage>} />
        <Route path="/earnings" element={<ProtectedRoute><AnimatedPage><Earnings /></AnimatedPage></ProtectedRoute>} />
        <Route path="/support" element={<ProtectedRoute><AnimatedPage><Support /></AnimatedPage></ProtectedRoute>} />
        <Route path="/ai-assistant" element={<ProtectedRoute><AnimatedPage><AIAssistant /></AnimatedPage></ProtectedRoute>} />
        <Route path="/appearance-settings" element={<ProtectedRoute><AnimatedPage><AppearanceSettings /></AnimatedPage></ProtectedRoute>} />
        <Route path="/payment-callback" element={<ProtectedRoute><AnimatedPage><PaymentCallback /></AnimatedPage></ProtectedRoute>} />
        <Route path="/referrals" element={<ProtectedRoute><AnimatedPage><Referrals /></AnimatedPage></ProtectedRoute>} />
        <Route path="/edit-profile" element={<ProtectedRoute><AnimatedPage><EditProfile /></AnimatedPage></ProtectedRoute>} />
        <Route path="/groups" element={<ProtectedRoute><AnimatedPage><Groups /></AnimatedPage></ProtectedRoute>} />
        <Route path="/groups/:id" element={<ProtectedRoute><AnimatedPage><GroupChat /></AnimatedPage></ProtectedRoute>} />
        <Route path="/swipe-history" element={<ProtectedRoute><AnimatedPage><SwipeHistory /></AnimatedPage></ProtectedRoute>} />
        
        <Route path="*" element={<AnimatedPage><NotFound /></AnimatedPage>} />
      </Routes>
    </AnimatePresence>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <PresenceTracker />
        <GlobalCallListener />
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <div className="mx-auto max-w-lg bg-background lg:border-x lg:border-border/50 lg:shadow-elevated" style={{ minHeight: "100dvh" }}>
            <AnimatedRoutes />
            <BottomNav />
            <BugReportButton />
          </div>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
