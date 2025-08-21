
import * as admin from 'firebase-admin';
import type { Auth } from 'firebase-admin/auth';
import type { Firestore } from 'firebase-admin/firestore';

let app: admin.App;

function getFirebaseAdminApp() {
  if (app) {
    return app;
  }
  
  if (admin.apps.length > 0) {
    app = admin.app();
    return app;
  }

  app = admin.initializeApp();
  return app;
}

export function getAdminAuth(): Auth {
  return getFirebaseAdminApp().auth();
}

export function getAdminDb(): Firestore {
  return getFirebaseAdminApp().firestore();
}
