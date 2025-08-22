
import * as admin from 'firebase-admin';
import type { Auth } from 'firebase-admin/auth';
import type { Firestore } from 'firebase-admin/firestore';

let app: admin.app.App | null = null;
let db: Firestore | null = null;
let auth: Auth | null = null;

function initializeFirebaseAdmin() {
  if (app) {
    return;
  }

  // This check is crucial. If env variables aren't set, we can't initialize.
  if (!process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_CLIENT_EMAIL || !process.env.FIREBASE_ADMIN_PRIVATE_KEY) {
     console.error('Firebase Admin SDK environment variables are not set. The backend cannot function without credentials. Please check your server environment configuration.');
     return;
  }

  try {
    // Check if the default app is already initialized
    if (admin.apps.length === 0) {
        const serviceAccount: admin.ServiceAccount = {
            projectId: process.env.FIREBASE_PROJECT_ID,
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
            // The private key must be correctly formatted, replacing escaped newlines.
            privateKey: (process.env.FIREBASE_ADMIN_PRIVATE_KEY).replace(/\\n/g, '\n'),
        };

        app = admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
        });
    } else {
        // Use the already-initialized default app
        app = admin.apps[0];
    }
    
    db = admin.firestore(app);
    auth = admin.auth(app);
    console.log("Firebase Admin SDK initialized successfully.");

  } catch (error: any) {
    console.error('Firebase admin initialization error:', error.message);
    // Set to null on failure
    app = null;
    db = null;
    auth = null;
  }
}

// Call initialization right away
initializeFirebaseAdmin();

function getAdminDb(): Firestore | null {
  return db;
}

function getAdminAuth(): Auth | null {
    return auth;
}

export { getAdminAuth, getAdminDb };
