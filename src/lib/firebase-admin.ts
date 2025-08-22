
import * as admin from 'firebase-admin';
import type { Auth } from 'firebase-admin/auth';
import type { Firestore } from 'firebase-admin/firestore';

let app: admin.App | undefined = undefined;
let db: Firestore | undefined = undefined;
let auth: Auth | undefined = undefined;

function initializeFirebaseAdmin() {
  if (admin.apps.length > 0) {
    app = admin.app();
    return app;
  }

  // This check is crucial. If env variables aren't set, we can't initialize.
  // This is expected on the client-side but is a fatal error on the server.
  if (!process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_CLIENT_EMAIL || !process.env.FIREBASE_ADMIN_PRIVATE_KEY) {
     console.error('Firebase Admin SDK environment variables are not set. This is a server-side only module and cannot function without credentials.');
     // Return a proxy that will throw a clear error if any of its methods are called.
     // This helps in debugging by explicitly stating the SDK was not initialized.
     return new Proxy({}, {
        get(target, prop) {
            throw new Error(`Firebase Admin SDK not initialized. Missing environment variables. Cannot access property "${String(prop)}".`);
        }
     }) as admin.App;
  }

  try {
    const serviceAccount: admin.ServiceAccount = {
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        // The private key must be correctly formatted, replacing escaped newlines.
        privateKey: (process.env.FIREBASE_ADMIN_PRIVATE_KEY).replace(/\\n/g, '\n'),
    };

    app = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
    });

  } catch (e: any) {
    // If the app is already initialized in a different context (rare in Next.js), re-use it.
    if (e.code === 'app/duplicate-app') {
        app = admin.app();
    } else {
        console.error('Firebase admin initialization error:', e.message);
        // If initialization fails for other reasons, return the throwing proxy.
        return new Proxy({}, {
            get(target, prop) {
                throw new Error(`Firebase Admin SDK failed to initialize. Cannot access property "${String(prop)}". Reason: ${e.message}`);
            }
        }) as admin.App;
    }
  }
  return app;
}


function getApp(): admin.App {
  if (!app) {
    app = initializeFirebaseAdmin();
  }
  return app;
}


function getAdminDb(): Firestore | null {
  try {
    if (!db) {
      db = getApp().firestore();
    }
    return db;
  } catch (error) {
    console.error("Failed to get Firestore instance:", error);
    return null;
  }
}

function getAdminAuth(): Auth | null {
    try {
        if (!auth) {
            auth = getApp().auth();
        }
        return auth;
    } catch (error) {
        console.error("Failed to get Auth instance:", error);
        return null;
    }
}

export { getAdminAuth, getAdminDb };
