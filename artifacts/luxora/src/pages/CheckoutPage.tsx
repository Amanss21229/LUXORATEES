import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { motion } from "framer-motion";
import { getProduct } from "@/lib/firestore";
import { createOrder } from "@/lib/firestore";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import type { Product, ShippingInfo, CartItem } from "@/lib/types";
import { CheckCircle, CreditCard } from "lucide-react";

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function CheckoutPage() {
  const { id } = useParams<{ id: string }>();
  const isCartCheckout = id === "cart";
  const { user } = useAuth();
  const { cart, cartTotal, clearCart } = useCart();
  const [, navigate] = useLocation();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(!isCartCheckout);
  const [processing, setProcessing] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderId, setOrderId] = useState("");

  const [form, setForm] = useState<ShippingInfo>({
    name: user?.displayName || "",
    mobile: "",
    address: "",
    city: "",
    state: "",
    pinCode: "",
  });

  useEffect(() => {
    if (!isCartCheckout) {
      getProduct(id).then((p) => { setProduct(p); setLoading(false); });
    }
  }, [id]);

  useEffect(() => {
    // Load Razorpay script
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
    return () => { document.body.removeChild(script); };
  }, []);

  const items: CartItem[] = isCartCheckout
    ? cart
    : product
    ? [{ productId: product.productId, name: product.name, price: product.price, image: product.images[0] || "", quantity: 1 }]
    : [];

  const total = isCartCheckout ? cartTotal : product?.price || 0;

  const handlePayment = async () => {
    if (!user || !form.name || !form.mobile || !form.address || !form.pinCode) {
      alert("Please fill in all required fields");
      return;
    }
    if (!window.Razorpay) {
      alert("Payment gateway is loading. Please try again.");
      return;
    }

    setProcessing(true);

    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: total * 100, // paisa
      currency: "INR",
      name: "Luxora by Sansa Feel",
      description: items.map((i) => i.name).join(", ").substring(0, 255),
      image: "/luxora-logo.png",
      handler: async (response: { razorpay_payment_id: string }) => {
        try {
          const oid = await createOrder(
            user.uid,
            user.displayName || "",
            user.email || "",
            items,
            total,
            form,
            response.razorpay_payment_id
          );
          if (isCartCheckout) await clearCart();
          setOrderId(oid);
          setOrderSuccess(true);
        } catch {
          alert("Order creation failed. Please contact support.");
        }
        setProcessing(false);
      },
      prefill: {
        name: form.name,
        email: user.email || "",
        contact: form.mobile,
      },
      theme: { color: "#F59E0B" },
      modal: {
        ondismiss: () => setProcessing(false),
      },
    };

    const rp = new window.Razorpay(options);
    rp.open();
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-black pt-20 flex items-center justify-center">
        <div className="text-center">
          <p className="text-white/40 mb-4">Sign in to checkout</p>
          <button onClick={() => navigate("/login")} className="bg-amber-500 text-black font-medium px-6 py-2.5 rounded-full">Sign In</button>
        </div>
      </div>
    );
  }

  if (loading) {
    return <div className="min-h-screen bg-black pt-20 flex items-center justify-center"><div className="w-8 h-8 border-2 border-amber-500/30 border-t-amber-500 rounded-full animate-spin" /></div>;
  }

  if (orderSuccess) {
    return (
      <div className="min-h-screen bg-black pt-20 flex items-center justify-center text-center px-4">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="max-w-sm">
          <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-400" />
          </div>
          <h2 className="text-white text-2xl font-light mb-2">Order Placed!</h2>
          <p className="text-white/50 text-sm mb-2">Your luxury order is confirmed.</p>
          <p className="text-white/30 text-xs mb-8">Order ID: {orderId}</p>
          <div className="space-y-3">
            <button onClick={() => navigate("/orders")} className="w-full bg-amber-500 text-black font-medium py-3 rounded-xl hover:bg-amber-400 transition-colors">
              View My Orders
            </button>
            <button onClick={() => navigate("/")} className="w-full border border-white/10 text-white/60 py-3 rounded-xl hover:border-white/20 transition-colors">
              Continue Shopping
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white pt-20">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <p className="text-amber-400/60 text-xs tracking-widest uppercase mb-1">Secure</p>
          <h1 className="text-white text-3xl font-light">Checkout</h1>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Shipping Form */}
          <div>
            <h2 className="text-white font-medium mb-4 flex items-center gap-2">
              <span className="w-6 h-6 bg-amber-500 text-black text-xs rounded-full flex items-center justify-center font-bold">1</span>
              Shipping Details
            </h2>
            <div className="space-y-3">
              {[
                { key: "name", label: "Full Name *", type: "text" },
                { key: "mobile", label: "Mobile Number *", type: "tel" },
                { key: "address", label: "Address *", type: "text" },
                { key: "city", label: "City *", type: "text" },
                { key: "state", label: "State *", type: "text" },
                { key: "pinCode", label: "Pin Code *", type: "text" },
              ].map(({ key, label, type }) => (
                <div key={key}>
                  <label className="text-white/40 text-xs mb-1 block">{label}</label>
                  <input
                    type={type}
                    value={form[key as keyof ShippingInfo]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-amber-500/50 transition-colors"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div>
            <h2 className="text-white font-medium mb-4 flex items-center gap-2">
              <span className="w-6 h-6 bg-amber-500 text-black text-xs rounded-full flex items-center justify-center font-bold">2</span>
              Order Summary
            </h2>

            <div className="bg-zinc-900 border border-white/10 rounded-2xl overflow-hidden mb-4">
              {items.map((item) => (
                <div key={item.productId} className="flex items-center gap-3 p-4 border-b border-white/5 last:border-0">
                  <img src={item.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&q=80"} alt={item.name} className="w-12 h-12 rounded-lg object-cover bg-zinc-800" />
                  <div className="flex-1">
                    <p className="text-white text-sm line-clamp-1">{item.name}</p>
                    <p className="text-white/40 text-xs">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-amber-400 text-sm font-medium">₹{(item.price * item.quantity).toLocaleString()}</p>
                </div>
              ))}
              <div className="p-4 bg-zinc-800/50 flex justify-between">
                <span className="text-white font-medium">Total</span>
                <span className="text-amber-400 font-bold text-lg">₹{total.toLocaleString()}</span>
              </div>
            </div>

            {/* Payment note */}
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 mb-4 text-sm text-amber-400/80">
              <p className="font-medium mb-1">Advance Payment Only</p>
              <p className="text-xs text-amber-400/60">COD is not available. Your order is confirmed after successful payment via Razorpay.</p>
            </div>

            <button
              onClick={handlePayment}
              disabled={processing}
              className="w-full bg-amber-500 hover:bg-amber-400 text-black font-semibold py-4 rounded-xl flex items-center justify-center gap-2 transition-all hover:shadow-lg hover:shadow-amber-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {processing ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                  Processing...
                </span>
              ) : (
                <>
                  <CreditCard className="w-4 h-4" />
                  Pay ₹{total.toLocaleString()} via Razorpay
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
