
import * as admin from 'firebase-admin';

let app: admin.app.App;

if (!admin.apps.length) {
  try {
    app = admin.initializeApp({
      credential: admin.credential.applicationDefault(),
    });
  } catch (error) {
    console.error('Firebase Admin SDK initialization error:', error);
    // process.exit(1); // Optionally exit if Firebase Admin is critical
  }
} else {
    app = admin.app();
}


const auth = admin.auth(app);
const db = admin.firestore(app);

export { auth, db };
