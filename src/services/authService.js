import {
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './firebase';

const BOOTSTRAPPED_ADMIN_EMAILS = [
  'mansoorsk115@gmail.com',
  'ramagiri.manojkumar77@gmail.com',
];

function getUserEmail(user) {
  return (user?.email || user?.providerData?.[0]?.email || '').trim().toLowerCase();
}

export function isAllowlistedAdminEmail(email) {
  return BOOTSTRAPPED_ADMIN_EMAILS.includes((email || '').trim().toLowerCase());
}

function ensureAuthConfigured() {
  if (!isFirebaseConfigured || !auth || !db) {
    const err = new Error(
      'Firebase environment variables (VITE_FIREBASE_*) are not configured yet.'
    );
    err.code = 'auth/not-configured';
    throw err;
  }
}

/**
 * Verifies whether the signed-in Firebase user is an authorized portfolio administrator.
 * Checks verified email against owner allowlist or an explicit /portfolio_admins/{uid} document.
 */
export async function checkIsAuthorizedAdmin(user) {
  if (!user || !user.uid || !db) return false;
  const email = getUserEmail(user);

  if (user.emailVerified && isAllowlistedAdminEmail(email)) {
    return true;
  }

  try {
    const adminDoc = await getDoc(doc(db, 'portfolio_admins', user.uid));
    return adminDoc.exists() && adminDoc.data()?.role === 'admin' && Boolean(user.emailVerified);
  } catch {
    return false;
  }
}

export async function loginAdminWithEmail(email, password) {
  ensureAuthConfigured();
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  const authorized = await checkIsAuthorizedAdmin(credential.user);

  if (!authorized) {
    const signedInEmail = getUserEmail(credential.user);
    if (isAllowlistedAdminEmail(signedInEmail) && !credential.user.emailVerified) {
      let sent = false;
      try {
        await sendEmailVerification(credential.user);
        sent = true;
      } catch {
        // Ignore rate-limit errors when sending verification email
      }
      await signOut(auth);
      const err = new Error(
        sent
          ? `Verification email sent to ${signedInEmail}. Please click the link in your inbox, then sign in again (or use Google Sign-In).`
          : `Email ${signedInEmail} is not verified yet. Please verify it in Firebase Authentication or sign in with Google.`
      );
      err.code = 'auth/unverified-admin-email';
      throw err;
    }

    await signOut(auth);
    const err = new Error(
      'This account is not authorized for administrator access.'
    );
    err.code = 'auth/unauthorized-admin';
    throw err;
  }

  return credential.user;
}

export async function loginAdminWithGoogle() {
  ensureAuthConfigured();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const credential = await signInWithPopup(auth, provider);
  const authorized = await checkIsAuthorizedAdmin(credential.user);
  if (!authorized) {
    await signOut(auth);
    const err = new Error(
      `Account ${getUserEmail(credential.user) || ''} is not authorized as an administrator.`
    );
    err.code = 'auth/unauthorized-admin';
    throw err;
  }
  return credential.user;
}

export async function requestAdminPasswordReset(email) {
  ensureAuthConfigured();
  await sendPasswordResetEmail(auth, email.trim());
}

export async function logoutAdmin() {
  if (!auth) return;
  await signOut(auth);
}

