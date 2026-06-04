import React, { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { ArcPortalLogo } from "@/components/brand/ArcPortalLogo";
import { LayoutDashboard, Wifi, Package, Users, Receipt, BarChart2, Settings, LogOut, Shield } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Hotspots", href: "/dashboard/hotspots", icon: Wifi },
  { label: "Plans", href: "/dashboard/plans", icon: Package },
  { label: "Sessions", href: "/dashboard/sessions", icon: Users },
  { label: "Transactions", href: "/dashboard/transactions", icon: Receipt },
  { label: "Analytics", href: "/dashboard/analytics", icon: BarChart2 },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();

  return (
    <div className="flex h-screen bg-muted/30">
      {/* Sidebar */}
      <aside className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col hidden md:flex shrink-0">
        <div className="h-16 flex items-center px-6 border-b border-sidebar-border shrink-0">
          <ArcPortalLogo size="sm" />
        </div>
        
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const isActive = location === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  isActive 
                    ? "bg-sidebar-accent text-sidebar-accent-foreground" 
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                )}
              >
                <item.icon className={cn("w-5 h-5", isActive ? "text-primary" : "text-sidebar-foreground/50")} />
                {item.label}
              </Link>
            );
          })}

          <div className="pt-8 mt-8 border-t border-sidebar-border">
            <Link 
              href="/admin/tenants"
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
            >
              <Shield className="w-5 h-5 text-sidebar-foreground/50" />
              Platform Admin
            </Link>
          </div>
        </nav>

        <div className="p-4 border-t border-sidebar-border shrink-0">
          <button 
            onClick={() => {
              localStorage.removeItem("tenantId");
              setLocation("/login");
            }}
            className="flex items-center gap-3 px-3 py-2 w-full rounded-lg text-sm font-medium text-sidebar-foreground/70 hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 flex items-center px-8 border-b bg-card shrink-0 md:hidden">
          <ArcPortalLogo size="sm" />
        </header>
        <div className="flex-1 overflow-y-auto p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
