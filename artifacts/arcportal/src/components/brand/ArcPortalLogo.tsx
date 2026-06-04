import React from "react";
import { cn } from "@/lib/utils";

interface ArcPortalLogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "dark" | "light";
  className?: string;
}

export function ArcPortalLogo({ size = "md", variant = "dark", className }: ArcPortalLogoProps) {
  const isLight = variant === "light";

  const scale = { sm: 0.55, md: 0.78, lg: 1.1, xl: 1.4 }[size];
  const fontSize = { sm: "0.9rem", md: "1.35rem", lg: "1.95rem", xl: "2.65rem" }[size];

  const arcStroke = isLight ? "#FFFFFF" : "url(#arch-logo-grad)";
  const arcText = isLight ? "#FFFFFF" : "#0A84FF";
  const portalText = isLight ? "rgba(255,255,255,0.9)" : "#0B1F3A";

  // viewBox: 290 wide × 130 tall for the arch only
  // Bezier arch: starts bottom-left, sweeps high over the top, ends bottom-right (elevated)
  const vW = 290, vH = 130;

  return (
    <div
      className={cn("flex flex-col items-center select-none", className)}
      data-testid="logo-arcportal"
      style={{ width: vW * scale }}
    >
      <svg
        width={vW * scale}
        height={vH * scale}
        viewBox={`0 0 ${vW} ${vH}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {!isLight && (
          <defs>
            <linearGradient id="arch-logo-grad" x1="0" y1="0" x2={vW} y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00D4FF" />
              <stop offset="100%" stopColor="#0A84FF" />
            </linearGradient>
          </defs>
        )}
        {/*
          Portal arch: cubic bezier
          - Left terminus  (20, 118): roughly at the cap-height of the text, left edge
          - Control pt 1  (20, 8):   shoots straight up from left
          - Control pt 2  (270, 8):  pulls straight up from right
          - Right terminus (270, 72): right side, noticeably elevated (asymmetric — matches original)
        */}
        <path
          d="M 20,118 C 20,8 270,8 270,72"
          stroke={arcStroke}
          strokeWidth="13"
          strokeLinecap="round"
          fill="none"
        />
      </svg>

      {/* Wordmark — sits just under the arch with slight overlap */}
      <div
        className="flex items-baseline font-black tracking-tight"
        style={{ fontSize, marginTop: -6 * scale, lineHeight: 1 }}
      >
        <span style={{ color: arcText }}>Arc</span>
        <span style={{ color: portalText, fontWeight: 700 }}>Portal</span>
      </div>
    </div>
  );
}
