
import * as admin from 'firebase-admin';
import type { Auth } from 'firebase-admin/auth';
import type { Firestore } from 'firebase-admin/firestore';

let app: admin.App;
let auth: Auth;
let db: Firestore;

if (!admin.apps.length) {
  app = admin.initializeApp();
  auth = admin.auth();
  db = admin.firestore();
} else {
  app = admin.app();
  auth = admin.auth();
  db = admin.firestore();
}

export { auth, db };
