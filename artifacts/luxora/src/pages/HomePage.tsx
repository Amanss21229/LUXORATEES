import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, TrendingUp } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { getProducts } from "@/lib/firestore";
import { seedProducts } from "@/lib/seedProducts";
import type { Product } from "@/lib/types";
import ProductCard from "@/components/ProductCard";
import ProductSkeleton from "@/components/ProductSkeleton";

const CATEGORIES = ["All", "Watches", "Jewelry", "Bags", "Accessories", "Clothing"];

export default function HomePage() {
  const { user } = useAuth();
  const { favorites } = useCart();
  const [, navigate] = useLocation();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      // Auto-seed sample products if Firestore is empty
      await seedProducts();
      const p = await getProducts();
      setProducts(p);
      setLoading(false);
    };
    load();
  }, []);

  const trending = products.filter((p) => p.trending).slice(0, 4);
  const newArrivals = products.filter((p) => p.isNew).slice(0, 4);
  const recommended = products
    .filter((p) => favorites.includes(p.productId) || p.trending)
    .slice(0, 4);

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(180,140,60,0.15),rgba(0,0,0,0))]" />

        {/* Decorative lines */}
        <div className="absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/20 to-transparent" />

        <div className="relative z-10 text-center max-w-4xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
          >
            <p className="text-amber-400/80 tracking-[0.5em] text-xs uppercase mb-6">
              Sansa Feel Presents
            </p>

            <img src="/luxora-logo.png" alt="Luxora" className="w-64 md:w-80 mx-auto mb-8" />

            <p className="text-white/50 text-lg md:text-xl font-light tracking-wide mb-10 max-w-xl mx-auto">
              Discover a curated collection of premium luxury goods crafted for the discerning individual.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => navigate("/products")}
                className="group flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-medium px-8 py-3.5 rounded-full transition-all duration-300 hover:shadow-lg hover:shadow-amber-500/30"
              >
                Explore Collection
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              {!user && (
                <button
                  onClick={() => navigate("/login")}
                  className="flex items-center gap-2 border border-white/20 hover:border-amber-500/50 text-white/70 hover:text-amber-400 font-medium px-8 py-3.5 rounded-full transition-all duration-300"
                >
                  Sign In
                </button>
              )}
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <div className="w-px h-12 bg-gradient-to-b from-amber-500/50 to-transparent mx-auto" />
        </motion.div>
      </section>

      {/* Category strip */}
      <section className="py-6 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-center gap-8 overflow-x-auto pb-2 scrollbar-hide">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => navigate(`/products?category=${cat}`)}
                className="text-white/50 hover:text-amber-400 text-xs tracking-widest uppercase whitespace-nowrap transition-colors"
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Trending */}
      <section className="py-16 max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <TrendingUp className="w-5 h-5 text-amber-400" />
            <h2 className="text-white text-xl font-light tracking-wide">Trending Now</h2>
          </div>
          <button
            onClick={() => navigate("/products?filter=trending")}
            className="text-amber-400/70 hover:text-amber-400 text-sm flex items-center gap-1 transition-colors"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {loading
            ? [...Array(4)].map((_, i) => <ProductSkeleton key={i} />)
            : trending.length > 0
            ? trending.map((p) => <ProductCard key={p.productId} product={p} />)
            : products.slice(0, 4).map((p) => <ProductCard key={p.productId} product={p} />)}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="py-16 bg-zinc-950">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <h2 className="text-white text-xl font-light tracking-wide">New Arrivals</h2>
            </div>
            <button
              onClick={() => navigate("/products?filter=new")}
              className="text-amber-400/70 hover:text-amber-400 text-sm flex items-center gap-1 transition-colors"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {loading
              ? [...Array(4)].map((_, i) => <ProductSkeleton key={i} />)
              : newArrivals.length > 0
              ? newArrivals.map((p) => <ProductCard key={p.productId} product={p} />)
              : products.slice(4, 8).map((p) => <ProductCard key={p.productId} product={p} />)}
          </div>
        </div>
      </section>

      {/* Personalized — only shown if user has favorites */}
      {user && recommended.length > 0 && (
        <section className="py-16 max-w-7xl mx-auto px-4">
          <div className="flex items-center gap-3 mb-8">
            <span className="text-amber-400">✦</span>
            <h2 className="text-white text-xl font-light tracking-wide">Recommended for You</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {recommended.map((p) => <ProductCard key={p.productId} product={p} />)}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-white/5 mt-16 py-12 text-center">
        <img src="/luxora-logo.png" alt="Luxora" className="w-24 mx-auto mb-4 opacity-40" />
        <p className="text-white/20 text-xs tracking-widest uppercase">© 2025 Sansa Feel Presents Luxora</p>
        <p className="text-white/10 text-xs mt-2">All rights reserved · Premium Luxury Goods</p>
      </footer>
    </div>
  );
}
