/**
 * Firebase Configuration
 *
 * INSTRUCTIONS:
 * 1. Go to https://console.firebase.google.com/
 * 2. Create a new Firebase project (or use an existing one)
 * 3. Enable Email/Password Authentication:
 *    - Go to Authentication > Sign-in method > Email/Password > Enable
 * 4. Create a Firestore Database:
 *    - Go to Firestore Database > Create Database > Start in test mode
 * 5. Get your web app config:
 *    - Go to Project Settings > General > Your apps > Web app
 *    - Copy the firebaseConfig object and paste it below
 */

import { initializeApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import AsyncStorage from "@react-native-async-storage/async-storage";

// TODO: Replace these placeholder values with your actual Firebase project config
const firebaseConfig = {
  apiKey: "AIzaSyBdoO7Kgd-UT60RAUMFvocTbHlwcvVMegk",
  authDomain: "chatme-ed4fd.firebaseapp.com",
  projectId: "chatme-ed4fd",
  storageBucket: "chatme-ed4fd.firebasestorage.app",
  messagingSenderId: "1090280905006",
  appId: "1:1090280905006:web:75b1853a6d5b25dc9bc2bf",
};

// Initialize Firebase app
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth with AsyncStorage persistence for React Native
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

// Initialize Firestore database
const db = getFirestore(app);

// Initialize Firebase Storage for media uploads
const storage = getStorage(app);

export { auth, db, storage };
export default app;
