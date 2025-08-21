
import * as admin from 'firebase-admin';
import type { Auth } from 'firebase-admin/auth';
import type { Firestore } from 'firebase-admin/firestore';

let app: admin.app.App;

if (!admin.apps.length) {
  try {
    app = admin.initializeApp({
      credential: admin.credential.applicationDefault(),
    });
  } catch (e) {
    console.error('Firebase admin initialization error', e);
    // Create a dummy app to avoid crashing the server
    if (!admin.apps.length) {
        app = admin.initializeApp();
    } else {
        app = admin.app();
    }
  }
} else {
  app = admin.app();
}

const auth: Auth = app.auth();
const db: Firestore = app.firestore();

export { auth, db };
