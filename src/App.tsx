import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { BottomNav } from "@/components/BottomNav";
import { AuthProvider } from "@/hooks/useAuth";
import { ProtectedRoute, AuthRoute } from "@/components/ProtectedRoute";
import { GlobalCallListener } from "@/components/GlobalCallListener";
import { usePresence } from "@/hooks/usePresence";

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

const queryClient = new QueryClient();

// Presence tracker component
function PresenceTracker() {
  usePresence();
  return null;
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
          <div className="bg-background" style={{ minHeight: "100dvh" }}>
            <Routes>
              {/* Public routes */}
              <Route path="/splash" element={<Splash />} />
              <Route path="/" element={<AuthRoute><Welcome /></AuthRoute>} />
              <Route path="/login" element={<AuthRoute><Login /></AuthRoute>} />
              <Route path="/signup" element={<AuthRoute><Signup /></AuthRoute>} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/terms" element={<TermsOfService />} />
              <Route path="/privacy" element={<PrivacyPolicy />} />
              
              {/* Protected routes */}
              <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />
              <Route path="/verification" element={<ProtectedRoute><Verification /></ProtectedRoute>} />
              <Route path="/discover" element={<ProtectedRoute><Discovery /></ProtectedRoute>} />
              <Route path="/encounters" element={<ProtectedRoute><Encounters /></ProtectedRoute>} />
              <Route path="/quick-match" element={<ProtectedRoute><QuickMatch /></ProtectedRoute>} />
              <Route path="/discovery-settings" element={<ProtectedRoute><DiscoverySettings /></ProtectedRoute>} />
              <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
              <Route path="/likes" element={<ProtectedRoute><Likes /></ProtectedRoute>} />
              <Route path="/explore" element={<ProtectedRoute><Explore /></ProtectedRoute>} />
              <Route path="/nearby" element={<ProtectedRoute><Nearby /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="/premium" element={<ProtectedRoute><Premium /></ProtectedRoute>} />
              <Route path="/buy-coins" element={<ProtectedRoute><BuyCoins /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
              <Route path="/safety" element={<ProtectedRoute><SafetyCenter /></ProtectedRoute>} />
              <Route path="/live" element={<ProtectedRoute><Live /></ProtectedRoute>} />
              <Route path="/admin" element={<ProtectedRoute><Admin /></ProtectedRoute>} />
              <Route path="/earnings" element={<ProtectedRoute><Earnings /></ProtectedRoute>} />
              <Route path="/support" element={<ProtectedRoute><Support /></ProtectedRoute>} />
              <Route path="/ai-assistant" element={<ProtectedRoute><AIAssistant /></ProtectedRoute>} />
              <Route path="/appearance-settings" element={<ProtectedRoute><AppearanceSettings /></ProtectedRoute>} />
              <Route path="/payment-callback" element={<ProtectedRoute><PaymentCallback /></ProtectedRoute>} />
              
              <Route path="*" element={<NotFound />} />
            </Routes>
            <BottomNav />
          </div>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
