
import {
  collection,
  getDocs,
  doc,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';

import { db } from '../lib/firebase';

export type DealerApplication = {
  uid: string;
  name: string;
  email: string;
  businessName: string;
  phone: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt?: any;
};

export async function getDealerApplications(): Promise<DealerApplication[]> {
  const snapshot = await getDocs(
    collection(db, 'dealerApplications')
  );

  return snapshot.docs.map((applicationDoc) => ({
    ...applicationDoc.data(),
    uid: applicationDoc.id,
  })) as DealerApplication[];
}

export async function approveDealer(uid: string) {
  const batch = writeBatch(db);

  const applicationRef = doc(db, 'dealerApplications', uid);
  const userRef = doc(db, 'users', uid);

  // Update the application
  batch.update(applicationRef, {
    status: 'approved',
    updatedAt: serverTimestamp(),
  });

  // Change the user's role to Dealer
  batch.update(userRef, {
    role: 'dealer',
    dealerApplicationStatus: 'approved',
    updatedAt: serverTimestamp(),
  });

  await batch.commit();
}

export async function rejectDealer(uid: string) {
  const batch = writeBatch(db);

  const applicationRef = doc(db, 'dealerApplications', uid);
  const userRef = doc(db, 'users', uid);

  batch.update(applicationRef, {
    status: 'rejected',
    updatedAt: serverTimestamp(),
  });

  batch.update(userRef, {
    dealerApplicationStatus: 'rejected',
    updatedAt: serverTimestamp(),
  });

  await batch.commit();
}
