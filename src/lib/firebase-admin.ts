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
  
  // This check is crucial for server-side rendering environments
  if (!process.env.FIREBASE_PROJECT_ID) {
    throw new Error('Firebase environment variables not set.');
  }

  const serviceAccount: admin.ServiceAccount = {
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
  };

  app = admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });

  return app;
}

export function getAdminAuth(): Auth {
  return getApp().auth();
}

export function getAdminDb(): Firestore {
  return getApp().firestore();
}
