import { motion } from "framer-motion";
import { Heart, ShoppingBag, Zap, Star } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useLocation } from "wouter";
import type { Product } from "@/lib/types";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { user } = useAuth();
  const { addToCart, toggleFavorite, isFavorite } = useCart();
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

  return (
    <motion.div
      className="group relative bg-zinc-900 border border-white/5 rounded-2xl overflow-hidden cursor-pointer hover:border-amber-500/30 transition-all duration-300"
      whileHover={{ y: -4 }}
      onClick={() => navigate(`/product/${product.productId}`)}
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-zinc-800">
        <img
          src={img}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.isNew && (
            <span className="bg-amber-500 text-black text-[10px] font-bold px-2 py-0.5 rounded-full tracking-wider">
              NEW
            </span>
          )}
          {product.trending && (
            <span className="bg-white text-black text-[10px] font-bold px-2 py-0.5 rounded-full tracking-wider">
              TRENDING
            </span>
          )}
          {product.originalPrice && (
            <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
              -{Math.round((1 - product.price / product.originalPrice) * 100)}%
            </span>
          )}
        </div>

        {/* Favorite */}
        <button
          onClick={handleFavorite}
          className="absolute top-3 right-3 w-8 h-8 bg-black/60 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200"
        >
          <Heart
            className={`w-4 h-4 ${fav ? "fill-red-500 text-red-500" : "text-white"}`}
          />
        </button>

        {/* Quick actions overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-3 flex gap-2 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <button
            onClick={handleAddToCart}
            className="flex-1 bg-white/95 hover:bg-white text-black text-xs font-medium py-2 rounded-lg flex items-center justify-center gap-1.5 transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Add to Cart
          </button>
          <button
            onClick={handleBuyNow}
            className="flex-1 bg-amber-500 hover:bg-amber-400 text-black text-xs font-medium py-2 rounded-lg flex items-center justify-center gap-1.5 transition-colors"
          >
            <Zap className="w-3.5 h-3.5" /> Buy Now
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="p-4">
        <p className="text-white/40 text-[10px] tracking-widest uppercase mb-1">{product.category}</p>
        <h3 className="text-white font-medium text-sm leading-tight mb-2 line-clamp-2">{product.name}</h3>

        <div className="flex items-center gap-1 mb-3">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`w-3 h-3 ${i < Math.floor(product.rating) ? "fill-amber-400 text-amber-400" : "text-white/20"}`}
            />
          ))}
          <span className="text-white/40 text-[10px] ml-1">({product.reviewCount})</span>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-white font-semibold text-base">₹{product.price.toLocaleString()}</span>
          {product.originalPrice && (
            <span className="text-white/40 text-xs line-through">₹{product.originalPrice.toLocaleString()}</span>
          )}
        </div>

        {product.stock === 0 && (
          <span className="text-red-400 text-[10px] mt-1 block">Out of Stock</span>
        )}
        {product.stock > 0 && product.stock <= 5 && (
          <span className="text-amber-400 text-[10px] mt-1 block">Only {product.stock} left!</span>
        )}
      </div>
    </motion.div>
  );
}
