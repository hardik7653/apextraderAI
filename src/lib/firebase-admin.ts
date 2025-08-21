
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
  
  if (!process.env.FIREBASE_PROJECT_ID) {
    // This happens in client-side rendering, which is fine.
    // The admin SDK should only be used server-side.
    // We'll throw a more specific error if it's used improperly.
    return undefined as any;
  }

  try {
    const serviceAccount: admin.ServiceAccount = {
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        // The private key can be tricky with environment variables
        privateKey: (process.env.FIREBASE_ADMIN_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
    };
    app = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
    });
  } catch (e: any) {
    if (e.code !== 'app/duplicate-app') {
        console.error('Firebase admin initialization error', e);
    }
  }


  return app!;
}

function getAdminAuth(): Auth {
  const adminApp = getApp();
  if (!adminApp) {
    throw new Error("The Firebase Admin SDK has not been initialized. This is a server-side only module.");
  }
  return adminApp.auth();
}

function getAdminDb(): Firestore {
  const adminApp = getApp();
  if (!adminApp) {
    throw new Error("The Firebase Admin SDK has not been initialized. This is a server-side only module.");
  }
  return adminApp.firestore();
}

export { getAdminAuth, getAdminDb };
