"use client";

import { motion } from "framer-motion";
import { Trophy } from "lucide-react";

const comparisonData = [
  { category: "Trust Score", seller1: 92, seller2: 78 },
  { category: "Delivery", seller1: 95, seller2: 85 },
  { category: "Quality", seller1: 88, seller2: 82 },
  { category: "Response", seller1: 90, seller2: 92 },
  { category: "Price", seller1: 75, seller2: 88 },
];

export function SellerComparison() {
  const total1 = comparisonData.reduce((acc, curr) => acc + curr.seller1, 0);
  const total2 = comparisonData.reduce((acc, curr) => acc + curr.seller2, 0);

  const seller1Wins = total1 > total2;
  const seller2Wins = total2 > total1;

  const winnerName = seller1Wins
    ? "Premium Electronics"
    : seller2Wins
    ? "Tech Marketplace"
    : "Both sellers";

  const avg1 = total1 / comparisonData.length;
  const avg2 = total2 / comparisonData.length;
  const leaderAvg = seller1Wins ? avg1 : avg2;

  return (
    <motion.div
      className="card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
    >
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
          Seller Comparison
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Head-to-head performance analysis
        </p>
      </div>

      {/* Seller headers */}
      <div className="mb-6 grid grid-cols-2 gap-4">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-lg font-bold text-white shadow-soft">
            A
          </div>
          <p className="text-sm font-medium text-slate-900 dark:text-slate-50">
            Premium Electronics
          </p>
          <p className="text-xs text-slate-500">Seller A</p>
        </div>
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-slate-400 to-slate-600 text-lg font-bold text-white shadow-soft">
            B
          </div>
          <p className="text-sm font-medium text-slate-900 dark:text-slate-50">
            Tech Marketplace
          </p>
          <p className="text-xs text-slate-500">Seller B</p>
        </div>
      </div>

      {/* Comparison bars */}
      <div className="space-y-4">
        {comparisonData.map((item, index) => {
          const s1Winner = item.seller1 > item.seller2;
          const s2Winner = item.seller2 > item.seller1;

          return (
            <div key={item.category}>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="font-medium text-slate-800 dark:text-slate-100">
                  {item.category}
                </span>
                <div className="flex items-center gap-4">
                  <span
                    className={
                      s1Winner
                        ? "font-semibold text-indigo-600"
                        : "text-slate-600"
                    }
                  >
                    {item.seller1}
                  </span>
                  <span
                    className={
                      s2Winner
                        ? "font-semibold text-slate-700"
                        : "text-slate-600"
                    }
                  >
                    {item.seller2}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {/* Seller 1 bar */}
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: "100%" }}
                    transition={{
                      delay: 0.7 + index * 0.1,
                      duration: 0.6,
                    }}
                    className="h-full"
                  >
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.seller1}%` }}
                      transition={{
                        delay: 0.7 + index * 0.1,
                        duration: 0.6,
                      }}
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
                    />
                  </motion.div>
                </div>

                {/* Seller 2 bar */}
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: "100%" }}
                    transition={{
                      delay: 0.7 + index * 0.1,
                      duration: 0.6,
                    }}
                    className="h-full"
                  >
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.seller2}%` }}
                      transition={{
                        delay: 0.7 + index * 0.1,
                        duration: 0.6,
                      }}
                      className="h-full rounded-full bg-gradient-to-r from-slate-400 to-slate-600"
                    />
                  </motion.div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Winner banner */}
      <motion.div
        className={`mt-6 flex items-center gap-3 rounded-lg p-4 ${
          seller1Wins
            ? "bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/30"
            : "bg-gradient-to-r from-slate-500/10 to-slate-700/10 border border-slate-500/30"
        }`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.5 }}
      >
        <Trophy
          className={`h-5 w-5 ${
            seller1Wins ? "text-indigo-500" : "text-slate-600"
          }`}
        />
        <div>
          <p className="text-sm font-medium text-slate-900 dark:text-slate-50">
            {winnerName} leads overall
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Average score {leaderAvg.toFixed(1)}%
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

