
import {
  collection,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';

import { db } from '../lib/firebase';

export type PricingProduct = {
  id: string;
  name: string;
  price: number;
  category: string;
};

export type DealerPriceRecord = {
  productId: string;
  dealerPrice: number;
};

export async function getProductsForDealerPricing(): Promise<PricingProduct[]> {
  const snapshot = await getDocs(collection(db, 'products'));

  return snapshot.docs
    .map((productDoc) => {
      const data = productDoc.data();

      return {
        id: productDoc.id,
        name: String(data.name ?? ''),
        price: Number(data.price ?? 0),
        category: String(data.category ?? ''),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getSavedDealerPrices(): Promise<Record<string, number>> {
  const snapshot = await getDocs(collection(db, 'dealerPricing'));

  const prices: Record<string, number> = {};

  snapshot.docs.forEach((priceDoc) => {
    const data = priceDoc.data();

    if (typeof data.dealerPrice === 'number') {
      prices[priceDoc.id] = data.dealerPrice;
    }
  });

  return prices;
}

export async function saveDealerPrice(
  productId: string,
  dealerPrice: number
): Promise<void> {
  await setDoc(
    doc(db, 'dealerPricing', productId),
    {
      productId,
      dealerPrice,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}