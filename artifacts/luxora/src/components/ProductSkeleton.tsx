import { useTheme } from "@/context/ThemeContext";

export default function ProductSkeleton() {
  const { isDark } = useTheme();
  const shimmer = isDark ? "bg-zinc-800" : "bg-stone-200";
  const card = isDark ? "bg-zinc-900 border-white/5" : "bg-white border-stone-200";

  return (
    <div className={`border rounded-2xl overflow-hidden animate-pulse ${card}`}>
      <div className={`aspect-square ${isDark ? "bg-zinc-800" : "bg-stone-100"}`} />
      <div className="p-4 space-y-3">
        <div className={`h-2 w-16 rounded ${shimmer}`} />
        <div className={`h-4 w-full rounded ${shimmer}`} />
        <div className={`h-3 w-24 rounded ${shimmer}`} />
        <div className={`h-5 w-20 rounded ${shimmer}`} />
      </div>
    </div>
  );
}
