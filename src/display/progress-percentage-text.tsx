"use client";

interface ProgressPercentageTextProps {
  progress: number | undefined | null;
}

export function ProgressPercentageText({ progress }: ProgressPercentageTextProps) {
  // Gérer les cas où progress est undefined, null, ou NaN
  const safeProgress = progress ?? 0;
  const displayProgress = Number.isFinite(safeProgress) ? safeProgress : 0;

  return (
    <span className="text-sm font-medium text-success-strong flex-shrink-0">
      {`${displayProgress.toFixed(0)} %`}
    </span>
  );
}
