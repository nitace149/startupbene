export default function SkeletonCard() {
  return (
    <div className="glass rounded-2xl p-5 animate-pulse">
      {/* Top row */}
      <div className="flex items-start justify-between mb-4">
        <div className="skeleton h-6 w-20 rounded-lg" />
        <div className="skeleton h-6 w-16 rounded-lg" />
      </div>

      {/* Partner */}
      <div className="skeleton h-3 w-24 rounded mb-2" />

      {/* Title */}
      <div className="skeleton h-4 w-full rounded mb-1" />
      <div className="skeleton h-4 w-3/4 rounded mb-4" />

      {/* Description lines */}
      <div className="skeleton h-3 w-full rounded mb-1.5" />
      <div className="skeleton h-3 w-5/6 rounded mb-5" />

      {/* Bottom row */}
      <div className="flex items-center justify-between">
        <div className="skeleton h-7 w-28 rounded-lg" />
        <div className="skeleton h-4 w-4 rounded" />
      </div>
    </div>
  );
}
