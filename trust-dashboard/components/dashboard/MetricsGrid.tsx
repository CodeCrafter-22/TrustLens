"use client";

import { motion } from "framer-motion";
import {
  Clock,
  LucideIcon,
  Package,
  ShoppingCart,
  Star,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { getStatusColor } from "@/lib/utils";

type MetricStatus = "success" | "warning" | "danger";

interface Metric {
  label: string;
  value: number;
  unit?: string;
  icon: LucideIcon;
  trend?: number;
  thresholds?: { high: number; medium: number };
}

const metrics: Metric[] = [
  {
    label: "Delivery Score",
    value: 92,
    unit: "%",
    icon: Package,
    trend: 5,
    thresholds: { high: 80, medium: 60 },
  },
  {
    label: "Product Quality",
    value: 4.8,
    unit: "/5",
    icon: Star,
    trend: 0.2,
    thresholds: { high: 4.5, medium: 4.0 },
  },
  {
    label: "Order Fulfillment",
    value: 88,
    unit: "%",
    icon: ShoppingCart,
    trend: -2,
    thresholds: { high: 85, medium: 70 },
  },
  {
    label: "Response Time",
    value: 2.3,
    unit: "hrs",
    icon: Clock,
    trend: -0.5,
    thresholds: { high: 3, medium: 5 },
  },
];

function getStatusClasses(status: MetricStatus) {
  switch (status) {
    case "success":
      return {
        border: "border-l-success-500",
        iconBg: "bg-emerald-50",
        iconColor: "text-emerald-500",
      };
    case "warning":
      return {
        border: "border-l-warning-500",
        iconBg: "bg-amber-50",
        iconColor: "text-amber-500",
      };
    case "danger":
    default:
      return {
        border: "border-l-danger-500",
        iconBg: "bg-red-50",
        iconColor: "text-red-500",
      };
  }
}

export function MetricsGrid() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
      {metrics.map((metric, index) => {
        const thresholds = metric.thresholds ?? { high: 80, medium: 60 };
        const status = getStatusColor(metric.value, thresholds) as MetricStatus;
        const classes = getStatusClasses(status);
        const Icon = metric.icon;

        const hasTrend = typeof metric.trend === "number";
        const trendPositive = hasTrend && metric.trend! > 0;
        const trendNegative = hasTrend && metric.trend! < 0;

        return (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`card card-hover border-l-4 ${classes.border}`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div
                  className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg ${classes.iconBg}`}
                >
                  <Icon className={`h-5 w-5 ${classes.iconColor}`} />
                </div>
                <p className="mb-1 text-sm text-slate-500">
                  {metric.label}
                </p>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-slate-900 dark:text-slate-50">
                    {metric.value}
                  </span>
                  {metric.unit && (
                    <span className="text-sm text-slate-500">
                      {metric.unit}
                    </span>
                  )}
                </div>
              </div>

              {hasTrend && (
                <div
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium ${
                    trendPositive
                      ? "bg-emerald-50 text-emerald-600"
                      : "bg-red-50 text-red-600"
                  }`}
                >
                  {trendPositive && (
                    <TrendingUp className="h-3 w-3 text-emerald-500" />
                  )}
                  {trendNegative && (
                    <TrendingDown className="h-3 w-3 text-red-500" />
                  )}
                  <span>{Math.abs(metric.trend!)}%</span>
                </div>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

