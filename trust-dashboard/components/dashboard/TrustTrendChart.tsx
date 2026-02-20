"use client";

import {
  Area,
  CartesianGrid,
  ComposedChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Line,
} from "recharts";
import { motion } from "framer-motion";

const data = [
  { month: "Jan", historical: 65, predicted: null },
  { month: "Feb", historical: 68, predicted: null },
  { month: "Mar", historical: 72, predicted: null },
  { month: "Apr", historical: 75, predicted: null },
  { month: "May", historical: 79, predicted: null },
  { month: "Jun", historical: 83, predicted: null },
  { month: "Jul", historical: null, predicted: 86 },
  { month: "Aug", historical: null, predicted: 88 },
  { month: "Sep", historical: null, predicted: 91 },
];

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: any[];
  label?: string;
}) => {
  if (active && payload && payload.length) {
    const point = payload[0].payload;
    return (
      <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-soft">
        <p className="mb-1 font-medium text-slate-900">{label}</p>
        {typeof point.historical === "number" && (
          <p className="text-slate-600">Historical: {point.historical}%</p>
        )}
        {typeof point.predicted === "number" && (
          <p className="text-slate-600">Predicted: {point.predicted}%</p>
        )}
      </div>
    );
  }
  return null;
};

export function TrustTrendChart() {
  return (
    <motion.div
      className="card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
    >
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
          Trust Score Trend
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Historical data and AI predictions
        </p>
      </div>

      <div className="h-[250px] md:h-[280px] lg:h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data}>
            <defs>
              <linearGradient
                id="historicalGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="5%"
                  stopColor="rgb(99,102,241)"
                  stopOpacity={0.3}
                />
                <stop
                  offset="95%"
                  stopColor="rgb(99,102,241)"
                  stopOpacity={0}
                />
              </linearGradient>
              <linearGradient
                id="predictedGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="5%"
                  stopColor="rgb(147,51,234)"
                  stopOpacity={0.2}
                />
                <stop
                  offset="95%"
                  stopColor="rgb(147,51,234)"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(148,163,184,0.3)"
              vertical={false}
            />

            <ReferenceLine
              y={75}
              stroke="rgb(16,185,129)"
              strokeDasharray="3 3"
            />
            <ReferenceLine
              y={45}
              stroke="rgb(245,158,11)"
              strokeDasharray="3 3"
            />

            <XAxis
              dataKey="month"
              stroke="rgb(148,163,184)"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12 }}
            />
            <YAxis
              stroke="rgb(148,163,184)"
              domain={[0, 100]}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12 }}
            />

            <Tooltip content={<CustomTooltip />} />

            <Area
              type="monotone"
              dataKey="historical"
              stroke="rgb(99,102,241)"
              fill="url(#historicalGradient)"
              strokeWidth={3}
              dot={{ r: 3, fill: "rgb(99,102,241)" }}
            />

            <Line
              type="monotone"
              dataKey="predicted"
              stroke="rgb(147,51,234)"
              strokeWidth={3}
              strokeDasharray="5 5"
              dot={{ r: 4, fill: "rgb(147,51,234)" }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 flex items-center justify-center gap-6 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <span className="h-0.5 w-4 rounded-full bg-indigo-500" />
          <span>Historical</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-0.5 w-4 rounded-full border-t border-dashed border-purple-500" />
          <span>Predicted →</span>
        </div>
      </div>
    </motion.div>
  );
}

