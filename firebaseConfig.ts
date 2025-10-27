// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics, Analytics } from "firebase/analytics";
import { 
  Auth,
  initializeAuth,
  getReactNativePersistence,
  getAuth,
} from "firebase/auth";

import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage"; 
import { initializeFirestore, getFirestore, Firestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";
import { getStorage } from "firebase/storage";
import { Platform } from "react-native";


// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAR-YER-B4OSWui_kiAXfjs2k1kiTNuxGk",
  authDomain: "kasiconnect-1d5d4.firebaseapp.com",
  databaseURL: "https://kasiconnect-1d5d4-default-rtdb.firebaseio.com",
  projectId: "kasiconnect-1d5d4",
  storageBucket: "kasiconnect-1d5d4.firebasestorage.app",
  messagingSenderId: "824212321395",
  appId: "1:824212321395:web:e39d1dae5ccd9c1dc32606",
  measurementId: "G-65QMENQVNV"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);

// Conditionally initialize analytics only on the client-side for web
let analytics: Analytics | null = null;
if (Platform.OS === 'web' && typeof window !== 'undefined') {
  analytics = getAnalytics(app);
}
export { analytics };

let auth: Auth;

if (Platform.OS === 'web') {
  // Use getAuth for web, which includes browser-based persistence.
  auth = getAuth(app);
} else {
  // Use initializeAuth with ReactNativeAsyncStorage for native platforms.
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage),
  });
}
export { auth };

// Initialize Cloud Firestore and get a reference to the service
let db: Firestore;
try {
  // This will retrieve the existing instance if it exists
  db = getFirestore(app);
} catch (error) {
  // Otherwise, initialize it for the first time
  db = initializeFirestore(app, {
    experimentalForceLongPolling: true,
  });
}
export { db };

// Initialize Cloud Storage and get a reference to the service
export const storage = getStorage(app);

// Initialize Realtime Database and get a reference to the service
export const database = getDatabase(app);

export default app;