
import {
  collection,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';

import { db } from '../lib/firebase';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type AdminOrder = {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  deliveryAddress: string;
  items: {
    productId: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
  }[];
  subtotal: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  status: OrderStatus;
  createdAt: {
    toDate: () => Date;
  } | null;
};

export function subscribeToAllOrders(
  callback: (orders: AdminOrder[]) => void,
  onError: (error: Error) => void
) {
  // Listen for changes to the entire orders collection
  const unsubscribe = onSnapshot(
    collection(db, 'orders'),
    (snapshot) => {
      const orders = snapshot.docs.map((orderDoc) => ({
        ...orderDoc.data(),
        id: orderDoc.id,
      })) as AdminOrder[];

      // Latest orders first
      orders.sort((a, b) => {
        const dateA = a.createdAt?.toDate().getTime() ?? 0;
        const dateB = b.createdAt?.toDate().getTime() ?? 0;

        return dateB - dateA;
      });

      callback(orders);
    },
    (error) => {
      onError(error);
    }
  );

  return unsubscribe;
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus
) {
  const orderRef = doc(db, 'orders', orderId);

  await updateDoc(orderRef, {
    status,
    updatedAt: serverTimestamp(),
  });
}
