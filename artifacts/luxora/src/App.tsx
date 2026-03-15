import { useState, useEffect } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { LanguageProvider } from "@/context/LanguageContext";
import Navbar from "@/components/Navbar";
import SplashPage from "@/pages/SplashPage";
import LoginPage from "@/pages/LoginPage";
import HomePage from "@/pages/HomePage";
import ProductsPage from "@/pages/ProductsPage";
import ProductDetailPage from "@/pages/ProductDetailPage";
import CartPage from "@/pages/CartPage";
import FavoritesPage from "@/pages/FavoritesPage";
import CheckoutPage from "@/pages/CheckoutPage";
import OrdersPage from "@/pages/OrdersPage";
import AdminPage from "@/pages/AdminPage";

const queryClient = new QueryClient();

function NotFound() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center text-center pt-20">
      <div>
        <p className="text-foreground/20 text-6xl font-light mb-4">404</p>
        <p className="text-foreground/40 text-xl mb-6">Page not found</p>
        <a href="/" className="text-amber-500 hover:text-amber-400 text-sm">← Go Home</a>
      </div>
    </div>
  );
}

function MainApp() {
  return (
    <>
      <Navbar />
      <Switch>
        <Route path="/" component={HomePage} />
        <Route path="/login" component={LoginPage} />
        <Route path="/products" component={ProductsPage} />
        <Route path="/product/:id" component={ProductDetailPage} />
        <Route path="/cart" component={CartPage} />
        <Route path="/favorites" component={FavoritesPage} />
        <Route path="/checkout/:id" component={CheckoutPage} />
        <Route path="/orders" component={OrdersPage} />
        <Route path="/admin" component={AdminPage} />
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

export default function App() {
  const [splashDone, setSplashDone] = useState(false);
  const splashShown = sessionStorage.getItem("splashShown");

  useEffect(() => {
    if (splashShown) setSplashDone(true);
  }, []);

  const handleSplashComplete = () => {
    sessionStorage.setItem("splashShown", "1");
    setSplashDone(true);
  };

  return (
    <ThemeProvider>
      <LanguageProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <CartProvider>
              <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
                {!splashDone ? (
                  <SplashPage onComplete={handleSplashComplete} />
                ) : (
                  <MainApp />
                )}
              </WouterRouter>
            </CartProvider>
          </AuthProvider>
        </QueryClientProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
