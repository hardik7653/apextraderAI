
import * as admin from 'firebase-admin';
import type { Auth } from 'firebase-admin/auth';
import type { Firestore } from 'firebase-admin/firestore';

let app: admin.App | null = null;
let db: Firestore | null = null;
let auth: Auth | null = null;

function initializeFirebaseAdmin() {
  if (admin.apps.length) {
    app = admin.app();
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
        'Firebase Admin credentials are not fully set in environment variables. Firebase Admin SDK will not be initialized. Backend features will be unavailable.'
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
    app = null;
    db = null;
    auth = null;
  }
}

// Initialize on first load in the server environment.
initializeFirebaseAdmin();

export function getAdminDb(): Firestore | null {
  return db;
}

export function getAdminAuth(): Auth | null {
  return auth;
}
