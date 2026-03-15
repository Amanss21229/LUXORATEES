import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Package } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { getUserOrders } from "@/lib/firestore";
import type { Order } from "@/lib/types";

export default function OrdersPage() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    getUserOrders(user.uid).then((o) => { setOrders(o); setLoading(false); });
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen bg-black pt-20 flex items-center justify-center text-center">
        <div>
          <Package className="w-12 h-12 text-white/20 mx-auto mb-4" />
          <p className="text-white/40 mb-4">Sign in to view your orders</p>
          <button onClick={() => navigate("/login")} className="bg-amber-500 text-black font-medium px-6 py-2.5 rounded-full">Sign In</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white pt-20">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-8">
          <p className="text-amber-400/60 text-xs tracking-widest uppercase mb-1">Your</p>
          <h1 className="text-white text-3xl font-light">Orders</h1>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-zinc-900 rounded-2xl p-6 animate-pulse h-32" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-24">
            <Package className="w-16 h-16 text-white/10 mx-auto mb-6" />
            <p className="text-white/40 text-xl mb-2">No orders yet</p>
            <p className="text-white/20 text-sm mb-8">Your luxury purchases will appear here</p>
            <button onClick={() => navigate("/products")} className="bg-amber-500 text-black font-medium px-8 py-3 rounded-full hover:bg-amber-400 transition-colors">
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order, i) => (
              <motion.div key={order.orderId} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                className="bg-zinc-900 border border-white/5 rounded-2xl p-5">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-white/30 text-xs mb-1">Order ID</p>
                    <p className="text-white text-sm font-mono">{order.orderId.slice(0, 12)}...</p>
                  </div>
                  <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                    order.paymentStatus === "paid" ? "bg-green-500/20 text-green-400" :
                    order.paymentStatus === "pending" ? "bg-amber-500/20 text-amber-400" :
                    "bg-red-500/20 text-red-400"
                  }`}>
                    {order.paymentStatus.toUpperCase()}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  {order.products.map((item) => (
                    <div key={item.productId} className="flex items-center gap-3">
                      <img src={item.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=60&q=60"} alt={item.name} className="w-10 h-10 rounded-lg object-cover bg-zinc-800" />
                      <div className="flex-1">
                        <p className="text-white text-sm line-clamp-1">{item.name}</p>
                        <p className="text-white/40 text-xs">Qty: {item.quantity} × ₹{item.price.toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between border-t border-white/5 pt-4">
                  <div className="text-white/40 text-xs">
                    <p>{order.shippingInfo.name}</p>
                    <p>{order.shippingInfo.city}, {order.shippingInfo.pinCode}</p>
                  </div>
                  <p className="text-amber-400 font-bold">₹{order.totalAmount.toLocaleString()}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
