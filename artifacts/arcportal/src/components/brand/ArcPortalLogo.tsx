import React from "react";
import { cn } from "@/lib/utils";

interface ArcPortalLogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "dark" | "light";
  className?: string;
}

export function ArcPortalLogo({ size = "md", variant = "dark", className }: ArcPortalLogoProps) {
  const isLight = variant === "light";

  // Scale the whole mark by size
  const scale = { sm: 0.46, md: 0.65, lg: 1, xl: 1.35 }[size];
  const fontSize = { sm: "0.85rem", md: "1.25rem", lg: "1.9rem", xl: "2.6rem" }[size];

  const arcStroke = isLight ? "#FFFFFF" : "url(#arch-grad)";
  const arcText = isLight ? "#FFFFFF" : "#0A84FF";
  const portalText = isLight ? "rgba(255,255,255,0.88)" : "#0B1F3A";

  // Arch SVG viewBox: 280 wide × 105 tall
  // Cubic bezier from bottom-left → up and over → bottom-right (slightly elevated)
  const vbW = 280;
  const vbH = 105;

  return (
    <div
      className={cn("flex flex-col items-center select-none", className)}
      data-testid="logo-arcportal"
      style={{ width: vbW * scale }}
    >
      {/* Arch icon */}
      <svg
        width={vbW * scale}
        height={vbH * scale}
        viewBox={`0 0 ${vbW} ${vbH}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {!isLight && (
          <defs>
            <linearGradient id="arch-grad" x1="0" y1="0" x2={vbW} y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00D4FF" />
              <stop offset="100%" stopColor="#0A84FF" />
            </linearGradient>
          </defs>
        )}
        {/* Portal arch: starts bottom-left, curves high over the top, ends bottom-right (slightly elevated) */}
        <path
          d="M 22,98 C 22,4 258,4 258,62"
          stroke={arcStroke}
          strokeWidth="11"
          strokeLinecap="round"
          fill="none"
        />
      </svg>

      {/* Wordmark — sits just below the arch */}
      <div
        className="flex items-baseline font-black tracking-tight"
        style={{ fontSize, marginTop: -4 * scale, lineHeight: 1.1 }}
      >
        <span style={{ color: arcText }}>Arc</span>
        <span style={{ color: portalText, fontWeight: 700 }}>Portal</span>
      </div>
    </div>
  );
}
