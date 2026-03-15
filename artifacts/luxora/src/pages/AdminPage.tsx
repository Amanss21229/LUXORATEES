import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Edit, Trash2, Package, Users, ShoppingBag, X, Upload } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLocation } from "wouter";
import { ADMIN_UID, storage } from "@/lib/firebase";
import { getProducts, addProduct, updateProduct, deleteProduct, getOrders, getAllUsers } from "@/lib/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import type { Product, Order, UserProfile } from "@/lib/types";

type Tab = "products" | "orders" | "users";

const emptyProduct = {
  name: "", description: "", category: "Watches", images: [] as string[], videos: [] as string[],
  price: 0, originalPrice: undefined as number | undefined, stock: 0, rating: 4.5, reviewCount: 0,
  razorpayLink: "", tags: [] as string[], trending: false, isNew: true,
};

export default function AdminPage() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [tab, setTab] = useState<Tab>("products");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState({ ...emptyProduct });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const isAdmin = user?.uid === ADMIN_UID;

  useEffect(() => {
    if (!isAdmin) return;
    Promise.all([getProducts(), getOrders(), getAllUsers()]).then(([p, o, u]) => {
      setProducts(p); setOrders(o); setUsers(u); setLoading(false);
    });
  }, [isAdmin]);

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-black pt-20 flex items-center justify-center text-center">
        <div>
          <p className="text-white/40 text-xl mb-2">Access Denied</p>
          <p className="text-white/20 text-sm mb-6">Admin access required</p>
          <button onClick={() => navigate("/")} className="bg-amber-500 text-black font-medium px-6 py-2.5 rounded-full">Go Home</button>
        </div>
      </div>
    );
  }

  const openCreate = () => { setEditing(null); setForm({ ...emptyProduct }); setModalOpen(true); };
  const openEdit = (p: Product) => { setEditing(p); setForm({ ...p }); setModalOpen(true); };

  const handleSave = async () => {
    if (!form.name || !form.price) return;
    setSaving(true);
    try {
      if (editing) {
        await updateProduct(editing.productId, form);
        setProducts((prev) => prev.map((p) => p.productId === editing.productId ? { ...p, ...form } : p));
      } else {
        const id = await addProduct(form);
        setProducts((prev) => [{ ...form, productId: id, createdAt: new Date(), updatedAt: new Date() }, ...prev]);
      }
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (productId: string) => {
    if (!confirm("Delete this product?")) return;
    await deleteProduct(productId);
    setProducts((prev) => prev.filter((p) => p.productId !== productId));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const storageRef = ref(storage, `products/${Date.now()}-${file.name}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      setForm((f) => ({ ...f, images: [...f.images, url] }));
    } finally {
      setUploading(false);
    }
  };

  const stats = [
    { label: "Products", value: products.length, icon: Package, color: "text-amber-400" },
    { label: "Orders", value: orders.length, icon: ShoppingBag, color: "text-green-400" },
    { label: "Customers", value: users.length, icon: Users, color: "text-blue-400" },
    { label: "Revenue", value: `₹${orders.filter(o => o.paymentStatus === "paid").reduce((s, o) => s + o.totalAmount, 0).toLocaleString()}`, icon: ShoppingBag, color: "text-purple-400" },
  ];

  return (
    <div className="min-h-screen bg-black text-white pt-20">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <p className="text-amber-400/60 text-xs tracking-widest uppercase mb-1">Luxora</p>
          <h1 className="text-white text-3xl font-light">Admin Panel</h1>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {stats.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="bg-zinc-900 border border-white/5 rounded-2xl p-5">
              <Icon className={`w-5 h-5 ${color} mb-3`} />
              <p className="text-white text-2xl font-semibold">{value}</p>
              <p className="text-white/40 text-xs mt-1">{label}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-zinc-900 border border-white/5 rounded-xl p-1 w-fit">
          {(["products", "orders", "users"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
                tab === t ? "bg-amber-500 text-black" : "text-white/50 hover:text-white"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Products Tab */}
        {tab === "products" && (
          <div>
            <div className="flex justify-end mb-4">
              <button
                onClick={openCreate}
                className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-medium px-4 py-2 rounded-xl transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Product
              </button>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => <div key={i} className="bg-zinc-900 rounded-2xl h-32 animate-pulse" />)}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {products.map((p) => (
                  <div key={p.productId} className="bg-zinc-900 border border-white/5 rounded-2xl p-4 hover:border-white/10 transition-colors">
                    <div className="flex gap-3">
                      <img
                        src={p.images[0] || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&q=60"}
                        alt={p.name}
                        className="w-16 h-16 rounded-xl object-cover bg-zinc-800"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="text-white text-sm font-medium line-clamp-1">{p.name}</h3>
                        <p className="text-white/40 text-xs">{p.category}</p>
                        <p className="text-amber-400 text-sm font-medium mt-1">₹{p.price.toLocaleString()}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-[10px] px-2 py-0.5 rounded-full ${p.stock > 0 ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}`}>
                            {p.stock > 0 ? `Stock: ${p.stock}` : "Out of Stock"}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() => openEdit(p)}
                        className="flex-1 flex items-center justify-center gap-1 text-white/60 hover:text-white border border-white/10 hover:border-white/20 rounded-lg py-1.5 text-xs transition-colors"
                      >
                        <Edit className="w-3 h-3" /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(p.productId)}
                        className="flex items-center justify-center gap-1 text-red-400/60 hover:text-red-400 border border-red-500/10 hover:border-red-500/30 rounded-lg px-3 py-1.5 text-xs transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Orders Tab */}
        {tab === "orders" && (
          <div className="space-y-3">
            {orders.map((order) => (
              <div key={order.orderId} className="bg-zinc-900 border border-white/5 rounded-2xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                  <div>
                    <p className="text-white text-sm font-medium">{order.userName}</p>
                    <p className="text-white/40 text-xs">{order.userEmail}</p>
                    <p className="text-white/30 text-xs mt-1 font-mono">#{order.orderId.slice(0, 8)}</p>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs px-3 py-1 rounded-full ${order.paymentStatus === "paid" ? "bg-green-500/20 text-green-400" : "bg-amber-500/20 text-amber-400"}`}>
                      {order.paymentStatus.toUpperCase()}
                    </span>
                    <p className="text-amber-400 font-bold mt-2">₹{order.totalAmount.toLocaleString()}</p>
                  </div>
                </div>
                <div className="text-white/40 text-xs">
                  <p>📦 {order.shippingInfo.name} · {order.shippingInfo.mobile}</p>
                  <p>📍 {order.shippingInfo.address}, {order.shippingInfo.city}, {order.shippingInfo.state} - {order.shippingInfo.pinCode}</p>
                  <p className="mt-1">{order.products.map((p) => `${p.name} ×${p.quantity}`).join(", ")}</p>
                </div>
              </div>
            ))}
            {orders.length === 0 && <p className="text-white/30 text-center py-16">No orders yet</p>}
          </div>
        )}

        {/* Users Tab */}
        {tab === "users" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {users.map((u) => (
              <div key={u.uid} className="bg-zinc-900 border border-white/5 rounded-2xl p-4">
                <div className="flex items-center gap-3">
                  <img src={u.photoURL || `https://ui-avatars.com/api/?name=${u.name}&background=1a1a1a&color=f59e0b`} alt={u.name} className="w-10 h-10 rounded-full" />
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">{u.name}</p>
                    <p className="text-white/40 text-xs truncate">{u.email}</p>
                  </div>
                </div>
                <div className="flex gap-3 mt-3 text-xs text-white/30">
                  <span>Cart: {u.cart?.length || 0}</span>
                  <span>Favs: {u.favorites?.length || 0}</span>
                  <span>Searches: {u.searchHistory?.length || 0}</span>
                </div>
              </div>
            ))}
            {users.length === 0 && <p className="text-white/30 col-span-3 text-center py-16">No users yet</p>}
          </div>
        )}
      </div>

      {/* Product Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={(e) => { if (e.target === e.currentTarget) setModalOpen(false); }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between p-6 border-b border-white/10">
                <h2 className="text-white font-medium">{editing ? "Edit Product" : "Add Product"}</h2>
                <button onClick={() => setModalOpen(false)} className="text-white/40 hover:text-white transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                {[
                  { key: "name", label: "Product Name *", type: "text" },
                  { key: "description", label: "Description", type: "textarea" },
                  { key: "price", label: "Price (₹) *", type: "number" },
                  { key: "originalPrice", label: "Original Price (₹, optional)", type: "number" },
                  { key: "stock", label: "Stock", type: "number" },
                  { key: "razorpayLink", label: "Razorpay Link", type: "text" },
                ].map(({ key, label, type }) => (
                  <div key={key}>
                    <label className="text-white/40 text-xs mb-1 block">{label}</label>
                    {type === "textarea" ? (
                      <textarea
                        value={String(form[key as keyof typeof form] || "")}
                        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                        rows={3}
                        className="w-full bg-zinc-800 border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-amber-500/50 resize-none"
                      />
                    ) : (
                      <input
                        type={type}
                        value={String(form[key as keyof typeof form] || "")}
                        onChange={(e) => setForm({ ...form, [key]: type === "number" ? Number(e.target.value) : e.target.value })}
                        className="w-full bg-zinc-800 border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-amber-500/50"
                      />
                    )}
                  </div>
                ))}

                {/* Category */}
                <div>
                  <label className="text-white/40 text-xs mb-1 block">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full bg-zinc-800 border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none"
                  >
                    {["Watches", "Jewelry", "Bags", "Accessories", "Clothing"].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                {/* Toggles */}
                <div className="flex gap-6">
                  {[
                    { key: "trending", label: "Trending" },
                    { key: "isNew", label: "New Arrival" },
                  ].map(({ key, label }) => (
                    <label key={key} className="flex items-center gap-2 cursor-pointer">
                      <div
                        onClick={() => setForm({ ...form, [key]: !form[key as keyof typeof form] })}
                        className={`w-10 h-5 rounded-full transition-colors relative ${form[key as keyof typeof form] ? "bg-amber-500" : "bg-zinc-700"}`}
                      >
                        <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${form[key as keyof typeof form] ? "translate-x-5" : "translate-x-0.5"}`} />
                      </div>
                      <span className="text-white/60 text-sm">{label}</span>
                    </label>
                  ))}
                </div>

                {/* Image upload */}
                <div>
                  <label className="text-white/40 text-xs mb-2 block">Product Images</label>
                  <input ref={fileRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  <button
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className="flex items-center gap-2 border border-dashed border-white/20 hover:border-amber-500/40 rounded-xl px-4 py-3 text-white/40 text-sm transition-colors w-full justify-center"
                  >
                    <Upload className="w-4 h-4" />
                    {uploading ? "Uploading..." : "Upload Image"}
                  </button>
                  {form.images.length > 0 && (
                    <div className="flex gap-2 mt-2 flex-wrap">
                      {form.images.map((img, i) => (
                        <div key={i} className="relative">
                          <img src={img} alt="" className="w-14 h-14 rounded-lg object-cover" />
                          <button
                            onClick={() => setForm((f) => ({ ...f, images: f.images.filter((_, idx) => idx !== i) }))}
                            className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center"
                          >
                            <X className="w-2.5 h-2.5 text-white" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Also allow image URLs */}
                <div>
                  <label className="text-white/40 text-xs mb-1 block">Or paste image URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      id="imgUrl"
                      placeholder="https://..."
                      className="flex-1 bg-zinc-800 border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none"
                    />
                    <button
                      onClick={() => {
                        const input = document.getElementById("imgUrl") as HTMLInputElement;
                        if (input?.value) {
                          setForm((f) => ({ ...f, images: [...f.images, input.value] }));
                          input.value = "";
                        }
                      }}
                      className="bg-zinc-700 hover:bg-zinc-600 text-white text-sm px-4 rounded-xl transition-colors"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-white/10 flex gap-3">
                <button onClick={() => setModalOpen(false)} className="flex-1 border border-white/10 text-white/60 py-2.5 rounded-xl hover:border-white/20 transition-colors">
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 bg-amber-500 hover:bg-amber-400 text-black font-medium py-2.5 rounded-xl transition-colors disabled:opacity-50"
                >
                  {saving ? "Saving..." : editing ? "Update" : "Add Product"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
