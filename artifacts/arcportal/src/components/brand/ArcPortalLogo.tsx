import React from "react";
import { cn } from "@/lib/utils";

interface ArcPortalLogoProps extends React.SVGProps<SVGSVGElement> {
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "dark" | "light";
}

export function ArcPortalLogo({ size = "md", variant = "dark", className, ...props }: ArcPortalLogoProps) {
  const sizeClass = {
    sm: "h-6",
    md: "h-8",
    lg: "h-12",
    xl: "h-16",
  }[size];

  const arcColor = "url(#arc-gradient)";
  const arcText = variant === "dark" ? "#0A84FF" : "#0A84FF";
  const portalText = variant === "dark" ? "#0B1F3A" : "#FFFFFF";

  return (
    <div className={cn("flex items-center gap-2", sizeClass, className)} data-testid="logo-arcportal">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-auto"
        {...props}
      >
        <defs>
          <linearGradient id="arc-gradient" x1="0" y1="40" x2="40" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#0A84FF" />
            <stop offset="1" stopColor="#00D4FF" />
          </linearGradient>
        </defs>
        <path
          d="M 5,35 A 30,30 0 0 1 35,5"
          stroke={arcColor}
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M 5,35 A 15,15 0 0 1 20,20"
          stroke={arcColor}
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.6"
        />
        <circle cx="5" cy="35" r="5" fill="#0A84FF" />
      </svg>
      <div className="flex items-baseline font-bold tracking-tight" style={{ fontSize: size === 'sm' ? '1.25rem' : size === 'md' ? '1.75rem' : size === 'lg' ? '2.5rem' : '3.5rem' }}>
        <span style={{ color: arcText }}>Arc</span>
        <span style={{ color: portalText }}>Portal</span>
      </div>
    </div>
  );
}
