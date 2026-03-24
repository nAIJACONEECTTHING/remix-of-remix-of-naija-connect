import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

const TermsOfService = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-background pb-8">
      {/* Header */}
      <header className="px-4 py-4 pt-safe flex items-center gap-4 border-b border-border sticky top-0 bg-background/95 backdrop-blur-xl z-10">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <h1 className="font-display text-lg font-bold text-foreground">Terms of Service</h1>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-2xl mx-auto space-y-6">
          <p className="text-muted-foreground">
            Last updated: January 28, 2026
          </p>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-foreground">1. Acceptance of Terms</h2>
            <p className="text-muted-foreground leading-relaxed">
              By accessing or using Meet&Fvck ("the App"), you agree to be bound by these Terms of Service. 
              If you do not agree to these terms, please do not use our service. Meet&Fvck is designed for 
              adults aged 18 and over who are seeking genuine connections.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-foreground">2. Eligibility</h2>
            <p className="text-muted-foreground leading-relaxed">
              You must be at least 18 years old to use Meet&Fvck. By using our service, you represent that 
              you meet this age requirement. We reserve the right to verify your age and may terminate 
              accounts that violate this policy.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-foreground">3. Account Registration</h2>
            <p className="text-muted-foreground leading-relaxed">
              You are responsible for maintaining the confidentiality of your account credentials. 
              You agree to provide accurate, current, and complete information during registration 
              and to update such information to keep it accurate, current, and complete.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-foreground">4. User Conduct</h2>
            <p className="text-muted-foreground leading-relaxed">
              By using Meet&Fvck, you agree NOT to:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
              <li>Post false, misleading, or fraudulent content</li>
              <li>Harass, threaten, or intimidate other users</li>
              <li>Share sexually explicit or inappropriate content</li>
              <li>Engage in any form of discrimination or hate speech</li>
              <li>Attempt to gain unauthorized access to other accounts</li>
              <li>Use the service for commercial or promotional purposes</li>
              <li>Violate any applicable laws or regulations</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-foreground">5. Content Ownership</h2>
            <p className="text-muted-foreground leading-relaxed">
              You retain ownership of content you post on Meet&Fvck. By posting content, you grant us a 
              non-exclusive, worldwide, royalty-free license to use, display, and distribute your 
              content in connection with our services.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-foreground">6. Premium Subscriptions</h2>
            <p className="text-muted-foreground leading-relaxed">
              Meet&Fvck offers premium subscription services (Gold and Platinum). Subscriptions 
              automatically renew unless cancelled before the renewal date. Refunds are handled 
              according to the platform's (App Store/Google Play) policies.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-foreground">7. Virtual Currency & Gifts</h2>
            <p className="text-muted-foreground leading-relaxed">
              Meet&Fvck offers virtual coins and gifts that can be purchased or earned. Virtual currency 
              has no real-world value and cannot be redeemed for cash. Earnings from receiving gifts 
              are subject to our payout policies and minimum thresholds.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-foreground">8. Safety & Security</h2>
            <p className="text-muted-foreground leading-relaxed">
              While we implement security measures, you are responsible for your own safety. We 
              recommend meeting in public places and informing someone of your plans when meeting 
              matches in person. Report suspicious activity immediately.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-foreground">9. Termination</h2>
            <p className="text-muted-foreground leading-relaxed">
              We reserve the right to suspend or terminate your account at any time for violation 
              of these terms. You may delete your account at any time through the app settings.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-foreground">10. Disclaimers</h2>
            <p className="text-muted-foreground leading-relaxed">
              Meet&Fvck is provided "as is" without warranties of any kind. We do not guarantee 
              matches, connections, or any specific outcomes from using our service. We are not 
              responsible for the actions of other users.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-foreground">11. Governing Law</h2>
            <p className="text-muted-foreground leading-relaxed">
              These terms are governed by the laws of the Federal Republic of Nigeria, including 
              the Nigeria Data Protection Act (NDPA). Any disputes shall be resolved in the 
              courts of Nigeria.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-foreground">12. Contact Us</h2>
            <p className="text-muted-foreground leading-relaxed">
              For questions about these Terms of Service, please contact us at:
            </p>
            <p className="text-primary font-medium">support@meetandfvck.com</p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default TermsOfService;
