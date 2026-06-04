import React from "react";
import { Link, useLocation } from "wouter";
import { ArcPortalLogo } from "@/components/brand/ArcPortalLogo";
import { Users, Server, CreditCard, LogOut, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Tenants", href: "/admin/tenants", icon: Users },
  { label: "Billing", href: "/admin/billing", icon: CreditCard },
  { label: "System", href: "/admin/system", icon: Server },
];

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();

  return (
    <div className="flex h-screen bg-slate-900 text-slate-100">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-950 border-r border-slate-800 flex flex-col hidden md:flex shrink-0">
        <div className="h-16 flex items-center px-6 border-b border-slate-800 shrink-0">
          <ArcPortalLogo size="sm" variant="light" />
        </div>
        <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/50">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Platform Admin</span>
        </div>
        
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const isActive = location.startsWith(item.href);
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  isActive 
                    ? "bg-primary/20 text-primary" 
                    : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                )}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}

          <div className="pt-8 mt-8 border-t border-slate-800">
            <Link 
              href="/dashboard"
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Dashboard
            </Link>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden bg-slate-900">
        <div className="flex-1 overflow-y-auto p-8 text-slate-100">
          {children}
        </div>
      </main>
    </div>
  );
}
