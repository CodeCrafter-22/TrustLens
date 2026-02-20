"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Brain, CheckCircle2 } from "lucide-react";

const insights = {
  verdict: "High Trust Seller - Safe to Purchase",
  points: [
    "Consistently high delivery scores over 6 months",
    "Low fake review detection rate (only 8% flagged)",
    "Response time improved by 45% in last quarter",
  ],
};

export function AIInsightCard() {
  const [typedText, setTypedText] = useState("");
  const [showPoints, setShowPoints] = useState(false);

  useEffect(() => {
    const fullText = insights.verdict;
    let index = 0;

    const interval = setInterval(() => {
      if (index < fullText.length) {
        index += 1;
        setTypedText(fullText.slice(0, index));
      } else {
        clearInterval(interval);
        setTimeout(() => setShowPoints(true), 300);
      }
    }, 50);

    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      className="card bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-large"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6 }}
    >
      <div className="mb-4 flex items-center gap-3">
        <div className="rounded-lg bg-indigo-500 p-2 shadow-glow-indigo">
          <Brain className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-sm font-semibold tracking-tight">
            AI Insight
          </h3>
          <p className="text-xs text-slate-300">
            Powered by Claude Sonnet 4
          </p>
        </div>
      </div>

      {/* Terminal-style output */}
      <div className="mb-4 rounded-lg bg-black/40 p-4 font-mono text-sm">
        <p className="text-emerald-400">
          $ analyze_seller --comprehensive
        </p>
        <p className="mt-2 text-slate-100">
          {typedText}
          <span className="animate-type-cursor">|</span>
        </p>
      </div>

      {showPoints && (
        <div className="space-y-3">
          {insights.points.map((point, index) => (
            <motion.div
              key={point}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.15 }}
              className="flex items-start gap-3"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-400" />
              <p className="text-sm text-slate-200">{point}</p>
            </motion.div>
          ))}
          <div className="mt-2 flex items-center gap-2 text-xs text-amber-300">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>
              Always combine AI insights with your own due diligence.
            </span>
          </div>
        </div>
      )}
    </motion.div>
  );
}

