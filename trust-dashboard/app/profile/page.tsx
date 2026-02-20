"use client";

import { AIInsightCard } from "@/components/dashboard/AIInsightCard";
import Image from "next/image";
import {
  Bell,
  CreditCard,
  KeyRound,
  LogOut,
  Mail,
  MapPin,
  Pencil,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { useState } from "react";

export default function ProfilePage() {
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [pushAlerts, setPushAlerts] = useState(false);

  return (
    <div className="min-h-screen bg-[rgb(var(--color-background))]">
      <div className="mx-auto max-w-6xl px-4 py-6 lg:px-6 lg:py-8 space-y-6">
        <section className="card overflow-hidden p-0">
          <div className="relative h-28 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700">
            <div className="absolute inset-0 opacity-25 [background:radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.55),transparent_55%),radial-gradient(circle_at_70%_50%,rgba(255,255,255,0.35),transparent_60%)]" />
            <div className="absolute right-4 top-4 hidden sm:block">
              <div className="relative h-9 w-[148px] opacity-90">
                <Image
                  src="/trustlens-logo.png"
                  alt="TrustLens"
                  fill
                  priority
                  sizes="148px"
                  className="object-contain object-right select-none"
                />
              </div>
            </div>
          </div>

          <div className="p-6">
            <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="relative -mt-12">
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white text-slate-900 shadow-large ring-4 ring-white dark:bg-slate-950 dark:text-slate-50 dark:ring-slate-950">
                    <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 text-2xl font-semibold text-white shadow-soft">
                      JD
                    </div>
                  </div>
                  <span className="absolute -bottom-1 -right-1 inline-flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-emerald-400 dark:border-slate-950" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                      John Doe
                    </h1>
                    <span className="inline-flex items-center rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:bg-slate-900 dark:text-indigo-200">
                      Pro workspace
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    Senior Risk Analyst · Mumbai, IN
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-900 dark:text-slate-200">
                      <ShieldCheck className="h-4 w-4 text-emerald-500" />
                      Workspace trust: <span className="font-semibold">92</span>
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-900 dark:text-slate-200">
                      <Bell className="h-4 w-4 text-indigo-500" />
                      Alerts resolved: <span className="font-semibold">133</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-soft transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-900"
                >
                  <Pencil className="h-4 w-4" />
                  Edit profile
                </button>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-soft transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <KeyRound className="h-4 w-4" />
                  Security
                </button>
              </div>
            </header>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="card">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                  Contact
                </h2>
                <div className="mt-4 space-y-3 text-sm">
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-slate-400" />
                    <div className="min-w-0">
                      <p className="text-slate-500">Email</p>
                      <p className="font-medium text-slate-900 dark:text-slate-50 truncate">
                        john.doe@trustlens.ai
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Smartphone className="h-4 w-4 text-slate-400" />
                    <div className="min-w-0">
                      <p className="text-slate-500">Phone</p>
                      <p className="font-medium text-slate-900 dark:text-slate-50 truncate">
                        +91 98xxxxxx21
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    <div className="min-w-0">
                      <p className="text-slate-500">Location</p>
                      <p className="font-medium text-slate-900 dark:text-slate-50 truncate">
                        Mumbai, India
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                  Preferences
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Choose how you want to receive important changes.
                </p>

                <div className="mt-4 space-y-3">
                  <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                      <Mail className="h-4 w-4 text-indigo-500" />
                      <div>
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-50">
                          Email alerts
                        </p>
                        <p className="text-xs text-slate-500">
                          Weekly summaries + critical drops
                        </p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={emailAlerts}
                      onChange={(e) => setEmailAlerts(e.target.checked)}
                      className="h-5 w-5 accent-indigo-600"
                    />
                  </label>

                  <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                      <Bell className="h-4 w-4 text-indigo-500" />
                      <div>
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-50">
                          Push notifications
                        </p>
                        <p className="text-xs text-slate-500">
                          Real-time high-risk changes
                        </p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={pushAlerts}
                      onChange={(e) => setPushAlerts(e.target.checked)}
                      className="h-5 w-5 accent-indigo-600"
                    />
                  </label>
                </div>
              </div>
            </div>

            <AIInsightCard />
          </div>

          <div className="space-y-6">
            <div className="card">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                Plan & Billing
              </h2>
              <div className="mt-4 space-y-3">
                <div className="flex items-center gap-3">
                  <CreditCard className="h-4 w-4 text-slate-400" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-50">
                      Pro
                    </p>
                    <p className="text-xs text-slate-500">
                      Renews on Mar 18, 2026
                    </p>
                  </div>
                  <button
                    type="button"
                    className="ml-auto inline-flex items-center rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Manage
                  </button>
                </div>
                <div className="rounded-xl border border-slate-200 p-3 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300">
                  You’re using <span className="font-semibold">48</span> seller
                  monitors. Upgrade to increase limits and unlock team seats.
                </div>
              </div>
            </div>

            <div className="card">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                Security
              </h2>
              <div className="mt-4 space-y-2">
                <button
                  type="button"
                  className="w-full inline-flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-soft transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-900"
                >
                  <KeyRound className="h-4 w-4 text-indigo-500" />
                  Change password
                </button>
                <button
                  type="button"
                  className="w-full inline-flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-soft transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-900"
                >
                  <ShieldCheck className="h-4 w-4 text-emerald-500" />
                  Enable 2‑step verification
                </button>
                <button
                  type="button"
                  className="w-full inline-flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-soft transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-900"
                >
                  <LogOut className="h-4 w-4 text-slate-400" />
                  Sign out
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

