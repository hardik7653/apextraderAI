
import * as admin from 'firebase-admin';
import type { Auth } from 'firebase-admin/auth';
import type { Firestore } from 'firebase-admin/firestore';

let app: admin.App | undefined = undefined;

function getApp(): admin.App {
  if (app) {
    return app;
  }

  // Check if the app is already initialized
  if (admin.apps.length > 0) {
    app = admin.app();
    return app;
  }
  
  // This check is important. If the environment variables aren't set,
  // we can't initialize the app. This is expected on the client side,
  // but would be an error on the server side if we proceed.
  if (!process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_CLIENT_EMAIL || !process.env.FIREBASE_ADMIN_PRIVATE_KEY) {
     console.error('Firebase Admin SDK environment variables not set. This is a server-side only module.');
     // We return a proxy that will throw an error if any of its methods are called.
     // This helps in debugging by clearly stating that the SDK was not initialized.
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
        // The private key must be correctly formatted.
        privateKey: (process.env.FIREBASE_ADMIN_PRIVATE_KEY).replace(/\\n/g, '\n'),
    };

    app = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
    });

  } catch (e: any) {
    // If the app is already initialized in a different context, re-use it.
    if (e.code === 'app/duplicate-app') {
        app = admin.app();
    } else {
        console.error('Firebase admin initialization error', e);
        // Similar to the check above, return a proxy on failure.
         return new Proxy({}, {
            get(target, prop) {
                throw new Error(`Firebase Admin SDK failed to initialize. Cannot access property "${String(prop)}". Reason: ${e.message}`);
            }
        }) as admin.App;
    }
  }

  return app!;
}

function getAdminAuth(): Auth {
  const adminApp = getApp();
  return adminApp.auth();
}

function getAdminDb(): Firestore {
  const adminApp = getApp();
  return adminApp.firestore();
}

export { getAdminAuth, getAdminDb };
