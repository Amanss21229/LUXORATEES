import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  collection,
  getDocs,
  addDoc,
  query,
  orderBy,
  serverTimestamp,
  deleteDoc,
  where,
} from "firebase/firestore";
import { db } from "./firebase";
import type { CartItem, UserProfile, Order, Product, ShippingInfo } from "./types";

/* ─── Users ─────────────────────────────────────────────── */

export async function createUserProfile(uid: string, name: string, email: string, photoURL: string) {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      uid, name, email, photoURL,
      cart: [], favorites: [], searchHistory: [],
      createdAt: serverTimestamp(),
    });
  }
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  return snap.data() as UserProfile;
}

export async function addToSearchHistory(uid: string, term: string) {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const history: string[] = snap.data().searchHistory || [];
  const filtered = history.filter((h) => h !== term).slice(0, 19);
  await updateDoc(ref, { searchHistory: [term, ...filtered] });
}

/* ─── Cart ───────────────────────────────────────────────── */

export async function getCart(uid: string): Promise<CartItem[]> {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? snap.data().cart || [] : [];
}

export async function updateCart(uid: string, cart: CartItem[]) {
  await updateDoc(doc(db, "users", uid), { cart });
}

/* ─── Favorites ──────────────────────────────────────────── */

export async function getFavorites(uid: string): Promise<string[]> {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? snap.data().favorites || [] : [];
}

export async function addFavorite(uid: string, productId: string) {
  await updateDoc(doc(db, "users", uid), { favorites: arrayUnion(productId) });
}

export async function removeFavorite(uid: string, productId: string) {
  await updateDoc(doc(db, "users", uid), { favorites: arrayRemove(productId) });
}

/* ─── Products ───────────────────────────────────────────── */

export async function getProducts(): Promise<Product[]> {
  const snap = await getDocs(query(collection(db, "products"), orderBy("createdAt", "desc")));
  return snap.docs.map((d) => ({ productId: d.id, ...d.data() } as Product));
}

export async function getProduct(productId: string): Promise<Product | null> {
  const snap = await getDoc(doc(db, "products", productId));
  if (!snap.exists()) return null;
  return { productId: snap.id, ...snap.data() } as Product;
}

export async function addProduct(data: Omit<Product, "productId" | "createdAt" | "updatedAt">) {
  const ref = await addDoc(collection(db, "products"), {
    ...data,
    ratings: {},
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateProduct(productId: string, data: Partial<Product>) {
  await updateDoc(doc(db, "products", productId), { ...data, updatedAt: serverTimestamp() });
}

export async function deleteProduct(productId: string) {
  await deleteDoc(doc(db, "products", productId));
}

/* ─── Rating ─────────────────────────────────────────────── */

export async function rateProduct(productId: string, userId: string, rating: number): Promise<{ newRating: number; newCount: number }> {
  const ref = doc(db, "products", productId);
  const snap = await getDoc(ref);
  if (!snap.exists()) throw new Error("Product not found");

  const data = snap.data();
  const ratings: Record<string, number> = { ...(data.ratings || {}), [userId]: rating };
  const values = Object.values(ratings);
  const newRating = Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10;
  const newCount = values.length;

  await updateDoc(ref, { ratings, rating: newRating, reviewCount: newCount, updatedAt: serverTimestamp() });
  return { newRating, newCount };
}

/* ─── Orders ─────────────────────────────────────────────── */

export async function createOrder(
  userId: string,
  userName: string,
  userEmail: string,
  products: CartItem[],
  totalAmount: number,
  shippingInfo: ShippingInfo,
  paymentId: string
): Promise<string> {
  const ref = await addDoc(collection(db, "orders"), {
    userId, userName, userEmail, products, totalAmount,
    paymentStatus: "paid", paymentMethod: "razorpay", paymentId,
    shippingInfo, createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getOrders(): Promise<Order[]> {
  const snap = await getDocs(query(collection(db, "orders"), orderBy("createdAt", "desc")));
  return snap.docs.map((d) => ({ orderId: d.id, ...d.data() } as Order));
}

export async function getUserOrders(uid: string): Promise<Order[]> {
  const snap = await getDocs(
    query(collection(db, "orders"), where("userId", "==", uid), orderBy("createdAt", "desc"))
  );
  return snap.docs.map((d) => ({ orderId: d.id, ...d.data() } as Order));
}

export async function getAllUsers(): Promise<UserProfile[]> {
  const snap = await getDocs(collection(db, "users"));
  return snap.docs.map((d) => d.data() as UserProfile);
}
