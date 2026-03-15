import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, TrendingUp } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useTheme } from "@/context/ThemeContext";
import { useLanguage } from "@/context/LanguageContext";
import { getProducts } from "@/lib/firestore";
import { seedProducts } from "@/lib/seedProducts";
import type { Product } from "@/lib/types";
import ProductCard from "@/components/ProductCard";
import ProductSkeleton from "@/components/ProductSkeleton";

export default function HomePage() {
  const { user } = useAuth();
  const { favorites } = useCart();
  const { isDark } = useTheme();
  const { tr, language } = useLanguage();
  const [, navigate] = useLocation();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const CATEGORIES = [
    { key: "All", label: tr.all },
    { key: "Watches", label: tr.watches },
    { key: "Jewelry", label: tr.jewelry },
    { key: "Bags", label: tr.bags },
    { key: "Accessories", label: tr.accessories },
    { key: "Clothing", label: tr.clothing },
  ];

  useEffect(() => {
    const load = async () => {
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

  const heroBg = isDark
    ? "bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(180,140,60,0.18),transparent)]"
    : "bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(200,160,50,0.14),transparent)]";

  const sectionAlt = isDark ? "bg-zinc-950" : "bg-stone-100/80";

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">

      {/* ── Hero ── */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden pt-16">
        <div className={`absolute inset-0 ${heroBg}`} />

        {/* Decorative horizontal rule */}
        <div className="absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/25 to-transparent pointer-events-none" />

        {/* Floating orbs */}
        <div className="absolute top-24 left-12 w-64 h-64 rounded-full bg-amber-500/5 blur-3xl pointer-events-none" />
        <div className="absolute bottom-24 right-12 w-48 h-48 rounded-full bg-amber-600/5 blur-3xl pointer-events-none" />

        <div className="relative z-10 text-center max-w-4xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="text-amber-500/80 tracking-[0.5em] text-xs uppercase mb-8 font-light"
            >
              {tr.sansaFeelPresents}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2 }}
            >
              <img src="/luxora-logo.png" alt="Luxora" className={`w-64 md:w-80 mx-auto mb-10 ${isDark ? "opacity-100" : "opacity-90"}`} />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35 }}
              className={`text-base md:text-lg font-light tracking-wide mb-12 max-w-xl mx-auto leading-relaxed ${
                isDark ? "text-white/50" : "text-stone-500"
              }`}
            >
              {tr.discoverCollection}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <button
                onClick={() => navigate("/products")}
                className="group flex items-center gap-2.5 bg-amber-500 hover:bg-amber-400 text-black font-medium px-9 py-3.5 rounded-full transition-all duration-300 hover:shadow-lg hover:shadow-amber-500/30 active:scale-95 text-sm tracking-wide"
              >
                {tr.exploreCollection}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              {!user && (
                <button
                  onClick={() => navigate("/login")}
                  className={`flex items-center gap-2 border font-light px-9 py-3.5 rounded-full transition-all duration-300 text-sm tracking-wide ${
                    isDark
                      ? "border-white/20 hover:border-amber-500/50 text-white/60 hover:text-amber-400"
                      : "border-stone-300 hover:border-amber-500/50 text-stone-500 hover:text-amber-600"
                  }`}
                >
                  {tr.signIn}
                </button>
              )}
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
        >
          <div className="w-px h-12 bg-gradient-to-b from-amber-500/50 to-transparent mx-auto" />
        </motion.div>
      </section>

      {/* ── Category strip ── */}
      <section className={`py-5 border-y transition-colors duration-300 ${isDark ? "border-white/5" : "border-stone-200"}`}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-center gap-6 sm:gap-10 overflow-x-auto pb-1 scrollbar-hide">
            {CATEGORIES.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => navigate(`/products?category=${key}`)}
                className={`text-[10px] tracking-[0.25em] uppercase whitespace-nowrap transition-colors font-medium ${
                  isDark
                    ? "text-white/40 hover:text-amber-400"
                    : "text-stone-400 hover:text-amber-600"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Trending ── */}
      <section className="py-16 max-w-7xl mx-auto px-4">
        <SectionHeader
          icon={<TrendingUp className="w-4 h-4 text-amber-500" />}
          title={tr.trending}
          onViewAll={() => navigate("/products?filter=trending")}
          viewAllLabel={tr.viewAll}
          isDark={isDark}
        />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
          {loading
            ? [...Array(4)].map((_, i) => <ProductSkeleton key={i} />)
            : trending.length > 0
            ? trending.map((p) => <ProductCard key={p.productId} product={p} />)
            : products.slice(0, 4).map((p) => <ProductCard key={p.productId} product={p} />)}
        </div>
      </section>

      {/* ── New Arrivals ── */}
      <section className={`py-16 transition-colors duration-300 ${sectionAlt}`}>
        <div className="max-w-7xl mx-auto px-4">
          <SectionHeader
            icon={<Sparkles className="w-4 h-4 text-amber-500" />}
            title={tr.newArrivals}
            onViewAll={() => navigate("/products?filter=new")}
            viewAllLabel={tr.viewAll}
            isDark={isDark}
          />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
            {loading
              ? [...Array(4)].map((_, i) => <ProductSkeleton key={i} />)
              : newArrivals.length > 0
              ? newArrivals.map((p) => <ProductCard key={p.productId} product={p} />)
              : products.slice(4, 8).map((p) => <ProductCard key={p.productId} product={p} />)}
          </div>
        </div>
      </section>

      {/* ── Recommended ── */}
      {user && recommended.length > 0 && (
        <section className="py-16 max-w-7xl mx-auto px-4">
          <SectionHeader
            icon={<span className="text-amber-500 text-sm">✦</span>}
            title={tr.recommendedForYou}
            isDark={isDark}
          />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
            {recommended.map((p) => <ProductCard key={p.productId} product={p} />)}
          </div>
        </section>
      )}

      {/* ── Footer ── */}
      <footer className={`border-t mt-16 py-12 text-center transition-colors duration-300 ${isDark ? "border-white/5" : "border-stone-200"}`}>
        <img
          src="/luxora-logo.png"
          alt="Luxora"
          className={`w-20 mx-auto mb-5 transition-opacity ${isDark ? "opacity-30" : "opacity-40"}`}
        />
        <p className={`text-xs tracking-widest uppercase ${isDark ? "text-white/20" : "text-stone-300"}`}>
          © 2025 Sansa Feel · Luxora
        </p>
        <p className={`text-xs mt-2 ${isDark ? "text-white/10" : "text-stone-200"}`}>
          {tr.allRightsReserved} · Premium Luxury Goods
        </p>
      </footer>
    </div>
  );
}

function SectionHeader({
  icon,
  title,
  onViewAll,
  viewAllLabel,
  isDark,
}: {
  icon: React.ReactNode;
  title: string;
  onViewAll?: () => void;
  viewAllLabel?: string;
  isDark: boolean;
}) {
  return (
    <div className="flex items-center justify-between mb-8">
      <div className="flex items-center gap-3">
        {icon}
        <h2 className={`text-lg font-light tracking-widest uppercase ${isDark ? "text-white" : "text-stone-800"}`}>
          {title}
        </h2>
        <div className={`h-px w-12 bg-gradient-to-r from-amber-500/50 to-transparent`} />
      </div>
      {onViewAll && (
        <button
          onClick={onViewAll}
          className="text-amber-500 hover:text-amber-400 text-xs flex items-center gap-1 transition-colors tracking-wide"
        >
          {viewAllLabel} <ArrowRight className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
