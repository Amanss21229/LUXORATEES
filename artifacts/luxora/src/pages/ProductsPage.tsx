import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useLocation } from "wouter";
import { getProducts, addToSearchHistory } from "@/lib/firestore";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { useLanguage } from "@/context/LanguageContext";
import type { Product } from "@/lib/types";
import ProductCard from "@/components/ProductCard";
import ProductSkeleton from "@/components/ProductSkeleton";

export default function ProductsPage() {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const { tr } = useLanguage();
  const [location] = useLocation();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000000]);
  const [sortBy, setSortBy] = useState("newest");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const CATEGORIES = [
    { key: "All", label: tr.all },
    { key: "Watches", label: tr.watches },
    { key: "Jewelry", label: tr.jewelry },
    { key: "Bags", label: tr.bags },
    { key: "Accessories", label: tr.accessories },
    { key: "Clothing", label: tr.clothing },
  ];

  useEffect(() => {
    const params = new URLSearchParams(location.split("?")[1] || "");
    if (params.get("category")) setCategory(params.get("category")!);
    getProducts().then((p) => { setProducts(p); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const handleSearch = async (val: string) => {
    setSearch(val);
    if (user && val.trim().length > 2) {
      try { await addToSearchHistory(user.uid, val.trim()); } catch {}
    }
  };

  const filtered = products
    .filter((p) => {
      const matchSearch = search === "" || p.name.toLowerCase().includes(search.toLowerCase()) || p.description.toLowerCase().includes(search.toLowerCase());
      const matchCat = category === "All" || p.category === category;
      const matchPrice = p.price >= priceRange[0] && p.price <= priceRange[1];
      return matchSearch && matchCat && matchPrice;
    })
    .sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "rating") return b.rating - a.rating;
      return 0;
    });

  const inputClass = isDark
    ? "bg-card border-border text-foreground placeholder-muted-foreground focus:border-amber-500/60"
    : "bg-card border-border text-foreground placeholder-muted-foreground focus:border-primary/60";

  const activePill = isDark ? "bg-amber-500 text-black" : "bg-primary text-white";
  const inactivePill = isDark
    ? "bg-card border-border text-muted-foreground hover:border-amber-500/40"
    : "bg-card border-border text-muted-foreground hover:border-primary/40";

  return (
    <div className="min-h-screen bg-background text-foreground pt-20">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <p className={`text-xs tracking-widest uppercase mb-1 ${isDark ? "text-amber-400/60" : "text-primary/60"}`}>
            Luxora
          </p>
          <h1 className="text-3xl font-bold text-foreground">The Collection</h1>
        </div>

        {/* Search & Filters row */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder={tr.searchProducts}
              autoFocus={location.includes("search=true")}
              className={`w-full border rounded-xl pl-10 pr-10 py-3 text-sm focus:outline-none transition-colors ${inputClass}`}
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2">
                <X className="w-4 h-4 text-muted-foreground hover:text-foreground" />
              </button>
            )}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className={`border rounded-xl px-4 py-3 text-sm focus:outline-none appearance-none cursor-pointer transition-colors ${inputClass}`}
          >
            <option value="newest">{tr.newest}</option>
            <option value="price-asc">{tr.priceLowHigh}</option>
            <option value="price-desc">{tr.priceHighLow}</option>
            <option value="rating">{tr.topRated}</option>
          </select>

          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className={`flex items-center gap-2 border rounded-xl px-4 py-3 text-sm transition-colors font-medium ${
              filtersOpen
                ? isDark ? "bg-amber-500/15 border-amber-500/40 text-amber-400" : "bg-primary/10 border-primary/40 text-primary"
                : isDark ? "bg-card border-border text-muted-foreground" : "bg-card border-border text-muted-foreground"
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" /> {tr.filters}
          </button>
        </div>

        {/* Category pills */}
        <div className="flex items-center gap-2 mb-5 overflow-x-auto pb-2 scrollbar-hide">
          {CATEGORIES.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setCategory(key)}
              className={`whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                category === key ? activePill : inactivePill
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Price filter panel */}
        {filtersOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className={`mb-5 border rounded-xl p-4 ${isDark ? "bg-card border-border" : "bg-card border-border shadow-sm"}`}
          >
            <h3 className="text-foreground text-sm font-semibold mb-3">{tr.priceRange}</h3>
            <div className="flex items-center gap-3">
              <input
                type="number"
                value={priceRange[0]}
                onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                placeholder="Min"
                className={`flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none ${inputClass}`}
              />
              <span className="text-muted-foreground">—</span>
              <input
                type="number"
                value={priceRange[1] === 1000000 ? "" : priceRange[1]}
                onChange={(e) => setPriceRange([priceRange[0], e.target.value ? Number(e.target.value) : 1000000])}
                placeholder="Max"
                className={`flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none ${inputClass}`}
              />
              <button
                onClick={() => setPriceRange([0, 1000000])}
                className={`text-sm font-medium ${isDark ? "text-amber-400 hover:text-amber-300" : "text-primary hover:text-primary/80"}`}
              >
                {tr.reset}
              </button>
            </div>
          </motion.div>
        )}

        {/* Count */}
        <p className="text-muted-foreground text-xs mb-6 tracking-wide font-medium">
          {loading ? tr.loading : `${filtered.length} ${tr.products}`}
        </p>

        {/* Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {loading
            ? [...Array(8)].map((_, i) => <ProductSkeleton key={i} />)
            : filtered.map((p, i) => (
                <motion.div
                  key={p.productId}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.05, 0.4) }}
                >
                  <ProductCard product={p} />
                </motion.div>
              ))}
        </div>

        {!loading && filtered.length === 0 && (
          <div className="text-center py-24">
            <p className="text-muted-foreground text-lg font-medium">No products found</p>
            <p className="text-muted-foreground/60 text-sm mt-2">Try a different search or category</p>
          </div>
        )}
      </div>
    </div>
  );
}
