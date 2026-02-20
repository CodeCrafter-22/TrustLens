"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  ChevronLeft,
  HelpCircle,
  LayoutDashboard,
  Menu,
  Shield,
  Settings,
  Users,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Trust Score", href: "/trust-score", icon: Shield },
  { name: "Sellers", href: "/sellers", icon: Users },
  { name: "Settings", href: "/settings", icon: Settings },
  { name: "Help & Support", href: "/help", icon: HelpCircle },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebarWidth = collapsed ? 80 : 256;

  const renderNavItems = (onClick?: () => void) => (
    <nav
      className="flex-1 p-3 space-y-1 overflow-y-auto"
      aria-label="Main navigation"
    >
      {navigation.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onClick}
            aria-current={active ? "page" : undefined}
            title={collapsed ? item.name : undefined}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500",
              collapsed ? "justify-center" : "",
              active
                ? "bg-indigo-500 text-white shadow-soft"
                : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            )}
          >
            <Icon className="w-5 h-5" />
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
              >
                {item.name}
              </motion.span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  const renderProfile = () => (
    <div className="border-t border-slate-200 dark:border-slate-700 p-4">
      <Link
        href="/profile"
        className={cn(
          "flex items-center gap-3 rounded-lg p-2 transition-colors",
          "hover:bg-slate-100 dark:hover:bg-slate-800",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500",
          collapsed ? "justify-center" : ""
        )}
      >
        <div className="relative">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-white flex items-center justify-center text-sm font-semibold shadow-soft">
            JD
          </div>
          <span className="absolute -bottom-1 -right-1 inline-flex h-3 w-3 items-center justify-center rounded-full border border-white bg-emerald-400" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-50 truncate">
              John Doe
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              Senior Risk Analyst · Pro
            </p>
            <div className="mt-2 flex items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                Trust score: 92
              </span>
            </div>
          </div>
        )}
      </Link>
    </div>
  );

  return (
    <>
      {/* Mobile menu button */}
      <button
        type="button"
        aria-label="Open navigation"
        onClick={() => setMobileOpen(true)}
        className="fixed top-4 left-4 z-50 flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white shadow-soft lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        <Menu className="w-5 h-5 text-slate-700" />
      </button>

      {/* Desktop sidebar */}
      <motion.aside
        className="hidden lg:flex fixed inset-y-0 left-0 z-30 flex-col border-r border-slate-200 bg-white/80 dark:bg-slate-950/80 dark:border-slate-800 backdrop-blur-md"
        animate={{ width: sidebarWidth }}
        transition={{ type: "spring", stiffness: 260, damping: 30 }}
      >
        <div className="flex h-16 items-center justify-between px-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 overflow-hidden">
            <div
              className={cn(
                "relative overflow-hidden rounded-lg shadow-soft ring-1 ring-slate-200/60 dark:ring-slate-800/60 bg-slate-950/10",
                collapsed ? "h-9 w-9" : "h-9 w-[148px]"
              )}
            >
              <Image
                src="/trustlens-logo.png"
                alt="TrustLens"
                fill
                priority
                sizes={collapsed ? "36px" : "148px"}
                className={cn(
                  "select-none",
                  collapsed ? "object-cover object-left" : "object-contain object-left"
                )}
              />
            </div>
          </div>
          <button
            type="button"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => setCollapsed((prev) => !prev)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <ChevronLeft
              className={cn(
                "w-4 h-4 transition-transform",
                collapsed ? "rotate-180" : ""
              )}
            />
          </button>
        </div>

        {renderNavItems()}

        {renderProfile()}
      </motion.aside>

      {/* Mobile overlay + sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white dark:bg-slate-950 lg:hidden"
              initial={{ x: -256 }}
              animate={{ x: 0 }}
              exit={{ x: -256 }}
              transition={{ type: "spring", stiffness: 260, damping: 30 }}
            >
              <div className="flex h-16 items-center justify-between px-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="relative h-9 w-[148px] overflow-hidden rounded-lg shadow-soft ring-1 ring-slate-200/60 dark:ring-slate-800/60 bg-slate-950/10">
                    <Image
                      src="/trustlens-logo.png"
                      alt="TrustLens"
                      fill
                      priority
                      sizes="148px"
                      className="select-none object-contain object-left"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close navigation"
                  onClick={() => setMobileOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {renderNavItems(() => setMobileOpen(false))}

              {renderProfile()}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

