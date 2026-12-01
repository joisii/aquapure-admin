
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  getDoc,
  setDoc
} from 'firebase/firestore';

import { productSeedData } from '../data/productSeedData';

import { db } from '../lib/firebase';

export type AdminProduct = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  image: string;
  active: boolean;
};

export type ProductInput = Omit<AdminProduct, 'id'>;

export function subscribeToProducts(
  callback: (products: AdminProduct[]) => void,
  onError: (error: Error) => void
) {
  return onSnapshot(
    collection(db, 'products'),
    (snapshot) => {
      const products = snapshot.docs.map((productDoc) => ({
        ...productDoc.data(),
        id: productDoc.id,
      })) as AdminProduct[];

      products.sort((a, b) => a.name.localeCompare(b.name));

      callback(products);
    },
    onError
  );
}

export async function addProduct(data: ProductInput) {
  return addDoc(collection(db, 'products'), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function editProduct(
  productId: string,
  data: ProductInput
) {
  await updateDoc(doc(db, 'products', productId), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function removeProduct(productId: string) {
  await deleteDoc(doc(db, 'products', productId));
}


export async function bulkImportProducts() {
  // Check which seeded products already exist.
  const existingChecks = await Promise.all(
    productSeedData.map(async (product) => {
      const productRef = doc(db, 'products', product.id);
      const snapshot = await getDoc(productRef);

      return {
        product,
        exists: snapshot.exists(),
      };
    })
  );

  // Keep only products that are not already in Firestore.
  const newProducts = existingChecks.filter(
    (item) => !item.exists
  );

  if (newProducts.length === 0) {
    return {
      imported: 0,
      skipped: productSeedData.length,
    };
  }

  // Insert each product using its fixed document ID.
  // Promise.all allows the independent writes to run together.
  await Promise.all(
    newProducts.map(({ product }) =>
      setDoc(doc(db, 'products', product.id), {
        ...product.data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    )
  );

  return {
    imported: newProducts.length,
    skipped: productSeedData.length - newProducts.length,
  };
}
