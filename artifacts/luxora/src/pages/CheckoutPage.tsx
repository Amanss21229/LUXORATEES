import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { motion } from "framer-motion";
import { getProduct, createOrder } from "@/lib/firestore";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useTheme } from "@/context/ThemeContext";
import { useLanguage } from "@/context/LanguageContext";
import type { Product, ShippingInfo, CartItem } from "@/lib/types";
import { CheckCircle, CreditCard, Lock } from "lucide-react";

declare global {
  interface Window { Razorpay: any; }
}

export default function CheckoutPage() {
  const { id } = useParams<{ id: string }>();
  const isCartCheckout = id === "cart";
  const { user } = useAuth();
  const { cart, cartTotal, clearCart } = useCart();
  const { isDark } = useTheme();
  const { tr } = useLanguage();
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
      getProduct(id).then((p) => { setProduct(p); setLoading(false); }).catch(() => setLoading(false));
    }
  }, [id]);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
    return () => { try { document.body.removeChild(script); } catch {} };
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
      amount: total * 100,
      currency: "INR",
      name: "Luxora by Sansa Feel",
      description: items.map((i) => i.name).join(", ").substring(0, 255),
      image: "/luxora-logo.png",
      handler: async (response: { razorpay_payment_id: string }) => {
        try {
          const oid = await createOrder(user.uid, user.displayName || "", user.email || "", items, total, form, response.razorpay_payment_id);
          if (isCartCheckout) await clearCart();
          setOrderId(oid);
          setOrderSuccess(true);
        } catch {
          alert("Order creation failed. Please contact support.");
        }
        setProcessing(false);
      },
      prefill: { name: form.name, email: user.email || "", contact: form.mobile },
      theme: { color: isDark ? "#F59E0B" : "#C8155F" },
      modal: { ondismiss: () => setProcessing(false) },
    };

    const rp = new window.Razorpay(options);
    rp.open();
  };

  const cardBg = isDark ? "bg-card border-border" : "bg-card border-border shadow-sm";
  const inputClass = isDark
    ? "bg-secondary border-border text-foreground placeholder-muted-foreground focus:border-amber-500/60"
    : "bg-secondary border-border text-foreground placeholder-muted-foreground focus:border-primary/60";
  const labelClass = "text-muted-foreground text-xs mb-1 block font-medium";
  const accentBg = isDark ? "bg-amber-500 hover:bg-amber-400 text-black" : "bg-primary hover:bg-primary/90 text-white";
  const stepBadge = isDark ? "bg-amber-500 text-black" : "bg-primary text-white";

  if (!user) {
    return (
      <div className="min-h-screen bg-background pt-24 flex items-center justify-center text-center px-4">
        <div>
          <p className="text-muted-foreground text-lg mb-4">Sign in to checkout</p>
          <button onClick={() => navigate("/login")} className={`font-semibold px-6 py-2.5 rounded-full ${accentBg}`}>
            {tr.signIn}
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background pt-24 flex items-center justify-center">
        <div className={`w-8 h-8 border-2 rounded-full animate-spin ${isDark ? "border-amber-500/30 border-t-amber-500" : "border-primary/30 border-t-primary"}`} />
      </div>
    );
  }

  if (orderSuccess) {
    return (
      <div className="min-h-screen bg-background pt-20 flex items-center justify-center text-center px-4">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="max-w-sm w-full">
          <div className="w-20 h-20 bg-green-500/15 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-500" />
          </div>
          <h2 className="text-foreground text-2xl font-bold mb-2">{tr.orderPlaced}</h2>
          <p className="text-muted-foreground text-sm mb-2">Your luxury order is confirmed.</p>
          <p className="text-muted-foreground text-xs mb-8 font-mono">ID: {orderId.slice(0, 16)}…</p>
          <div className="space-y-3">
            <button
              onClick={() => navigate("/orders")}
              className={`w-full font-bold py-3.5 rounded-xl transition-all ${accentBg}`}
            >
              {tr.viewMyOrders}
            </button>
            <button
              onClick={() => navigate("/")}
              className={`w-full border font-medium py-3.5 rounded-xl transition-all ${cardBg} text-foreground hover:bg-secondary`}
            >
              {tr.continueShopping}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground pt-20">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <p className={`text-xs tracking-widest uppercase mb-1 ${isDark ? "text-amber-400/60" : "text-primary/60"}`}>
            {tr.securePayment}
          </p>
          <h1 className="text-3xl font-bold text-foreground">Checkout</h1>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Shipping Form */}
          <div>
            <h2 className="text-foreground font-bold mb-4 flex items-center gap-2">
              <span className={`w-7 h-7 text-xs rounded-full flex items-center justify-center font-bold ${stepBadge}`}>1</span>
              {tr.shippingDetails}
            </h2>
            <div className="space-y-3">
              {[
                { key: "name", label: `${tr.fullName} *`, type: "text" },
                { key: "mobile", label: `${tr.mobileNumber} *`, type: "tel" },
                { key: "address", label: `${tr.address} *`, type: "text" },
                { key: "city", label: `${tr.city} *`, type: "text" },
                { key: "state", label: `${tr.state} *`, type: "text" },
                { key: "pinCode", label: `${tr.pinCode} *`, type: "text" },
              ].map(({ key, label, type }) => (
                <div key={key}>
                  <label className={labelClass}>{label}</label>
                  <input
                    type={type}
                    value={form[key as keyof ShippingInfo]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors ${inputClass}`}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div>
            <h2 className="text-foreground font-bold mb-4 flex items-center gap-2">
              <span className={`w-7 h-7 text-xs rounded-full flex items-center justify-center font-bold ${stepBadge}`}>2</span>
              {tr.orderSummary}
            </h2>

            <div className={`border rounded-2xl overflow-hidden mb-4 ${cardBg}`}>
              {items.map((item) => (
                <div key={item.productId} className={`flex items-center gap-3 p-4 border-b last:border-0 border-border`}>
                  <img src={item.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&q=80"} alt={item.name} className="w-12 h-12 rounded-lg object-cover bg-secondary" />
                  <div className="flex-1 min-w-0">
                    <p className="text-foreground text-sm font-medium line-clamp-1">{item.name}</p>
                    <p className="text-muted-foreground text-xs">Qty: {item.quantity}</p>
                  </div>
                  <p className={`text-sm font-bold ${isDark ? "text-amber-400" : "text-primary"}`}>
                    ₹{(item.price * item.quantity).toLocaleString()}
                  </p>
                </div>
              ))}
              <div className={`p-4 flex justify-between items-center border-t border-border ${isDark ? "bg-secondary/50" : "bg-secondary/50"}`}>
                <span className="text-foreground font-bold">{tr.total}</span>
                <span className={`font-bold text-xl ${isDark ? "text-amber-400" : "text-primary"}`}>
                  ₹{total.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Payment note */}
            <div className={`border rounded-xl p-4 mb-4 text-sm ${
              isDark
                ? "bg-amber-500/8 border-amber-500/20 text-amber-400/80"
                : "bg-primary/8 border-primary/20 text-primary/80"
            }`}>
              <p className="font-bold mb-1">Advance Payment Only</p>
              <p className="text-xs opacity-80">{tr.advancePaymentOnly}</p>
            </div>

            <button
              onClick={handlePayment}
              disabled={processing}
              className={`w-full font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all hover:opacity-90 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed ${
                isDark
                  ? "bg-amber-500 hover:bg-amber-400 text-black hover:shadow-amber-500/20"
                  : "bg-primary hover:bg-primary/90 text-white hover:shadow-primary/20"
              }`}
            >
              {processing ? (
                <span className="flex items-center gap-2">
                  <div className={`w-4 h-4 border-2 rounded-full animate-spin ${isDark ? "border-black/20 border-t-black" : "border-white/20 border-t-white"}`} />
                  Processing...
                </span>
              ) : (
                <>
                  <CreditCard className="w-4 h-4" />
                  {tr.payViaRazorpay} · ₹{total.toLocaleString()}
                </>
              )}
            </button>
            <div className="flex items-center justify-center gap-1.5 mt-3 text-xs text-muted-foreground">
              <Lock className="w-3 h-3" /> Secured by Razorpay
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
