// Firebase Cloud Messaging Configuration
// This file initializes Firebase for push notifications

export const FIREBASE_CONFIG = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "linkup-dating.firebaseapp.com",
  projectId: "linkup-dating",
  storageBucket: "linkup-dating.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
  measurementId: "YOUR_MEASUREMENT_ID"
};

// Note: Replace these with actual Firebase credentials
// You can get these from the Firebase Console:
// 1. Go to console.firebase.google.com
// 2. Create a new project or select existing
// 3. Add a web app
// 4. Copy the config values

export const VAPID_KEY = "YOUR_VAPID_KEY";

// Initialize Firebase lazily to avoid issues if config is not set
let firebaseApp: any = null;
let messaging: any = null;

export const getFirebaseApp = async () => {
  if (firebaseApp) return firebaseApp;
  
  try {
    const { initializeApp } = await import("firebase/app");
    firebaseApp = initializeApp(FIREBASE_CONFIG);
    return firebaseApp;
  } catch (error) {
    console.error("Firebase initialization failed:", error);
    return null;
  }
};

export const getMessaging = async () => {
  if (messaging) return messaging;
  
  try {
    const app = await getFirebaseApp();
    if (!app) return null;
    
    const { getMessaging: getFirebaseMessaging } = await import("firebase/messaging");
    messaging = getFirebaseMessaging(app);
    return messaging;
  } catch (error) {
    console.error("Firebase Messaging initialization failed:", error);
    return null;
  }
};

export const requestNotificationPermission = async (): Promise<string | null> => {
  try {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      console.log("Notification permission denied");
      return null;
    }

    const messaging = await getMessaging();
    if (!messaging) return null;

    const { getToken } = await import("firebase/messaging");
    const token = await getToken(messaging, { vapidKey: VAPID_KEY });
    
    console.log("FCM Token:", token);
    return token;
  } catch (error) {
    console.error("Error getting FCM token:", error);
    return null;
  }
};

export const onMessageListener = async (callback: (payload: any) => void) => {
  try {
    const messaging = await getMessaging();
    if (!messaging) return null;

    const { onMessage } = await import("firebase/messaging");
    return onMessage(messaging, (payload) => {
      console.log("Message received:", payload);
      callback(payload);
    });
  } catch (error) {
    console.error("Error setting up message listener:", error);
    return null;
  }
};
