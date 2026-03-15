import { motion } from "framer-motion";
import { Heart, ShoppingBag, Zap, Star } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useTheme } from "@/context/ThemeContext";
import { useLanguage } from "@/context/LanguageContext";
import { useLocation } from "wouter";
import type { Product } from "@/lib/types";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { user } = useAuth();
  const { addToCart, toggleFavorite, isFavorite } = useCart();
  const { isDark } = useTheme();
  const { tr } = useLanguage();
  const [, navigate] = useLocation();
  const fav = isFavorite(product.productId);
  const img = product.images[0] || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80";

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) { navigate("/login"); return; }
    await addToCart({
      productId: product.productId,
      name: product.name,
      price: product.price,
      image: img,
    });
  };

  const handleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) { navigate("/login"); return; }
    await toggleFavorite(product.productId);
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) { navigate("/login"); return; }
    navigate(`/checkout/${product.productId}`);
  };

  const cardBg = isDark
    ? "bg-zinc-900 border-white/5 hover:border-amber-500/25"
    : "bg-white border-stone-200 hover:border-amber-400/40 shadow-sm hover:shadow-md";

  const categoryText = isDark ? "text-white/40" : "text-stone-400";
  const nameText = isDark ? "text-white" : "text-stone-900";
  const priceText = isDark ? "text-white" : "text-stone-900";
  const origPriceText = isDark ? "text-white/35" : "text-stone-400";

  return (
    <motion.div
      className={`group relative border rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 ${cardBg}`}
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ duration: 0.2 }}
      onClick={() => navigate(`/product/${product.productId}`)}
    >
      {/* Image */}
      <div className={`relative aspect-square overflow-hidden ${isDark ? "bg-zinc-800" : "bg-stone-100"}`}>
        <img
          src={img}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
        />

        {/* Shimmer overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.isNew && (
            <span className="bg-amber-500 text-black text-[9px] font-bold px-2 py-0.5 rounded-full tracking-widest uppercase">
              NEW
            </span>
          )}
          {product.trending && (
            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full tracking-widest uppercase ${isDark ? "bg-white text-black" : "bg-stone-900 text-white"}`}>
              HOT
            </span>
          )}
          {product.originalPrice && (
            <span className="bg-red-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase">
              -{Math.round((1 - product.price / product.originalPrice) * 100)}%
            </span>
          )}
        </div>

        {/* Favorite button */}
        <button
          onClick={handleFavorite}
          className={`absolute top-3 right-3 w-8 h-8 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-110 ${
            isDark ? "bg-black/60" : "bg-white/80"
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${fav ? "fill-red-500 text-red-500" : isDark ? "text-white" : "text-stone-600"}`} />
        </button>

        {/* Quick actions */}
        <div className="absolute bottom-0 left-0 right-0 p-3 flex gap-2 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out">
          <button
            onClick={handleAddToCart}
            className={`flex-1 text-xs font-medium py-2 rounded-xl flex items-center justify-center gap-1.5 transition-colors ${
              isDark
                ? "bg-white/90 hover:bg-white text-black"
                : "bg-stone-900/90 hover:bg-stone-900 text-white"
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" /> {tr.addToCart}
          </button>
          <button
            onClick={handleBuyNow}
            className="flex-1 bg-amber-500 hover:bg-amber-400 text-black text-xs font-medium py-2 rounded-xl flex items-center justify-center gap-1.5 transition-colors"
          >
            <Zap className="w-3.5 h-3.5" /> {tr.buyNow}
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="p-4">
        <p className={`text-[9px] tracking-[0.2em] uppercase mb-1 ${categoryText}`}>{product.category}</p>
        <h3 className={`font-medium text-sm leading-snug mb-2.5 line-clamp-2 ${nameText}`}>{product.name}</h3>

        {/* Stars */}
        <div className="flex items-center gap-0.5 mb-3">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`w-2.5 h-2.5 ${i < Math.floor(product.rating) ? "fill-amber-400 text-amber-400" : isDark ? "text-white/15" : "text-stone-200"}`}
            />
          ))}
          <span className={`text-[9px] ml-1 ${isDark ? "text-white/35" : "text-stone-400"}`}>({product.reviewCount})</span>
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-2">
          <span className={`font-semibold text-base ${priceText}`}>₹{product.price.toLocaleString()}</span>
          {product.originalPrice && (
            <span className={`text-xs line-through ${origPriceText}`}>₹{product.originalPrice.toLocaleString()}</span>
          )}
        </div>

        {product.stock === 0 && (
          <span className="text-red-400 text-[9px] mt-1.5 block tracking-wide">{tr.outOfStock}</span>
        )}
        {product.stock > 0 && product.stock <= 5 && (
          <span className="text-amber-500 text-[9px] mt-1.5 block tracking-wide">
            {tr.onlyLeft.replace("{n}", String(product.stock))}
          </span>
        )}
      </div>
    </motion.div>
  );
}
