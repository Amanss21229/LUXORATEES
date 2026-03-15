import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, cartTotal } = useCart();
  const { user } = useAuth();
  const [, navigate] = useLocation();

  if (!user) {
    return (
      <div className="min-h-screen bg-black pt-20 flex items-center justify-center text-center px-4">
        <div>
          <ShoppingBag className="w-12 h-12 text-white/20 mx-auto mb-4" />
          <p className="text-white/40 text-lg mb-4">Sign in to view your cart</p>
          <button
            onClick={() => navigate("/login")}
            className="bg-amber-500 text-black font-medium px-6 py-2.5 rounded-full hover:bg-amber-400 transition-colors"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-black pt-20 flex items-center justify-center text-center px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <ShoppingBag className="w-16 h-16 text-white/10 mx-auto mb-6" />
          <p className="text-white/40 text-xl mb-2">Your cart is empty</p>
          <p className="text-white/20 text-sm mb-8">Add something luxurious to get started</p>
          <button
            onClick={() => navigate("/products")}
            className="bg-amber-500 text-black font-medium px-8 py-3 rounded-full hover:bg-amber-400 transition-colors"
          >
            Browse Collection
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white pt-20">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <p className="text-amber-400/60 text-xs tracking-widest uppercase mb-1">Your</p>
          <h1 className="text-white text-3xl font-light">Shopping Cart</h1>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-3">
            <AnimatePresence>
              {cart.map((item) => (
                <motion.div
                  key={item.productId}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20, height: 0 }}
                  className="flex gap-4 bg-zinc-900 border border-white/5 rounded-2xl p-4"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-20 h-20 object-cover rounded-xl bg-zinc-800 cursor-pointer"
                    onClick={() => navigate(`/product/${item.productId}`)}
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white text-sm font-medium line-clamp-2 mb-1">{item.name}</h3>
                    <p className="text-amber-400 font-semibold">₹{item.price.toLocaleString()}</p>
                    <div className="flex items-center gap-3 mt-3">
                      <div className="flex items-center gap-2 bg-zinc-800 rounded-lg p-1">
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          className="w-6 h-6 flex items-center justify-center text-white/60 hover:text-white transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-white text-sm w-6 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          className="w-6 h-6 flex items-center justify-center text-white/60 hover:text-white transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.productId)}
                        className="text-red-400/60 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-semibold">₹{(item.price * item.quantity).toLocaleString()}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Summary */}
          <div>
            <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6 sticky top-24">
              <h2 className="text-white font-medium mb-6">Order Summary</h2>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-white/50">Subtotal</span>
                  <span className="text-white">₹{cartTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/50">Shipping</span>
                  <span className="text-green-400">Free</span>
                </div>
                <div className="h-px bg-white/10" />
                <div className="flex justify-between">
                  <span className="text-white font-medium">Total</span>
                  <span className="text-amber-400 font-bold text-lg">₹{cartTotal.toLocaleString()}</span>
                </div>
              </div>
              <button
                onClick={() => navigate("/checkout/cart")}
                className="w-full bg-amber-500 hover:bg-amber-400 text-black font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all hover:shadow-lg hover:shadow-amber-500/20"
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </button>
              <p className="text-white/20 text-xs text-center mt-3">Secure · Advance payment via Razorpay</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
