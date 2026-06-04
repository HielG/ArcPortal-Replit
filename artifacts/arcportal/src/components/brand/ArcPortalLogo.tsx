import React from "react";
import { cn } from "@/lib/utils";

interface ArcPortalLogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "dark" | "light";
  className?: string;
}

export function ArcPortalLogo({ size = "md", variant = "dark", className }: ArcPortalLogoProps) {
  const isLight = variant === "light";

  const iconSize = { sm: 18, md: 26, lg: 38, xl: 52 }[size];
  const fontSize = { sm: "0.9rem", md: "1.3rem", lg: "1.9rem", xl: "2.6rem" }[size];
  const gap = { sm: 6, md: 8, lg: 12, xl: 16 }[size];

  const wifiColor = isLight ? "#FFFFFF" : "url(#wifi-grad)";
  const arcColor = isLight ? "#FFFFFF" : "#0A84FF";
  const portalColor = isLight ? "rgba(255,255,255,0.9)" : "#0B1F3A";

  return (
    <div
      className={cn("flex items-center select-none", className)}
      data-testid="logo-arcportal"
      style={{ gap }}
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {!isLight && (
          <defs>
            <linearGradient id="wifi-grad" x1="0" y1="0" x2="24" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00D4FF" />
              <stop offset="100%" stopColor="#0A84FF" />
            </linearGradient>
          </defs>
        )}
        {/* Wifi arcs — outermost to innermost, plus dot */}
        <path
          d="M 1.5,9.5 C 6.0,4.5 18.0,4.5 22.5,9.5"
          stroke={wifiColor}
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M 4.5,12.5 C 7.5,9.2 16.5,9.2 19.5,12.5"
          stroke={wifiColor}
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M 7.5,15.5 C 9.2,13.5 14.8,13.5 16.5,15.5"
          stroke={wifiColor}
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="12" cy="19" r="1.5" fill={wifiColor} />
      </svg>

      <span
        className="font-black tracking-tight leading-none"
        style={{ fontSize }}
      >
        <span style={{ color: arcColor }}>Arc</span>
        <span style={{ color: portalColor, fontWeight: 700 }}>Portal</span>
      </span>
    </div>
  );
}
