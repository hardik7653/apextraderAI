
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
};

// Initialize Firebase
let app: FirebaseApp;
if (!getApps().length) {
    app = initializeApp(firebaseConfig);
} else {
    app = getApp();
}

const getFirebaseAuth = (): Auth => {
    // This function can be called on the client, so we need to ensure config is present.
    if (!firebaseConfig.apiKey) {
        throw new Error('Firebase client configuration not found. Make sure NEXT_PUBLIC_FIREBASE_ environment variables are set.');
    }
    return getAuth(app);
}
const getFirebaseDb = (): Firestore => {
    if (!firebaseConfig.apiKey) {
        throw new Error('Firebase client configuration not found. Make sure NEXT_PUBLIC_FIREBASE_ environment variables are set.');
    }
    return getFirestore(app);
}


export { app, getFirebaseAuth, getFirebaseDb };
