
import * as admin from 'firebase-admin';
import type { Auth } from 'firebase-admin/auth';
import type { Firestore } from 'firebase-admin/firestore';

let db: Firestore | null = null;
let auth: Auth | null = null;

function initializeFirebaseAdmin() {
  if (admin.apps.length > 0) {
    return admin.app();
  }

  // This check is crucial. If env variables aren't set, we can't initialize.
  if (!process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_CLIENT_EMAIL || !process.env.FIREBASE_ADMIN_PRIVATE_KEY) {
     console.error('Firebase Admin SDK environment variables are not set. This is a server-side only module and cannot function without credentials.');
     return null;
  }

  try {
    const serviceAccount: admin.ServiceAccount = {
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        // The private key must be correctly formatted, replacing escaped newlines.
        privateKey: (process.env.FIREBASE_ADMIN_PRIVATE_KEY).replace(/\\n/g, '\n'),
    };

    return admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
    });
  } catch (error: any) {
    console.error('Firebase admin initialization error:', error.message);
    return null;
  }
}

function getAdminDb(): Firestore | null {
  if (!db) {
    const app = initializeFirebaseAdmin();
    if (app) {
      db = admin.firestore(app);
    }
  }
  return db;
}

function getAdminAuth(): Auth | null {
    if (!auth) {
        const app = initializeFirebaseAdmin();
        if (app) {
            auth = admin.auth(app);
        }
    }
    return auth;
}

export { getAdminAuth, getAdminDb };
