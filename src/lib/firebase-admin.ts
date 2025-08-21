
import * as admin from 'firebase-admin';
import type { Auth } from 'firebase-admin/auth';
import type { Firestore } from 'firebase-admin/firestore';

let app: admin.App;

if (admin.apps.length === 0) {
    app = admin.initializeApp();
} else {
    app = admin.app();
}

const auth: Auth = admin.auth();
const db: Firestore = admin.firestore();

export { auth, db };
