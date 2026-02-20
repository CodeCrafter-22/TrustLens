"use client";

import { useEffect, useState } from "react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";
import { cn, getStatusColor, getTrustGrade } from "@/lib/utils";

interface TrustScoreGaugeProps {
  score: number;
  maxScore?: number;
  trend?: number;
}

export function TrustScoreGauge({
  score,
  maxScore = 100,
  trend,
}: TrustScoreGaugeProps) {
  const [animatedScore, setAnimatedScore] = useState(0);

  const percentage = Math.min(100, Math.max(0, (score / maxScore) * 100));
  const grade = getTrustGrade(percentage);
  const status = getStatusColor(percentage);

  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (percentage / 100) * circumference;

  useEffect(() => {
    let current = 0;
    const target = score;
    const duration = 1500;
    const stepTime = 16;
    const steps = duration / stepTime;
    const increment = target / steps;

    const interval = setInterval(() => {
      current += increment;
      if (current >= target) {
        current = target;
        clearInterval(interval);
      }
      setAnimatedScore(Math.round(current));
    }, stepTime);

    return () => clearInterval(interval);
  }, [score]);

  const gradientId =
    percentage >= 80
      ? "gradientSuccess"
      : percentage >= 60
      ? "gradientWarning"
      : "gradientDanger";

  const statusClasses =
    status === "success"
      ? "bg-[rgb(var(--color-success-bg))] text-[rgb(var(--color-success))]"
      : status === "warning"
      ? "bg-[rgb(var(--color-warning-bg))] text-[rgb(var(--color-warning))]"
      : "bg-[rgb(var(--color-danger-bg))] text-[rgb(var(--color-danger))]";

  const trendPositive = typeof trend === "number" && trend > 0;
  const trendNegative = typeof trend === "number" && trend < 0;

  return (
    <div className="card flex flex-col items-center justify-center py-8">
      <p className="mb-6 text-sm font-medium text-slate-500">
        Trust Score
      </p>

      <div className="relative">
        <svg
          width={200}
          height={200}
          className="-rotate-90"
          viewBox="0 0 200 200"
        >
          <defs>
            <linearGradient
              id="gradientSuccess"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="rgb(16,185,129)" />
              <stop offset="100%" stopColor="rgb(5,150,105)" />
            </linearGradient>
            <linearGradient
              id="gradientWarning"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="rgb(245,158,11)" />
              <stop offset="100%" stopColor="rgb(217,119,6)" />
            </linearGradient>
            <linearGradient
              id="gradientDanger"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="rgb(239,68,68)" />
              <stop offset="100%" stopColor="rgb(220,38,38)" />
            </linearGradient>
          </defs>

          {/* Background circle */}
          <circle
            cx="100"
            cy="100"
            r={radius}
            stroke="rgb(229,231,235)"
            strokeWidth="12"
            fill="none"
          />

          {/* Progress circle */}
          <motion.circle
            cx="100"
            cy="100"
            r={radius}
            stroke={`url(#${gradientId})`}
            strokeWidth="12"
            strokeLinecap="round"
            fill="none"
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            style={{
              strokeDasharray: circumference,
            }}
            className={
              status === "danger"
                ? "drop-shadow-[0_0_20px_rgba(239,68,68,0.5)] animate-pulse-glow"
                : ""
            }
          />
        </svg>

        {/* Center content */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{
              delay: 0.5,
              type: "spring",
              stiffness: 200,
              damping: 20,
            }}
            className="text-5xl font-bold text-slate-900 dark:text-slate-50"
          >
            {animatedScore}
          </motion.div>
          <div
            className={cn(
              "mt-2 px-3 py-1 rounded-full text-sm font-medium",
              statusClasses
            )}
          >
            Grade {grade}
          </div>
        </div>
      </div>

      {typeof trend === "number" && (
        <motion.div
          className="mt-6 flex items-center gap-2 text-sm"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
        >
          {trendPositive && (
            <TrendingUp className="h-4 w-4 text-[rgb(var(--color-success))]" />
          )}
          {trendNegative && (
            <TrendingDown className="h-4 w-4 text-[rgb(var(--color-danger))]" />
          )}
          <span
            className={trendPositive ? "text-emerald-600" : trendNegative ? "text-red-500" : "text-slate-500"}
          >
            {Math.abs(trend)}% vs last month
          </span>
        </motion.div>
      )}
    </div>
  );
}

