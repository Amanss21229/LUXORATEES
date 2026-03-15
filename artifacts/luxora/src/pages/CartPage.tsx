import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Lock } from "lucide-react";
import { useLocation } from "wouter";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { useLanguage } from "@/context/LanguageContext";

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, cartTotal } = useCart();
  const { user } = useAuth();
  const { isDark } = useTheme();
  const { tr } = useLanguage();
  const [, navigate] = useLocation();

  const mutedText = "text-muted-foreground";
  const cardBg = isDark ? "bg-card border-border" : "bg-card border-border shadow-sm";
  const qtyBg = isDark ? "bg-secondary" : "bg-secondary";

  if (!user) {
    return (
      <div className="min-h-screen bg-background pt-24 flex items-center justify-center text-center px-4">
        <div>
          <ShoppingBag className={`w-14 h-14 ${mutedText} opacity-30 mx-auto mb-4`} />
          <p className={`text-lg mb-4 ${mutedText}`}>Sign in to view your cart</p>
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

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-background pt-24 flex items-center justify-center text-center px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <ShoppingBag className={`w-16 h-16 mx-auto mb-6 opacity-20 ${mutedText}`} />
          <p className={`text-xl font-semibold mb-2 text-foreground`}>{tr.cartEmpty}</p>
          <p className={`text-sm mb-8 ${mutedText}`}>Add something luxurious to get started</p>
          <button
            onClick={() => navigate("/products")}
            className={`font-semibold px-8 py-3 rounded-full transition-colors ${
              isDark ? "bg-amber-500 hover:bg-amber-400 text-black" : "bg-primary hover:bg-primary/90 text-white"
            }`}
          >
            {tr.browseCollection}
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground pt-20">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <p className={`text-xs tracking-widest uppercase mb-1 ${isDark ? "text-amber-400/60" : "text-primary/60"}`}>Your</p>
          <h1 className="text-3xl font-bold text-foreground">{tr.cart}</h1>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Items */}
          <div className="lg:col-span-2 space-y-3">
            <AnimatePresence>
              {cart.map((item) => (
                <motion.div
                  key={item.productId}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20, height: 0 }}
                  className={`flex gap-4 border rounded-2xl p-4 ${cardBg}`}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-20 h-20 object-cover rounded-xl cursor-pointer flex-shrink-0"
                    onClick={() => navigate(`/product/${item.productId}`)}
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-foreground text-sm font-semibold line-clamp-2 mb-1">{item.name}</h3>
                    <p className={`font-bold text-sm ${isDark ? "text-amber-400" : "text-primary"}`}>
                      ₹{item.price.toLocaleString()}
                    </p>
                    <div className="flex items-center gap-3 mt-3">
                      <div className={`flex items-center gap-2 rounded-lg p-1 ${qtyBg}`}>
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          className={`w-7 h-7 flex items-center justify-center rounded-md transition-colors ${mutedText} hover:text-foreground`}
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-foreground text-sm w-6 text-center font-semibold">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          className={`w-7 h-7 flex items-center justify-center rounded-md transition-colors ${mutedText} hover:text-foreground`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.productId)}
                        className="text-red-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-foreground font-bold">₹{(item.price * item.quantity).toLocaleString()}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Summary */}
          <div>
            <div className={`border rounded-2xl p-6 sticky top-24 ${cardBg}`}>
              <h2 className="text-foreground font-bold text-lg mb-6">{tr.orderSummary}</h2>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className={mutedText}>{tr.subtotal}</span>
                  <span className="text-foreground font-medium">₹{cartTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className={mutedText}>{tr.shipping}</span>
                  <span className="text-green-600 dark:text-green-400 font-medium">{tr.free}</span>
                </div>
                <div className={`h-px ${isDark ? "bg-border" : "bg-border"}`} />
                <div className="flex justify-between">
                  <span className="text-foreground font-bold text-lg">{tr.total}</span>
                  <span className={`font-bold text-xl ${isDark ? "text-amber-400" : "text-primary"}`}>
                    ₹{cartTotal.toLocaleString()}
                  </span>
                </div>
              </div>
              <button
                onClick={() => navigate("/checkout/cart")}
                className={`w-full font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all hover:opacity-90 hover:shadow-lg ${
                  isDark
                    ? "bg-amber-500 hover:bg-amber-400 text-black hover:shadow-amber-500/20"
                    : "bg-primary hover:bg-primary/90 text-white hover:shadow-primary/20"
                }`}
              >
                {tr.proceedToCheckout} <ArrowRight className="w-4 h-4" />
              </button>
              <div className={`flex items-center justify-center gap-1.5 mt-3 text-xs ${mutedText}`}>
                <Lock className="w-3 h-3" /> {tr.securePayment}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
