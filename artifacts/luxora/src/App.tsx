import { lazy, Suspense, useState, useEffect } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { LanguageProvider } from "@/context/LanguageContext";
import Navbar from "@/components/Navbar";
import SplashPage from "@/pages/SplashPage";
import { useTheme } from "@/context/ThemeContext";

// Lazy-load all heavy pages for faster initial load
const HomePage        = lazy(() => import("@/pages/HomePage"));
const LoginPage       = lazy(() => import("@/pages/LoginPage"));
const ProductsPage    = lazy(() => import("@/pages/ProductsPage"));
const ProductDetailPage = lazy(() => import("@/pages/ProductDetailPage"));
const CartPage        = lazy(() => import("@/pages/CartPage"));
const FavoritesPage   = lazy(() => import("@/pages/FavoritesPage"));
const CheckoutPage    = lazy(() => import("@/pages/CheckoutPage"));
const OrdersPage      = lazy(() => import("@/pages/OrdersPage"));
const AdminPage       = lazy(() => import("@/pages/AdminPage"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 60_000 },
  },
});

function PageLoader() {
  const { isDark } = useTheme();
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className={`w-8 h-8 border-2 rounded-full animate-spin ${
        isDark ? "border-amber-500/30 border-t-amber-500" : "border-primary/30 border-t-primary"
      }`} />
    </div>
  );
}

function NotFound() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center text-center pt-20">
      <div>
        <p className="text-muted-foreground text-7xl font-light mb-4">404</p>
        <p className="text-muted-foreground text-xl mb-6">Page not found</p>
        <a href="/" className="text-primary hover:text-primary/80 text-sm font-medium">← Go Home</a>
      </div>
    </div>
  );
}

function MainApp() {
  return (
    <>
      <Navbar />
      <Suspense fallback={<PageLoader />}>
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
      </Suspense>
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
