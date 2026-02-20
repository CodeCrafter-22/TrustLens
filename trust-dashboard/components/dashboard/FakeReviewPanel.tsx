"use client";

import { motion } from "framer-motion";
import {
  Legend,
  Pie,
  PieChart,
  Cell,
  ResponsiveContainer,
} from "recharts";
import { AlertCircle, Brain } from "lucide-react";

const pieData = [
  { name: "Clean Reviews", value: 78, color: "rgb(16, 185, 129)" },
  { name: "Flagged Reviews", value: 22, color: "rgb(239, 68, 68)" },
];

const flaggedReviews = [
  {
    id: 1,
    text: "Amazing product! Best purchase ever!!!",
    reason: "Burst Pattern",
  },
  {
    id: 2,
    text: "This is absolutely perfect in every way possible...",
    reason: "Too Positive",
  },
  {
    id: 3,
    text: "Good product, would recommend to others.",
    reason: "Generic",
  },
];

export function FakeReviewPanel() {
  return (
    <motion.div
      className="card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
    >
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
            Fake Review Detection
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            AI-powered review analysis
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
          <Brain className="h-3.5 w-3.5" />
          <span>TensorFlow.js</span>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Chart */}
        <div>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 space-y-2 text-sm">
            {pieData.map((entry) => (
              <div
                key={entry.name}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: entry.color }}
                  />
                  <span className="text-slate-600">{entry.name}</span>
                </div>
                <span className="text-sm font-medium text-slate-900 dark:text-slate-50">
                  {entry.value}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Flagged reviews */}
        <div>
          <p className="mb-3 text-sm font-medium text-slate-500">
            Recent Flags
          </p>
          <div className="space-y-3">
            {flaggedReviews.map((review, index) => (
              <motion.div
                key={review.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + index * 0.1 }}
                className="rounded-lg bg-slate-50 p-3 text-sm dark:bg-slate-900"
              >
                <p className="mb-2 line-clamp-2 text-slate-800 dark:text-slate-100">
                  {review.text}
                </p>
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-3 w-3 text-red-500" />
                  <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-600 dark:bg-red-950/50 dark:text-red-300">
                    {review.reason}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

