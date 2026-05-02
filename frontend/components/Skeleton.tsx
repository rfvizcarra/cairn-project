export function SkeletonCard() {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-5 animate-pulse">
      <div className="h-4 w-2/3 rounded bg-gray-200" />
      <div className="mt-2 h-3 w-1/3 rounded bg-gray-100" />
      <div className="mt-4 h-2 w-full rounded bg-gray-100" />
    </div>
  );
}

export function SkeletonList({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="rounded-lg border border-gray-200 bg-white p-4 animate-pulse flex gap-3">
          <div className="mt-1 h-4 w-4 rounded bg-gray-200 shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-3/4 rounded bg-gray-200" />
            <div className="h-3 w-1/2 rounded bg-gray-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
