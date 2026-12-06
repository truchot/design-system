import { cn } from '../utils';

interface DottedGridPatternProps {
  className?: string;
  patternSize?: number;
  strokeColor?: string;
  backgroundColor?: string;
  strokeWidth?: number;
  dashArray?: string;
  withMask?: boolean;
}

export function DottedGridPattern({
  className,
  patternSize = 25,
  strokeColor = '#D2D2CB',
  backgroundColor = '#f6f5f0',
  strokeWidth = 1,
  dashArray = '4,8',
  withMask = true
}: DottedGridPatternProps) {
  const halfSize = patternSize / 2;

  return (
    <svg
      width="100%"
      height="100%"
      className={cn('block max-w-none size-full object-cover', className)}
    >
      <defs>
        <pattern
          id="dotted-grid"
          x="0"
          y="0"
          width={patternSize}
          height={patternSize}
          patternUnits="userSpaceOnUse"
        >
          <rect width={patternSize} height={patternSize} fill={backgroundColor}/>
          <line
            x1="0"
            y1={halfSize}
            x2={patternSize}
            y2={halfSize}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={dashArray}
          />
          <line
            x1={halfSize}
            y1="0"
            x2={halfSize}
            y2={patternSize}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={dashArray}
          />
        </pattern>
        {withMask && (
          <>
            <linearGradient id="mask-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="black"/>
              <stop offset="30%" stopColor="black"/>
              <stop offset="70%" stopColor="gray"/>
              <stop offset="100%" stopColor="white"/>
            </linearGradient>
            <mask id="fade-mask">
              <rect width="100%" height="100%" fill="url(#mask-gradient)" />
            </mask>
          </>
        )}
      </defs>
      <rect
        width="100%"
        height="100%"
        fill="url(#dotted-grid)"
        mask={withMask ? "url(#fade-mask)" : undefined}
      />
    </svg>
  );
}
