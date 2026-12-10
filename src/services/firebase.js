import { getAnalytics, isSupported } from 'firebase/analytics';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
} from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Read all Firebase configuration strictly from Vite environment variables.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || '',
};

const databaseId = (import.meta.env.VITE_FIREBASE_DATABASE_ID || '(default)').trim();

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
);

const app = isFirebaseConfigured
  ? getApps().length > 0
    ? getApp()
    : initializeApp(firebaseConfig)
  : null;

function createFirestoreInstance(firebaseApp, targetDatabaseId) {
  if (!firebaseApp) return null;
  const isDefaultDb = !targetDatabaseId || targetDatabaseId === '(default)';
  const settings = {
    experimentalForceLongPolling: true,
    ignoreUndefinedProperties: true,
  };

  try {
    return isDefaultDb
      ? initializeFirestore(firebaseApp, settings)
      : initializeFirestore(firebaseApp, settings, targetDatabaseId);
  } catch {
    return isDefaultDb
      ? getFirestore(firebaseApp)
      : getFirestore(firebaseApp, targetDatabaseId);
  }
}

// Connect to the default Firestore database `(default)` unless a non-default databaseId is explicitly provided.
export const db = createFirestoreInstance(app, databaseId);

export const auth = app ? getAuth(app) : null;
export const storage = app ? getStorage(app) : null;

// Initialize Analytics only in supported browser environments when measurementId is present.
export let analytics = null;
if (app && firebaseConfig.measurementId && typeof window !== 'undefined') {
  isSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    })
    .catch(() => {
      // Ignore analytics initialization errors (e.g., blocked by browser privacy tools)
    });
}

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
};

export function isFirestoreOfflineError(error) {
  const code = error?.code || '';
  const msg = (error instanceof Error ? error.message : String(error || '')).toLowerCase();
  return (
    code === 'unavailable' ||
    msg.includes('the client is offline') ||
    msg.includes('client is offline') ||
    msg.includes('could not reach cloud firestore backend') ||
    msg.includes('network error')
  );
}

/**
 * Throws a structured JSON error payload whenever Firestore denies access or fails,
 * enabling accurate diagnostics and ErrorBoundary handling.
 */
export function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid || null,
      email: auth?.currentUser?.email || null,
      emailVerified: auth?.currentUser?.emailVerified ?? null,
      isAnonymous: auth?.currentUser?.isAnonymous ?? null,
      tenantId: auth?.currentUser?.tenantId || null,
      providerInfo:
        auth?.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Validates Firestore server connectivity on initial application boot.
 */
async function testConnection() {
  if (!db) {
    console.warn(
      'Firebase environment variables (VITE_FIREBASE_*) are not configured. Running with fallback portfolio data.'
    );
    return;
  }

  try {
    await getDocFromServer(doc(db, 'portfolio_siteSettings', 'main'));
  } catch (error) {
    if (isFirestoreOfflineError(error)) {
      console.warn(
        'Firestore is currently unreachable or offline. Using local fallback portfolio data until connectivity is restored.'
      );
    }
  }
}

testConnection();

export default app;

