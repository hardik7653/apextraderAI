
import * as admin from 'firebase-admin';

if (!admin.apps.length) {
  // In a deployed environment, GOOGLE_APPLICATION_CREDENTIALS should be set.
  // For local development, you might need to set this environment variable
  // or use a service account key file.
  try {
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
    });
  } catch (error) {
    console.error('Firebase Admin initialization error:', error);
    // Providing a fallback for local dev without credentials set up.
    // This will cause auth/db operations to fail, but may prevent crashing.
    if (!process.env.GOOGLE_APPLICATION_CREDENTIALS && process.env.NODE_ENV === 'development') {
        console.warn('GOOGLE_APPLICATION_CREDENTIALS not set. Using default empty initialization. Firebase Admin features will not work.');
        admin.initializeApp();
    } else {
        throw error;
    }
  }
}

export const auth = admin.auth();
export const db = admin.firestore();
