import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { FcGoogle } from "react-icons/fc";

export default function LoginPage() {
  const { signInWithGoogle } = useAuth();

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-950/20 via-black to-black" />

      <motion.div
        className="relative z-10 w-full max-w-sm"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className="text-center mb-10">
          <img src="/luxora-logo.png" alt="Luxora" className="w-48 mx-auto mb-6" />
          <p className="text-white/50 text-sm tracking-widest uppercase">Sign in to continue</p>
        </div>

        <div className="border border-white/10 bg-white/5 backdrop-blur-sm rounded-2xl p-8 space-y-6">
          <div className="text-center">
            <h2 className="text-white text-xl font-light tracking-wide">Welcome Back</h2>
            <p className="text-white/40 text-sm mt-1">Access your exclusive Luxora experience</p>
          </div>

          <div className="h-px bg-gradient-to-r from-transparent via-amber-500/40 to-transparent" />

          <button
            onClick={signInWithGoogle}
            className="w-full flex items-center justify-center gap-3 bg-white text-gray-900 font-medium py-3.5 px-6 rounded-xl hover:bg-amber-50 transition-all duration-300 hover:shadow-lg hover:shadow-amber-500/10 active:scale-[0.98]"
          >
            <FcGoogle className="w-5 h-5" />
            <span>Continue with Google</span>
          </button>

          <p className="text-white/30 text-xs text-center">
            By signing in, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>

        <div className="mt-6 text-center">
          <div className="flex items-center gap-3 justify-center">
            <div className="h-px w-12 bg-amber-500/30" />
            <span className="text-amber-500/60 text-xs tracking-wider">SECURE CHECKOUT</span>
            <div className="h-px w-12 bg-amber-500/30" />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
