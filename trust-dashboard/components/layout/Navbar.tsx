"use client";

import { useState } from "react";
import { Bell, Search } from "lucide-react";

export function Navbar() {
  const [unreadCount] = useState<number>(3);

  return (
    <header className="sticky top-0 z-20 h-16 border-b border-slate-200 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80">
      <div className="flex h-full items-center justify-between gap-4 px-4 lg:px-6">
        {/* Search */}
        <div className="flex-1 max-w-xl">
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
              <Search className="h-4 w-4 text-slate-400" />
            </span>
            <input
              type="search"
              placeholder="Search sellers, products, insights..."
              className="w-full rounded-lg border border-transparent bg-slate-100 py-2 pl-10 pr-4 text-sm text-slate-900 outline-none ring-0 transition-colors placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:text-slate-900 dark:bg-slate-900 dark:text-slate-900 dark:placeholder:text-slate-500 dark:focus:bg-white dark:focus:text-slate-900"
            />
          </div>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Notifications"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[11px] font-medium text-white shadow-soft">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

