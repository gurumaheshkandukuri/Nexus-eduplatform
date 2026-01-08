
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getMessaging } from "firebase/messaging";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyALEQ197tDJuzqVYIUXjtekxcTgDTNdzBs",
  authDomain: "nexus-a9bcc.firebaseapp.com",
  projectId: "nexus-a9bcc",
  storageBucket: "nexus-a9bcc.firebasestorage.app",
  messagingSenderId: "12340925410",
  appId: "1:12340925410:web:44055b9ce0cd87d8645fbb",
  measurementId: "G-XQE817YFZF"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and export it
export const auth = getAuth(app);

// Initialize Cloud Firestore and export it
export const db = getFirestore(app);

// Initialize Google Auth Provider
export const googleProvider = new GoogleAuthProvider();

// Initialize Firebase Cloud Messaging and get a reference to the service
export const messaging = getMessaging(app);
