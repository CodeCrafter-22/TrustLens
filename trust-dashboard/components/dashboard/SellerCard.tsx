"use client";

import { motion } from "framer-motion";
import { Award, Store, TrendingUp } from "lucide-react";
import { getStatusColor, formatNumber } from "@/lib/utils";

interface SellerCardProps {
  name: string;
  marketplace: string;
  score: number;
  rating: number;
  reviews: number;
  delay?: number;
}

export function SellerCard({
  name,
  marketplace,
  score,
  rating,
  reviews,
  delay = 0,
}: SellerCardProps) {
  const status = getStatusColor(score);

  const statusClasses =
    status === "success"
      ? "bg-emerald-50 text-emerald-600"
      : status === "warning"
      ? "bg-amber-50 text-amber-600"
      : "bg-red-50 text-red-600";

  return (
    <motion.div
      className="card card-hover relative cursor-pointer"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay }}
      whileHover={{ y: -4 }}
    >
      <div
        className={`absolute right-4 top-4 rounded-full px-3 py-1 text-xs font-medium ${statusClasses}`}
      >
        {score}
      </div>

      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-900 dark:text-slate-300">
        <Store className="h-6 w-6" />
      </div>

      <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-500">
        {marketplace}
      </p>
      <h3 className="mb-3 text-lg font-semibold text-slate-900 dark:text-slate-50">
        {name}
      </h3>

      <div className="flex items-center gap-4 text-sm">
        <div className="flex items-center gap-1">
          <Award className="h-4 w-4 text-amber-500" />
          <span className="font-medium">{rating.toFixed(1)}</span>
          <span className="text-slate-500">/5</span>
        </div>
        <span className="text-slate-500">
          {formatNumber(reviews)} reviews
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4 text-sm text-indigo-600 dark:border-slate-700 dark:text-indigo-400">
        <span className="font-medium">View Details</span>
        <TrendingUp className="h-4 w-4" />
      </div>
    </motion.div>
  );
}

export function SellerCardSkeleton() {
  return (
    <div className="card animate-pulse">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-900" />
      <div className="mb-1 h-3 w-20 rounded bg-slate-100 dark:bg-slate-800" />
      <div className="mb-3 h-5 w-40 rounded bg-slate-100 dark:bg-slate-800" />

      <div className="mb-4 flex items-center gap-4">
        <div className="h-4 w-20 rounded bg-slate-100 dark:bg-slate-800" />
        <div className="h-4 w-24 rounded bg-slate-100 dark:bg-slate-800" />
      </div>

      <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-700">
        <div className="h-4 w-24 rounded bg-slate-100 dark:bg-slate-800" />
      </div>
    </div>
  );
}

