import { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, Heart, Search, Menu, X, User, LogOut, Shield } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { ADMIN_UID } from "@/lib/firebase";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [, navigate] = useLocation();

  const isAdmin = user?.uid === ADMIN_UID;

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-black/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/">
            <img src="/luxora-logo.png" alt="Luxora" className="h-8 object-contain cursor-pointer" />
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-white/70 hover:text-amber-400 text-sm tracking-wide transition-colors">
              Home
            </Link>
            <Link href="/products" className="text-white/70 hover:text-amber-400 text-sm tracking-wide transition-colors">
              Shop
            </Link>
            <Link href="/favorites" className="text-white/70 hover:text-amber-400 text-sm tracking-wide transition-colors">
              Favorites
            </Link>
            {isAdmin && (
              <Link href="/admin" className="text-amber-400 hover:text-amber-300 text-sm tracking-wide transition-colors flex items-center gap-1">
                <Shield className="w-3.5 h-3.5" /> Admin
              </Link>
            )}
          </div>

          {/* Icons */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/products?search=true")}
              className="text-white/70 hover:text-amber-400 transition-colors"
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              onClick={() => navigate("/favorites")}
              className="text-white/70 hover:text-amber-400 transition-colors hidden sm:block"
            >
              <Heart className="w-5 h-5" />
            </button>

            <button
              onClick={() => navigate("/cart")}
              className="text-white/70 hover:text-amber-400 transition-colors relative"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-amber-500 text-black text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </button>

            {/* Profile */}
            {user && (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center"
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || ""}
                      className="w-8 h-8 rounded-full border border-amber-500/50"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center">
                      <User className="w-4 h-4 text-amber-400" />
                    </div>
                  )}
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-10 w-48 bg-zinc-900 border border-white/10 rounded-xl shadow-xl overflow-hidden"
                    >
                      <div className="p-3 border-b border-white/10">
                        <p className="text-white text-sm font-medium truncate">{user.displayName}</p>
                        <p className="text-white/40 text-xs truncate">{user.email}</p>
                      </div>
                      <div className="p-1">
                        <Link href="/orders">
                          <button
                            onClick={() => setProfileOpen(false)}
                            className="w-full text-left px-3 py-2 text-white/70 hover:text-white hover:bg-white/5 rounded-lg text-sm transition-colors"
                          >
                            My Orders
                          </button>
                        </Link>
                        {isAdmin && (
                          <Link href="/admin">
                            <button
                              onClick={() => setProfileOpen(false)}
                              className="w-full text-left px-3 py-2 text-amber-400 hover:text-amber-300 hover:bg-amber-500/10 rounded-lg text-sm transition-colors flex items-center gap-2"
                            >
                              <Shield className="w-3.5 h-3.5" /> Admin Panel
                            </button>
                          </Link>
                        )}
                        <button
                          onClick={() => { logout(); setProfileOpen(false); }}
                          className="w-full text-left px-3 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg text-sm transition-colors flex items-center gap-2"
                        >
                          <LogOut className="w-3.5 h-3.5" /> Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Mobile menu */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden text-white/70 hover:text-amber-400 transition-colors"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden border-t border-white/10 bg-black overflow-hidden"
          >
            <div className="px-4 py-4 space-y-3">
              {[
                { href: "/", label: "Home" },
                { href: "/products", label: "Shop" },
                { href: "/favorites", label: "Favorites" },
                { href: "/cart", label: `Cart (${cartCount})` },
                { href: "/orders", label: "My Orders" },
              ].map(({ href, label }) => (
                <Link key={href} href={href}>
                  <button
                    onClick={() => setMenuOpen(false)}
                    className="block w-full text-left text-white/70 hover:text-amber-400 py-2 text-sm tracking-wide transition-colors"
                  >
                    {label}
                  </button>
                </Link>
              ))}
              {isAdmin && (
                <Link href="/admin">
                  <button
                    onClick={() => setMenuOpen(false)}
                    className="block w-full text-left text-amber-400 py-2 text-sm tracking-wide"
                  >
                    Admin Panel
                  </button>
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
