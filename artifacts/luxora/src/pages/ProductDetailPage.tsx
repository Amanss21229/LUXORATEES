import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Heart, ShoppingBag, Zap, Star, ChevronLeft, Package, Check } from "lucide-react";
import { getProduct, rateProduct } from "@/lib/firestore";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useTheme } from "@/context/ThemeContext";
import { useLanguage } from "@/context/LanguageContext";
import type { Product } from "@/lib/types";

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { addToCart, toggleFavorite, isFavorite } = useCart();
  const { isDark } = useTheme();
  const { tr } = useLanguage();
  const [, navigate] = useLocation();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [addedToCart, setAddedToCart] = useState(false);

  // Rating state
  const [userRating, setUserRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [ratingSubmitting, setRatingSubmitting] = useState(false);
  const [ratingDone, setRatingDone] = useState(false);
  const [displayRating, setDisplayRating] = useState(0);
  const [displayCount, setDisplayCount] = useState(0);

  useEffect(() => {
    getProduct(id).then((p) => {
      setProduct(p);
      if (p) {
        setDisplayRating(p.rating);
        setDisplayCount(p.reviewCount);
        // Check if user already rated this product
        if (user && (p as any).ratings?.[user.uid]) {
          setUserRating((p as any).ratings[user.uid]);
          setRatingDone(true);
        }
      }
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) { navigate("/login"); return; }
    await addToCart({ productId: product!.productId, name: product!.name, price: product!.price, image: imgs[0] });
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleBuyNow = () => {
    if (!user) { navigate("/login"); return; }
    navigate(`/checkout/${product!.productId}`);
  };

  const handleRating = async (rating: number) => {
    if (!user) { navigate("/login"); return; }
    if (ratingSubmitting) return;
    setUserRating(rating);
    setRatingSubmitting(true);
    try {
      const result = await rateProduct(product!.productId, user.uid, rating);
      setDisplayRating(result.newRating);
      setDisplayCount(result.newCount);
      setRatingDone(true);
    } catch {
      // Offline: update locally
      setDisplayRating(rating);
      setRatingDone(true);
    } finally {
      setRatingSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background pt-24 flex items-center justify-center">
        <div className={`w-10 h-10 border-2 rounded-full animate-spin ${
          isDark ? "border-amber-500/30 border-t-amber-500" : "border-primary/30 border-t-primary"
        }`} />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background pt-24 flex items-center justify-center text-muted-foreground">
        Product not found
      </div>
    );
  }

  const fav = isFavorite(product.productId);
  const imgs = product.images.length > 0
    ? product.images
    : ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80"];

  const accentColor = isDark ? "text-amber-400" : "text-primary";
  const cardBg = isDark ? "bg-card border-border" : "bg-card border-border shadow-sm";
  const mutedText = "text-muted-foreground";
  const btnOutline = isDark
    ? "bg-card border border-border text-foreground hover:bg-secondary"
    : "bg-card border border-border text-foreground hover:bg-secondary";

  return (
    <div className="min-h-screen bg-background text-foreground pt-20">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Back */}
        <button
          onClick={() => navigate("/products")}
          className={`flex items-center gap-1.5 ${mutedText} hover:text-foreground text-sm mb-8 transition-colors`}
        >
          <ChevronLeft className="w-4 h-4" /> {tr.backToCollection}
        </button>

        <div className="grid md:grid-cols-2 gap-12">
          {/* Images */}
          <div>
            <motion.div
              key={activeImg}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className={`aspect-square rounded-2xl overflow-hidden mb-3 ${isDark ? "bg-card" : "bg-secondary"}`}
            >
              <img src={imgs[activeImg]} alt={product.name} className="w-full h-full object-cover" />
            </motion.div>
            {imgs.length > 1 && (
              <div className="flex gap-2 flex-wrap">
                {imgs.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                      activeImg === i
                        ? isDark ? "border-amber-500" : "border-primary"
                        : "border-border opacity-60 hover:opacity-100"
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
            <p className={`text-xs tracking-widest uppercase mb-2 ${isDark ? "text-amber-400/70" : "text-primary/70"}`}>
              {product.category}
            </p>
            <h1 className="text-foreground text-2xl md:text-3xl font-semibold tracking-wide mb-4 leading-snug">
              {product.name}
            </h1>

            {/* ── Rating display + interactive submission ── */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-2">
                {/* Display stars */}
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i <= Math.round(displayRating)
                          ? isDark ? "fill-amber-400 text-amber-400" : "fill-primary text-primary"
                          : isDark ? "text-border" : "text-border"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-foreground font-semibold">{displayRating.toFixed(1)}</span>
                <span className={`text-sm ${mutedText}`}>({displayCount} {tr.reviews})</span>
              </div>

              {/* Interactive rating for logged-in users */}
              {user && (
                <div className="mt-3">
                  <p className={`text-xs mb-1.5 ${mutedText}`}>
                    {ratingDone ? "✓ Your rating submitted" : "Tap to rate this product:"}
                  </p>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <button
                        key={i}
                        disabled={ratingSubmitting}
                        onClick={() => handleRating(i)}
                        onMouseEnter={() => setHoverRating(i)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="transition-transform hover:scale-125 active:scale-95 disabled:cursor-wait"
                      >
                        <Star
                          className={`w-7 h-7 transition-colors ${
                            i <= (hoverRating || userRating)
                              ? isDark ? "fill-amber-400 text-amber-400" : "fill-primary text-primary"
                              : isDark ? "text-border hover:text-amber-300" : "text-border hover:text-primary/50"
                          }`}
                        />
                      </button>
                    ))}
                    {ratingDone && (
                      <span className={`ml-2 text-xs font-medium ${isDark ? "text-amber-400" : "text-primary"}`}>
                        <Check className="w-4 h-4 inline mr-0.5" />Saved
                      </span>
                    )}
                  </div>
                </div>
              )}
              {!user && (
                <p className={`text-xs mt-2 ${mutedText}`}>
                  <button onClick={() => navigate("/login")} className={`underline ${accentColor}`}>
                    Sign in
                  </button>{" "}to rate this product
                </p>
              )}
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-foreground text-3xl font-bold">₹{product.price.toLocaleString()}</span>
              {product.originalPrice && (
                <>
                  <span className={`text-lg line-through ${mutedText}`}>₹{product.originalPrice.toLocaleString()}</span>
                  <span className={`text-sm px-2 py-0.5 rounded-full font-medium ${
                    isDark ? "bg-green-500/15 text-green-400" : "bg-green-100 text-green-700"
                  }`}>
                    {Math.round((1 - product.price / product.originalPrice) * 100)}% off
                  </span>
                </>
              )}
            </div>

            <div className={`h-px mb-6 ${isDark ? "bg-border" : "bg-border"}`} />

            <p className={`text-sm leading-relaxed mb-6 ${mutedText}`}>{product.description}</p>

            {/* Stock */}
            <div className="flex items-center gap-2 mb-6">
              <Package className={`w-4 h-4 ${mutedText}`} />
              {product.stock === 0 ? (
                <span className="text-red-500 text-sm font-medium">{tr.outOfStock}</span>
              ) : product.stock <= 5 ? (
                <span className={`text-sm font-medium ${isDark ? "text-amber-400" : "text-amber-600"}`}>
                  {tr.onlyLeft.replace("{n}", String(product.stock))}
                </span>
              ) : (
                <span className="text-green-600 dark:text-green-400 text-sm font-medium">{tr.inStock}</span>
              )}
            </div>

            {/* Tags */}
            {product.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-8">
                {product.tags.map((tag) => (
                  <span key={tag} className={`text-xs px-3 py-1 rounded-full border ${
                    isDark ? "bg-secondary border-border text-muted-foreground" : "bg-secondary border-border text-muted-foreground"
                  }`}>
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
                  className={`flex-1 flex items-center justify-center gap-2 font-semibold py-3.5 rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed ${btnOutline}`}
                >
                  {addedToCart ? (
                    <><Check className="w-4 h-4 text-green-500" /> Added!</>
                  ) : (
                    <><ShoppingBag className="w-4 h-4" /> {tr.addToCart}</>
                  )}
                </button>
                <button
                  onClick={() => toggleFavorite(product.productId)}
                  className={`w-14 flex items-center justify-center border rounded-xl transition-all ${
                    fav
                      ? "bg-red-500/10 border-red-400/40"
                      : isDark ? "bg-card border-border hover:bg-secondary" : "bg-card border-border hover:bg-secondary"
                  }`}
                >
                  <Heart className={`w-5 h-5 ${fav ? "fill-red-500 text-red-500" : "text-muted-foreground"}`} />
                </button>
              </div>
              <button
                onClick={handleBuyNow}
                disabled={product.stock === 0}
                className={`w-full flex items-center justify-center gap-2 font-bold py-3.5 rounded-xl transition-all hover:opacity-90 hover:shadow-lg disabled:opacity-40 disabled:cursor-not-allowed ${
                  isDark
                    ? "bg-amber-500 hover:bg-amber-400 text-black hover:shadow-amber-500/25"
                    : "bg-primary hover:bg-primary/90 text-white hover:shadow-primary/25"
                }`}
              >
                <Zap className="w-4 h-4" /> {tr.buyNow}
              </button>
            </div>

            <p className={`text-xs text-center mt-4 ${mutedText}`}>
              {tr.securePayment} · {tr.advancePaymentOnly}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
