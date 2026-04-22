const Spinner = ({ size = 40 }) => (
  <div className="flex items-center justify-center py-20">
    <div
      className="spinner"
      style={{ width: size, height: size }}
    />
  </div>
);

export const SkeletonCard = () => (
  <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
    <div className="skeleton" style={{ height: 200 }} />
    <div className="p-4 space-y-3">
      <div className="skeleton h-4 w-3/4" />
      <div className="skeleton h-3 w-1/2" />
      <div className="skeleton h-3 w-1/3" />
      <div className="skeleton h-8 w-full mt-2" />
    </div>
  </div>
);

export const SkeletonList = ({ count = 8 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonCard key={i} />
    ))}
  </div>
);

export default Spinner;
