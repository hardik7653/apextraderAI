
import * as admin from 'firebase-admin';
import type { Auth } from 'firebase-admin/auth';
import type { Firestore } from 'firebase-admin/firestore';

let db: Firestore | null = null;
let auth: Auth | null = null;
let adminApp: admin.app.App | null = null;

function initializeFirebaseAdmin() {
  if (admin.apps.length > 0) {
    if (!adminApp) {
        adminApp = admin.app();
        db = admin.firestore(adminApp);
        auth = admin.auth(adminApp);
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
      'Firebase Admin credentials are not set in environment variables. Firebase Admin SDK not initialized.'
    );
    return;
  }

  try {
    const serviceAccount: admin.ServiceAccount = {
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: serviceAccountKey.replace(/\\n/g, '\n'),
    };

    adminApp = admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });

    db = admin.firestore(adminApp);
    auth = admin.auth(adminApp);
    console.log('Firebase Admin SDK initialized successfully.');
  } catch (error: any) {
    console.error('Firebase Admin SDK initialization error:', error.message);
    // Don't throw here, let the app run and handle the uninitialized state.
  }
}

// Initialize the SDK when this module is loaded.
initializeFirebaseAdmin();

function getAdminDb(): Firestore | null {
  return db;
}

function getAdminAuth(): Auth | null {
  return auth;
}

export { getAdminAuth, getAdminDb };
