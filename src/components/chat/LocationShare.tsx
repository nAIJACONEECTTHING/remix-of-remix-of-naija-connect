import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Clock, X, Share2, Navigation, Loader2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface LocationShareProps {
  matchId: string;
  recipientName: string;
  onShare: (latitude: number, longitude: number, duration: string) => Promise<void>;
  onClose: () => void;
}

const durationOptions = [
  { id: "1hr", label: "1 Hour", minutes: 60 },
  { id: "8hr", label: "8 Hours", minutes: 480 },
  { id: "indefinite", label: "Until I stop", minutes: 0 },
];

export function LocationShareModal({ matchId, recipientName, onShare, onClose }: LocationShareProps) {
  const { toast } = useToast();
  const [selectedDuration, setSelectedDuration] = useState<string | null>(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null);

  const getCurrentLocation = () => {
    setIsGettingLocation(true);
    
    if (!navigator.geolocation) {
      toast({
        title: "Location not supported",
        description: "Your browser doesn't support location services",
        variant: "destructive"
      });
      setIsGettingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCurrentLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setIsGettingLocation(false);
      },
      (error) => {
        console.error("Location error:", error);
        toast({
          title: "Location access denied",
          description: "Please enable location access in your settings",
          variant: "destructive"
        });
        setIsGettingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleShare = async () => {
    if (!currentLocation || !selectedDuration) return;
    
    setIsSharing(true);
    try {
      await onShare(currentLocation.lat, currentLocation.lng, selectedDuration);
      toast({
        title: "Location shared! 📍",
        description: `${recipientName} can now see your location`
      });
      onClose();
    } catch (error) {
      toast({
        title: "Failed to share location",
        variant: "destructive"
      });
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] bg-black/60 flex items-end"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        onClick={(e) => e.stopPropagation()}
        className="w-full bg-background rounded-t-3xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <MapPin className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Share Live Location</h3>
              <p className="text-xs text-muted-foreground">with {recipientName}</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="p-4 space-y-4">
          {/* Safety Warning */}
          <div className="flex items-start gap-3 p-3 rounded-xl bg-warning/10 border border-warning/30">
            <AlertTriangle className="h-5 w-5 text-warning shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-foreground">Safety First</p>
              <p className="text-muted-foreground">Only share your location with people you trust. Meet in public places.</p>
            </div>
          </div>

          {/* Get Location Button */}
          {!currentLocation ? (
            <Button
              variant="outline"
              className="w-full h-14 rounded-xl gap-3"
              onClick={getCurrentLocation}
              disabled={isGettingLocation}
            >
              {isGettingLocation ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Getting your location...
                </>
              ) : (
                <>
                  <Navigation className="h-5 w-5 text-primary" />
                  Get Current Location
                </>
              )}
            </Button>
          ) : (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-success/10 border border-success/30">
              <Navigation className="h-5 w-5 text-success" />
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Location found!</p>
                <p className="text-xs text-muted-foreground">
                  {currentLocation.lat.toFixed(4)}, {currentLocation.lng.toFixed(4)}
                </p>
              </div>
            </div>
          )}

          {/* Duration Selection */}
          <div>
            <p className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              How long to share?
            </p>
            <div className="grid grid-cols-3 gap-2">
              {durationOptions.map((option) => (
                <motion.button
                  key={option.id}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedDuration(option.id)}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    selectedDuration === option.id
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-muted text-muted-foreground"
                  }`}
                >
                  <span className="text-sm font-medium">{option.label}</span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Share Button */}
          <Button
            className="w-full h-14 rounded-xl gap-2 bg-gradient-to-r from-primary to-secondary text-white"
            disabled={!currentLocation || !selectedDuration || isSharing}
            onClick={handleShare}
          >
            {isSharing ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Sharing...
              </>
            ) : (
              <>
                <Share2 className="h-5 w-5" />
                Share Location
              </>
            )}
          </Button>

          <p className="text-xs text-center text-muted-foreground">
            You can stop sharing anytime from the chat
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

// Component to display shared location in chat
interface LocationMessageProps {
  latitude: number;
  longitude: number;
  senderName: string;
  isLive: boolean;
  expiresAt?: string;
  onOpenMaps: () => void;
}

export function LocationMessage({ latitude, longitude, senderName, isLive, expiresAt, onOpenMaps }: LocationMessageProps) {
  const mapUrl = `https://maps.google.com/maps?q=${latitude},${longitude}&z=15&output=embed`;
  const mapsLink = `https://www.google.com/maps?q=${latitude},${longitude}`;

  return (
    <div className="w-64 rounded-xl overflow-hidden bg-muted">
      {/* Map Preview */}
      <div className="relative h-32 bg-muted">
        <iframe
          src={mapUrl}
          className="w-full h-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
        {isLive && (
          <div className="absolute top-2 left-2 px-2 py-1 rounded-full bg-success text-white text-xs font-bold flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            LIVE
          </div>
        )}
      </div>
      
      {/* Info */}
      <div className="p-3">
        <div className="flex items-center gap-2 mb-2">
          <MapPin className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium text-foreground">
            {senderName}'s Location
          </span>
        </div>
        {expiresAt && (
          <p className="text-xs text-muted-foreground mb-2">
            Expires: {new Date(expiresAt).toLocaleTimeString()}
          </p>
        )}
        <Button
          size="sm"
          className="w-full rounded-lg"
          onClick={() => window.open(mapsLink, "_blank")}
        >
          <Navigation className="h-4 w-4 mr-2" />
          Open in Maps
        </Button>
      </div>
    </div>
  );
}
