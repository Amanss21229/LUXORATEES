import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { useLocation } from "wouter";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { getProducts } from "@/lib/firestore";
import type { Product } from "@/lib/types";
import ProductCard from "@/components/ProductCard";

export default function FavoritesPage() {
  const { user } = useAuth();
  const { favorites } = useCart();
  const [, navigate] = useLocation();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    getProducts().then((all) => {
      setProducts(all.filter((p) => favorites.includes(p.productId)));
      setLoading(false);
    });
  }, [user, favorites]);

  if (!user) {
    return (
      <div className="min-h-screen bg-black pt-20 flex items-center justify-center text-center">
        <div>
          <Heart className="w-12 h-12 text-white/20 mx-auto mb-4" />
          <p className="text-white/40 text-lg mb-4">Sign in to view favorites</p>
          <button onClick={() => navigate("/login")} className="bg-amber-500 text-black font-medium px-6 py-2.5 rounded-full">Sign In</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white pt-20">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <p className="text-amber-400/60 text-xs tracking-widest uppercase mb-1">Your</p>
          <h1 className="text-white text-3xl font-light">Favorites</h1>
        </div>

        {!loading && products.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24">
            <Heart className="w-16 h-16 text-white/10 mx-auto mb-6" />
            <p className="text-white/40 text-xl mb-2">No favorites yet</p>
            <p className="text-white/20 text-sm mb-8">Heart items you love while browsing</p>
            <button onClick={() => navigate("/products")} className="bg-amber-500 text-black font-medium px-8 py-3 rounded-full hover:bg-amber-400 transition-colors">
              Browse Collection
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((p, i) => (
              <motion.div key={p.productId} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                <ProductCard product={p} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
