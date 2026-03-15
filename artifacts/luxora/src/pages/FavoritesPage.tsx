import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { useLocation } from "wouter";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { useLanguage } from "@/context/LanguageContext";
import { getProducts } from "@/lib/firestore";
import type { Product } from "@/lib/types";
import ProductCard from "@/components/ProductCard";
import ProductSkeleton from "@/components/ProductSkeleton";

export default function FavoritesPage() {
  const { user } = useAuth();
  const { favorites } = useCart();
  const { isDark } = useTheme();
  const { tr } = useLanguage();
  const [, navigate] = useLocation();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    getProducts()
      .then((all) => {
        setProducts(all.filter((p) => favorites.includes(p.productId)));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [user, favorites]);

  if (!user) {
    return (
      <div className="min-h-screen bg-background pt-24 flex items-center justify-center text-center px-4">
        <div>
          <Heart className="w-14 h-14 text-muted-foreground opacity-25 mx-auto mb-4" />
          <p className="text-muted-foreground text-lg mb-4">Sign in to view your favorites</p>
          <button
            onClick={() => navigate("/login")}
            className={`font-semibold px-6 py-2.5 rounded-full transition-colors ${
              isDark ? "bg-amber-500 hover:bg-amber-400 text-black" : "bg-primary hover:bg-primary/90 text-white"
            }`}
          >
            {tr.signIn}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground pt-20">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <p className={`text-xs tracking-widest uppercase mb-1 ${isDark ? "text-amber-400/60" : "text-primary/60"}`}>Your</p>
          <h1 className="text-3xl font-bold text-foreground">{tr.favorites}</h1>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <ProductSkeleton key={i} />)}
          </div>
        ) : products.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24">
            <Heart className="w-16 h-16 text-muted-foreground opacity-20 mx-auto mb-6" />
            <p className="text-foreground text-xl font-semibold mb-2">{tr.noFavoritesYet}</p>
            <p className="text-muted-foreground text-sm mb-8">Heart items you love while browsing</p>
            <button
              onClick={() => navigate("/products")}
              className={`font-semibold px-8 py-3 rounded-full transition-colors ${
                isDark ? "bg-amber-500 hover:bg-amber-400 text-black" : "bg-primary hover:bg-primary/90 text-white"
              }`}
            >
              {tr.browseCollection}
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((p, i) => (
              <motion.div
                key={p.productId}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.07, 0.4) }}
              >
                <ProductCard product={p} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
