
import * as admin from 'firebase-admin';
import type { Auth } from 'firebase-admin/auth';
import type { Firestore } from 'firebase-admin/firestore';

let db: Firestore | null = null;
let auth: Auth | null = null;

function initializeFirebaseAdmin() {
  if (admin.apps.length > 0) {
    db = admin.firestore();
    auth = admin.auth();
    return;
  }

  try {
    const serviceAccountKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY;
    if (
      !process.env.FIREBASE_PROJECT_ID ||
      !process.env.FIREBASE_CLIENT_EMAIL ||
      !serviceAccountKey
    ) {
      console.warn(
        'Firebase Admin credentials are not fully set in environment variables. Firebase Admin SDK not initialized.'
      );
      return;
    }
    
    const credential = admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: serviceAccountKey.replace(/\\n/g, '\n'),
    });

    admin.initializeApp({ credential });
    
    db = admin.firestore();
    auth = admin.auth();
    console.log('Firebase Admin SDK initialized successfully.');

  } catch (error: any) {
    console.error('Firebase Admin SDK initialization error:', error.message);
    // Let the app run, the functions will return null.
  }
}

// Initialize the SDK when this module is loaded in the server environment.
initializeFirebaseAdmin();

function getAdminDb(): Firestore | null {
  if (!db) {
    console.warn("Firestore Admin is not available. Ensure Firebase Admin SDK is initialized correctly.");
  }
  return db;
}

function getAdminAuth(): Auth | null {
  if (!auth) {
    console.warn("Firebase Auth Admin is not available. Ensure Firebase Admin SDK is initialized correctly.");
  }
  return auth;
}

export { getAdminAuth, getAdminDb };
