
import * as admin from 'firebase-admin';
import type { Auth } from 'firebase-admin/auth';
import type { Firestore } from 'firebase-admin/firestore';

let app: admin.App;
let auth: Auth;
let db: Firestore;

function initializeFirebaseAdmin() {
  if (!admin.apps.length) {
    app = admin.initializeApp();
    auth = admin.auth();
    db = admin.firestore();
  }
}

// Call the function to initialize Firebase Admin
initializeFirebaseAdmin();

// Export the initialized instances
export { auth, db };
