
import * as admin from 'firebase-admin';
import type { Auth } from 'firebase-admin/auth';
import type { Firestore } from 'firebase-admin/firestore';

let app: admin.App | null = null;
let db: Firestore | null = null;
let auth: Auth | null = null;

function initializeFirebaseAdmin() {
  if (app) {
    return; // Already initialized
  }

  try {
    // Check for existing initialized app to avoid re-initialization errors
    if (admin.apps.length > 0) {
        app = admin.apps[0];
        if(app) {
            db = admin.firestore(app);
            auth = admin.auth(app);
            console.log('Firebase Admin SDK already initialized.');
        }
        return;
    }

    const serviceAccountKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY;
    if (
      !process.env.FIREBASE_PROJECT_ID ||
      !process.env.FIREBASE_CLIENT_EMAIL ||
      !serviceAccountKey
    ) {
      console.warn(
        'Firebase Admin credentials are not fully set in environment variables. Firebase Admin SDK will not be initialized. Backend features requiring authentication will be unavailable.'
      );
      return;
    }
    
    const credential = admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: serviceAccountKey.replace(/\\n/g, '\n'),
    });

    app = admin.initializeApp({ credential });
    db = admin.firestore();
    auth = admin.auth();
    console.log('Firebase Admin SDK initialized successfully.');

  } catch (error: any) {
    console.error('Firebase Admin SDK initialization error:', error.message);
    // Reset all to null in case of an error
    app = null;
    db = null;
    auth = null;
  }
}

// Initialize the SDK when this module is loaded in the server environment.
initializeFirebaseAdmin();

export function getAdminDb(): Firestore | null {
  if (!db) {
    console.warn("getAdminDb() called but Firestore is not initialized. Trying to re-initialize.");
    initializeFirebaseAdmin();
  }
  return db;
}

export function getAdminAuth(): Auth | null {
  if (!auth) {
     console.warn("getAdminAuth() called but Auth is not initialized. Trying to re-initialize.");
     initializeFirebaseAdmin();
  }
  return auth;
}
