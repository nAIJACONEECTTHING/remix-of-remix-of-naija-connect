import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  ChevronLeft, 
  MessageCircle, 
  Mail, 
  Phone, 
  HelpCircle,
  FileText,
  Shield,
  AlertTriangle,
  Heart,
  CreditCard,
  Users,
  Camera,
  Send,
  ExternalLink,
  ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

const faqs: FAQItem[] = [
  {
    category: "Account",
    question: "How do I verify my profile?",
    answer: "Go to Settings → Verification and follow the photo verification process. Take a selfie matching the pose shown, and our team will review it within 24 hours."
  },
  {
    category: "Account",
    question: "How do I delete my account?",
    answer: "Go to Settings → Delete Account. Your data will be permanently deleted within 30 days. You can also contact support for immediate deletion."
  },
  {
    category: "Matches",
    question: "Why am I not getting matches?",
    answer: "Try adding more photos, completing your bio, and expanding your distance/age preferences. Verified profiles get 3x more matches!"
  },
  {
    category: "Matches",
    question: "What happens when I Super Like someone?",
    answer: "They'll see a special notification that you Super Liked them, and your profile will stand out with a star badge. Free users get 1 Super Like per day."
  },
  {
    category: "Premium",
    question: "What's included in Intimate Platinum?",
    answer: "See who likes you, unlimited swipes, 5 Super Likes daily, profile boost, rewind feature, passport (change location), and ad-free experience."
  },
  {
    category: "Premium",
    question: "How do I cancel my subscription?",
    answer: "Subscriptions are managed through the App Store or Google Play. Go to your phone's subscription settings to cancel."
  },
  {
    category: "Safety",
    question: "How do I report someone?",
    answer: "Tap the three dots on their profile or in chat and select 'Report'. You can also block them to prevent future contact."
  },
  {
    category: "Safety",
    question: "Is my data safe?",
    answer: "Yes! We use end-to-end encryption for messages and are fully compliant with the Nigeria Data Protection Act (NDPA)."
  }
];

const categories = [
  { id: "getting-started", icon: HelpCircle, label: "Getting Started" },
  { id: "matches", icon: Heart, label: "Matches & Messages" },
  { id: "premium", icon: CreditCard, label: "Premium & Billing" },
  { id: "safety", icon: Shield, label: "Safety & Privacy" },
  { id: "photos", icon: Camera, label: "Photos & Profile" },
  { id: "account", icon: Users, label: "Account Settings" },
];

const Support = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [showContactForm, setShowContactForm] = useState(false);
  const [contactForm, setContactForm] = useState({
    subject: "",
    message: ""
  });
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const filteredFaqs = faqs.filter(faq =>
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmitTicket = () => {
    if (!contactForm.subject || !contactForm.message) {
      toast({
        title: "Please fill in all fields",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Support ticket submitted",
      description: "We'll respond within 24-48 hours."
    });
    setContactForm({ subject: "", message: "" });
    setShowContactForm(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background pb-24">
      {/* Header */}
      <header className="px-4 py-4 pt-safe flex items-center gap-4 border-b border-border sticky top-0 bg-background/95 backdrop-blur-xl z-10">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <h1 className="font-display text-lg font-bold text-foreground">Help & Support</h1>
      </header>

      <div className="flex-1 overflow-y-auto">
        {/* Search */}
        <section className="px-4 py-6">
          <div className="relative">
            <HelpCircle className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search for help..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-11 h-12 rounded-xl bg-muted border-0"
            />
          </div>
        </section>

        {/* Quick Actions */}
        <section className="px-4 mb-6">
          <div className="grid grid-cols-2 gap-3">
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowContactForm(true)}
              className="p-4 rounded-2xl bg-gradient-to-r from-primary to-secondary text-white text-left"
            >
              <MessageCircle className="h-6 w-6 mb-2" />
              <h3 className="font-semibold">Contact Us</h3>
              <p className="text-sm text-white/80">Get help from our team</p>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate("/safety")}
              className="p-4 rounded-2xl bg-card border border-border text-left"
            >
              <Shield className="h-6 w-6 mb-2 text-primary" />
              <h3 className="font-semibold text-foreground">Safety Center</h3>
              <p className="text-sm text-muted-foreground">Stay safe online</p>
            </motion.button>
          </div>
        </section>

        {/* Categories */}
        <section className="px-4 mb-6">
          <h2 className="text-sm font-medium text-muted-foreground mb-3">Browse Topics</h2>
          <div className="grid grid-cols-3 gap-2">
            {categories.map((cat) => (
              <motion.button
                key={cat.id}
                whileTap={{ scale: 0.95 }}
                className="flex flex-col items-center p-3 rounded-xl bg-card border border-border hover:border-primary/30 transition-colors"
              >
                <cat.icon className="h-6 w-6 text-primary mb-2" />
                <span className="text-xs text-foreground text-center">{cat.label}</span>
              </motion.button>
            ))}
          </div>
        </section>

        {/* FAQs */}
        <section className="px-4 mb-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">
            {searchQuery ? "Search Results" : "Frequently Asked Questions"}
          </h2>
          <div className="space-y-2">
            {filteredFaqs.map((faq, index) => (
              <motion.div
                key={index}
                className="rounded-xl bg-card border border-border overflow-hidden"
              >
                <button
                  onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                  className="w-full flex items-center justify-between p-4 text-left"
                >
                  <div className="flex-1">
                    <span className="text-xs text-primary font-medium">{faq.category}</span>
                    <h3 className="text-foreground font-medium">{faq.question}</h3>
                  </div>
                  <ChevronRight className={`h-5 w-5 text-muted-foreground transition-transform ${expandedFaq === index ? "rotate-90" : ""}`} />
                </button>
                {expandedFaq === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="px-4 pb-4"
                  >
                    <p className="text-muted-foreground text-sm">{faq.answer}</p>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        </section>

        {/* Contact Methods */}
        <section className="px-4 mb-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">Other Ways to Reach Us</h2>
          <div className="space-y-2">
            <a 
              href="mailto:ASAPWAVY100@gmail.com"
              className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border"
            >
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Mail className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-foreground">Email Support</h3>
                <p className="text-sm text-muted-foreground">ASAPWAVY100@gmail.com</p>
              </div>
              <ExternalLink className="h-5 w-5 text-muted-foreground" />
            </a>

            <a 
              href="tel:+2348000000000"
              className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border"
            >
              <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center">
                <Phone className="h-5 w-5 text-secondary" />
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-foreground">Phone Support</h3>
                <p className="text-sm text-muted-foreground">Mon-Fri, 9am-5pm WAT</p>
              </div>
              <ExternalLink className="h-5 w-5 text-muted-foreground" />
            </a>
          </div>
        </section>

        {/* Report Issue */}
        <section className="px-4 mb-6">
          <button
            onClick={() => navigate("/safety")}
            className="w-full flex items-center gap-4 p-4 rounded-xl bg-destructive/10 border border-destructive/30"
          >
            <div className="w-10 h-10 rounded-full bg-destructive/20 flex items-center justify-center">
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="font-medium text-foreground">Report a Safety Issue</h3>
              <p className="text-sm text-muted-foreground">Report harassment or unsafe behavior</p>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          </button>
        </section>

        {/* Legal */}
        <section className="px-4 mb-6">
          <div className="space-y-2">
            <button
              onClick={() => navigate("/terms")}
              className="w-full flex items-center gap-4 p-4 rounded-xl bg-card border border-border"
            >
              <FileText className="h-5 w-5 text-muted-foreground" />
              <span className="flex-1 text-left text-foreground">Terms of Service</span>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </button>
            <button
              onClick={() => navigate("/privacy")}
              className="w-full flex items-center gap-4 p-4 rounded-xl bg-card border border-border"
            >
              <Shield className="h-5 w-5 text-muted-foreground" />
              <span className="flex-1 text-left text-foreground">Privacy Policy</span>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </button>
          </div>
        </section>
      </div>

      {/* Contact Form Modal */}
      {showContactForm && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/60 flex items-end"
          onClick={() => setShowContactForm(false)}
        >
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-background rounded-t-3xl p-6 max-h-[80vh] overflow-y-auto"
          >
            <div className="w-12 h-1 bg-muted rounded-full mx-auto mb-6" />
            <h2 className="text-xl font-bold text-foreground mb-4">Contact Support</h2>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Subject</label>
                <Input
                  placeholder="What do you need help with?"
                  value={contactForm.subject}
                  onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                  className="rounded-xl"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Message</label>
                <Textarea
                  placeholder="Describe your issue in detail..."
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  className="rounded-xl min-h-[120px]"
                />
              </div>

              <Button
                onClick={handleSubmitTicket}
                className="w-full rounded-xl h-12 btn-primary-gradient"
              >
                <Send className="h-4 w-4 mr-2" />
                Submit Ticket
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default Support;
