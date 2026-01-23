import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, 
  Shield, 
  Phone, 
  MapPin, 
  AlertTriangle,
  Users,
  Eye,
  Ban,
  MessageSquare,
  ChevronRight,
  ExternalLink,
  Heart,
  Bell,
  Lock,
  Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
}

export default function SafetyCenter() {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>([
    { id: "1", name: "Mom", phone: "+1 234 567 8900" },
  ]);
  const [shareLocation, setShareLocation] = useState(false);
  const [checkInEnabled, setCheckInEnabled] = useState(true);
  const [showQuickExit, setShowQuickExit] = useState(false);

  const handleQuickExit = () => {
    // Navigate to a neutral site
    window.location.href = "https://google.com";
  };

  const handleEmergencyCall = () => {
    window.location.href = "tel:911";
  };

  const safetyTips = [
    {
      icon: <Users className="w-5 h-5" />,
      title: "Meet in Public",
      description: "Always meet your date in a busy, public place for the first few meetings.",
    },
    {
      icon: <Phone className="w-5 h-5" />,
      title: "Tell Someone",
      description: "Share your date details with a friend or family member.",
    },
    {
      icon: <MapPin className="w-5 h-5" />,
      title: "Stay Where You Are",
      description: "Don't go to a second location on a first date.",
    },
    {
      icon: <Eye className="w-5 h-5" />,
      title: "Watch Your Drink",
      description: "Never leave your drink unattended.",
    },
    {
      icon: <AlertTriangle className="w-5 h-5" />,
      title: "Trust Your Instincts",
      description: "If something feels off, it probably is. Leave immediately.",
    },
    {
      icon: <Lock className="w-5 h-5" />,
      title: "Protect Your Info",
      description: "Don't share personal info like your address or workplace too soon.",
    },
  ];

  const emergencyNumbers = [
    { country: "USA", number: "911", label: "Emergency" },
    { country: "UK", number: "999", label: "Emergency" },
    { country: "EU", number: "112", label: "Emergency" },
    { country: "Nigeria", number: "199", label: "Police" },
    { country: "India", number: "112", label: "Emergency" },
  ];

  const handleShareDate = () => {
    if (emergencyContacts.length === 0) {
      toast({
        title: "No emergency contacts",
        description: "Add an emergency contact first",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Date details shared",
      description: `Sent to ${emergencyContacts[0].name}`,
    });
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header
        className="sticky top-0 z-50 bg-background/95 backdrop-blur-xl border-b border-border"
        style={{ paddingTop: "max(1rem, env(safe-area-inset-top))" }}
      >
        <div className="flex items-center gap-3 px-4 pb-3">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            <h1 className="text-xl font-bold text-foreground">Safety Center</h1>
          </div>
        </div>
      </header>

      <div className="px-4 py-4 space-y-6">
        {/* Quick Exit Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-red-500 to-orange-500 p-4"
        >
          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-white font-bold text-lg mb-1">Quick Exit</h3>
                <p className="text-white/80 text-sm">
                  Instantly leave the app if you feel unsafe
                </p>
              </div>
              <Button
                variant="secondary"
                onClick={handleQuickExit}
                className="bg-white text-red-600 hover:bg-white/90 font-semibold"
              >
                <Zap className="w-4 h-4 mr-1" />
                EXIT NOW
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Emergency Call */}
        <Card className="border-destructive/30 bg-destructive/5">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-destructive/20 flex items-center justify-center">
                  <Phone className="w-6 h-6 text-destructive" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Emergency Call</h3>
                  <p className="text-sm text-muted-foreground">Call local emergency services</p>
                </div>
              </div>
              <Button variant="destructive" onClick={handleEmergencyCall}>
                Call 911
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Share Date Details */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Heart className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Share Date Details</h3>
                  <p className="text-sm text-muted-foreground">Send your plans to a trusted contact</p>
                </div>
              </div>
            </div>
            <Button variant="outline" className="w-full" onClick={handleShareDate}>
              <MessageSquare className="w-4 h-4 mr-2" />
              Share with {emergencyContacts[0]?.name || "Contact"}
            </Button>
          </CardContent>
        </Card>

        {/* Safety Settings */}
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-3">Safety Settings</h2>
          <Card>
            <CardContent className="p-0 divide-y divide-border">
              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium text-foreground">Share Location</p>
                    <p className="text-sm text-muted-foreground">Share live location during dates</p>
                  </div>
                </div>
                <Switch checked={shareLocation} onCheckedChange={setShareLocation} />
              </div>

              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <Bell className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium text-foreground">Check-in Reminders</p>
                    <p className="text-sm text-muted-foreground">"Are you safe?" notifications</p>
                  </div>
                </div>
                <Switch checked={checkInEnabled} onCheckedChange={setCheckInEnabled} />
              </div>

              <button
                onClick={() => navigate("/settings")}
                className="flex items-center justify-between p-4 w-full text-left hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Ban className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium text-foreground">Blocked Users</p>
                    <p className="text-sm text-muted-foreground">Manage your block list</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </button>
            </CardContent>
          </Card>
        </div>

        {/* Emergency Contacts */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-foreground">Emergency Contacts</h2>
            <Button variant="ghost" size="sm" className="text-primary">
              + Add
            </Button>
          </div>
          <Card>
            <CardContent className="p-0">
              {emergencyContacts.map((contact) => (
                <div key={contact.id} className="flex items-center justify-between p-4 border-b border-border last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
                      <Users className="w-5 h-5 text-secondary-foreground" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{contact.name}</p>
                      <p className="text-sm text-muted-foreground">{contact.phone}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon">
                    <Phone className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Safety Tips */}
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-3">Dating Safety Tips</h2>
          <div className="grid gap-3">
            {safetyTips.map((tip, index) => (
              <motion.div
                key={tip.title}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card>
                  <CardContent className="p-4">
                    <div className="flex gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        {tip.icon}
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground mb-0.5">{tip.title}</h4>
                        <p className="text-sm text-muted-foreground">{tip.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Emergency Numbers by Country */}
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-3">Emergency Numbers</h2>
          <Card>
            <CardContent className="p-0 divide-y divide-border">
              {emergencyNumbers.map((item) => (
                <a
                  key={item.country}
                  href={`tel:${item.number}`}
                  className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors"
                >
                  <div>
                    <p className="font-medium text-foreground">{item.country}</p>
                    <p className="text-sm text-muted-foreground">{item.label}</p>
                  </div>
                  <div className="flex items-center gap-2 text-primary font-semibold">
                    {item.number}
                    <ExternalLink className="w-4 h-4" />
                  </div>
                </a>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Report Section */}
        <Card className="bg-muted/30">
          <CardContent className="p-4 text-center">
            <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
            <h3 className="font-semibold text-foreground mb-1">Need to Report Someone?</h3>
            <p className="text-sm text-muted-foreground mb-3">
              If you've experienced harassment or feel unsafe, report it immediately.
            </p>
            <Button variant="outline" className="w-full">
              Report an Issue
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
