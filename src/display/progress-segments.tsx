"use client";

interface ProgressSegmentsProps {
  progress: number;
  segments?: number;
}

export function ProgressSegments({ progress, segments = 7 }: ProgressSegmentsProps) {
  const filledSegments = Math.round((progress / 100) * segments);

  return (
    <div className="flex w-full items-center gap-0.5">
      {Array.from({ length: segments }).map((_, index) => (
        <span
          key={index}
          className={`h-3 flex-1 rounded-none first:rounded-l-full last:rounded-r-full transition-colors ${
            index < filledSegments ? 'bg-emerald-500' : 'bg-emerald-50'
          }`}
        />
      ))}
    </div>
  );
}
