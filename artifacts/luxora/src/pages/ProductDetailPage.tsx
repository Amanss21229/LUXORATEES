import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Heart, ShoppingBag, Zap, Star, ChevronLeft, Package } from "lucide-react";
import { getProduct } from "@/lib/firestore";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/lib/types";

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { addToCart, toggleFavorite, isFavorite } = useCart();
  const [, navigate] = useLocation();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);

  useEffect(() => {
    getProduct(id).then((p) => {
      setProduct(p);
      setLoading(false);
    });
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black pt-20 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-amber-500/30 border-t-amber-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-black pt-20 flex items-center justify-center text-white/40">
        Product not found
      </div>
    );
  }

  const fav = isFavorite(product.productId);
  const imgs = product.images.length > 0 ? product.images : ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80"];

  const handleAddToCart = async () => {
    if (!user) { navigate("/login"); return; }
    await addToCart({ productId: product.productId, name: product.name, price: product.price, image: imgs[0] });
  };

  const handleBuyNow = () => {
    if (!user) { navigate("/login"); return; }
    navigate(`/checkout/${product.productId}`);
  };

  return (
    <div className="min-h-screen bg-black text-white pt-20">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Back */}
        <button
          onClick={() => navigate("/products")}
          className="flex items-center gap-1.5 text-white/40 hover:text-white/70 text-sm mb-8 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Collection
        </button>

        <div className="grid md:grid-cols-2 gap-12">
          {/* Images */}
          <div>
            <motion.div
              key={activeImg}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="aspect-square rounded-2xl overflow-hidden bg-zinc-900 mb-3"
            >
              <img src={imgs[activeImg]} alt={product.name} className="w-full h-full object-cover" />
            </motion.div>
            {imgs.length > 1 && (
              <div className="flex gap-2">
                {imgs.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                      activeImg === i ? "border-amber-500" : "border-white/10"
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <p className="text-amber-400/60 text-xs tracking-widest uppercase mb-2">{product.category}</p>
            <h1 className="text-white text-2xl md:text-3xl font-light tracking-wide mb-4">{product.name}</h1>

            <div className="flex items-center gap-2 mb-6">
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-4 h-4 ${i < Math.floor(product.rating) ? "fill-amber-400 text-amber-400" : "text-white/20"}`} />
                ))}
              </div>
              <span className="text-white/50 text-sm">{product.rating} ({product.reviewCount} reviews)</span>
            </div>

            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-white text-3xl font-semibold">₹{product.price.toLocaleString()}</span>
              {product.originalPrice && (
                <>
                  <span className="text-white/30 text-lg line-through">₹{product.originalPrice.toLocaleString()}</span>
                  <span className="bg-green-500/20 text-green-400 text-sm px-2 py-0.5 rounded-full">
                    {Math.round((1 - product.price / product.originalPrice) * 100)}% off
                  </span>
                </>
              )}
            </div>

            <div className="h-px bg-white/5 mb-6" />

            <p className="text-white/60 text-sm leading-relaxed mb-6">{product.description}</p>

            {/* Stock */}
            <div className="flex items-center gap-2 mb-8">
              <Package className="w-4 h-4 text-white/30" />
              {product.stock === 0 ? (
                <span className="text-red-400 text-sm">Out of Stock</span>
              ) : product.stock <= 5 ? (
                <span className="text-amber-400 text-sm">Only {product.stock} left in stock!</span>
              ) : (
                <span className="text-green-400 text-sm">In Stock</span>
              )}
            </div>

            {/* Tags */}
            {product.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-8">
                {product.tags.map((tag) => (
                  <span key={tag} className="bg-white/5 border border-white/10 text-white/40 text-xs px-3 py-1 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Actions */}
            <div className="space-y-3">
              <div className="flex gap-3">
                <button
                  onClick={handleAddToCart}
                  disabled={product.stock === 0}
                  className="flex-1 flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 border border-white/10 text-white font-medium py-3.5 rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ShoppingBag className="w-4 h-4" /> Add to Cart
                </button>
                <button
                  onClick={() => toggleFavorite(product.productId)}
                  className={`w-14 flex items-center justify-center border rounded-xl transition-all ${
                    fav ? "bg-red-500/10 border-red-500/30" : "bg-white/5 border-white/10"
                  }`}
                >
                  <Heart className={`w-5 h-5 ${fav ? "fill-red-500 text-red-500" : "text-white/50"}`} />
                </button>
              </div>
              <button
                onClick={handleBuyNow}
                disabled={product.stock === 0}
                className="w-full flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-semibold py-3.5 rounded-xl transition-all hover:shadow-lg hover:shadow-amber-500/20 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Zap className="w-4 h-4" /> Buy Now
              </button>
            </div>

            <p className="text-white/20 text-xs text-center mt-4">
              Secure payment via Razorpay · Advance payment only
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
