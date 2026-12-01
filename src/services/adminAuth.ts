
import {
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';

import {
  doc,
  getDoc,
} from 'firebase/firestore';

import { auth, db } from '../lib/firebase';

export async function loginAdmin(
  email: string,
  password: string
) {
  // Step 1: Authenticate the user
  const credential = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  const user = credential.user;

  try {
    // Step 2: Find the user's Firestore document
    const userRef = doc(db, 'users', user.uid);
    const userSnapshot = await getDoc(userRef);

    // Step 3: Check whether the document exists
    if (!userSnapshot.exists()) {
      throw new Error('Admin account not found.');
    }

    // Step 4: Check the user's role
    const userData = userSnapshot.data();

    if (userData.role !== 'admin') {
      throw new Error('You do not have administrator access.');
    }

    // Step 5: Return authenticated admin
    return user;

  } catch (error) {
    // Remove the login session if the role check fails
    await signOut(auth);
    throw error;
  }
}

export async function logoutAdmin() {
  await signOut(auth);
}
