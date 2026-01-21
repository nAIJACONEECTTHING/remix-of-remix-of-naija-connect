import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Shield, AlertTriangle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AgeVerificationModalProps {
  isOpen: boolean;
  onVerified: (dateOfBirth: string) => void;
  onClose?: () => void;
}

const AgeVerificationModal = ({ isOpen, onVerified, onClose }: AgeVerificationModalProps) => {
  const [month, setMonth] = useState<string>("");
  const [day, setDay] = useState<string>("");
  const [year, setYear] = useState<string>("");
  const [error, setError] = useState<string>("");

  const months = [
    { value: "01", label: "January" },
    { value: "02", label: "February" },
    { value: "03", label: "March" },
    { value: "04", label: "April" },
    { value: "05", label: "May" },
    { value: "06", label: "June" },
    { value: "07", label: "July" },
    { value: "08", label: "August" },
    { value: "09", label: "September" },
    { value: "10", label: "October" },
    { value: "11", label: "November" },
    { value: "12", label: "December" },
  ];

  const days = Array.from({ length: 31 }, (_, i) => {
    const d = i + 1;
    return { value: d.toString().padStart(2, "0"), label: d.toString() };
  });

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 82 }, (_, i) => {
    const y = currentYear - 18 - i;
    return { value: y.toString(), label: y.toString() };
  });

  const calculateAge = (dateOfBirth: string): number => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const handleVerify = () => {
    setError("");

    if (!month || !day || !year) {
      setError("Please select your complete date of birth");
      return;
    }

    const dateOfBirth = `${year}-${month}-${day}`;
    const age = calculateAge(dateOfBirth);

    if (age < 18) {
      setError("You must be 18 or older to use this app. This is a legal requirement.");
      return;
    }

    onVerified(dateOfBirth);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="glass-card w-full max-w-md p-6 relative"
          >
            {onClose && (
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            )}

            {/* Header */}
            <div className="text-center mb-6">
              <div className="w-16 h-16 rounded-full bg-gradient-primary mx-auto flex items-center justify-center mb-4">
                <Shield className="h-8 w-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-2">
                Age Verification Required
              </h2>
              <p className="text-muted-foreground text-sm">
                This app is for adults 18 and older only. Please confirm your age to continue.
              </p>
            </div>

            {/* Date of Birth Selection */}
            <div className="space-y-4 mb-6">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Date of Birth
              </label>
              
              <div className="grid grid-cols-3 gap-3">
                <Select value={month} onValueChange={setMonth}>
                  <SelectTrigger className="bg-muted border-border">
                    <SelectValue placeholder="Month" />
                  </SelectTrigger>
                  <SelectContent>
                    {months.map((m) => (
                      <SelectItem key={m.value} value={m.value}>
                        {m.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={day} onValueChange={setDay}>
                  <SelectTrigger className="bg-muted border-border">
                    <SelectValue placeholder="Day" />
                  </SelectTrigger>
                  <SelectContent>
                    {days.map((d) => (
                      <SelectItem key={d.value} value={d.value}>
                        {d.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={year} onValueChange={setYear}>
                  <SelectTrigger className="bg-muted border-border">
                    <SelectValue placeholder="Year" />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map((y) => (
                      <SelectItem key={y.value} value={y.value}>
                        {y.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20"
                >
                  <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-destructive">{error}</p>
                </motion.div>
              )}
            </div>

            {/* Legal Notice */}
            <div className="p-3 rounded-lg bg-muted/50 mb-6">
              <p className="text-xs text-muted-foreground text-center">
                By continuing, you confirm that you are at least 18 years old and agree to our{" "}
                <span className="text-primary cursor-pointer hover:underline">Terms of Service</span>
                {" "}and{" "}
                <span className="text-primary cursor-pointer hover:underline">Privacy Policy</span>.
              </p>
            </div>

            {/* Verify Button */}
            <Button
              variant="hero"
              size="xl"
              className="w-full"
              onClick={handleVerify}
            >
              Verify Age & Continue
            </Button>

            {/* Safety Note */}
            <p className="text-xs text-center text-muted-foreground mt-4">
              🔒 Your information is encrypted and secure
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AgeVerificationModal;
