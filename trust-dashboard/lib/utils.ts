import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type StatusColor = "success" | "warning" | "danger";

export function getStatusColor(
  value: number,
  thresholds: { high: number; medium: number } = { high: 80, medium: 60 }
): StatusColor {
  if (value >= thresholds.high) {
    return "success";
  }

  if (value >= thresholds.medium) {
    return "warning";
  }

  return "danger";
}

export function getTrustGrade(score: number): string {
  if (score >= 95) return "A+";
  if (score >= 90) return "A";
  if (score >= 85) return "A-";
  if (score >= 80) return "B+";
  if (score >= 75) return "B";
  if (score >= 70) return "B-";
  if (score >= 65) return "C+";
  if (score >= 60) return "C";
  return "D";
}

export function formatNumber(num: number): string {
  const abs = Math.abs(num);

  if (abs >= 1_000_000) {
    const formatted = (num / 1_000_000).toFixed(1);
    return `${stripTrailingZero(formatted)}M`;
  }

  if (abs >= 1_000) {
    const formatted = (num / 1_000).toFixed(1);
    return `${stripTrailingZero(formatted)}K`;
  }

  return num.toLocaleString();
}

function stripTrailingZero(value: string): string {
  return value.replace(/\.0$/, "");
}

export default cn;

