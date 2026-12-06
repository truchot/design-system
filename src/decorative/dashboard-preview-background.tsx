import * as React from "react"
import { cn } from "../utils"

export interface DashboardPreviewBackgroundProps {
  className?: string
  children?: React.ReactNode
  /**
   * Unique filter ID to avoid SVG filter collisions when multiple
   * instances are rendered on the same page.
   * @default "filter0_f_dashpreview"
   */
  filterId?: string
}

/**
 * DashboardPreviewBackground — Decorative SVG gradient background
 *
 * Reproduces the gradient blur background from the login and onboarding
 * pages. Colors: #1A444A (forest), #B4F078 (pistachio), #35B5CB (sky).
 *
 * @example
 * ```tsx
 * <DashboardPreviewBackground className="w-full flex-1 hidden lg:block">
 *   <div className="w-full h-full border-10 border-white/20 rounded-2xl bg-white/10" />
 * </DashboardPreviewBackground>
 * ```
 */
export function DashboardPreviewBackground({
  className,
  children,
  filterId = "filter0_f_dashpreview",
}: DashboardPreviewBackgroundProps) {
  return (
    <div
      className={cn(
        "w-full h-full overflow-hidden rounded-3xl p-10 text-white relative",
        className
      )}
    >
      <svg
        className="z-0 w-full h-full absolute inset-0"
        width="696"
        height="852"
        viewBox="0 0 696 852"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g filter={`url(#${filterId})`}>
          <path
            d="M-503.864 -435.5H1199.62V1286.5H-503.864V-435.5Z"
            fill="#1A444A"
          />
          <path
            d="M227.211 -205.899L-226.342 -63.8344L418.143 510.883L528.16 302.808"
            fill="#B4F078"
          />
          <path
            d="M198.108 -135.585L78.8643 553.933L459.309 740.483L877.372 510.165"
            fill="#35B5CB"
          />
          <path
            d="M353.548 261.193L323.027 442.72L577.84 997.348L1029.26 376.71"
            fill="#B4F078"
          />
          <path
            d="M211.597 226.753L-205.047 428.371L362.071 949.993L499.77 680.931"
            fill="#B4F078"
          />
          <path
            d="M633.215 653.666L81.002 1248.47L511.841 1391.26L843.311 1056.18"
            fill="#B4F078"
          />
          <path
            d="M763.095 617.791L305.284 1071.97L609.072 1272.87L1013.65 904.791"
            fill="#35B5CB"
          />
        </g>
        <defs>
          <filter
            id={filterId}
            x="-760.772"
            y="-692.408"
            width="2217.3"
            height="2340.57"
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feFlood floodOpacity="0" result="BackgroundImageFix" />
            <feBlend
              mode="normal"
              in="SourceGraphic"
              in2="BackgroundImageFix"
              result="shape"
            />
            <feGaussianBlur
              stdDeviation="128.454"
              result="effect1_foregroundBlur"
            />
          </filter>
        </defs>
      </svg>

      {children && (
        <div className="z-10 absolute inset-24 right-0 w-[150%]">
          {children}
        </div>
      )}
    </div>
  )
}
