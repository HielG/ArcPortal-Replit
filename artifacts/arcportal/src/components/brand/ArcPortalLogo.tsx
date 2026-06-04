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

  // On blue background (light): use white strokes + white text
  // On white background (dark): use blue gradient strokes + blue/dark text
  const strokeColor = isLight ? "#FFFFFF" : "url(#arc-grad)";
  const dotFill = isLight ? "#FFFFFF" : "#0A84FF";
  const arcTextColor = isLight ? "#FFFFFF" : "#0A84FF";
  const portalTextColor = isLight ? "rgba(255,255,255,0.9)" : "#0B1F3A";

  return (
    <div className={cn("flex items-center gap-2 select-none", className)} data-testid="logo-arcportal">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {!isLight && (
          <defs>
            <linearGradient id="arc-grad" x1="0" y1="40" x2="40" y2="0" gradientUnits="userSpaceOnUse">
              <stop stopColor="#0A84FF" />
              <stop offset="1" stopColor="#00D4FF" />
            </linearGradient>
          </defs>
        )}
        {/* Outer arc */}
        <path
          d="M 5,35 A 30,30 0 0 1 35,5"
          stroke={strokeColor}
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
        />
        {/* Inner arc */}
        <path
          d="M 5,35 A 15,15 0 0 1 20,20"
          stroke={strokeColor}
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
          opacity={isLight ? 0.55 : 0.6}
        />
        {/* Anchor dot */}
        <circle cx="5" cy="35" r="5" fill={dotFill} />
      </svg>

      <div
        className="flex items-baseline font-black tracking-tight"
        style={{ fontSize }}
      >
        <span style={{ color: arcTextColor }}>Arc</span>
        <span style={{ color: portalTextColor, fontWeight: 700 }}>Portal</span>
      </div>
    </div>
  );
}
