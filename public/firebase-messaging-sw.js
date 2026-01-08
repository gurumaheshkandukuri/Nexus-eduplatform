
importScripts("https://www.gstatic.com/firebasejs/8.10.0/firebase-app.js");
importScripts("https://www.gstatic.com/firebasejs/8.10.0/firebase-messaging.js");

// Initialize the Firebase app in the service worker by passing in the messagingSenderId.
firebase.initializeApp({
  apiKey: "AIzaSyALEQ197tDJuzqVYIUXjtekxcTgDTNdzBs",
  authDomain: "nexus-a9bcc.firebaseapp.com",
  projectId: "nexus-a9bcc",
  storageBucket: "nexus-a9bcc.firebasestorage.app",
  messagingSenderId: "12340925410",
  appId: "1:12340925410:web:44055b9ce0cd87d8645fbb",
  measurementId: "G-XQE817YFZF"
});

// Retrieve an instance of Firebase Messaging so that it can handle background messages.
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
    console.log("[firebase-messaging-sw.js] Received background message ", payload);
    const notificationTitle = payload.notification.title;
    const notificationOptions = {
        body: payload.notification.body,
        icon: "/firebase-logo.png"
    };

    self.registration.showNotification(notificationTitle, notificationOptions);
});
