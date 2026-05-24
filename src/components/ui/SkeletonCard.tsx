export default function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl overflow-hidden animate-pulse" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
      <div className="bg-gray-200" style={{ aspectRatio: '4/3' }} />
      <div className="p-4 space-y-2">
        <div className="h-4 bg-gray-200 rounded w-3/4" />
        <div className="h-5 bg-gray-200 rounded w-1/2" />
        <div className="h-3 bg-gray-200 rounded w-full" />
        <div className="h-3 bg-gray-200 rounded w-1/3" />
      </div>
    </div>
  );
}
