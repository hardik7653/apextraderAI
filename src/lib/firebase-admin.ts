
import * as admin from 'firebase-admin';
import type { Auth } from 'firebase-admin/auth';
import type { Firestore } from 'firebase-admin/firestore';

// This is a singleton pattern to ensure we only initialize the app once.
if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
    });
  } catch (error) {
    console.error('Firebase Admin SDK initialization error:', error);
    // In a real app, you might want to handle this more gracefully
    // For now, we'll let it fail loudly during development.
    throw error;
  }
}

const auth: Auth = admin.auth();
const db: Firestore = admin.firestore();

export { auth, db };
