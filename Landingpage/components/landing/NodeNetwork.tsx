"use client";

import { motion } from "framer-motion";
import { Shield, BarChart3, TrendingUp, Zap } from "lucide-react";

const NODES = [
  {
    id: 1,
    name: "Trust",
    value: "12+",
    icon: Shield,
    position: { top: "15%", left: "8%" },
    color: "from-emerald-400/30 to-transparent",
  },
  {
    id: 2,
    name: "Analytics",
    value: "100%",
    icon: BarChart3,
    position: { top: "25%", right: "10%" },
    color: "from-blue-400/30 to-transparent",
  },
  {
    id: 3,
    name: "Speed",
    value: "<1s",
    icon: Zap,
    position: { bottom: "25%", left: "12%" },
    color: "from-violet-400/30 to-transparent",
  },
  {
    id: 4,
    name: "Growth",
    value: "10K+",
    icon: TrendingUp,
    position: { bottom: "20%", right: "8%" },
    color: "from-purple-400/30 to-transparent",
  },
];

export function NodeNetwork() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none hidden xl:block">
      {NODES.map((node) => {
        const Icon = node.icon;
        return (
          <motion.div
            key={node.id}
            className="absolute"
            style={node.position}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: node.id * 0.2, duration: 0.6 }}
          >
            <motion.div
              className="relative flex flex-col items-center gap-2"
              animate={{
                y: [0, -8, 0],
              }}
              transition={{
                duration: 3 + node.id * 0.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <div
                className={`w-16 h-16 rounded-xl border border-silver-600/30 bg-gradient-to-br from-silver-800/30 to-silver-700/20 backdrop-blur-sm flex items-center justify-center shadow-lg shadow-silver/10 metallic-shine`}
              >
                <Icon className="w-7 h-7 text-silver-light" />
              </div>
              <div className="text-center">
                <div className="text-xs font-mono font-bold text-silver-light">{node.value}</div>
                <div className="text-[10px] text-silver-500 uppercase tracking-wider">{node.name}</div>
              </div>
            </motion.div>
          </motion.div>
        );
      })}

      {/* Connecting lines */}
      <svg className="absolute inset-0 w-full h-full opacity-30" style={{ zIndex: -1 }}>
        <motion.line
          x1="12%"
          y1="19%"
          x2="50%"
          y2="50%"
          stroke="rgba(192,192,192,0.2)"
          strokeWidth="1"
          strokeDasharray="4 4"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2, delay: 0.5 }}
        />
        <motion.line
          x1="90%"
          y1="29%"
          x2="50%"
          y2="50%"
          stroke="rgba(192,192,192,0.2)"
          strokeWidth="1"
          strokeDasharray="4 4"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2, delay: 0.7 }}
        />
        <motion.line
          x1="16%"
          y1="75%"
          x2="50%"
          y2="50%"
          stroke="rgba(192,192,192,0.2)"
          strokeWidth="1"
          strokeDasharray="4 4"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2, delay: 0.9 }}
        />
        <motion.line
          x1="92%"
          y1="80%"
          x2="50%"
          y2="50%"
          stroke="rgba(192,192,192,0.2)"
          strokeWidth="1"
          strokeDasharray="4 4"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2, delay: 1.1 }}
        />
      </svg>
    </div>
  );
}
