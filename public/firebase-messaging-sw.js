// Firebase Cloud Messaging Service Worker
// This handles background push notifications

importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js');

// Firebase configuration - must match src/lib/firebase.ts
const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "ignite-dating.firebaseapp.com",
  projectId: "ignite-dating",
  storageBucket: "ignite-dating.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
  measurementId: "YOUR_MEASUREMENT_ID"
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Background message received:', payload);

  const notificationTitle = payload.notification?.title || 'Intimate';
  const notificationOptions = {
    body: payload.notification?.body || 'You have a new notification',
    icon: '/favicon.ico',
    badge: '/favicon.ico',
    tag: payload.data?.type || 'default',
    data: payload.data,
    vibrate: [200, 100, 200],
    actions: getNotificationActions(payload.data?.type),
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});

// Get actions based on notification type
function getNotificationActions(type) {
  switch (type) {
    case 'match':
      return [
        { action: 'view', title: 'View Match' },
        { action: 'message', title: 'Send Message' }
      ];
    case 'message':
      return [
        { action: 'reply', title: 'Reply' },
        { action: 'view', title: 'View Chat' }
      ];
    case 'like':
      return [
        { action: 'view', title: 'See Who' }
      ];
    default:
      return [];
  }
}

// Handle notification click
self.addEventListener('notificationclick', (event) => {
  console.log('[firebase-messaging-sw.js] Notification click:', event);
  event.notification.close();

  const data = event.notification.data || {};
  let targetUrl = '/';

  // Determine URL based on notification type
  switch (data.type) {
    case 'match':
      targetUrl = `/messages/${data.matchId}`;
      break;
    case 'message':
      targetUrl = `/messages/${data.matchId}`;
      break;
    case 'like':
      targetUrl = '/likes';
      break;
    case 'superlike':
      targetUrl = '/likes';
      break;
    case 'boost':
      targetUrl = '/encounters';
      break;
    default:
      targetUrl = '/';
  }

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // If app is already open, focus it
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      // Otherwise open new window
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
