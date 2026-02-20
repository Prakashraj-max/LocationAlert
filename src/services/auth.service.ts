import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { LoginCredentials, SignupCredentials } from '@/src/types';

export async function signIn({ email, password }: LoginCredentials) {
  const result = await auth().signInWithEmailAndPassword(email, password);
  return result.user;
}

export async function signUp({ email, password, displayName }: SignupCredentials) {
  const result = await auth().createUserWithEmailAndPassword(email, password);
  await result.user.updateProfile({ displayName });

  // Create user document in Firestore
  await firestore().collection('users').doc(result.user.uid).set({
    uid: result.user.uid,
    email,
    displayName,
    createdAt: firestore.FieldValue.serverTimestamp(),
    updatedAt: firestore.FieldValue.serverTimestamp(),
    settings: {
      trackingEnabled: false,
      theme: 'system',
      soundEnabled: true,
      vibrationEnabled: true,
      notificationsEnabled: true,
    },
    fcmTokens: [],
  });

  return result.user;
}

export async function signOut() {
  await auth().signOut();
}

export async function resetPassword(email: string) {
  await auth().sendPasswordResetEmail(email);
}

export function onAuthStateChanged(callback: (user: any) => void) {
  return auth().onAuthStateChanged(callback);
}
