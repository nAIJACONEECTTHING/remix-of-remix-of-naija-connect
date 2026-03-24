import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

const PrivacyPolicy = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-background pb-8">
      {/* Header */}
      <header className="px-4 py-4 pt-safe flex items-center gap-4 border-b border-border sticky top-0 bg-background/95 backdrop-blur-xl z-10">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <h1 className="font-display text-lg font-bold text-foreground">Privacy Policy</h1>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="p-4 rounded-xl bg-primary/10 border border-primary/30">
            <p className="text-sm text-foreground">
              <strong>NDPA Compliant:</strong> Meet&Fvck is fully compliant with the Nigeria Data 
              Protection Act (NDPA) 2023. Your privacy and data security are our top priorities.
            </p>
          </div>

          <p className="text-muted-foreground">
            Last updated: January 28, 2026
          </p>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-foreground">1. Information We Collect</h2>
            <p className="text-muted-foreground leading-relaxed">
              We collect information you provide directly:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
              <li>Account information (name, email, phone, date of birth)</li>
              <li>Profile information (photos, bio, interests, preferences)</li>
              <li>Messages and communication with other users</li>
              <li>Payment information (processed securely via third parties)</li>
              <li>Verification photos and documents</li>
            </ul>
            <p className="text-muted-foreground leading-relaxed mt-4">
              We automatically collect:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
              <li>Device information and identifiers</li>
              <li>Location data (with your permission)</li>
              <li>Usage data and app interactions</li>
              <li>Log data and analytics</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-foreground">2. How We Use Your Information</h2>
            <p className="text-muted-foreground leading-relaxed">
              We use your information to:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
              <li>Provide and improve our matching services</li>
              <li>Show your profile to potential matches</li>
              <li>Enable communication between users</li>
              <li>Process payments and subscriptions</li>
              <li>Verify identity and prevent fraud</li>
              <li>Send notifications about matches and messages</li>
              <li>Analyze usage to improve our services</li>
              <li>Ensure safety and enforce our terms</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-foreground">3. Information Sharing</h2>
            <p className="text-muted-foreground leading-relaxed">
              We share information with:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
              <li><strong>Other users:</strong> Your profile is visible to potential matches</li>
              <li><strong>Service providers:</strong> For hosting, analytics, and payment processing</li>
              <li><strong>Legal authorities:</strong> When required by law or to protect safety</li>
            </ul>
            <p className="text-muted-foreground leading-relaxed mt-4">
              We do NOT sell your personal data to third parties.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-foreground">4. Your Rights Under NDPA</h2>
            <p className="text-muted-foreground leading-relaxed">
              Under the Nigeria Data Protection Act, you have the right to:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
              <li>Access your personal data</li>
              <li>Correct inaccurate data</li>
              <li>Delete your data</li>
              <li>Withdraw consent</li>
              <li>Object to data processing</li>
              <li>Data portability</li>
              <li>Lodge a complaint with NITDA</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-foreground">5. Data Security</h2>
            <p className="text-muted-foreground leading-relaxed">
              We implement robust security measures including:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
              <li>End-to-end encryption for messages</li>
              <li>Secure HTTPS connections</li>
              <li>Regular security audits</li>
              <li>Access controls and monitoring</li>
              <li>Secure data storage with encryption at rest</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-foreground">6. Data Retention</h2>
            <p className="text-muted-foreground leading-relaxed">
              We retain your data for as long as your account is active. When you delete your 
              account, we will delete your personal data within 30 days, except where retention 
              is required by law or for legitimate business purposes (e.g., fraud prevention).
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-foreground">7. Location Data</h2>
            <p className="text-muted-foreground leading-relaxed">
              Location is essential for showing you nearby matches. You can control location 
              access in your device settings. Note that disabling location will limit some 
              features of the app.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-foreground">8. Cookies & Tracking</h2>
            <p className="text-muted-foreground leading-relaxed">
              We use cookies and similar technologies to improve your experience, analyze 
              usage, and for security purposes. You can control cookies through your browser 
              or device settings.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-foreground">9. Children's Privacy</h2>
            <p className="text-muted-foreground leading-relaxed">
              Meet&Fvck is strictly for users 18 years and older. We do not knowingly collect 
              data from minors. If we discover a user is under 18, their account will be 
              immediately terminated.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-foreground">10. Changes to This Policy</h2>
            <p className="text-muted-foreground leading-relaxed">
              We may update this policy periodically. We will notify you of significant 
              changes through the app or email. Continued use of Meet&Fvck after changes 
              constitutes acceptance of the updated policy.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-foreground">11. Contact & Data Protection Officer</h2>
            <p className="text-muted-foreground leading-relaxed">
              For privacy-related questions or to exercise your rights:
            </p>
            <p className="text-primary font-medium">privacy@meetandfvck.com</p>
            <p className="text-muted-foreground leading-relaxed mt-2">
              Data Protection Officer: dpo@meetandfvck.com
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
