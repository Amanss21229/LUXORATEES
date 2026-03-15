import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useAuth } from "./AuthContext";
import { getCart, updateCart, getFavorites, addFavorite, removeFavorite } from "@/lib/firestore";
import type { CartItem } from "@/lib/types";

interface CartContextType {
  cart: CartItem[];
  favorites: string[];
  addToCart: (item: Omit<CartItem, "quantity">) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  updateQuantity: (productId: string, qty: number) => Promise<void>;
  clearCart: () => Promise<void>;
  toggleFavorite: (productId: string) => Promise<void>;
  cartTotal: number;
  cartCount: number;
  isFavorite: (productId: string) => boolean;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    if (!user) {
      setCart([]);
      setFavorites([]);
      return;
    }
    // Load persisted data, silently ignore errors (Firebase may not be configured yet)
    getCart(user.uid).then(setCart).catch(() => {});
    getFavorites(user.uid).then(setFavorites).catch(() => {});
  }, [user]);

  const syncCart = async (newCart: CartItem[]) => {
    setCart(newCart);
    if (user) {
      try { await updateCart(user.uid, newCart); } catch {}
    }
  };

  const addToCart = async (item: Omit<CartItem, "quantity">) => {
    const existing = cart.find((c) => c.productId === item.productId);
    let newCart: CartItem[];
    if (existing) {
      newCart = cart.map((c) =>
        c.productId === item.productId ? { ...c, quantity: c.quantity + 1 } : c
      );
    } else {
      newCart = [...cart, { ...item, quantity: 1 }];
    }
    await syncCart(newCart);
  };

  const removeFromCart = async (productId: string) => {
    await syncCart(cart.filter((c) => c.productId !== productId));
  };

  const updateQuantity = async (productId: string, qty: number) => {
    if (qty <= 0) return removeFromCart(productId);
    await syncCart(cart.map((c) => (c.productId === productId ? { ...c, quantity: qty } : c)));
  };

  const clearCart = async () => {
    await syncCart([]);
  };

  const toggleFavorite = async (productId: string) => {
    if (!user) return;
    const isAlreadyFav = favorites.includes(productId);

    // ── Optimistic update first so UI feels instant ──
    if (isAlreadyFav) {
      setFavorites((f) => f.filter((id) => id !== productId));
      try { await removeFavorite(user.uid, productId); } catch {}
    } else {
      setFavorites((f) => [...f, productId]);
      try { await addFavorite(user.uid, productId); } catch {}
    }
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const isFavorite = (productId: string) => favorites.includes(productId);

  return (
    <CartContext.Provider
      value={{ cart, favorites, addToCart, removeFromCart, updateQuantity, clearCart, toggleFavorite, cartTotal, cartCount, isFavorite }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be inside CartProvider");
  return ctx;
}
