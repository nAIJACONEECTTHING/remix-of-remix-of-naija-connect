import { useState, useEffect, useCallback } from "react";
import { useAuth } from "./useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "./use-toast";
import { requestNotificationPermission, onMessageListener } from "@/lib/firebase";

export interface NotificationPreferences {
  matches: boolean;
  messages: boolean;
  likes: boolean;
  superLikes: boolean;
  profileViews: boolean;
  liveStreams: boolean;
  boostEnding: boolean;
  sounds: boolean;
  vibration: boolean;
  badgeCount: boolean;
}

const DEFAULT_PREFERENCES: NotificationPreferences = {
  matches: true,
  messages: true,
  likes: true,
  superLikes: true,
  profileViews: true,
  liveStreams: true,
  boostEnding: true,
  sounds: true,
  vibration: true,
  badgeCount: true,
};

export const useNotifications = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [fcmToken, setFcmToken] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>("default");
  const [preferences, setPreferences] = useState<NotificationPreferences>(DEFAULT_PREFERENCES);
  const [isLoading, setIsLoading] = useState(true);

  // Check if notifications are supported
  useEffect(() => {
    const checkSupport = () => {
      const supported = "Notification" in window && "serviceWorker" in navigator;
      setIsSupported(supported);
      if (supported) {
        setPermissionStatus(Notification.permission);
      }
    };
    checkSupport();
  }, []);

  // Load preferences from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("notificationPreferences");
    if (stored) {
      try {
        setPreferences(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse notification preferences");
      }
    }
    setIsLoading(false);
  }, []);

  // Request notification permission
  const requestPermission = useCallback(async () => {
    if (!isSupported) {
      toast({
        title: "Not Supported",
        description: "Push notifications are not supported in this browser",
        variant: "destructive",
      });
      return false;
    }

    try {
      const token = await requestNotificationPermission();
      if (token) {
        setFcmToken(token);
        setPermissionStatus("granted");

        // Save token to database for the user
        if (user?.id) {
          // You can store this token in a user_devices table if needed
          console.log("FCM token saved for user:", user.id);
        }

        toast({
          title: "Notifications Enabled",
          description: "You'll receive notifications for matches, messages, and more!",
        });
        return true;
      } else {
        setPermissionStatus("denied");
        toast({
          title: "Permission Denied",
          description: "Enable notifications in your browser settings to receive alerts",
          variant: "destructive",
        });
        return false;
      }
    } catch (error) {
      console.error("Error requesting notification permission:", error);
      return false;
    }
  }, [isSupported, user?.id, toast]);

  // Set up foreground message listener
  useEffect(() => {
    if (permissionStatus !== "granted") return;

    const setupListener = async () => {
      const unsubscribe = await onMessageListener((payload) => {
        // Show in-app notification for foreground messages
        const { notification, data } = payload;
        
        // Check if this notification type is enabled
        const type = data?.type as keyof NotificationPreferences;
        if (type && !preferences[type]) return;

        // Play sound if enabled
        if (preferences.sounds) {
          playNotificationSound();
        }

        // Vibrate if enabled and supported
        if (preferences.vibration && navigator.vibrate) {
          navigator.vibrate([200, 100, 200]);
        }

        // Show toast notification
        toast({
          title: notification?.title || "Meet&Fvck",
          description: notification?.body || "You have a new notification",
        });
      });

      return () => {
        if (typeof unsubscribe === "function") {
          unsubscribe();
        }
      };
    };

    setupListener();
  }, [permissionStatus, preferences, toast]);

  // Update preferences
  const updatePreferences = useCallback((newPrefs: Partial<NotificationPreferences>) => {
    setPreferences((prev) => {
      const updated = { ...prev, ...newPrefs };
      localStorage.setItem("notificationPreferences", JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Play notification sound
  const playNotificationSound = () => {
    try {
      const audio = new Audio("/notification.mp3");
      audio.volume = 0.5;
      audio.play().catch(() => {
        // Audio play failed, ignore
      });
    } catch (e) {
      // Audio not supported
    }
  };

  // Send local notification (for testing)
  const sendLocalNotification = useCallback((title: string, body: string, data?: any) => {
    if (permissionStatus !== "granted") return;

    const notificationOptions: NotificationOptions = {
      body,
      icon: "/favicon.ico",
      badge: "/favicon.ico",
      data,
    };
    
    const notification = new Notification(title, notificationOptions);
    
    // Vibrate if enabled
    if (preferences.vibration && navigator.vibrate) {
      navigator.vibrate([200, 100, 200]);
    }

    if (preferences.sounds) {
      playNotificationSound();
    }

    notification.onclick = () => {
      window.focus();
      notification.close();
    };
  }, [permissionStatus, preferences]);

  return {
    fcmToken,
    isSupported,
    permissionStatus,
    preferences,
    isLoading,
    requestPermission,
    updatePreferences,
    sendLocalNotification,
  };
};

export default useNotifications;
