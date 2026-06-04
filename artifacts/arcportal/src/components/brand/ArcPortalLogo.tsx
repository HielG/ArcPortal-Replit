import React from "react";
import { cn } from "@/lib/utils";

interface ArcPortalLogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "dark" | "light";
  className?: string;
}

export function ArcPortalLogo({ size = "md", variant = "dark", className }: ArcPortalLogoProps) {
  const isLight = variant === "light";

  const iconSize = { sm: 22, md: 30, lg: 44, xl: 60 }[size];
  const fontSize = { sm: "1.1rem", md: "1.5rem", lg: "2.2rem", xl: "3rem" }[size];

  const arcColor = isLight ? "#FFFFFF" : "url(#logo-grad)";
  const dotColor = isLight ? "#FFFFFF" : "#0A84FF";
  const arcOpacity2 = isLight ? 0.65 : 1;
  const arcOpacity1 = isLight ? 0.35 : 1;

  const arcText = isLight ? "#FFFFFF" : "#0A84FF";
  const portalText = isLight ? "rgba(255,255,255,0.9)" : "#0B1F3A";

  return (
    <div className={cn("flex items-center gap-2 select-none", className)} data-testid="logo-arcportal">
      {/* Icon mark: concentric arcs radiating upward from a center dot */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {!isLight && (
          <defs>
            <linearGradient id="logo-grad" x1="0" y1="44" x2="44" y2="0" gradientUnits="userSpaceOnUse">
              <stop stopColor="#0A84FF" />
              <stop offset="1" stopColor="#00D4FF" />
            </linearGradient>
          </defs>
        )}
        {/* Outer arc */}
        <path
          d="M 6,38 A 26,26 0 0 1 38,38"
          stroke={arcColor}
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
        {/* Middle arc */}
        <path
          d="M 12,38 A 16,16 0 0 1 32,38"
          stroke={arcColor}
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
          opacity={arcOpacity2}
        />
        {/* Inner arc */}
        <path
          d="M 18,38 A 6,6 0 0 1 26,38"
          stroke={arcColor}
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
          opacity={arcOpacity1}
        />
        {/* Center dot */}
        <circle cx="22" cy="38" r="3.5" fill={dotColor} />
      </svg>

      {/* Wordmark */}
      <div className="flex items-baseline font-black tracking-tight" style={{ fontSize }}>
        <span style={{ color: arcText }}>Arc</span>
        <span style={{ color: portalText, fontWeight: 700 }}>Portal</span>
      </div>
    </div>
  );
}
