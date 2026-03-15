import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Package } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { useLanguage } from "@/context/LanguageContext";
import { getUserOrders } from "@/lib/firestore";
import type { Order } from "@/lib/types";

export default function OrdersPage() {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const { tr } = useLanguage();
  const [, navigate] = useLocation();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    getUserOrders(user.uid)
      .then((o) => { setOrders(o); setLoading(false); })
      .catch(() => setLoading(false));
  }, [user]);

  const cardBg = isDark ? "bg-card border-border" : "bg-card border-border shadow-sm";
  const mutedText = "text-muted-foreground";
  const accent = isDark ? "text-amber-400" : "text-primary";

  if (!user) {
    return (
      <div className="min-h-screen bg-background pt-24 flex items-center justify-center text-center px-4">
        <div>
          <Package className="w-14 h-14 text-muted-foreground opacity-25 mx-auto mb-4" />
          <p className={`${mutedText} text-lg mb-4`}>Sign in to view your orders</p>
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

  return (
    <div className="min-h-screen bg-background text-foreground pt-20">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-8">
          <p className={`text-xs tracking-widest uppercase mb-1 ${isDark ? "text-amber-400/60" : "text-primary/60"}`}>Your</p>
          <h1 className="text-3xl font-bold text-foreground">{tr.myOrders}</h1>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className={`border rounded-2xl p-6 animate-pulse h-32 ${cardBg}`} />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-24">
            <Package className="w-16 h-16 text-muted-foreground opacity-20 mx-auto mb-6" />
            <p className="text-foreground text-xl font-semibold mb-2">{tr.noOrdersYet}</p>
            <p className={`${mutedText} text-sm mb-8`}>Your luxury purchases will appear here</p>
            <button
              onClick={() => navigate("/products")}
              className={`font-semibold px-8 py-3 rounded-full transition-colors ${
                isDark ? "bg-amber-500 hover:bg-amber-400 text-black" : "bg-primary hover:bg-primary/90 text-white"
              }`}
            >
              {tr.startShopping}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order, i) => (
              <motion.div
                key={order.orderId}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.07, 0.4) }}
                className={`border rounded-2xl p-5 ${cardBg}`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className={`${mutedText} text-xs mb-1`}>Order ID</p>
                    <p className="text-foreground text-sm font-mono font-medium">{order.orderId.slice(0, 14)}…</p>
                  </div>
                  <span className={`text-xs px-3 py-1 rounded-full font-bold tracking-wide ${
                    order.paymentStatus === "paid"
                      ? "bg-green-500/15 text-green-600 dark:text-green-400"
                      : order.paymentStatus === "pending"
                      ? isDark ? "bg-amber-500/15 text-amber-400" : "bg-amber-100 text-amber-700"
                      : "bg-red-500/15 text-red-500"
                  }`}>
                    {order.paymentStatus.toUpperCase()}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  {order.products.map((item) => (
                    <div key={item.productId} className="flex items-center gap-3">
                      <img
                        src={item.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=60&q=60"}
                        alt={item.name}
                        className={`w-10 h-10 rounded-lg object-cover ${isDark ? "bg-secondary" : "bg-secondary"}`}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-foreground text-sm font-medium line-clamp-1">{item.name}</p>
                        <p className={`${mutedText} text-xs`}>Qty: {item.quantity} × ₹{item.price.toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className={`flex items-center justify-between border-t pt-4 ${isDark ? "border-border" : "border-border"}`}>
                  <div className={`${mutedText} text-xs`}>
                    <p className="font-medium">{order.shippingInfo.name}</p>
                    <p>{order.shippingInfo.city}, {order.shippingInfo.pinCode}</p>
                  </div>
                  <p className={`font-bold text-lg ${accent}`}>₹{order.totalAmount.toLocaleString()}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
