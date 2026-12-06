"use client";

import { ProgressPercentageText } from './progress-percentage-text';
import { ProgressSegments } from './progress-segments';

interface SegmentedProgressBarProps {
  progress: number | undefined | null;
  segments?: number;
  showText?: boolean;
  position?: 'left' | 'right';
}

export function SegmentedProgressBar({
  progress,
  segments = 7,
  position = 'left',
  showText = true
}: SegmentedProgressBarProps) {
  // Gérer les cas où progress est undefined, null, ou NaN
  const safeProgress = progress ?? 0;
  const displayProgress = Number.isFinite(safeProgress) ? safeProgress : 0;

  return (
    <div className="flex w-full items-center gap-3">
      {showText && position === 'left' && <ProgressPercentageText progress={progress} />}
      <ProgressSegments progress={displayProgress} segments={segments} />
      {showText && position === 'right' && <ProgressPercentageText progress={progress} />}
    </div>
  );
}
