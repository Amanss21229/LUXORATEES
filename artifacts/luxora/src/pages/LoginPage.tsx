import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { FcGoogle } from "react-icons/fc";

export default function LoginPage() {
  const { signInWithGoogle } = useAuth();
  const { isDark } = useTheme();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background glow */}
      <div className={`absolute inset-0 pointer-events-none ${
        isDark
          ? "bg-[radial-gradient(ellipse_at_center,rgba(180,100,30,0.12),transparent_70%)]"
          : "bg-[radial-gradient(ellipse_at_center,rgba(200,21,95,0.08),transparent_70%)]"
      }`} />

      <motion.div
        className="relative z-10 w-full max-w-sm"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="text-center mb-10">
          <img src="/luxora-logo.png" alt="Luxora" className="w-48 mx-auto mb-6" />
          <p className={`text-sm tracking-widest uppercase ${isDark ? "text-amber-400/60" : "text-primary/60"}`}>
            Sign in to continue
          </p>
        </div>

        <div className={`border rounded-2xl p-8 space-y-6 ${
          isDark
            ? "bg-card border-border"
            : "bg-card border-border shadow-lg shadow-primary/5"
        }`}>
          <div className="text-center">
            <h2 className="text-foreground text-2xl font-bold tracking-wide">Welcome Back</h2>
            <p className={`text-sm mt-1 text-muted-foreground`}>Access your exclusive Luxora experience</p>
          </div>

          <div className={`h-px bg-gradient-to-r from-transparent to-transparent ${
            isDark ? "via-amber-500/30" : "via-primary/30"
          }`} />

          <button
            onClick={signInWithGoogle}
            className={`w-full flex items-center justify-center gap-3 font-semibold py-3.5 px-6 rounded-xl transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] ${
              isDark
                ? "bg-white text-gray-900 hover:bg-amber-50 hover:shadow-lg hover:shadow-amber-500/10"
                : "bg-white text-gray-900 border border-border hover:bg-secondary hover:shadow-lg hover:shadow-primary/10"
            }`}
          >
            <FcGoogle className="w-5 h-5 flex-shrink-0" />
            <span>Continue with Google</span>
          </button>

          <p className={`text-xs text-center text-muted-foreground`}>
            By signing in, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>

        <div className="mt-6 text-center">
          <div className="flex items-center gap-3 justify-center">
            <div className={`h-px w-12 ${isDark ? "bg-amber-500/30" : "bg-primary/30"}`} />
            <span className={`text-xs tracking-wider ${isDark ? "text-amber-500/60" : "text-primary/60"}`}>
              SECURE CHECKOUT
            </span>
            <div className={`h-px w-12 ${isDark ? "bg-amber-500/30" : "bg-primary/30"}`} />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
