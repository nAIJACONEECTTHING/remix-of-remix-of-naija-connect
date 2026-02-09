import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Camera, CheckCircle2, Shield, Upload, ChevronLeft, Loader2, RotateCcw, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

const verificationSteps = [
  {
    id: "selfie",
    title: "Take a Selfie",
    description: "We'll match this with your profile photos",
    icon: Camera,
    pose: "Look straight at the camera and smile",
  },
  {
    id: "pose",
    title: "Pose Match",
    description: "Mimic the pose shown on screen",
    icon: Shield,
    pose: "Turn your head slightly to the left",
  },
  {
    id: "id",
    title: "ID Verification (Optional)",
    description: "Upload a government-issued ID for extra trust",
    icon: Upload,
    pose: null,
  },
];

const Verification = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [isCapturing, setIsCapturing] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [cameraActive, setCameraActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Start camera
  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 720 }, height: { ideal: 720 } },
        audio: false,
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setCameraActive(true);
      }
    } catch (error) {
      console.error("Camera access error:", error);
      toast({
        title: "Camera access denied",
        description: "Please allow camera access to verify your identity.",
        variant: "destructive",
      });
    }
  }, [toast]);

  // Stop camera
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
      setCameraActive(false);
    }
  }, []);

  // Capture photo from video
  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return null;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");

    if (!context) return null;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    // Mirror the image for selfie
    context.translate(canvas.width, 0);
    context.scale(-1, 1);
    context.drawImage(video, 0, 0);
    
    return canvas.toDataURL("image/jpeg", 0.9);
  }, []);

  // Handle capture
  const handleCapture = async () => {
    if (currentStep === 2) {
      // ID upload step - skip for now
      handleSkip();
      return;
    }

    if (!cameraActive) {
      await startCamera();
      return;
    }

    setIsCapturing(true);
    
    // Capture the photo
    const imageData = capturePhoto();
    
    if (imageData) {
      setCapturedImage(imageData);
      
      // Simulate processing
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      const step = verificationSteps[currentStep];
      setCompletedSteps((prev) => [...prev, step.id]);
      setIsCapturing(false);
      stopCamera();
      setCapturedImage(null);

      if (currentStep < verificationSteps.length - 1) {
        setCurrentStep((prev) => prev + 1);
        toast({
          title: "Step completed! ✓",
          description: "Moving to next verification step",
        });
      } else {
        // Submit verification request
        await submitVerification();
      }
    } else {
      setIsCapturing(false);
      toast({
        title: "Capture failed",
        description: "Please try again",
        variant: "destructive",
      });
    }
  };

  // Submit verification to database
  const submitVerification = async () => {
    if (!user) return;

    setIsSubmitting(true);
    try {
      // In production, upload captured images to storage and save URLs
      const { error } = await supabase
        .from("verification_requests")
        .insert({
          user_id: user.id,
          status: "pending",
          selfie_url: null, // Would be actual storage URL
        });

      if (error) throw error;

      toast({
        title: "Verification submitted! 🎉",
        description: "We'll review your verification within 24 hours.",
      });
      navigate("/discover");
    } catch (error: any) {
      console.error("Verification error:", error);
      toast({
        title: "Submission failed",
        description: error.message || "Please try again later",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSkip = () => {
    stopCamera();
    setCapturedImage(null);
    
    if (currentStep === verificationSteps.length - 1) {
      submitVerification();
    } else {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    startCamera();
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const progress = ((currentStep + 1) / verificationSteps.length) * 100;
  const CurrentIcon = verificationSteps[currentStep].icon;
  const currentPose = verificationSteps[currentStep].pose;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Hidden canvas for capture */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Header */}
      <header className="px-4 py-4 pt-safe flex items-center gap-4">
        <Button variant="ghost" size="icon-sm" onClick={() => { stopCamera(); navigate(-1); }}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-primary to-primary-glow"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
        <span className="text-sm text-muted-foreground">
          {currentStep + 1}/{verificationSteps.length}
        </span>
      </header>

      {/* Content */}
      <div className="flex-1 flex flex-col px-6 py-4">
        {/* Logo */}
        <div className="flex justify-center mb-6">
          <Logo size="sm" />
        </div>

        {/* Title */}
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-center mb-6"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-4">
            <Shield className="h-4 w-4" />
            <span className="text-sm font-medium">Profile Verification</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-foreground mb-2">
            {verificationSteps[currentStep].title}
          </h1>
          <p className="text-muted-foreground">
            {verificationSteps[currentStep].description}
          </p>
        </motion.div>

        {/* Camera preview area */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex-1 flex flex-col items-center justify-center"
        >
          <div className="relative w-64 h-64 rounded-full overflow-hidden bg-muted/50 border-4 border-dashed border-primary/30 flex items-center justify-center">
            {capturedImage ? (
              // Show captured image
              <img 
                src={capturedImage} 
                alt="Captured" 
                className="w-full h-full object-cover"
                style={{ transform: "scaleX(-1)" }}
              />
            ) : cameraActive ? (
              // Show live camera feed
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
                style={{ transform: "scaleX(-1)" }}
              />
            ) : isCapturing || isSubmitting ? (
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 0.5, repeat: Infinity }}
                className="text-primary"
              >
                <Loader2 className="h-16 w-16 animate-spin" />
              </motion.div>
            ) : (
              <CurrentIcon className="h-20 w-20 text-muted-foreground" />
            )}

            {/* Scanning effect when capturing */}
            {isCapturing && (
              <motion.div
                initial={{ top: 0 }}
                animate={{ top: ["0%", "100%", "0%"] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent"
              />
            )}

            {/* Face guide overlay */}
            {cameraActive && !capturedImage && (
              <div className="absolute inset-4 border-2 border-dashed border-primary/50 rounded-full pointer-events-none" />
            )}
          </div>

          {/* Pose instruction */}
          {currentPose && (cameraActive || capturedImage) && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-6 text-center"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/20 text-secondary">
                <Zap className="h-4 w-4" />
                <span className="text-sm font-medium">{currentPose}</span>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Completed steps indicator */}
        <div className="flex justify-center gap-3 mb-6">
          {verificationSteps.map((step, index) => (
            <div
              key={step.id}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                completedSteps.includes(step.id)
                  ? "bg-primary text-primary-foreground"
                  : index === currentStep
                  ? "bg-primary/20 text-primary border-2 border-primary"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {completedSteps.includes(step.id) ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : (
                <span className="text-sm font-medium">{index + 1}</span>
              )}
            </div>
          ))}
        </div>

        {/* Action buttons */}
        <div className="space-y-3">
          {capturedImage ? (
            <div className="flex gap-3">
              <Button
                variant="outline"
                size="lg"
                className="flex-1"
                onClick={handleRetake}
              >
                <RotateCcw className="h-5 w-5 mr-2" />
                Retake
              </Button>
              <Button
                variant="hero"
                size="lg"
                className="flex-1"
                onClick={handleCapture}
                disabled={isCapturing}
              >
                {isCapturing ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin mr-2" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-5 w-5 mr-2" />
                    Confirm
                  </>
                )}
              </Button>
            </div>
          ) : (
            <Button
              variant="hero"
              size="xl"
              className="w-full"
              onClick={handleCapture}
              disabled={isCapturing || isSubmitting}
            >
              {isCapturing || isSubmitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin mr-2" />
                  {isSubmitting ? "Submitting..." : "Processing..."}
                </>
              ) : cameraActive ? (
                <>
                  <Camera className="h-5 w-5 mr-2" />
                  Capture Photo
                </>
              ) : currentStep === 0 ? (
                <>
                  <Camera className="h-5 w-5 mr-2" />
                  Start Camera
                </>
              ) : currentStep === 1 ? (
                <>
                  <Camera className="h-5 w-5 mr-2" />
                  Start Camera
                </>
              ) : (
                <>
                  <Upload className="h-5 w-5 mr-2" />
                  Upload ID
                </>
              )}
            </Button>
          )}

          <Button variant="ghost" size="lg" className="w-full" onClick={handleSkip}>
            {currentStep === verificationSteps.length - 1 ? "Skip for now" : "Skip this step"}
          </Button>
        </div>

        {/* Benefits */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-6 p-4 rounded-2xl bg-primary/10 border border-primary/20"
        >
          <h3 className="font-medium text-foreground mb-2 flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" />
            Why verify?
          </h3>
          <ul className="space-y-1 text-sm text-muted-foreground">
            <li>• Get a verified badge on your profile</li>
            <li>• Increase your matches by up to 30%</li>
            <li>• Build trust with potential matches</li>
          </ul>
        </motion.div>
      </div>
    </div>
  );
};

export default Verification;
