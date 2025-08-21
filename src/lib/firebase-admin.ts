import * as admin from 'firebase-admin';
import type { Auth } from 'firebase-admin/auth';
import type { Firestore } from 'firebase-admin/firestore';

let app: admin.App | undefined = undefined;

const serviceAccount: admin.ServiceAccount = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  // The private key must be formatted correctly, replacing all newline characters.
  privateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
};

function getApp(): admin.App {
  if (app) {
    return app;
  }
  if (admin.apps.length > 0) {
    app = admin.app();
    return app;
  }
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
