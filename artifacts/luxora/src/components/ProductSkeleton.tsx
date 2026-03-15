export default function ProductSkeleton() {
  return (
    <div className="bg-zinc-900 border border-white/5 rounded-2xl overflow-hidden animate-pulse">
      <div className="aspect-square bg-zinc-800" />
      <div className="p-4 space-y-3">
        <div className="h-2 w-16 bg-zinc-800 rounded" />
        <div className="h-4 w-full bg-zinc-800 rounded" />
        <div className="h-3 w-24 bg-zinc-800 rounded" />
        <div className="h-5 w-20 bg-zinc-800 rounded" />
      </div>
    </div>
  );
}
