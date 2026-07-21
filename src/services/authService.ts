import {
  getAuth,
  signInWithCredential,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
} from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

/**
 * Call once, as early as possible (e.g. in App.tsx), before any sign-in attempt.
 * webClientId comes from Firebase Console → Project Settings → General →
 * Your apps → Web app's "Web client ID" (Firebase creates this automatically
 * once you add an Android app with the correct SHA-1).
 */
export function configureGoogleSignIn() {
  GoogleSignin.configure({
    webClientId: '233115932645-4nt1m50kieod43vec5amrac070amllac.apps.googleusercontent.com',
  });
}

export async function signInWithGoogle() {
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  await GoogleSignin.signIn(); // shows Google account picker

  // v25 requires BOTH tokens — getTokens() is the reliable way
  const { idToken, accessToken } = await GoogleSignin.getTokens();

  if (!idToken) throw new Error('No ID token returned from Google Sign-In');

  const credential = GoogleAuthProvider.credential(idToken, accessToken);
  return signInWithCredential(getAuth(), credential);
}

export async function signOut() {
  try {
    await GoogleSignin.signOut();
  } catch {
    // ignore — user may not have signed in via Google this session
  }
  await firebaseSignOut(getAuth());
}
