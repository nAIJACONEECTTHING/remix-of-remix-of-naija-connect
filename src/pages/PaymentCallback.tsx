import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const PaymentCallback = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<"loading" | "success" | "failed">("loading");

  const reference = searchParams.get("reference");
  const trxref = searchParams.get("trxref");

  useEffect(() => {
    // Paystack redirects with ?reference=xxx on success
    if (reference || trxref) {
      // The webhook handles the actual crediting, so just show success
      setStatus("success");
    } else {
      setStatus("failed");
    }
  }, [reference, trxref]);

  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-background">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center max-w-sm"
      >
        {status === "loading" && (
          <>
            <Loader2 className="h-16 w-16 text-primary mx-auto mb-6 animate-spin" />
            <h1 className="text-2xl font-bold text-foreground mb-2">Processing Payment...</h1>
            <p className="text-muted-foreground">Please wait while we confirm your payment.</p>
          </>
        )}

        {status === "success" && (
          <>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", bounce: 0.5 }}
            >
              <CheckCircle className="h-20 w-20 text-success mx-auto mb-6" />
            </motion.div>
            <h1 className="text-2xl font-bold text-foreground mb-2">Payment Successful! 🎉</h1>
            <p className="text-muted-foreground mb-8">
              Your purchase has been confirmed. Credits will appear in your account shortly.
            </p>
            <div className="space-y-3">
              <Button variant="hero" size="xl" className="w-full" onClick={() => navigate("/discover")}>
                Start Swiping
              </Button>
              <Button variant="outline" size="lg" className="w-full" onClick={() => navigate("/profile")}>
                View Profile
              </Button>
            </div>
          </>
        )}

        {status === "failed" && (
          <>
            <XCircle className="h-20 w-20 text-destructive mx-auto mb-6" />
            <h1 className="text-2xl font-bold text-foreground mb-2">Payment Issue</h1>
            <p className="text-muted-foreground mb-8">
              Something went wrong with your payment. No charges were made.
            </p>
            <div className="space-y-3">
              <Button variant="hero" size="xl" className="w-full" onClick={() => navigate("/buy-coins")}>
                Try Again
              </Button>
              <Button variant="outline" size="lg" className="w-full" onClick={() => navigate("/support")}>
                Contact Support
              </Button>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
};

export default PaymentCallback;
