import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingBag, Heart, Search, Menu, X, User,
  LogOut, Shield, Sun, Moon, Globe, Check, ChevronDown
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useTheme } from "@/context/ThemeContext";
import { useLanguage } from "@/context/LanguageContext";
import { ADMIN_UID } from "@/lib/firebase";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const { theme, toggleTheme, isDark } = useTheme();
  const { language, setLanguage, tr, languages } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [langSearch, setLangSearch] = useState("");
  const [, navigate] = useLocation();
  const langRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const isAdmin = user?.uid === ADMIN_UID;

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
        setLangSearch("");
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredLangs = languages.filter(
    (l) =>
      l.name.toLowerCase().includes(langSearch.toLowerCase()) ||
      l.nativeName.toLowerCase().includes(langSearch.toLowerCase())
  );

  const navbarBg = isDark
    ? "bg-black/80 backdrop-blur-xl border-white/[0.07]"
    : "bg-white/80 backdrop-blur-xl border-black/[0.08] shadow-sm";

  const textMuted = isDark ? "text-white/60 hover:text-amber-400" : "text-stone-500 hover:text-amber-600";
  const dropdownBg = isDark ? "bg-zinc-950 border-white/10" : "bg-white border-stone-200 shadow-xl";
  const dropdownItemHover = isDark ? "hover:bg-white/5 text-white/70 hover:text-white" : "hover:bg-stone-50 text-stone-600 hover:text-stone-900";

  return (
    <nav className={`fixed top-0 left-0 right-0 z-40 border-b transition-all duration-300 ${navbarBg}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/">
            <img src="/luxora-logo.png" alt="Luxora" className="h-8 object-contain cursor-pointer" />
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/" className={`text-sm tracking-widest uppercase transition-colors ${textMuted}`}>
              {tr.home}
            </Link>
            <Link href="/products" className={`text-sm tracking-widest uppercase transition-colors ${textMuted}`}>
              {tr.shop}
            </Link>
            <Link href="/favorites" className={`text-sm tracking-widest uppercase transition-colors ${textMuted}`}>
              {tr.favorites}
            </Link>
            {isAdmin && (
              <Link href="/admin" className="text-amber-500 hover:text-amber-400 text-sm tracking-widest uppercase transition-colors flex items-center gap-1">
                <Shield className="w-3.5 h-3.5" /> {tr.adminPanel}
              </Link>
            )}
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-1 sm:gap-2">

            {/* Search */}
            <button
              onClick={() => navigate("/products?search=true")}
              className={`p-2 rounded-full transition-colors ${textMuted}`}
              title={tr.search}
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            {/* Favorites (hidden on mobile) */}
            <button
              onClick={() => navigate("/favorites")}
              className={`p-2 rounded-full transition-colors hidden sm:flex ${textMuted}`}
              title={tr.favorites}
            >
              <Heart className="w-[18px] h-[18px]" />
            </button>

            {/* Cart */}
            <button
              onClick={() => navigate("/cart")}
              className={`p-2 rounded-full transition-colors relative ${textMuted}`}
              title={tr.cart}
            >
              <ShoppingBag className="w-[18px] h-[18px]" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-amber-500 text-black text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold leading-none">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </button>

            {/* ── Theme toggle ── */}
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-full transition-all duration-300 ${textMuted}`}
              title={isDark ? tr.lightMode : tr.darkMode}
            >
              <AnimatePresence mode="wait" initial={false}>
                {isDark ? (
                  <motion.span key="sun"
                    initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
                    transition={{ duration: 0.2 }}
                    className="block"
                  >
                    <Sun className="w-[18px] h-[18px]" />
                  </motion.span>
                ) : (
                  <motion.span key="moon"
                    initial={{ rotate: 90, opacity: 0, scale: 0.5 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: -90, opacity: 0, scale: 0.5 }}
                    transition={{ duration: 0.2 }}
                    className="block"
                  >
                    <Moon className="w-[18px] h-[18px]" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            {/* ── Language picker ── */}
            <div className="relative hidden sm:block" ref={langRef}>
              <button
                onClick={() => { setLangOpen(!langOpen); setLangSearch(""); }}
                className={`flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  isDark
                    ? "bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10"
                    : "bg-stone-100 hover:bg-stone-200 text-stone-600 hover:text-stone-900 border border-stone-200"
                }`}
                title={tr.language}
              >
                <Globe className="w-3.5 h-3.5" />
                <span className="max-w-[60px] truncate hidden lg:block">{language.nativeName}</span>
                <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${langOpen ? "rotate-180" : ""}`} />
              </button>

              <AnimatePresence>
                {langOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className={`absolute right-0 top-11 w-72 rounded-2xl border overflow-hidden ${dropdownBg}`}
                    style={{ maxHeight: "420px" }}
                  >
                    {/* Search */}
                    <div className={`p-3 border-b ${isDark ? "border-white/10" : "border-stone-100"}`}>
                      <p className={`text-xs font-semibold tracking-widest uppercase mb-2 ${isDark ? "text-white/40" : "text-stone-400"}`}>
                        {tr.selectLanguage}
                      </p>
                      <input
                        autoFocus
                        type="text"
                        value={langSearch}
                        onChange={(e) => setLangSearch(e.target.value)}
                        placeholder="Search language..."
                        className={`w-full px-3 py-1.5 rounded-lg text-sm outline-none border ${
                          isDark
                            ? "bg-white/5 border-white/10 text-white placeholder-white/30"
                            : "bg-stone-50 border-stone-200 text-stone-900 placeholder-stone-400"
                        }`}
                      />
                    </div>

                    {/* Language list */}
                    <div className="overflow-y-auto" style={{ maxHeight: "320px" }}>
                      {filteredLangs.length === 0 ? (
                        <p className={`text-xs text-center py-6 ${isDark ? "text-white/30" : "text-stone-400"}`}>No languages found</p>
                      ) : (
                        filteredLangs.map((lang) => (
                          <button
                            key={lang.code}
                            onClick={() => { setLanguage(lang); setLangOpen(false); setLangSearch(""); }}
                            className={`w-full flex items-center justify-between px-4 py-2.5 text-left transition-colors text-sm ${dropdownItemHover}`}
                          >
                            <span className="flex items-center gap-3">
                              <span className="text-base">{lang.flag}</span>
                              <span>
                                <span className="font-medium block leading-tight">{lang.nativeName}</span>
                                <span className={`text-xs ${isDark ? "text-white/35" : "text-stone-400"}`}>{lang.name}</span>
                              </span>
                            </span>
                            {language.code === lang.code && (
                              <Check className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                            )}
                          </button>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* ── Profile ── */}
            {user ? (
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center"
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || ""}
                      className="w-8 h-8 rounded-full border-2 border-amber-500/50 object-cover"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center border border-amber-500/30">
                      <User className="w-4 h-4 text-amber-500" />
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
                      className={`absolute right-0 top-11 w-52 rounded-2xl border overflow-hidden ${dropdownBg}`}
                    >
                      <div className={`p-3 border-b ${isDark ? "border-white/10" : "border-stone-100"}`}>
                        <p className={`text-sm font-medium truncate ${isDark ? "text-white" : "text-stone-900"}`}>{user.displayName}</p>
                        <p className={`text-xs truncate ${isDark ? "text-white/40" : "text-stone-400"}`}>{user.email}</p>
                      </div>
                      <div className="p-1.5 space-y-0.5">
                        <Link href="/orders">
                          <button
                            onClick={() => setProfileOpen(false)}
                            className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors ${dropdownItemHover}`}
                          >
                            {tr.myOrders}
                          </button>
                        </Link>
                        {isAdmin && (
                          <Link href="/admin">
                            <button
                              onClick={() => setProfileOpen(false)}
                              className="w-full text-left px-3 py-2 text-amber-500 hover:bg-amber-500/10 rounded-xl text-sm transition-colors flex items-center gap-2"
                            >
                              <Shield className="w-3.5 h-3.5" /> {tr.adminPanel}
                            </button>
                          </Link>
                        )}

                        {/* Theme toggle inside profile dropdown for mobile */}
                        <button
                          onClick={toggleTheme}
                          className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors flex items-center gap-2 ${dropdownItemHover}`}
                        >
                          {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                          {isDark ? tr.lightMode : tr.darkMode}
                        </button>

                        <button
                          onClick={() => { logout(); setProfileOpen(false); }}
                          className="w-full text-left px-3 py-2 text-red-500 hover:bg-red-500/10 rounded-xl text-sm transition-colors flex items-center gap-2"
                        >
                          <LogOut className="w-3.5 h-3.5" /> {tr.signOut}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link href="/login">
                <button className={`hidden sm:flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-wide transition-all duration-200 hover:scale-105 active:scale-95 ${
                  isDark
                    ? "bg-amber-500 hover:bg-amber-400 text-black"
                    : "bg-primary hover:bg-primary/90 text-white"
                }`}>
                  {tr.signIn}
                </button>
              </Link>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className={`md:hidden p-2 rounded-full transition-colors ${textMuted}`}
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* ── Mobile menu ── */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className={`md:hidden border-t overflow-hidden ${
              isDark ? "border-white/10 bg-black/95" : "border-stone-200 bg-white/95"
            }`}
          >
            <div className="px-5 py-4 space-y-1">
              {[
                { href: "/", label: tr.home },
                { href: "/products", label: tr.shop },
                { href: "/favorites", label: tr.favorites },
                { href: "/cart", label: `${tr.cart} (${cartCount})` },
                { href: "/orders", label: tr.myOrders },
              ].map(({ href, label }) => (
                <Link key={href} href={href}>
                  <button
                    onClick={() => setMenuOpen(false)}
                    className={`block w-full text-left py-2.5 text-sm tracking-widest uppercase transition-colors ${textMuted}`}
                  >
                    {label}
                  </button>
                </Link>
              ))}

              {isAdmin && (
                <Link href="/admin">
                  <button
                    onClick={() => setMenuOpen(false)}
                    className="block w-full text-left py-2.5 text-amber-500 text-sm tracking-widest uppercase"
                  >
                    {tr.adminPanel}
                  </button>
                </Link>
              )}

              {/* Mobile theme + language row */}
              <div className={`flex items-center justify-between pt-3 border-t ${isDark ? "border-white/10" : "border-stone-200"}`}>
                <button
                  onClick={toggleTheme}
                  className={`flex items-center gap-2 text-xs ${isDark ? "text-white/50 hover:text-amber-400" : "text-stone-500 hover:text-amber-600"} transition-colors`}
                >
                  {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  {isDark ? tr.lightMode : tr.darkMode}
                </button>

                {/* Compact language picker for mobile */}
                <div className="relative">
                  <button
                    onClick={() => setLangOpen(!langOpen)}
                    className={`flex items-center gap-1.5 text-xs ${isDark ? "text-white/50 hover:text-amber-400" : "text-stone-500 hover:text-amber-600"} transition-colors`}
                  >
                    <Globe className="w-4 h-4" />
                    {language.nativeName}
                    <ChevronDown className={`w-3 h-3 transition-transform ${langOpen ? "rotate-180" : ""}`} />
                  </button>

                  <AnimatePresence>
                    {langOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 4, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.95 }}
                        className={`absolute right-0 bottom-8 w-64 rounded-2xl border overflow-hidden ${dropdownBg}`}
                        style={{ maxHeight: "300px" }}
                      >
                        <div className={`p-2 border-b ${isDark ? "border-white/10" : "border-stone-100"}`}>
                          <input
                            type="text"
                            value={langSearch}
                            onChange={(e) => setLangSearch(e.target.value)}
                            placeholder="Search..."
                            className={`w-full px-3 py-1.5 rounded-lg text-sm outline-none ${
                              isDark ? "bg-white/5 text-white placeholder-white/30" : "bg-stone-50 text-stone-900 placeholder-stone-400"
                            }`}
                          />
                        </div>
                        <div className="overflow-y-auto" style={{ maxHeight: "230px" }}>
                          {filteredLangs.map((lang) => (
                            <button
                              key={lang.code}
                              onClick={() => { setLanguage(lang); setLangOpen(false); setMenuOpen(false); setLangSearch(""); }}
                              className={`w-full flex items-center gap-3 px-4 py-2 text-sm text-left transition-colors ${dropdownItemHover}`}
                            >
                              <span>{lang.flag}</span>
                              <span>
                                <span className="block font-medium leading-tight">{lang.nativeName}</span>
                                <span className={`text-xs ${isDark ? "text-white/30" : "text-stone-400"}`}>{lang.name}</span>
                              </span>
                              {language.code === lang.code && <Check className="w-3.5 h-3.5 text-amber-500 ml-auto" />}
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
