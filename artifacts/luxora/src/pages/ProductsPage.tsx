import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useLocation } from "wouter";
import { getProducts } from "@/lib/firestore";
import { addToSearchHistory } from "@/lib/firestore";
import { useAuth } from "@/context/AuthContext";
import type { Product } from "@/lib/types";
import ProductCard from "@/components/ProductCard";
import ProductSkeleton from "@/components/ProductSkeleton";

const CATEGORIES = ["All", "Watches", "Jewelry", "Bags", "Accessories", "Clothing"];

export default function ProductsPage() {
  const { user } = useAuth();
  const [location] = useLocation();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000000]);
  const [sortBy, setSortBy] = useState("newest");
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.split("?")[1] || "");
    if (params.get("category")) setCategory(params.get("category")!);
    if (params.get("search")) {/* auto focus */}

    getProducts().then((p) => {
      setProducts(p);
      setLoading(false);
    });
  }, []);

  const handleSearch = async (val: string) => {
    setSearch(val);
    if (user && val.trim().length > 2) {
      await addToSearchHistory(user.uid, val.trim());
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
      return 0; // newest: already sorted by createdAt desc from firestore
    });

  return (
    <div className="min-h-screen bg-black text-white pt-20">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <p className="text-amber-400/60 text-xs tracking-widest uppercase mb-1">Luxora</p>
          <h1 className="text-white text-3xl font-light tracking-wide">The Collection</h1>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              type="text"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search products..."
              autoFocus={location.includes("search=true")}
              className="w-full bg-zinc-900 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder-white/30 text-sm focus:outline-none focus:border-amber-500/50 transition-colors"
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2">
                <X className="w-4 h-4 text-white/30 hover:text-white/60" />
              </button>
            )}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-amber-500/50 appearance-none cursor-pointer"
          >
            <option value="newest">Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>

          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="flex items-center gap-2 bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-white/70 text-sm hover:border-amber-500/30 transition-colors"
          >
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </button>
        </div>

        {/* Category pills */}
        <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
                category === cat
                  ? "bg-amber-500 text-black"
                  : "bg-zinc-900 border border-white/10 text-white/60 hover:border-amber-500/30"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Price filter panel */}
        {filtersOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="mb-6 bg-zinc-900 border border-white/10 rounded-xl p-4"
          >
            <h3 className="text-white text-sm mb-3">Price Range</h3>
            <div className="flex items-center gap-4">
              <input
                type="number"
                value={priceRange[0]}
                onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                placeholder="Min"
                className="flex-1 bg-zinc-800 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none"
              />
              <span className="text-white/30">—</span>
              <input
                type="number"
                value={priceRange[1]}
                onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                placeholder="Max"
                className="flex-1 bg-zinc-800 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none"
              />
              <button
                onClick={() => setPriceRange([0, 1000000])}
                className="text-amber-400 text-sm hover:text-amber-300"
              >
                Reset
              </button>
            </div>
          </motion.div>
        )}

        {/* Results count */}
        <p className="text-white/30 text-xs mb-6 tracking-wide">
          {loading ? "Loading..." : `${filtered.length} product${filtered.length !== 1 ? "s" : ""}`}
        </p>

        {/* Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {loading
            ? [...Array(8)].map((_, i) => <ProductSkeleton key={i} />)
            : filtered.map((p, i) => (
                <motion.div
                  key={p.productId}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <ProductCard product={p} />
                </motion.div>
              ))}
        </div>

        {!loading && filtered.length === 0 && (
          <div className="text-center py-24">
            <p className="text-white/30 text-lg">No products found</p>
            <p className="text-white/20 text-sm mt-2">Try a different search or category</p>
          </div>
        )}
      </div>
    </div>
  );
}
